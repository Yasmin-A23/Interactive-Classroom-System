const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Student = require('./models/Student'); 
const Teacher = require('./models/Teacher');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const StudentGrowth = require("./models/StudentGrowth");
const createChallengeRoutes = require("./routes/challengeRoutes");
const createEscapeRoomRoutes = require("./routes/escapeRoomRoutes");
const createAiRoutes = require("./routes/aiRoutes");
const createPulseRoutes = require("./routes/pulseRoutes");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin"
    },
    strictTransportSecurity: false
  })
);
app.use(express.json());
app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
  ]
}));

//

const verifyTeacher = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    if (decoded.role !== "teacher" || !decoded.teacherId) {
      return res.status(403).json({
        message: "Teacher access required"
      });
    }

    req.teacherId = decoded.teacherId;
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

//

const DB_URL = process.env.DB_URL;
const PORT = process.env.PORT || 5000; // نستخدم القيمة من .env أو 5000 كافتراضي

mongoose.connect(DB_URL)
  .then(async () => {
    console.log("✅ Connected to FullStack_Project Database");
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log("Found collections:", collections.map(c => c.name));
  })
  .catch((err) => console.log("❌ MongoDB Connection Error: ", err));

// المسارات (Routes)
app.get("/", (req, res) => res.send("CLASSIVE NEW BACKEND 2026"));


// Student Login - Temporarily Disabled
app.post("/api/login-student", (req, res) => {
  return res.status(403).json({
    message: "Student login is not available in the current version."
  });
});
//
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    message: "Too many login attempts. Please try again later."
  }
});

// Teacher Login Route

app.post("/api/login-teacher", loginLimiter, async (req, res) => {
  
  try {
    const { teacherId, password } = req.body;

    if (
  typeof teacherId !== "string" ||
  typeof password !== "string" ||
  !teacherId.trim() ||
  !password.trim()
) {
  return res.status(400).json({
    message: "Valid Teacher ID and password are required"
  });
}

    const teacher = await Teacher.findOne({ teacherId });

    if (!teacher) {
      return res.status(401).json({
        message: "Invalid Teacher ID or password"
      });
    }
// Verify password using bcrypt only
const isValidPassword = await bcrypt.compare(
  password,
  teacher.password
);

    if (!isValidPassword) {
      return res.status(401).json({
        message: "Invalid Teacher ID or password"
      });
    }

   

    // Generate JWT token
    const token = jwt.sign(
      {
        teacherId: teacher.teacherId,
        role: "teacher"
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    // Never return the password to React
    res.status(200).json({
      user: {
        _id: teacher._id,
        name: teacher.name,
        teacherId: teacher.teacherId,
        course: teacher.course,
        profilePic: teacher.profilePic
      },
      token
    });

  } catch (error) {
    console.error("Teacher login error:", error);

    res.status(500).json({
      message: "Server Error"
    });
  }
});

// --- CALENDAR LOGIC ---
const CalendarSchema = new mongoose.Schema({
  title: String,
  start: Date,
  end: Date,
  color: String,
  userName: String,
  teacherId: String
});

const CalendarEvent = mongoose.model(
  "CalendarEvent",
  CalendarSchema
);

// Get authenticated teacher's events
app.get("/api/get-events", verifyTeacher, async (req, res) => {
  try {
    const events = await CalendarEvent.find({
      teacherId: req.teacherId
    });

    res.status(200).json(events);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching events"
    });
  }
});

// Add event for authenticated teacher
app.post("/api/add-event", verifyTeacher, async (req, res) => {
  try {
    const { title, start, end, color } = req.body;

    const allowedColors = [
      "green", "blue", "red", "yellow", "cyan"
    ];

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 200 ||
      typeof start !== "string" ||
      typeof end !== "string" ||
      !allowedColors.includes(color)
    ) {
      return res.status(400).json({
        message: "Invalid event data"
      });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return res.status(400).json({
        message: "Invalid event dates"
      });
    }

    const teacher = await Teacher.findOne({
      teacherId: req.teacherId
    }).select("name");

    if (!teacher) {
      return res.status(403).json({
        message: "Teacher not found"
      });
    }

    const newEvent = new CalendarEvent({
      title: title.trim(),
      start: startDate,
      end: endDate,
      color,
      userName: teacher.name,
      teacherId: req.teacherId
    });

    await newEvent.save();

    res.status(201).json(newEvent);

  } catch (error) {
    res.status(500).json({
      message: "Error saving event"
    });
  }
});


