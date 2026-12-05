
const mongoose = require("mongoose");

const escapeRoomLevelSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["multiple", "boolean", "short"],
      required: true,
    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    options: {
      type: [String],
      default: [],
    },

    answer: {
      type: String,
      required: true,
    },

    hint: {
      type: String,
      default: "",
    },
    bloomLevel: {
  type: String,
  enum: [
    "",
    "Remember",
    "Understand",
    "Apply",
    "Analyze",
    "Evaluate",
    "Create"
  ],
  default: ""
},

thinkingType: {
  type: String,
  enum: ["", "LOTS", "HOTS"],
  default: ""
},

explanation: {
  type: String,
  default: "",
  maxlength: 3000
},

sourceReference: {
  type: String,
  default: "",
  maxlength: 3000
}






  },
  { _id: false }
);

const escapeRoomSchema = new mongoose.Schema(
  {
    teacherId: {
      type: String,
      required: true,
      index: true,
    },

    courseId: {
      type: String,
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    timeLimit: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },

    levels: {
      type: [escapeRoomLevelSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EscapeRoom", escapeRoomSchema);
