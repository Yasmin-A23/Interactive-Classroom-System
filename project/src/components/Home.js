import { Link } from "react-router-dom";
import React from "react";

function Home() {
  return (
    <div className="home-theme">

      <div className="home-container">

        {/* HERO CARD */}
        <div className="hero-card">
          <h1>Alternative Classroom</h1>

          <p>
            A modern platform that combines chat, courses, and assessments in one
            place.
          </p>

          <Link to="/Courses">
            <button className="home-btn">Get Started</button>
          </Link>
        </div>

        {/* FEATURES */}
        <div className="features">

          <div className="feature-card">
            <h3>Courses</h3>
            <p>Access all your learning materials.</p>
          </div>

          <div className="feature-card">
            <h3>Chat</h3>
            <p>Talk with classmates and teachers.</p>
          </div>

          <div className="feature-card">
            <h3>Calendar</h3>
            <p>Track assignments and exams.</p>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Home;