/* =====================================
   GET TEACHER COURSES
===================================== */
app.get(
  "/api/teacher-courses/:teacherId",
  verifyTeacher,
  async (req, res) => {
    try {
      if (req.params.teacherId !== req.teacherId) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      const courses = await Course.find({
        teacherId: req.teacherId
      }).select("courseId title description progress icon accent");

      res.status(200).json(courses);

    } catch (error) {
      console.error("Error fetching courses:", error);

      res.status(500).json({
        message: "Unable to fetch teacher courses"
      });
    }
  }
);

/* =====================================
   GET STUDENTS ENROLLED IN A COURSE
===================================== */

app.get(
  "/api/courses/:courseId/students",
  verifyTeacher,
  async (req, res) => {
    try {
      const { courseId } = req.params;

      // Verify that the course belongs to this teacher
      const course = await Course.findOne({
        courseId,
        teacherId: req.teacherId
      });

      if (!course) {
        return res.status(404).json({
          message: "Course not found"
        });
      }

      // Find active enrollments for this course
      const enrollments = await mongoose.connection.db
        .collection("enrollments")
        .find({
          courseId,
          status: "active"
        })
        .toArray();

      const studentIds = enrollments.map(
        (enrollment) => String(enrollment.studentId)
      );

      // Fetch students without their passwords
      const students = await Student.find({
        $or: [
          { studentId: { $in: studentIds } },
          {
            studentId: {
              $in: studentIds
                .filter((id) => /^\d+$/.test(id))
                .map(Number)
            }
          }
        ]
      }).select("name studentId -_id");

      res.status(200).json(students);

    } catch (error) {
      console.error("Error fetching course students:", error);

      res.status(500).json({
        message: "Unable to fetch students"
      });
    }
  }
);


/* =====================================
   SUBMIT COURSE ATTENDANCE
===================================== */

app.post(
  "/api/courses/:courseId/attendance",
  verifyTeacher,
  async (req, res) => {
    try {
      const { courseId } = req.params;
      const { dateKey, students } = req.body;

      // Check that the course belongs to the logged-in teacher
      const course = await Course.findOne({
        courseId,
        teacherId: req.teacherId
      });

      if (!course) {
        return res.status(404).json({
          message: "Course not found or access denied"
        });
      }

      // Validate the submitted date and student list
      if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) ||
        !Array.isArray(students) ||
        students.length === 0
      ) {
        return res.status(400).json({
          message: "Invalid attendance data"
        });
      }

      // Get the students enrolled in this course
      const enrollments = await mongoose.connection.db
        .collection("enrollments")
        .find({ courseId, status: "active" })
        .toArray();

      const enrolledIds = new Set(
        enrollments.map((item) => String(item.studentId))
      );

      // Check that all submitted students are enrolled
      const validStudents = students.every(
        (student) =>
          student &&
          enrolledIds.has(String(student.studentId)) &&
          typeof student.name === "string" &&
          student.name.trim().length > 0 &&
          typeof student.absent === "boolean"
      );

      const submittedIds = students.map(
        (student) => String(student.studentId)
      );

      if (
        !validStudents ||
        new Set(submittedIds).size !== submittedIds.length
      ) {
        return res.status(400).json({
          message: "Invalid or duplicate students in attendance"
        });
      }

      // Prevent duplicate submissions for the same day
      const existingRecord = await Attendance.findOne({
        courseId,
        dateKey
      });

      if (existingRecord) {
        return res.status(409).json({
          message: "Attendance already submitted for this date"
        });
      }

      // Save attendance to MongoDB
      const attendance = await Attendance.create({
        courseId,
        teacherId: req.teacherId,
        dateKey,
        students: students.map((student) => ({
          studentId: String(student.studentId),
          name: student.name.trim(),
          absent: student.absent
        }))
      });

      return res.status(201).json({
        message: "Attendance saved successfully",
        attendance
      });

    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: "Attendance already submitted for this date"
        });
      }

      console.error("Error saving attendance:", error);

      return res.status(500).json({
        message: "Unable to save attendance"
      });
    }
  }
);


/* =====================================
   GET COURSE ATTENDANCE HISTORY
===================================== */

app.get(
  "/api/courses/:courseId/attendance",
  verifyTeacher,
  async (req, res) => {
    try {
      const { courseId } = req.params;

      // Verify that the course belongs to this teacher
      const course = await Course.findOne({
        courseId,
        teacherId: req.teacherId
      });

      if (!course) {
        return res.status(404).json({
          message: "Course not found or access denied"
        });
      }

      // Fetch attendance records, newest first
      const records = await Attendance.find({
        courseId,
        teacherId: req.teacherId
      })
        .sort({ dateKey: -1 })
        .lean();

      return res.status(200).json(records);

    } catch (error) {
      console.error("Error fetching attendance history:", error);

      return res.status(500).json({
        message: "Unable to fetch attendance history"
      });
    }
  }
);


