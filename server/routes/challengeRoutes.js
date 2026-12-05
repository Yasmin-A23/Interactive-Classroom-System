
const express = require("express");
const mongoose = require("mongoose");

const Course = require("../models/Course");
const Challenge = require("../models/Challenge");
const ChallengeProgress = require("../models/ChallengeProgress");

module.exports = function createChallengeRoutes(verifyTeacher) {
  const router = express.Router();

  // All routes require teacher authentication
  router.use(verifyTeacher);

  const isValidDate = (value) => {
    if (
      typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };


  const categories = [
    "Reading",
    "Coding",
    "Science",
    "Creative",
    "Custom",
  ];

  const isValidChallenge = (data) => {
    const {
      title,
      description = "",
      category,
      targetTasks,
      startDate,
      endDate,
    } = data;

    return (
      typeof title === "string" &&
      !!title.trim() &&
      title.length <= 120 &&
      typeof description === "string" &&
      description.length <= 2000 &&
      categories.includes(category) &&
      Number.isInteger(targetTasks) &&
      targetTasks >= 1 &&
      targetTasks <= 100 &&
      isValidDate(startDate) &&
      isValidDate(endDate) &&
      endDate >= startDate
    );
  };




  const checkCourse = async (req, res) => {
    const course = await Course.findOne({
      courseId: req.params.courseId,
      teacherId: req.teacherId,
    });

    if (!course) {
      res.status(403).json({
        message: "Course not found or access denied.",
      });
      return false;
    }

    return true;
  };

  const checkEnrollment = async (courseId, studentId) => {
    const id = String(studentId);

    const possibleIds = [{ studentId: id }];

    if (/^\d+$/.test(id)) {
      possibleIds.push({ studentId: Number(id) });
    }

    return mongoose.connection.db
      .collection("enrollments")
      .findOne({
        courseId,
        status: "active",
        $or: possibleIds,
      });
  };

  const findChallenge = async (req) => {
    if (!mongoose.isValidObjectId(req.params.challengeId)) {
      return null;
    }

    return Challenge.findOne({
      _id: req.params.challengeId,
      courseId: req.params.courseId,
      teacherId: req.teacherId,
    });
  };

  // ====================================
  // CREATE A NEW CHALLENGE
  // POST /api/courses/:courseId/challenges
  // ====================================

  router.post("/:courseId/challenges", async (req, res) => {
    try {
      if (!(await checkCourse(req, res))) return;

      const {
        title,
        description = "",
        category,
        targetTasks,
        startDate,
        endDate,
      } = req.body;

      const categories = [
        "Reading",
        "Coding",
        "Science",
        "Creative",
        "Custom",
      ];

      if (
        typeof title !== "string" ||
        !title.trim() ||
        title.length > 120 ||
        typeof description !== "string" ||
        description.length > 2000 ||
        !categories.includes(category) ||
        !Number.isInteger(targetTasks) ||
        targetTasks < 1 ||
        targetTasks > 100 ||
        !isValidDate(startDate) ||
        !isValidDate(endDate) ||
        endDate < startDate
      ) {
        return res.status(400).json({
          message: "Invalid challenge information.",
        });
      }

      const challenge = await Challenge.create({
        courseId: req.params.courseId,
        teacherId: req.teacherId,
        title: title.trim(),
        description: description.trim(),
        category,
        targetTasks,
        startDate,
        endDate,
      });

      return res.status(201).json({
        message: "Challenge created successfully.",
        challenge,
      });
    } catch (error) {
      console.error("Create challenge error:", error);

      return res.status(500).json({
        message: "Unable to create challenge.",
      });
    }
  });

  // ====================================
  // GET ALL CHALLENGES FOR A COURSE
  // GET /api/courses/:courseId/challenges
  // ====================================

  router.get("/:courseId/challenges", async (req, res) => {
    try {
      if (!(await checkCourse(req, res))) return;

      const challenges = await Challenge.find({
        courseId: req.params.courseId,
        teacherId: req.teacherId,
      })
        .sort({ createdAt: -1 })
        .lean();

      return res.json(challenges);
    } catch (error) {
      console.error("Get challenges error:", error);

      return res.status(500).json({
        message: "Unable to fetch challenges.",
      });
    }
  });

  // ====================================
  // EDIT CHALLENGE
  // PUT /api/courses/:courseId/challenges/:challengeId
  // ====================================

  router.put(
    "/:courseId/challenges/:challengeId",
    async (req, res) => {
      try {
        if (!(await checkCourse(req, res))) return;

        const challenge = await findChallenge(req);

        if (!challenge) {
          return res.status(404).json({
            message: "Challenge not found or access denied.",
          });
        }

        const updatedData = {
          title: req.body.title,
          description: req.body.description ?? "",
          category: req.body.category,
          targetTasks: req.body.targetTasks,
          startDate: req.body.startDate,
          endDate: req.body.endDate,
        };

        if (!isValidChallenge(updatedData)) {
          return res.status(400).json({
            message: "Invalid challenge information.",
          });
        }

        // Check how many tasks each student has completed.
        const studentCounts = await ChallengeProgress.aggregate([
          {
            $match: {
              challengeId: challenge._id,
              courseId: req.params.courseId,
              teacherId: req.teacherId,
            },
          },
          {
            $group: {
              _id: "$studentId",
              count: { $sum: 1 },
            },
          },
          {
            $sort: { count: -1 },
          },
          { $limit: 1 },
        ]);

        const highestCompletedCount =
          studentCounts[0]?.count || 0;

        if (updatedData.targetTasks < highestCompletedCount) {
          return res.status(409).json({
            message:
              `Cannot reduce target below ${highestCompletedCount} ` +
              "because a student has already completed that many tasks.",
          });
        }

        challenge.title = updatedData.title.trim();
        challenge.description = updatedData.description.trim();
        challenge.category = updatedData.category;
        challenge.targetTasks = updatedData.targetTasks;
        challenge.startDate = updatedData.startDate;
        challenge.endDate = updatedData.endDate;

        await challenge.save();

        return res.json({
          message: "Challenge updated successfully.",
          challenge,
        });
      } catch (error) {
        console.error("Edit challenge error:", error);

        return res.status(500).json({
          message: "Unable to update challenge.",
        });
      }
    }
  );


  // ====================================
  // DELETE CHALLENGE
  // DELETE /api/courses/:courseId/challenges/:challengeId
  // ====================================

  router.delete(
    "/:courseId/challenges/:challengeId",
    async (req, res) => {
      try {
        if (!(await checkCourse(req, res))) return;

        const challenge = await findChallenge(req);

        if (!challenge) {
          return res.status(404).json({
            message: "Challenge not found or access denied.",
          });
        }

        // Delete associated student achievements first.
        await ChallengeProgress.deleteMany({
          challengeId: challenge._id,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
        });

        // Delete the challenge itself.
        await Challenge.deleteOne({
          _id: challenge._id,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
        });

        return res.json({
          message:
            "Challenge and its achievements deleted successfully.",
        });
      } catch (error) {
        console.error("Delete challenge error:", error);

        return res.status(500).json({
          message: "Unable to delete challenge.",
        });
      }
    }
  );






  // ====================================
  // GET ALL PROGRESS FOR A CHALLENGE
  // GET /api/courses/:courseId/challenges/:challengeId/progress
  // ====================================

  router.get(
    "/:courseId/challenges/:challengeId/progress",
    async (req, res) => {
      try {
        if (!(await checkCourse(req, res))) return;

        const challenge = await findChallenge(req);

        if (!challenge) {
          return res.status(404).json({
            message: "Challenge not found.",
          });
        }

        const progress = await ChallengeProgress.find({
          challengeId: challenge._id,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
        })
          .sort({ completedAt: -1 })
          .lean();

        return res.json(progress);
      } catch (error) {
        console.error("Get challenge progress error:", error);

        return res.status(500).json({
          message: "Unable to fetch progress.",
        });
      }
    }
  );

  // ====================================
  // RECORD A COMPLETED TASK
  // POST /api/courses/:courseId/challenges/:challengeId/progress
  // ====================================

  router.post(
    "/:courseId/challenges/:challengeId/progress",
    async (req, res) => {
      try {
        if (!(await checkCourse(req, res))) return;

        const challenge = await findChallenge(req);

        if (!challenge) {
          return res.status(404).json({
            message: "Challenge not found.",
          });
        }

        const {
          studentId,
          taskTitle,
          details = "",
        } = req.body;

        if (
          (typeof studentId !== "string" &&
            typeof studentId !== "number") ||
          !String(studentId).trim() ||
          typeof taskTitle !== "string" ||
          !taskTitle.trim() ||
          taskTitle.length > 150 ||
          typeof details !== "string" ||
          details.length > 1000
        ) {
          return res.status(400).json({
            message: "Invalid progress information.",
          });
        }

        const enrollment = await checkEnrollment(
          req.params.courseId,
          studentId
        );

        if (!enrollment) {
          return res.status(400).json({
            message: "Student is not enrolled in this course.",
          });
        }

        const today = new Date().toISOString().slice(0, 10);

        if (today < challenge.startDate) {
          return res.status(400).json({
            message: "This challenge has not started yet.",
          });
        }

        if (today > challenge.endDate) {
          return res.status(400).json({
            message: "This challenge has already ended.",
          });
        }

        // Prevent duplicate task titles for the same student.
        const normalizedTitle = taskTitle.trim();

        const existingTasks = await ChallengeProgress.find({
          challengeId: challenge._id,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
          studentId: String(studentId),
        }).select("taskTitle");

        const isDuplicate = existingTasks.some(
          (task) =>
            task.taskTitle.trim().toLowerCase() ===
            normalizedTitle.toLowerCase()
        );

        if (isDuplicate) {
          return res.status(409).json({
            message:
              "This task has already been recorded for this student.",
          });
        }


        const completedCount =
          await ChallengeProgress.countDocuments({
            challengeId: challenge._id,
            studentId: String(studentId),
          });

        if (completedCount >= challenge.targetTasks) {
          return res.status(409).json({
            message: "Student has already completed this challenge.",
          });
        }

        const progress = await ChallengeProgress.create({
          challengeId: challenge._id,
          courseId: req.params.courseId,
          teacherId: req.teacherId,
          studentId: String(studentId),
          taskTitle: taskTitle.trim(),
          details: details.trim(),
        });

        const newCount = completedCount + 1;

        return res.status(201).json({
          message: "Completed task recorded successfully.",
          progress,
          completedTasks: newCount,
          targetTasks: challenge.targetTasks,
          percentage: Math.round(
            (newCount / challenge.targetTasks) * 100
          ),
          badgeEarned: newCount >= challenge.targetTasks,
        });
      } catch (error) {
        console.error("Save challenge progress error:", error);

        return res.status(500).json({
          message: "Unable to save progress.",
        });
      }
    }
  );

  return router;
};
