
require("dotenv").config({
  path: require("path").join(__dirname, ".env")
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Teacher = require("./models/Teacher");
const Student = require("./models/Student");
const Course = require("./models/Course");

// New demo teachers
const teachers = [
  {
    name: "Dr. Sara Al-Balushi",
    teacherId: "T1002",
    course: "Artificial Intelligence",
    profilePic: ""
  },
  {
    name: "Dr. Omar Al-Rawahi",
    teacherId: "T1003",
    course: "Computer Science",
    profilePic: ""
  }
];

// New courses
const courses = [
  {
    courseId: "SOFTWAREENG",
    title: "Software Engineering",
    teacherId: "T1001",
    description: "Explore software design and development.",
    progress: 0,
    icon: "SE",
    accent: "purple"
  },
  {
    courseId: "WEBDEV",
    title: "Web Development",
    teacherId: "T1001",
    description: "Design and develop modern websites.",
    progress: 0,
    icon: "</>",
    accent: "cyan"
  },
  {
    courseId: "ML",
    title: "Machine Learning",
    teacherId: "T1002",
    description: "Build intelligent predictive models.",
    progress: 0,
    icon: "ML",
    accent: "purple"
  },
  {
    courseId: "AI",
    title: "Artificial Intelligence",
    teacherId: "T1002",
    description: "Explore intelligent systems and algorithms.",
    progress: 0,
    icon: "AI",
    accent: "cyan"
  },
  {
    courseId: "DATASCIENCE",
    title: "Data Science",
    teacherId: "T1002",
    description: "Analyze and visualize real-world data.",
    progress: 0,
    icon: "DS",
    accent: "green"
  },
  {
    courseId: "PROGRAMMING",
    title: "Introduction to Programming",
    teacherId: "T1003",
    description: "Learn fundamental programming concepts.",
    progress: 0,
    icon: "{ }",
    accent: "cyan"
  },
  {
    courseId: "DBMS",
    title: "Database Management Systems",
    teacherId: "T1003",
    description: "Design and manage database systems.",
    progress: 0,
    icon: "DB",
    accent: "purple"
  },
  {
    courseId: "SECURITY",
    title: "Information Security",
    teacherId: "T1003",
    description: "Understand cybersecurity and data protection.",
    progress: 0,
    icon: "IS",
    accent: "green"
  }
];

// 27 new demo students
const studentNames = [
  "Ahmed Al-Harthy",
  "Fatma Al-Balushi",
  "Mohammed Al-Rawahi",
  "Noor Al-Hinai",
  "Ali Al-Maawali",
  "Maryam Al-Lawati",
  "Khalid Al-Amri",
  "Huda Al-Shukaili",
  "Omar Al-Kindi",
  "Sara Al-Abri",
  "Yousef Al-Saadi",
  "Reem Al-Habsi",
  "Hassan Al-Raisi",
  "Aisha Al-Farsi",
  "Abdullah Al-Nabhani",
  "Lina Al-Zadjali",
  "Salim Al-Busaidi",
  "Amal Al-Mahrouqi",
  "Ibrahim Al-Shibli",
  "Maha Al-Yahyai",
  "Hamza Al-Azri",
  "Zainab Al-Hosni",
  "Sultan Al-Mamari",
  "Rania Al-Siyabi",
  "Mustafa Al-Rashdi",
  "Dana Al-Ghafri",
  "Nasser Al-Wahaibi"
];

async function seedDemoData() {
  try {
    if (!process.env.DB_URL || !process.env.DEMO_PASSWORD) {
      throw new Error("Missing DB_URL or DEMO_PASSWORD");
    }

    await mongoose.connect(process.env.DB_URL);

    if (mongoose.connection.name !== "FullStack_Project") {
      throw new Error("Incorrect database selected");
    }

    console.log("Connected to database");

    // Verify existing teacher and course
    const existingTeacher = await Teacher.findOne({
      teacherId: "T1001"
    });

    const existingCourse = await Course.findOne({
      courseId: "FULLSTACK",
      teacherId: "T1001"
    });

    if (!existingTeacher || !existingCourse) {
      throw new Error("Existing teacher or course not found");
    }

    // Check for conflicting teacher and course IDs
    for (const teacher of teachers) {
      const existing = await Teacher.findOne({
        teacherId: teacher.teacherId
      });

      if (existing && existing.name !== teacher.name) {
        throw new Error(`Teacher ID conflict: ${teacher.teacherId}`);
      }
    }

    for (const course of courses) {
      const existing = await Course.findOne({
        courseId: course.courseId
      });

      if (existing && (
        existing.teacherId !== course.teacherId ||
        existing.title !== course.title
      )) {
        throw new Error(`Course ID conflict: ${course.courseId}`);
      }
    }

    const students = studentNames.map((name, index) => ({
      name,
      studentId: `S${2001 + index}`
    }));

    for (const student of students) {
      const existing = await Student.findOne({
        studentId: student.studentId
      });

      if (existing && existing.name !== student.name) {
        throw new Error(`Student ID conflict: ${student.studentId}`);
      }
    }

    // 1. Insert teachers with hashed passwords
    for (const teacher of teachers) {
      const password = await bcrypt.hash(
        process.env.DEMO_PASSWORD, 12
      );

      await Teacher.updateOne(
        { teacherId: teacher.teacherId },
        { $setOnInsert: { ...teacher, password } },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Teachers ready");

    // 2. Insert courses
    for (const course of courses) {
      await Course.updateOne(
        { courseId: course.courseId },
        { $setOnInsert: course },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Courses ready");

    // 3. Insert students
    for (const student of students) {
      const password = await bcrypt.hash(
        process.env.DEMO_PASSWORD, 12
      );

      await Student.updateOne(
        { studentId: student.studentId },
        { $setOnInsert: { ...student, password } },
        { upsert: true }
      );
    }

    console.log("Students ready");

    // 4. Create course enrollments
    const enrollments =
      mongoose.connection.db.collection("enrollments");

    const allCourseIds = [
      "FULLSTACK",
      ...courses.map(course => course.courseId)
    ];

    for (let i = 0; i < allCourseIds.length; i++) {
      const courseId = allCourseIds[i];

      // Keep the 3 existing FULLSTACK students
      const numberOfStudents = i === 0 ? 7 : 10;

      for (let j = 0; j < numberOfStudents; j++) {
        const student = students[
          (i * 3 + j) % students.length
        ];

        await enrollments.updateOne(
          {
            courseId,
            studentId: student.studentId
          },
          {
            $setOnInsert: {
              courseId,
              studentId: student.studentId,
              status: "active"
            }
          },
          { upsert: true }
        );
      }
    }

    console.log("Enrollments ready");

    // 5. Display final database counts
    console.table({
      Teachers: await Teacher.countDocuments(),
      Courses: await Course.countDocuments(),
      Students: await Student.countDocuments(),
      Enrollments: await enrollments.countDocuments()
    });

    console.log("Demo data setup completed successfully!");

  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDemoData();
