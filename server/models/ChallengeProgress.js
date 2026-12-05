
const mongoose = require("mongoose");

const challengeProgressSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
      index: true,
    },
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
    taskTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    details: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

challengeProgressSchema.index({
  challengeId: 1,
  studentId: 1,
  completedAt: -1,
});

module.exports = mongoose.model(
  "ChallengeProgress",
  challengeProgressSchema
);
