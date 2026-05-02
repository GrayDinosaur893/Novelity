// Write your Express server logic here
// 1. Load the secret variables and import our tools
require('dotenv').config();
const path = require('path');   // Built-in Node.js module for file paths
const multer = require('multer'); // Handles file uploads (like PDF files)
const User=require('./models/User');
const Novel = require('./models/Novel');
const Chapter = require('./models/Chapter');
const LoginLog = require('./models/LoginLog');
const express = require('express');
const cors = require('cors');
// CORS allows our React frontend (running on a different port) to securely talk to this server.

// 2. Import the database connection you just built!
const connectDB = require('./db');


//3 create server
const app = express();
const PORT= 3000;
 // The port our server will listen on

// 4. Turn on the Database
connectDB();

// 5. Middleware (Rules for the server)
app.use(cors()); // Allow requests from React
app.use(express.json()); // Tell the server to understand data sent as JSON

// --- MULTER SETUP (File Upload Handler) ---
// Question: What is multer?
// Answer: Multer is a tool that lets our server receive FILES (like PDFs)
//         instead of just plain text. Without it, files would be ignored.

// Question: What is 'memoryStorage'?
// Answer: Instead of saving to disk, we hold the file temporarily in RAM (Buffer)
//         so we can immediately save it directly into the MongoDB database!
const storage = multer.memoryStorage();

// Question: What is the fileFilter?
// Answer: This is a gatekeeper. If someone tries to upload a .jpg or .docx,
//         we reject it immediately and only allow .pdf files.
const pdfFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true); // Accept the file
    } else {
        cb(new Error('Only PDF files are allowed!'), false); // Reject it
    }
};

// Question: How do we put it all together?
// Answer: We create an 'upload' object that knows WHERE to save files (storage)
//         and WHICH files to allow (pdfFilter). Max size is 20MB.
const upload = multer({
    storage: storage,
    fileFilter: pdfFilter,
    limits: { fileSize: 15 * 1024 * 1024 } // 15 MB max (to stay safely under MongoDB 16MB limit)
});

// Question: How can the frontend download/view the saved PDFs later?
// Answer: We no longer serve a static folder. We will create a custom API route below to fetch from DB!

// 6. A simple test Route (API Endpoint)
app.get('/',(req,res)=>{
    res.send("Backend is ofcially running YAY😠😠😠😠😠");
});

// --- PUBLIC: GET ALL NOVELS ---
// Question: How does anyone (logged in or not) see the list of novels?
// Answer: They send a GET request to /api/novels. No admin check needed — it's public!
//         We sort by newest first using { createdAt: -1 }.
app.get('/api/novels', async (req, res) => {
    try {
        const novels = await Novel.find().sort({ createdAt: -1 });
        res.status(200).json(novels);
    } catch (error) {
        console.error('Error fetching novels:', error);
        res.status(500).json({ message: 'Failed to fetch novels.' });
    }
});

// --- PUBLIC: GET ALL CHAPTERS FOR A NOVEL ---
// Question: How does a reader see the chapters of a specific novel?
// Answer: They send GET /api/novels/:novelId/chapters.
//         We sort chapters by chapterNumber so they appear in order (1, 2, 3...).
app.get('/api/novels/:novelId/chapters', async (req, res) => {
    try {
        const { novelId } = req.params;
        const novel = await Novel.findById(novelId);
        if (!novel) {
            return res.status(404).json({ message: 'Novel not found.' });
        }
        const chapters = await Chapter.find({ novelId }).sort({ chapterNumber: 1 });
        res.status(200).json({ novel, chapters });
    } catch (error) {
        console.error('Error fetching chapters:', error);
        res.status(500).json({ message: 'Failed to fetch chapters.' });
    }
});

app.post('/register',async (req,res)=>{
    try{
        const {username,email,password}= req.body;
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message: "User already exists"});
        }
        
        // Also check if username exists
        const existingUsername = await User.findOne({username});
        if(existingUsername){
            return res.status(400).json({message: "Username is taken"});
        }

        const newUser = new User({username,email,password});
        await newUser.save();
        res.status(201).json({message: "User registered successfully"});
    }catch(error){
        console.error("Registration Error:", error);
        res.status(500).json({ message: "Server error during registration." });
    }
});

