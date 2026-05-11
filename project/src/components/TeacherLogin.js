import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { loginTeacher } from "../Store/UserSlice";

const teacherSchema = yup.object().shape({
  fullName: yup.string().required("Full name is required"),
  teacherId: yup.string().required("Teacher ID is required"),
  course: yup.string().required("Please select a course"),
});

function TeacherLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.users.user);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(teacherSchema),
  });

  const onSubmit = (data) => {
    dispatch(loginTeacher({ teacherId: data.teacherId, name: data.fullName, course: data.course }));
  };

  useEffect(() => {
    if (user) navigate('/classroom');
  }, [user, navigate]);

  return (
    <div className="login-page-bg teacher-bg">
      <div className="login-card">
        <button className="back-link" onClick={() => navigate('/')}>← Back</button>
        <div className="login-header-icon blue-grad">🎓</div>
        <h2 className="login-title blue-text">Student Login</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="form-container">
          <div className="input-group">
            <label>👤 Full Name</label>
            <input type="text" {...register("fullName")} placeholder="Enter your full name" />
            <p className="error-msg">{errors.fullName?.message}</p>
          </div>
          
          <div className="input-group">
            <label>🪪 Student ID</label>
            <input type="text" {...register("teacherId")} placeholder="Enter your teacher ID" />
            <p className="error-msg">{errors.teacherId?.message}</p>
          </div>

          <div className="input-group">
            <label>📖 Course</label>
            <select className="login-select" {...register("course")}>
              <option value="">Select a course</option>
              <option value="FullStack">FullStack development</option>
              <option value="Web">Web Development</option>
            </select>
            <p className="error-msg">{errors.course?.message}</p>
          </div>

          <button type="submit" className="login-submit btn-cyan">Login</button>
        </form>
      </div>
    </div>
  );
}
export default TeacherLogin;