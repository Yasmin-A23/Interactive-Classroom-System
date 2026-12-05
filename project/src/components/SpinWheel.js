import React, { useState, useRef, useEffect } from "react";

import ClassroomHeader from "./ClassroomHeader";
import axios from "axios";
import { useLocation } from "react-router-dom";

const SPIN_SOUND_FILE = "spin.mp4";

/* Colors matched with the rest of the website */
const colors = [
  "#22d3ee",
  "#8b5cf6",
  "#3b82f6",
  "#6366f1",
  "#06b6d4",
  "#a78bfa",
  "#2563eb",
  "#0891b2",
];
export default function SpinWheel() {
  const location = useLocation();

  const courseId =
    location.state?.courseId ||
    sessionStorage.getItem("selectedCourseId");

  const [students, setStudents] = useState([]);
  const [angle, setAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  const intervalRef = useRef(null);
  const spinAudio = useRef(null);

useEffect(() => {
  if (!courseId) {
    setStudents([]);
    return;
  }

  let cancelled = false;

  const fetchStudents = async () => {
    try {
      const token = sessionStorage.getItem("teacherToken");

      const response = await axios.get(
        `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/students`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!cancelled) {
        const studentNames = response.data.map(
          (student) => student.name
        );

        setStudents(studentNames);
        setAngle(0);
        setWinner(null);
        setShowPopup(false);
      }
    } catch (error) {
      console.error("Error fetching students:", error);

      if (!cancelled) {
        setStudents([]);
      }
    }
  };

  fetchStudents();

  return () => {
    cancelled = true;
  };
}, [courseId]);



  useEffect(() => {
    spinAudio.current = new Audio(SPIN_SOUND_FILE);

    return () => {
      if (spinAudio.current) {
        spinAudio.current.pause();
        spinAudio.current.currentTime = 0;
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const deg = students.length ? 360 / students.length : 0;

  const startSpin = () => {
    if (isSpinning || students.length === 0) return;

    setIsSpinning(true);
    setWinner(null);
    setShowPopup(false);

    if (spinAudio.current) {
      spinAudio.current.currentTime = 0;
      spinAudio.current.loop = true;

      spinAudio.current
        .play()
        .catch((error) =>
          console.log("Audio failed:", error)
        );
    }

    intervalRef.current = setInterval(() => {
      setAngle((previousAngle) => previousAngle + 15);
    }, 30);
  };

  const stopSpin = () => {
    if (!isSpinning) return;

    setIsSpinning(false);

    clearInterval(intervalRef.current);

    const extra =
      Math.floor(Math.random() * 360) + 1440;

    const finalAngle = angle + extra;

    setAngle(finalAngle);

    const normalized = finalAngle % 360;

    const actualPointerAngle =
      (360 - normalized + 270) % 360;

    const index =
      Math.floor(actualPointerAngle / deg) %
      students.length;

    setTimeout(() => {
      setWinner(students[index]);
      setShowPopup(true);

      if (spinAudio.current) {
        spinAudio.current.pause();
        spinAudio.current.currentTime = 0;
      }
    }, 3200);
  };

  return (
    <div className="app-container">
      <ClassroomHeader />

      <main className="wheel-page">

        {/* Background */}
        <div className="wheel-background-grid"></div>
        <div className="wheel-glow wheel-glow-one"></div>
        <div className="wheel-glow wheel-glow-two"></div>

        <div className="wheel-main">

          {/* ================= HERO ================= */}

          <section className="wheel-hero">
            <span className="wheel-kicker">
              INTERACTIVE CLASSROOM TOOL
            </span>

            <h1>
              Student Selection
              <span> Wheel.</span>
            </h1>

            <p>
              <p>
  Randomly select a student from your course
  with one interactive spin.
</p>
            </p>
          </section>

          {/* ================= WORKSPACE ================= */}

          <section className="wheel-workspace">

            {/* LEFT SIDE */}
            <div className="wheel-panel">

              <div className="wheel-panel-top">

                <div>
                  <span className="wheel-small-label">
                    RANDOM SELECTION
                  </span>

                  <h2>Spin the wheel</h2>
                </div>

                <span className="wheel-student-count">
                  {students.length
                    .toString()
                    .padStart(2, "0")}{" "}
                  STUDENTS
                </span>

              </div>

{/* Students loaded automatically from MongoDB */}
<div className="wheel-upload-area">
  <p>
    Students are automatically loaded from the selected course.
  </p>
</div>


              
              {/* ================= WHEEL ================= */}

              <div className="wheel-stage">

                <div className="wheel-pointer"></div>

                <div
                  className={`student-wheel ${
                    students.length === 0
                      ? "wheel-empty"
                      : ""
                  }`}
                  style={{
                    background:
                      students.length > 0
                        ? `conic-gradient(
                            ${students
                              .map(
                                (_, i) =>
                                  `${
                                    colors[
                                      i % colors.length
                                    ]
                                  } ${
                                    i * deg
                                  }deg ${
                                    (i + 1) * deg
                                  }deg`
                              )
                              .join(",")}
                          )`
                        : undefined,

                    transform: `rotate(${angle}deg)`,

                    transition: isSpinning
                      ? "none"
                      : "transform 3s cubic-bezier(0.15, 0, 0.15, 1)",
                  }}
                >
                  {students.map((name, i) => (
                    <div
                      className="wheel-name"
                      key={i}
                      style={{
                        transform: `rotate(${
                          i * deg + deg / 2
                        }deg)`,
                      }}
                    >
                      <span
                        style={{
                          fontSize:
                            students.length > 15
                              ? "9px"
                              : "11px",
                        }}
                      >
                        {name}
                      </span>
                    </div>
                  ))}

                  <div className="wheel-center">
                    <span></span>
                  </div>
                </div>

                {students.length === 0 && (
                  <div className="wheel-empty-message">
                    <span>NO DATA</span>
                    <p><p>No students enrolled in this course</p></p>
                  </div>
                )}

              </div>

              {/* ================= CONTROLS ================= */}

              <div className="wheel-controls">

                <button
                  className="wheel-spin-button"
                  onClick={startSpin}
                  disabled={
                    isSpinning ||
                    students.length === 0
                  }
                >
                  SPIN WHEEL
                </button>

                <button
                  className="wheel-stop-button"
                  onClick={stopSpin}
                  disabled={!isSpinning}
                >
                  STOP
                </button>

              </div>
            </div>

            {/* ================= STUDENT LIST ================= */}

            <aside className="wheel-students-panel">

              <div className="wheel-list-header">

                <div>
                  <span className="wheel-small-label">
                    CLASS LIST
                  </span>

                  <h2>Students</h2>
                </div>

                <span className="wheel-list-count">
                  {students.length
                    .toString()
                    .padStart(2, "0")}
                </span>

              </div>

              <div className="wheel-list-divider"></div>

              <div className="wheel-student-list">

                {students.length === 0 ? (

                  <div className="wheel-list-empty">
                    <span>EMPTY LIST</span>
<p>
  Students enrolled in this course
  will appear here automatically.
</p>
                  </div>

                ) : (

                  students.map((student, index) => (

                    <div
                      className="wheel-student-row"
                      key={index}
                    >
                      <span className="wheel-student-number">
                        {(index + 1)
                          .toString()
                          .padStart(2, "0")}
                      </span>

                      <span className="wheel-student-name">
                        {student}
                      </span>
                    </div>

                  ))

                )}

              </div>

              {students.length > 0 && (
                <div className="wheel-list-footer">
                  <span>TOTAL STUDENTS</span>

                  <strong>
                    {students.length
                      .toString()
                      .padStart(2, "0")}
                  </strong>
                </div>
              )}

            </aside>

          </section>
        </div>

        {/* ================= WINNER MODAL ================= */}

        {showPopup && (

          <div
            className="wheel-overlay"
            onClick={() => setShowPopup(false)}
          >

            <div
              className="wheel-winner-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <span className="winner-kicker">
                SELECTED STUDENT
              </span>

              <div className="winner-line"></div>

              <h2>{winner}</h2>

              <p>
                Random selection complete
              </p>

              <button
                onClick={() => setShowPopup(false)}
              >
                CLOSE
              </button>

            </div>

          </div>

        )}

      </main>
    </div>
  );
}