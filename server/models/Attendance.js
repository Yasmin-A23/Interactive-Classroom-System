
const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: true
    },

    teacherId: {
      type: String,
      required: true
    },

    dateKey: {
      type: String,
      required: true
    },

    students: [
      {
        studentId: {
          type: String,
          required: true
        },

        name: {
          type: String,
          required: true
        },

        absent: {
          type: Boolean,
          default: false
        }
      }
    ]
  },
  { timestamps: true }
);

// Prevent duplicate attendance for the same course and day
AttendanceSchema.index(
  { courseId: 1, dateKey: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", AttendanceSchema);