// --- LOGIN ROUTE ---
app.post('/login', async (req, res) => {
    try {
        // 1. Get the email and password that the user typed in the frontend
        const { email, password } = req.body;
        
        // 2. Look in our database to see if a user with this email exists
        const user = await User.findOne({ email });
        
        // 3. If the user is NOT found, tell the frontend "User not found"
        if (!user) {
            await new LoginLog({ email, username: 'Unknown', status: 'Failed: User Not Found' }).save();
            return res.status(400).json({ message: "User not found" });
        }
        
        // 4. If the user IS found, check if the password they typed matches the one in our database
        if (user.password !== password) {
            // Passwords don't match! Send an error.
            await new LoginLog({ email, username: user.username || 'Unknown', status: 'Failed: Wrong Password' }).save();
            return res.status(400).json({ message: "Invalid credentials (wrong password)" });
        }
        
        // 5. If we get here, the email exists AND the password is correct! Let them in!
        await new LoginLog({ email, username: user.username || 'Unknown', status: 'Success' }).save();
        res.status(200).json({ message: "Login successful", email: user.email, username: user.username });
        
    } catch (error) {
        // 6. If anything goes completely wrong (like the database breaks), catch the error here
        console.error("Login Error:", error);
        res.status(500).json({ message: "Server error during login." });
    }
});

// --- ADMIN CHECK MIDDLEWARE ---
// Question: How do we restrict access so only our super-user can do certain things?
// Answer: We create a "middleware" function. It checks the email before letting the request proceed.
const requireAdmin = (req, res, next) => {
    // We check for adminEmail in the request body (the frontend must send this!)
    const email = req.body.adminEmail; 
    if (email !== 'admin@novelreader.com') {
        // We no longer need to delete the file from disk here because it's in memory.
        return res.status(403).json({ message: "Access Denied: Only admin@novelreader.com can do this!" });
    }
    // If it is the admin, we say next() which means "go ahead to the route".
    next(); 
};

// --- NOVEL ROUTE (Saving a new novel) ---
// Question: How does our React frontend send a new novel to this backend?
// Answer: By sending a "POST" request to this specific URL ('/api/novels').
app.post('/api/novels', requireAdmin, async (req, res) => {
    try {
        // Question: How do we get the novel data the user typed?
        // Answer: It lives inside `req.body` (the body of the incoming request).
        const { title, author, content, description } = req.body;
        
        // Question: What do we do with this data?
        // Answer: We create a new 'Novel' using the blueprint (Model) we imported earlier.
        const newNovel = new Novel({
            title: title,
            author: author,
            content: content,
            description: description
        });
        
        // Question: Is it saved to the database yet?
        // Answer: No! We must tell it to save, and wait (await) for it to finish.
        await newNovel.save();
        
        // Question: What do we tell the frontend once it's saved?
        // Answer: We send back a status code 201 (Created) and a success message!
        res.status(201).json({ message: "Novel saved successfully!", novel: newNovel });
        
    } catch (error) {
        // Question: What if something goes wrong (e.g., missing a required title)?
        // Answer: We catch the error, log it, and send a 500 (Server Error) status back.
        console.error("Error saving novel:", error);
        res.status(500).json({ message: "Failed to save the novel to the database." });
    }
});

// --- DELETE NOVEL ROUTE ---
// Question: How do we delete a novel?
// Answer: We use a "DELETE" request with the novel's ID in the URL.
app.delete('/api/novels/:id', requireAdmin, async (req, res) => {
    try {
        const novelId = req.params.id;
        // Question: How do we tell the database to delete it?
        // Answer: We use our Novel model's findByIdAndDelete method!
        await Novel.findByIdAndDelete(novelId);
        res.status(200).json({ message: "Novel deleted successfully" });
    } catch (error) {
        console.error("Error deleting novel:", error);
        res.status(500).json({ message: "Failed to delete novel." });
    }
});

// --- ASSIGN ROLE ROUTE ---
// Question: How does the admin give roles to other users?
// Answer: By sending a POST request to this route with the target user's email and the new role.
app.post('/api/users/assign-role', requireAdmin, async (req, res) => {
    try {
        const { targetEmail, newRole } = req.body;
        
        // Find the user by their email and update their 'role' field
        const user = await User.findOneAndUpdate(
            { email: targetEmail },
            { role: newRole },
            { new: true } // This tells the database to return the newly updated user
        );
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        res.status(200).json({ message: `Successfully updated ${targetEmail}'s role to ${newRole}`, user });
    } catch (error) {
        console.error("Error assigning role:", error);
        res.status(500).json({ message: "Failed to assign role." });
    }
});

