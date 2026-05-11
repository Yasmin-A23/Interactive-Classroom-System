import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { loginStudent } from "../Store/UserSlice";

const schema = yup.object().shape({
  fullName: yup.string().required("Full name is required"),
  studentId: yup.string().required("Student ID is required"),
});

function StudentLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.users.user);
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

const onSubmit = (data) => {
  console.log("Form submitted with:", data); // Check if this prints
  dispatch(loginStudent({ studentId: data.studentId, fullName: data.fullName }))
    .then((result) => {
       if (result.error) {
         alert("Login failed: " + result.error.message);
       } else {
         console.log("Success! Data received:", result.payload);
       }
    });
};

useEffect(() => {
  if (user) {
    navigate('/courses');
  }
}, [user, navigate]);

  return (
    <div className="login-page-bg student-bg">
      <div className="login-card">
        <button className="back-link" onClick={() => navigate('/')}>← Back</button>
        <div className="login-header-icon pink-grad">👤</div>
        <h2 className="login-title pink-text">Teacher Login</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} className="form-container">
          <div className="input-group">
            <label>👤 Full Name</label>
            <input type="text" {...register("fullName")} placeholder="Enter your full name" />
            <p className="error-msg">{errors.fullName?.message}</p>
          </div>
          
          <div className="input-group">
            <label>🪪 Teacher ID</label>
            <input type="text" {...register("studentId")} placeholder="Enter your student ID" />
            <p className="error-msg">{errors.studentId?.message}</p>
          </div>

          <button type="submit" className="login-submit btn-pink">Login</button>
        </form>
      </div>
    </div>
  );
}
export default StudentLogin;