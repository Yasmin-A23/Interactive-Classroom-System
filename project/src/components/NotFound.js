
import React from "react";
import { useNavigate } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  const navigate = useNavigate();

  const isLoggedIn = Boolean(
    sessionStorage.getItem("teacherToken")
  );

  return (
    <div className="classive-404-page">

      <div className="classive-404-orbit orbit-one"></div>
      <div className="classive-404-orbit orbit-two"></div>

      <div className="classive-404-content">

        <span className="classive-404-brand">
          CLASSIVE
        </span>

        <h1>404</h1>

        <span className="classive-404-label">
          LOST IN THE CLASSROOM?
        </span>

        <h2>Page Not Found</h2>

        <p>
          The page you're looking for doesn't exist
          or may have been moved.
          Let's get you back on track.
        </p>

        <button
          type="button"
          onClick={() =>
            navigate(isLoggedIn ? "/courses" : "/", {
              replace: true
            })
          }
        >
          ← {isLoggedIn ? "Back to Courses" : "Back to Home"}
        </button>

        <div className="classive-404-footer">
          CLASSIVE • INTERACTIVE LEARNING
        </div>

      </div>

    </div>
  );
}

export default NotFound;
