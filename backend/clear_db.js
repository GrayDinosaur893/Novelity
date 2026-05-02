const mongoose = require('mongoose');
const Novel = require('./models/Novel');
const Chapter = require('./models/Chapter');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => { 
        await Novel.deleteMany({}); 
        await Chapter.deleteMany({}); 
        console.log('All novels and chapters deleted!'); 
        process.exit(0); 
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
