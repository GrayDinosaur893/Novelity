// models/Chapter.js
// Question: What is this file for?
// Answer: Just like Novel.js defines what a "Novel" looks like in the database,
//         this file defines what a "Chapter" looks like.

const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
    // Question: How does a chapter know which novel it belongs to?
    // Answer: We store the novel's ID here as a reference.
    //         mongoose.Schema.Types.ObjectId is the type MongoDB uses for IDs.
    //         The `ref: 'Novel'` part means "this ID points to a document in the Novel collection".
    novelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Novel',
        required: true
    },

    // Question: What number is this chapter?
    // Answer: A Number field, e.g. 1, 2, 3...
    chapterNumber: {
        type: Number,
        required: true
    },

    // Question: What is the chapter called?
    // Answer: A required text field for the chapter's title.
    chapterTitle: {
        type: String,
        required: true
    },

    // Question: How do we store the PDF file now?
    // Answer: We store the actual PDF binary data right here in the database as a Buffer!
    pdfData: {
        type: Buffer,
        required: true
    },

    pdfContentType: {
        type: String,
        required: true
    },

    // Question: What was the original filename the admin uploaded?
    // Answer: We save it so we can show a nice name when downloading.
    originalFilename: {
        type: String
    },

    // Question: When was this chapter saved?
    // Answer: Automatically set to the current date and time when created.
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Question: Why do we export this as 'Chapter'?
// Answer: So server.js can import it and use it to save chapters to the database.
module.exports = mongoose.model('Chapter', chapterSchema);
