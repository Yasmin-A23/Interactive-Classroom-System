const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    name: String,
    studentId: String,
    password: String
}, { strict: false });

// The 3rd argument 'studentInfos' MUST be exactly what you see in Atlas
// If your collection is named 'studentinfos' (lowercase i), change it here!
module.exports = mongoose.model('Student', StudentSchema, 'studentInfos');