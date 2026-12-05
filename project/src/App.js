import React, { useRef, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";

import ClassroomHeader from "./components/ClassroomHeader";
import LectureScreen from "./components/LectureScrean";
import LoginSelection from "./components/LoginSelection";
import StudentLogin from "./components/StudentLogin";
import TeacherLogin from "./components/TeacherLogin";
import Courses from "./components/Courses";
import CalendarPage from "./components/Calender";
import SpinWheel from "./components/SpinWheel";
import Profile from "./components/Profile";
import HomeLanding from "./components/HomeLanding";
import AttendanceTracking from "./components/AttendanceTracking";
import StudentGrowthTracker from "./components/StudentGrowthTracker";
import Brainstorming from "./components/Brainstorming";
import ClassroomActivities from "./components/ClassroomActivities";
import FocusTimer from "./components/FocusTimer";
import "bootstrap/dist/css/bootstrap.min.css";
import ChallengeHub from "./components/ChallengeHub";
import EscapeRoom from "./components/EscapeRoom";
import ClassroomPulse from "./pages/ClassroomPulse/ClassroomPulse";
import NotFound from "./components/NotFound";






function App() {
  const lectureScreenRef = useRef();

  return (
    <div className="app-container">
      <Routes>

        <Route path="/" element={<HomeLanding />} />

        <Route path="/login" element={<LoginSelection />} />

        <Route
          path="/login/student"
          element={<StudentLogin />}
        />

        <Route
          path="/login/teacher"
          element={<TeacherLogin />}
        />

        <Route
          path="/courses"
          element={<Courses />}
        />

        <Route
          path="/calendar"
          element={<CalendarPage />}
        />

        <Route
          path="/wheel"
          element={<SpinWheel />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
        path="/attendance"
        element={<AttendanceTracking />}
        />
        <Route path="/focus-timer" element={<FocusTimer />} />

        <Route
  path="/student-growth"
  element={<StudentGrowthTracker />}
/>



        <Route
  path="/brainstorming"
  element={<Brainstorming />}
/>

<Route
  path="/activities"
  element={<ClassroomActivities />}
/>


        {/* =========================
            CLASSROOM
           ========================= */}

        <Route
          path="/classroom"
          element={
            <div className="classroom-wrapper">

              <ClassroomHeader />

              <ClassroomMainLayout
                lectureScreenRef={lectureScreenRef}
              />

            </div>
          }
        />


        {/* =========================
            CLASSROOM CALENDAR
           ========================= */}

        <Route
          path="/classroom/calendar"
          element={
            <div className="classroom-wrapper">

              <ClassroomHeader />

              <CalendarPage />

            </div>
          }

        />

              <Route
  path="/challenge-hub"
  element={<ChallengeHub />}
/>
<Route
  path="/escape-room"
  element={<EscapeRoom />}
/>
<Route
  path="/classroom-pulse"
  element={<ClassroomPulse />}
/>
<Route path="*" element={<NotFound />} />



      </Routes>




    </div>
  );
}



/* =========================================================
   CLASSROOM MAIN LAYOUT
   ========================================================= */

function ClassroomMainLayout({ lectureScreenRef }) {

  const navigate = useNavigate();

  const [isHandRaised, setIsHandRaised] = useState(false);

  const [showQuestion, setShowQuestion] = useState(false);


  /* =========================
     RAISE HAND
     ========================= */

  const handleRaiseHand = () => {

    setIsHandRaised(true);

    setTimeout(() => {
      setIsHandRaised(false);
    }, 3000);

  };


  /* =========================
     ASK QUESTION
     ========================= */

  const handleAskQuestion = () => {

    setShowQuestion(true);

    setTimeout(() => {
      setShowQuestion(false);
    }, 4000);

  };


  /* =========================
     UPLOAD
     ========================= */

  const handleUploadClick = () => {

    if (lectureScreenRef.current) {
      lectureScreenRef.current.triggerUpload();
    }

  };


  return (

    <main className="classroom-main">

      {/* Decorative background */}
      <div className="classroom-grid-bg"></div>

      <div className="classroom-glow classroom-glow-left"></div>

      <div className="classroom-glow classroom-glow-right"></div>


      {/* =====================================================
          INTRO
         ===================================================== */}

      <section className="classroom-intro">

        <span className="classroom-eyebrow">
          INTERACTIVE LEARNING ENVIRONMENT
        </span>

        <h1>
          Knowledge connects
          <span> people.</span>
        </h1>

        <p>
          Present, collaborate and interact with your classroom
          in one focused digital workspace.
        </p>

      </section>



      {/* =====================================================
          LECTURE SCREEN
         ===================================================== */}

      <section className="classroom-screen-area">

        <LectureScreen
          ref={lectureScreenRef}
          isHandRaised={isHandRaised}
          showQuestion={showQuestion}
        />

      </section>



      {/* =====================================================
          CLASSROOM CONTROLS
         ===================================================== */}

      <section className="classroom-controls">

        {/* RAISE HAND */}

        <button
          className="classroom-control-btn"
          onClick={handleRaiseHand}
        >

          <span className="control-icon">

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10" />
              <path d="M10 10V4.5a1.5 1.5 0 0 1 3 0V10" />
              <path d="M13 10V5.5a1.5 1.5 0 0 1 3 0V11" />
              <path d="M16 11V8a1.5 1.5 0 0 1 3 0v5c0 5-3 8-7 8h-1c-2.3 0-4.2-1.1-5.5-3L3 14.5a1.6 1.6 0 0 1 2.4-2.1L7 14" />
            </svg>

          </span>

          <span className="control-text">
            Raise Hand
          </span>

        </button>



        {/* ASK QUESTION */}

        <button
          className="classroom-control-btn"
          onClick={handleAskQuestion}
        >

          <span className="control-icon">

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9.8 9a2.4 2.4 0 0 1 4.6 1c0 1.8-2.4 2.1-2.4 3.8" />
              <path d="M12 17h.01" />
            </svg>

          </span>

          <span className="control-text">
            Ask Question
          </span>

        </button>




        {/* BRAINSTORMING */}

<button
  className="classroom-control-btn"
  onClick={() => navigate("/brainstorming")}
>
  <span className="control-icon">

    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M8.5 14.5C7 13.4 6 11.6 6 9.5a6 6 0 0 1 12 0c0 2.1-1 3.9-2.5 5-1 .7-1.5 1.5-1.5 2.5h-4c0-1-.5-1.8-1.5-2.5Z" />
      <path d="M12 2V1" />
      <path d="M4.9 4.9 4 4" />
      <path d="M19.1 4.9 20 4" />
      <path d="M3 10H2" />
      <path d="M22 10h-1" />
    </svg>

  </span>

  <span className="control-text">
    Brainstorming
  </span>
</button>



        




        {/* NAME WHEEL */}
<button
  className="classroom-control-btn"
  onClick={() =>
    navigate("/wheel", {
      state: {
        courseId: sessionStorage.getItem("selectedCourseId")
      }
    })
  }
>
          <span className="control-icon">

            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
            >

              <circle
                cx="12"
                cy="12"
                r="8"
              />

              <path d="M12 4v8l5 3" />

              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />

            </svg>

          </span>

          <span className="control-text">
            Name Wheel
          </span>

        </button>
        
{/* FOCUS TIMER */}

<button
  className="classroom-control-btn focus-timer-control"
  onClick={() => navigate("/focus-timer")}
  title="Focus Timer"
>
  <span className="control-icon">
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l3 2" />
      <path d="M9 2h6" />
      <path d="M12 2v3" />
      <path d="m18 6 2-2" />
    </svg>
  </span>

  <span className="control-text">
    Focus Timer
  </span>
</button>
{/* LIVE CLASSROOM PULSE */}

<button
  type="button"
  className="classroom-control-btn"
  title="Live Classroom Pulse"
  onClick={() => {
    const courseId =
      sessionStorage.getItem("selectedCourseId");

    if (!courseId) {
      alert("Please select a course first.");
      navigate("/courses");
      return;
    }

    navigate("/classroom-pulse", {
      state: { courseId }
    });
  }}
>
  <span className="control-icon">
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M2 12h4l3-8 6 16 3-8h4" />
    </svg>
  </span>

  <span className="control-text">
    Classroom Pulse
  </span>
</button>



      </section>



      {/* =====================================================
          SYSTEM STATUS
         ===================================================== */}

      <div className="classroom-system-status">

        <span className="system-line"></span>

        <span className="system-dot"></span>

        <span className="system-text">
          CLASSROOM SYSTEM ONLINE
        </span>

        <span className="system-line"></span>

      </div>

    </main>

  );

}


export default App;