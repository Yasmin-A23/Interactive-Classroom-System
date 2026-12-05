
const mongoose = require("mongoose");

const challengeSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: true,
      index: true,
    },
    teacherId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: [
        "Reading",
        "Coding",
        "Science",
        "Creative",
        "Custom",
      ],
      required: true,
    },
    targetTasks: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    startDate: {
      type: String,
      required: true,
    },
    endDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

challengeSchema.index({
  courseId: 1,
  teacherId: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Challenge", challengeSchema);
