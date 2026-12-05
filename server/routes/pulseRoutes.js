const express = require("express");
const PulseSession = require("../models/PulseSession");
const Course = require("../models/Course");

module.exports = function createPulseRoutes(verifyTeacher) {

  const router = express.Router();

  // Save a completed pulse session

  router.post(
    "/:courseId/pulse-sessions",
    verifyTeacher,
    async (req, res) => {

      try {

        const { courseId } = req.params;
        const teacherId = req.teacherId;

        const course = await Course.findOne({
          courseId,
          teacherId
        });

        if (!course) {
          return res.status(403).json({
            message: "Access denied to this course."
          });
        }

        const {
          lecture,
          counts,
          startedAt,
          endedAt
        } = req.body;

        // Validate lecture title

        if (
          typeof lecture !== "string" ||
          !lecture.trim()
        ) {
          return res.status(400).json({
            message: "Lecture title is required."
          });
        }

        // Validate feedback counts

        const categories = [
          "understand",
          "clarification",
          "confused"
        ];

        if (
          !counts ||
          !categories.every(
            key =>
              Number.isSafeInteger(counts[key]) &&
              counts[key] >= 0
          )
        ) {
          return res.status(400).json({
            message: "Invalid feedback counts."
          });
        }

        // Validate session dates

        const start = new Date(startedAt);
        const end = new Date(endedAt);

        if (
          !startedAt ||
          !endedAt ||
          isNaN(start.getTime()) ||
          isNaN(end.getTime()) ||
          end < start
        ) {
          return res.status(400).json({
            message: "Invalid session dates."
          });
        }

        // Calculate session results

        const totalResponses =
          counts.understand +
          counts.clarification +
          counts.confused;

        const understandingPercentage =
          totalResponses === 0
            ? 0
            : Math.round(
                (counts.understand / totalResponses) * 100
              );

        // Save session

        const session = await PulseSession.create({

          teacherId,
          courseId,
          lecture: lecture.trim(),

          counts: {
            understand: counts.understand,
            clarification: counts.clarification,
            confused: counts.confused
          },

          totalResponses,
          understandingPercentage,

          startedAt: start,
          endedAt: end,

          isDemo: true

        });

        res.status(201).json(session);

      } catch (error) {

        console.error("Save pulse session:", error);

        res.status(500).json({
          message: "Unable to save pulse session."
        });

      }

    }
  );


  // Get previous pulse sessions

  router.get(
    "/:courseId/pulse-sessions",
    verifyTeacher,
    async (req, res) => {

      try {

        const { courseId } = req.params;
        const teacherId = req.teacherId;

        const course = await Course.findOne({
          courseId,
          teacherId
        });

        if (!course) {
          return res.status(403).json({
            message: "Access denied to this course."
          });
        }

        const sessions = await PulseSession.find({
          teacherId,
          courseId
        }).sort({ createdAt: -1 });

        res.status(200).json(sessions);

      } catch (error) {

        console.error("Get pulse sessions:", error);

        res.status(500).json({
          message: "Unable to retrieve pulse sessions."
        });

      }

    }
  );

  return router;

};