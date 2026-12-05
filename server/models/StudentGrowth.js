
const mongoose = require("mongoose");

const StudentGrowthSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: true,
    },

    teacherId: {
      type: String,
      required: true,
    },

    studentId: {
      type: String,
      required: true,
    },

    scores: {
      Participation: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },

      "Problem Solving": {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },

      Teamwork: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },

      Communication: {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },

      "Critical Thinking": {
        type: Number,
        min: 1,
        max: 5,
        required: true,
      },
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

StudentGrowthSchema.index({
  courseId: 1,
  studentId: 1,
  createdAt: -1,
});

module.exports = mongoose.model(
  "StudentGrowth",
  StudentGrowthSchema
);