/* ==========================================
   STUDENT GROWTH TRACKER - SAVE EVALUATION
   ========================================== */

app.post(
  "/api/courses/:courseId/student-growth",
  verifyTeacher,
  async (req, res) => {
    try {
      const courseId = req.params.courseId;
      const teacherId = req.teacherId;

      const { studentId, scores, notes } = req.body;

      // Check that the course belongs to this teacher
      const course = await Course.findOne({
        courseId,
        teacherId,
      });

      if (!course) {
        return res.status(403).json({
          message: "You are not authorized to access this course.",
        });
      }

      // Validate student ID
      if (!studentId || typeof studentId !== "string") {
        return res.status(400).json({
          message: "Valid student ID is required.",
        });
      }

      
      // Check that the student is enrolled in this course
      const enrollment = await mongoose.connection.db
        .collection("enrollments")
        .findOne({
          courseId,
          status: "active",
          $or: [
            { studentId: String(studentId) },
            ...( /^\d+$/.test(studentId)
              ? [{ studentId: Number(studentId) }]
              : [] ),
          ],
        });

      if (!enrollment) {
        return res.status(400).json({
          message: "Student is not enrolled in this course.",
        });
      }


      // Validate the five skill scores
      const requiredSkills = [
        "Participation",
        "Problem Solving",
        "Teamwork",
        "Communication",
        "Critical Thinking",
      ];

      if (
        !scores ||
        typeof scores !== "object" ||
        Array.isArray(scores)
      ) {
        return res.status(400).json({
          message: "Evaluation scores are required.",
        });
      }

      for (const skill of requiredSkills) {
        const value = scores[skill];

        if (
          typeof value !== "number" ||
          !Number.isInteger(value) ||
          value < 1 ||
          value > 5
        ) {
          return res.status(400).json({
            message: `Invalid score for ${skill}. Use 1 to 5.`,
          });
        }
      }

      if (
        notes !== undefined &&
        (typeof notes !== "string" || notes.length > 2000)
      ) {
        return res.status(400).json({
          message: "Notes must be text up to 2000 characters.",
        });
      }

      // Save a new evaluation record
      const evaluation = await StudentGrowth.create({
        courseId,
        teacherId,
        studentId,
        scores,
        notes: notes || "",
      });

      return res.status(201).json({
        message: "Student evaluation saved successfully.",
        evaluation,
      });
    } catch (error) {
      console.error("Student Growth POST error:", error);

      return res.status(500).json({
        message: "Unable to save student evaluation.",
      });
    }
  }
);


/* ==========================================
   STUDENT GROWTH TRACKER - EVALUATION HISTORY
   ========================================== */

app.get(
  "/api/courses/:courseId/student-growth/:studentId",
  verifyTeacher,
  async (req, res) => {
    try {
      const { courseId, studentId } = req.params;
      const teacherId = req.teacherId;

      // Verify that the course belongs to this teacher
      const course = await Course.findOne({
        courseId,
        teacherId,
      });

      if (!course) {
        return res.status(403).json({
          message: "You are not authorized to access this course.",
        });
      }

      // Verify that the student is enrolled in this course
      const enrollment = await mongoose.connection.db
        .collection("enrollments")
        .findOne({
          courseId,
          status: "active",
          $or: [
            { studentId: String(studentId) },
            ...(/^\d+$/.test(studentId)
              ? [{ studentId: Number(studentId) }]
              : []),
          ],
        });

      if (!enrollment) {
        return res.status(404).json({
          message: "Student is not enrolled in this course.",
        });
      }

      // Get this student's previous evaluations
      const evaluations = await StudentGrowth.find({
        courseId,
        teacherId,
        studentId: String(studentId),
      })
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json(evaluations);

    } catch (error) {
      console.error("Student Growth GET error:", error);

      return res.status(500).json({
        message: "Unable to fetch student evaluations.",
      });
    }
  }
);
/* =====================================
   CHALLENGE HUB API
===================================== */

app.use(
  "/api/courses",
  createChallengeRoutes(verifyTeacher)
);
/* =====================================
   ESCAPE ROOM API
===================================== */

app.use(
  "/api/courses",
  createEscapeRoomRoutes(verifyTeacher)
);

app.use(
  "/api/escape-room",
  createAiRoutes(verifyTeacher)
);

app.use("/api/courses", createPulseRoutes(verifyTeacher));



app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));