const mongoose = require('mongoose');
const TeacherSchema = new mongoose.Schema({
    name: { type: String, required: true },
    teacherId: { type: String, required: true, unique: true },
    course: { type: String, required: true },
    password: { type: String, required: true }
});
// Using your collection name 'teacherInfos'
module.exports = mongoose.model('Teacher', TeacherSchema, 'teacherInfos');