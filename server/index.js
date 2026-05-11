require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Student = require('./models/Student'); 
const Teacher = require('./models/Teacher');

const app = express();
app.use(express.json());
app.use(cors());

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
app.get("/", (req, res) => res.send("Server is Running"));

// Student Login Route
app.post("/api/login-student", async (req, res) => {
  const { studentId, fullName } = req.body;
  try {
    const db = mongoose.connection.db;
    const student = await db.collection('studentInfos').findOne({ 
      $or: [
        { studentId: studentId },
        { studentId: parseInt(studentId) }
      ]
    });

    if (student) {
      res.status(200).json({ user: student });
    } else {
      res.status(404).json({ message: "Student not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Teacher Login Route
app.post("/api/login-teacher", async (req, res) => {
  const { teacherId } = req.body;
  try {
    const teacher = await Teacher.findOne({ teacherId: teacherId });
    if (teacher) {
      res.status(200).json({ user: teacher });
    } else {
      res.status(404).json({ message: "Teacher not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// --- CALENDAR LOGIC ---
const CalendarSchema = new mongoose.Schema({
    title: String,
    start: Date,
    end: Date,
    color: String,
    userName: String 
});

const CalendarEvent = mongoose.model("CalendarEvent", CalendarSchema);

app.get("/api/get-events/:userName", async (req, res) => {
    try {
        const events = await CalendarEvent.find({ userName: req.params.userName });
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ message: "Error fetching events" });
    }
});

app.post("/api/add-event", async (req, res) => {
    try {
        const { title, start, end, color, userName } = req.body;
        const newEvent = new CalendarEvent({ title, start, end, color, userName });
        await newEvent.save();
        res.status(201).json(newEvent);
    } catch (error) {
        res.status(500).json({ message: "Error saving event" });
    }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));