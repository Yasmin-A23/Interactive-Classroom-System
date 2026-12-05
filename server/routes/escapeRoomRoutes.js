
const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");
const EscapeRoom = require("../models/EscapeRoom");

function createEscapeRoomRoutes(verifyTeacher) {
  const router = express.Router();

  // All Escape Room operations require teacher authentication.
  router.use(verifyTeacher);

  async function checkCourseAccess(req, res, next) {
    try {
      const course = await Course.findOne({
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      });

      if (!course) {
        return res.status(403).json({
          message: "Course not found or access denied.",
        });
      }

      next();
    } catch (error) {
      console.error("Escape Room course access error:", error);
      res.status(500).json({
        message: "Unable to verify course access.",
      });
    }
  }

  router.use("/:courseId/escape-rooms", checkCourseAccess);

  function validateActivity(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return "Invalid activity data.";
    }

    if (
      typeof data.title !== "string" ||
      !data.title.trim() ||
      data.title.length > 150
    ) {
      return "A valid title is required (maximum 150 characters).";
    }

    if (
      data.description !== undefined &&
      (typeof data.description !== "string" ||
        data.description.length > 2000)
    ) {
      return "Invalid description.";
    }

    if (
      !Number.isInteger(data.timeLimit) ||
      data.timeLimit < 1 ||
      data.timeLimit > 120
    ) {
      return "Time limit must be between 1 and 120 minutes.";
    }

    if (
      !Array.isArray(data.levels) ||
      data.levels.length < 1 ||
      data.levels.length > 8
    ) {
      return "An Escape Room must have 1 to 8 levels.";
    }

    const ids = new Set();

    for (const level of data.levels) {
      if (!level || typeof level !== "object") {
        return "Invalid level.";
      }

      if (
        typeof level.id !== "string" ||
        !level.id.trim() ||
        ids.has(level.id)
      ) {
        return "Each level must have a unique ID.";
      }

      ids.add(level.id);

      if (!["multiple", "boolean", "short"].includes(level.type)) {
        return "Invalid question type.";
      }

      if (
        typeof level.question !== "string" ||
        !level.question.trim() ||
        level.question.length > 3000
      ) {
        return "Each level must contain a valid question.";
      }

      if (
        typeof level.answer !== "string" ||
        !level.answer.trim() ||
        level.answer.length > 1000
      ) {
        return "Each level must contain a valid answer.";
      }

      if (
        level.hint !== undefined &&
        (typeof level.hint !== "string" ||
          level.hint.length > 1000)
      ) {
        return "Invalid hint.";
      }

      if (!Array.isArray(level.options)) {
        return "Question options must be an array.";
      }

      if (
        level.options.length > 6 ||
        level.options.some(
          (option) =>
            typeof option !== "string" ||
            option.length > 1000
        )
      ) {
        return "Invalid question options.";
      }

      if (level.type === "multiple") {
        if (
          level.options.length < 2 ||
          level.options.some((option) => !option.trim()) ||
          !level.options.includes(level.answer)
        ) {
          return "Multiple-choice questions need valid options and an answer.";
        }
      }

      if (
        level.type === "boolean" &&
        !["true", "false"].includes(level.answer.toLowerCase())
      ) {
        return "True/False questions must have a valid answer.";
      }
    }

    return null;
  }

  function activityFields(data) {
    return {
      title: data.title.trim(),
      description: data.description || "",
      timeLimit: data.timeLimit,
      levels: data.levels.map((level) => ({
        id: level.id,
        type: level.type,
        question: level.question.trim(),
        options: level.options,
        answer: level.answer.trim(),
hint: level.hint || "",

bloomLevel: [
  "Remember",
  "Understand",
  "Apply",
  "Analyze",
  "Evaluate",
  "Create"
].includes(level.bloomLevel)
  ? level.bloomLevel
  : "",

thinkingType: ["Remember", "Understand", "Apply"]
  .includes(level.bloomLevel)
  ? "LOTS"
  : ["Analyze", "Evaluate", "Create"]
    .includes(level.bloomLevel)
    ? "HOTS"
    : "",

explanation:
  typeof level.explanation === "string"
    ? level.explanation.slice(0, 3000)
    : "",

sourceReference:
  typeof level.sourceReference === "string"
    ? level.sourceReference.slice(0, 3000)
    : ""      })),
    };
  }

  // GET: List Escape Rooms for one course.
  router.get("/:courseId/escape-rooms", async (req, res) => {
    try {
      const rooms = await EscapeRoom.find({
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      })
        .select("-levels.answer")
        .sort({ updatedAt: -1 })
        .lean();

      res.status(200).json(rooms);
    } catch (error) {
      console.error("Get Escape Rooms error:", error);
      res.status(500).json({
        message: "Unable to load Escape Rooms.",
      });
    }
  });

  // POST: Create a new Escape Room.
  router.post("/:courseId/escape-rooms", async (req, res) => {
    try {
      const validationError = validateActivity(req.body);

      if (validationError) {
        return res.status(400).json({
          message: validationError,
        });
      }

      const room = await EscapeRoom.create({
        ...activityFields(req.body),
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      });

      res.status(201).json({
        message: "Escape Room created successfully.",
        room,
      });
    } catch (error) {
      console.error("Create Escape Room error:", error);
      res.status(500).json({
        message: "Unable to create Escape Room.",
      });
    }
  });

  // GET: Load one Escape Room for teacher editing.
  router.get("/:courseId/escape-rooms/:roomId", async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.roomId)) {
        return res.status(400).json({ message: "Invalid room ID." });
      }

      const room = await EscapeRoom.findOne({
        _id: req.params.roomId,
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      });

      if (!room) {
        return res.status(404).json({
          message: "Escape Room not found.",
        });
      }

      res.status(200).json(room);
    } catch (error) {
      console.error("Get Escape Room error:", error);
      res.status(500).json({
        message: "Unable to load Escape Room.",
      });
    }
  });

  // PUT: Update an existing Escape Room.
  router.put("/:courseId/escape-rooms/:roomId", async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.roomId)) {
        return res.status(400).json({ message: "Invalid room ID." });
      }

      const validationError = validateActivity(req.body);

      if (validationError) {
        return res.status(400).json({
          message: validationError,
        });
      }

      const room = await EscapeRoom.findOneAndUpdate(
        {
          _id: req.params.roomId,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
        },
        { $set: activityFields(req.body) },
        { new: true, runValidators: true }
      );

      if (!room) {
        return res.status(404).json({
          message: "Escape Room not found.",
        });
      }

      res.status(200).json({
        message: "Escape Room updated successfully.",
        room,
      });
    } catch (error) {
      console.error("Update Escape Room error:", error);
      res.status(500).json({
        message: "Unable to update Escape Room.",
      });
    }
  });

  // DELETE: Remove an Escape Room.
  router.delete("/:courseId/escape-rooms/:roomId", async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.roomId)) {
        return res.status(400).json({ message: "Invalid room ID." });
      }

      const room = await EscapeRoom.findOneAndDelete({
        _id: req.params.roomId,
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      });

      if (!room) {
        return res.status(404).json({
          message: "Escape Room not found.",
        });
      }

      res.status(200).json({
        message: "Escape Room deleted successfully.",
      });
    } catch (error) {
      console.error("Delete Escape Room error:", error);
      res.status(500).json({
        message: "Unable to delete Escape Room.",
      });
    }
  });

  return router;
}

module.exports = createEscapeRoomRoutes;
