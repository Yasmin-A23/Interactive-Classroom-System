const mongoose = require("mongoose");

const pulseSessionSchema = new mongoose.Schema(
  {
    teacherId: {
      type: String,
      required: true,
      index: true
    },

    courseId: {
      type: String,
      required: true,
      index: true
    },

    lecture: {
      type: String,
      required: true,
      trim: true
    },

    counts: {
      understand: {
        type: Number,
        default: 0,
        min: 0
      },

      clarification: {
        type: Number,
        default: 0,
        min: 0
      },

      confused: {
        type: Number,
        default: 0,
        min: 0
      }
    },

    totalResponses: {
      type: Number,
      default: 0,
      min: 0
    },

    understandingPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },

    startedAt: {
      type: Date,
      required: true
    },

    endedAt: {
      type: Date,
      required: true
    },

    isDemo: {
      type: Boolean,
      default: true
    }
  },

  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "PulseSession",
  pulseSessionSchema
);