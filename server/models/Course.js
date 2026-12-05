
const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema({
  courseId: {
    type: String,
    required: true,
    unique: true
  },

  title: {
    type: String,
    required: true
  },

  teacherId: {
    type: String,
    required: true
  },

  description: {
    type: String,
    default: ""
  },

  progress: {
    type: Number,
    default: 0
  },

  icon: {
    type: String,
    default: "</>"
  },

  accent: {
    type: String,
    default: "cyan"
  }
});

module.exports = mongoose.model(
  "Course",
  CourseSchema,
  "courses"
);
