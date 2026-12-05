import React from 'react';
import { useNavigate } from 'react-router-dom';

function LoginSelection() {
  const navigate = useNavigate();

  return (
    <div className="login-page-bg teacher-bg">
      <div className="login-card selection-card">
        {/* BIGGER HERO ICON */}
        <div className="selection-hero-icon">🏫</div>
        
        <h2 className="selection-title">Welcome to Alternative Classroom</h2>
        <p className="login-subtitle">Please select your role to continue</p>
        
        <div className="selection-button-group">
          <button className="login-submit btn-purple" onClick={() => navigate('/login/student')}>
            I am a Student
          </button>
          <button className="login-submit btn-cyan" onClick={() => navigate('/login/teacher')}>
            I am a Teacher
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginSelection;