//1.import mongoose 
const mongoose=require('mongoose');

//2. Blueprint for User Document in the Database
const userSchema = new mongoose.Schema({ 
    // Every user needs a display name
    username: {
        type: String,
        required: true,
        unique: true
    },
    // Every user MUST have an email, and it must be a piece of text (String)
    email: {
        type: String,
        required: true,
        unique: true,
         // This ensures no two people can sign up with the same email!
    },
    password: {
        type:String,
        required: true
    },
    // Question: How do we know if a user is an admin or just a regular user?
    // Answer: We add a 'role' field. By default, everyone is just a 'user'.
    role: {
        type: String,
        default: 'user'
    }
},{timestamps:true});
//timestamps automatically adds "createdAt" and "updatedAt" dates!

//3. Create the Actual Model (The "Box")
// This tells Mongoose: "Use this blueprint to create and check documents in the 'users' collection."
const User = mongoose.model('User', userSchema);

module.exports = User;
