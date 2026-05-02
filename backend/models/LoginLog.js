const mongoose = require('mongoose'); 

const loginLogSchema = new mongoose.Schema({ 
    username: String, 
    email: String, 
    status: String, 
    timestamp: { type: Date, default: Date.now } 
}); 

module.exports = mongoose.model('LoginLog', loginLogSchema);
