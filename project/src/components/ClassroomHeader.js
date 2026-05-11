import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function ClassroomHeader() {
  const location = useLocation();
  const navigate = useNavigate();

  // Helper function to check if a link is active for styling
  const isActive = (path) => location.pathname === path;

  // Handle external link clicks
  const openExternal = (url) => {
    window.open(`https://${url}`, "_blank", "noopener,noreferrer");
  };

  return (
    <header className="app-header">
      {/* LEFT: BRANDING */}
      <div className="header-left">
        <div className="brand-wrapper">
          <span className="brand-icon">{"<>"}</span>
          <h2 className="logo">Interactive Classroom</h2>
        </div>
      </div>

      {/* RIGHT: NAVIGATION ACTIONS */}
      <div className="header-actions">
        
        {/* Redirects to Courses.js via the /courses route */}
        <Link to="/courses" className="nav-link">
          <button className={`header-btn ${isActive("/courses") ? "active" : ""}`}>
            <span className="btn-icon">🏠</span> Home
          </button>
        </Link>

        <Link to="/profile" className="nav-link">
        <button className="header-btn">
          <span className="btn-icon">👤</span> Profile
        </button>
        </Link>

        {/* Redirects to LoginSelection.js via the / route */}
        <Link to="/" className="nav-link">
          <button className="header-btn">
            <span className="btn-icon">🚪</span> Logout
          </button>
        </Link>

        {/* External link to Moodle */}
        <button 
          className="header-btn" 
          onClick={() => openExternal("moodle-suhar.utas.edu.om")}
        >
          <span className="btn-icon">📚</span> Moodle
        </button>
        
        {/* External link to CIMS */}
        <button 
          className="header-btn" 
          onClick={() => openExternal("cims.utas.edu.om/tcms/faces/login.jsf")}
        >
          <span className="btn-icon">🏛️</span> CIMS
        </button>
      </div>
    </header>
  );
}

export default ClassroomHeader;