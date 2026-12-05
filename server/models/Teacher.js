const mongoose = require("mongoose");

// const verifyTeacher = (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader?.startsWith("Bearer ")) {
//     return res.status(401).json({
//       message: "Authentication required"
//     });
//   }

//   const token = authHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(
//       token,
//       process.env.JWT_SECRET,
//       { algorithms: ["HS256"] }
//     );

//     if (decoded.role !== "teacher" || !decoded.teacherId) {
//       return res.status(403).json({
//         message: "Teacher access required"
//       });
//     }

//     req.teacherId = decoded.teacherId;
//     next();

//   } catch (error) {
//     return res.status(401).json({
//       message: "Invalid or expired token"
//     });
//   }
// };


const TeacherSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },

  teacherId: { 
    type: String, 
    required: true, 
    unique: true 
  },

  course: { 
    type: String, 
    required: true 
  },

  password: { 
    type: String, 
    required: true 
  },

  profilePic: {
    type: String,
    default: ""
  }
});

module.exports = mongoose.model(
  "Teacher",
  TeacherSchema,
  "teacherInfos"
);