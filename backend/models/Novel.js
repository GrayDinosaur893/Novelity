const mongoose = require('mongoose');

// Question: What does a novel look like in our database?
// Answer: We define a "Schema" (a blueprint) to tell the database exactly what information each novel must have.
const novelSchema = new mongoose.Schema({
    
    // Question: What is the title of the novel?
    // Answer: A piece of text (String) that is required (every novel must have a title).
    title: {
        type: String,
        required: true
    },
    
    // Question: Who wrote the novel?
    // Answer: The author's name, which is also a required piece of text.
    author: {
        type: String,
        required: true
    },

    // Question: What is the actual story/content of the novel?
    // Answer: The main text of the novel, required for obvious reasons!
    content: {
        type: String,
        required: true
    },
    
    // Question: What is the novel about?
    // Answer: A short description or summary. It's optional, so we don't say `required: true`.
    description: {
        type: String
    },
    
    // Question: When was this novel saved to the database?
    // Answer: A date that automatically defaults to the current date and time (`Date.now`).
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Question: How do we use this blueprint to actually save and read novels in our database?
// Answer: We create a "Model" called 'Novel' based on the schema and export it so `server.js` can use it.
module.exports = mongoose.model('Novel', novelSchema);
