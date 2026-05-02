// Write your database connection logic here
require('dotenv').config()
const mongoose = require('mongoose')

const connectDB = async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log('Successfully Connected to the Database')
    }catch(error){
        console.error("Database Connection Failed",error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
connectDB();