// --- CHANGE PASSWORD ROUTE ---
// Question: How does a user change their password?
// Answer: They send their email, current password, and new password. We verify the old one before updating.
app.post('/api/users/change-password', async (req, res) => {
    try {
        const { email, currentPassword, newPassword } = req.body;
        
        // 1. Find the user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        // 2. Verify current password
        if (user.password !== currentPassword) {
            return res.status(400).json({ message: "Incorrect current password" });
        }
        
        // 3. Update to new password
        user.password = newPassword;
        await user.save();
        
        res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        console.error("Error changing password:", error);
        res.status(500).json({ message: "Failed to change password." });
    }
});

// --- ADD CHAPTER TO A NOVEL ROUTE (PDF Upload) ---
// Question: How do we upload a PDF chapter and link it to a specific novel?
// Answer: We use a POST route with :novelId in the URL.
//         Notice we added `upload.single('pdf')` BEFORE the main function.
//         This tells multer to intercept the request, grab the file called 'pdf',
//         save it to disk, and put the file info into req.file.
app.post('/api/novels/:novelId/chapters', (req, res, next) => {
    // Step 1: Run the admin check manually (because multer changes how req.body works)
    // We read adminEmail from the form fields, not JSON body.
    // Note: With multipart/form-data, req.body is only available AFTER multer runs.
    next();
}, upload.single('pdf'), requireAdmin, async (req, res) => {
    try {
        // Question: How do we read :novelId from the URL?
        // Answer: Express gives us req.params. Just like React's useParams!
        const { novelId } = req.params;

        // Question: Where is the chapter number and title?
        // Answer: With file uploads, text fields also come as form data in req.body.
        const { chapterTitle, chapterNumber } = req.body;

        // Question: Where is the uploaded PDF file?
        // Answer: Multer puts all the file info into req.file!
        if (!req.file) {
            return res.status(400).json({ message: 'No PDF file was uploaded.' });
        }

        // Question: Does the novel even exist?
        // Answer: We check first to avoid saving orphan chapters.
        const novel = await Novel.findById(novelId);
        if (!novel) {
            return res.status(404).json({ message: 'Novel not found. Cannot add chapter.' });
        }

        // Create and save the chapter. We store the raw buffer directly!
        const newChapter = new Chapter({
            novelId,
            chapterTitle,
            chapterNumber: Number(chapterNumber),
            pdfData: req.file.buffer,             // The actual file contents!
            pdfContentType: req.file.mimetype,    // Should be 'application/pdf'
            originalFilename: req.file.originalname 
        });

        await newChapter.save();
        res.status(201).json({ message: 'Chapter PDF saved successfully!', chapter: newChapter });

    } catch (error) {
        console.error('Error saving chapter:', error);
        res.status(500).json({ message: 'Failed to save chapter.' });
    }
});

// --- GET CHAPTER PDF ROUTE ---
// Question: How does the reader view the PDF if it's in the database?
// Answer: We fetch it by chapter ID and send the binary data back to the browser.
app.get('/api/chapters/:id/pdf', async (req, res) => {
    try {
        const chapter = await Chapter.findById(req.params.id);
        if (!chapter || !chapter.pdfData) {
            return res.status(404).json({ message: 'PDF not found' });
        }
        
        // Set the content type so the browser knows it's a PDF
        res.set('Content-Type', chapter.pdfContentType);
        // Send the raw binary data
        res.send(chapter.pdfData);
    } catch (error) {
        console.error('Error fetching PDF:', error);
        res.status(500).json({ message: 'Failed to fetch PDF.' });
    }
});

// --- GET LOGIN LOGS ROUTE ---
app.post('/api/logs', requireAdmin, async (req, res) => {
    try {
        const logs = await LoginLog.find().sort({ timestamp: -1 }).limit(50);
        res.status(200).json(logs);
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({ message: 'Failed to fetch logs.' });
    }
});

// 7. Start the Server
app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
});

module.exports = app;