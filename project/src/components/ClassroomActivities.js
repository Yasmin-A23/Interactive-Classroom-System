import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import ClassroomHeader from "./ClassroomHeader";
import "./ClassroomActivities.css";

const QUESTIONS = [
  "Explain today's concept using only 3 sentences.",
  "Explain today's concept as if you're teaching it to a 10-year-old.",
  "Describe today's concept using only 3 keywords.",
  "Give a real-life example of today's concept.",
  "Explain today's concept without using its name.",
  "Draw or describe a simple diagram that explains today's concept.",
  "Give one thing that is true and one thing that is false about today's concept.",
  "Create a simple example that demonstrates today's concept.",
  "Explain today's concept using an analogy.",
  "What would happen if today's concept did not exist?",
  "Find one connection between today's concept and something you learned before.",
  "Explain today's concept in 30 seconds.",
  "Turn today's concept into a short story.",
  "Give the class a challenge related to today's concept.",
  "Create a question that tests whether someone really understands today's concept.",
  "Give one common mistake someone might make about today's concept.",
  "Compare today's concept with another concept you know.",
  "Use today's concept to solve a simple real-world problem.",
  "Explain today's concept using an everyday object.",
  "Summarize today's concept in exactly 5 words.",
  "Act out or demonstrate today's concept without speaking.",
  "Give the class a 'What would happen if...?' question about today's concept.",
  "Create a multiple-choice question about today's concept.",
  "Give one surprising fact or idea related to today's concept.",
  "Convince the class that today's concept is important.",
  "Find something in the real world that uses today's concept.",
  "Explain today's concept, but you cannot use technical words.",
  "Give a 20-second elevator pitch for today's concept.",
  "Turn today's concept into a mini quiz for your classmates.",
  "Teach today's concept using only an example—no definition allowed."
];

const STUDENTS_STORAGE_KEY = "interactive-classroom-students";
const PARTICIPATION_STORAGE_KEY = "interactive-classroom-participation";

function loadStudents() {
  try {
    const saved = localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((name) => typeof name === "string" && name.trim())
      : [];
  } catch {
    return [];
  }
}

function loadParticipation() {
  try {
    const saved = localStorage.getItem(PARTICIPATION_STORAGE_KEY);
    if (!saved) return {};

    const parsed = JSON.parse(saved);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function ClassroomActivities() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [students, setStudents] = useState(loadStudents);
  const [fileName, setFileName] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [question, setQuestion] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [participation, setParticipation] = useState(loadParticipation);

  useEffect(() => {
    localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(PARTICIPATION_STORAGE_KEY, JSON.stringify(participation));
  }, [participation]);

  const totalStars = useMemo(
    () => Object.values(participation).reduce((sum, value) => sum + value, 0),
    [participation]
  );

  const handleStudentFileUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploadError("");

    const reader = new FileReader();

    reader.onload = (loadEvent) => {
      try {
        const data = new Uint8Array(loadEvent.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        if (!workbook.SheetNames.length) {
          throw new Error("No worksheet found.");
        }

        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(firstSheet, {
          header: 1,
          defval: "",
          blankrows: false,
        });

        const names = rows
          .map((row) => (Array.isArray(row) ? row[0] : ""))
          .map((name) => String(name ?? "").trim())
          .filter(Boolean);

        // Allow a normal Excel heading such as "Name" or "Student Name".
        const cleanedNames =
          names.length > 0 &&
          /^(student\s*)?name$/i.test(names[0])
            ? names.slice(1)
            : names;

        // Remove duplicates while preserving the Excel order.
        const uniqueNames = [...new Set(cleanedNames)];

        if (uniqueNames.length === 0) {
          throw new Error("No student names were found in the first column.");
        }

        setStudents(uniqueNames);
        setFileName(file.name);

        // Keep participation only for students that still exist in the new class list.
        setParticipation((current) =>
          Object.fromEntries(
            uniqueNames
              .filter((name) => Object.prototype.hasOwnProperty.call(current, name))
              .map((name) => [name, current[name]])
          )
        );
      } catch (error) {
        setUploadError(
          error.message || "Unable to read the Excel file. Please check the first column."
        );
      }
    };

    reader.onerror = () => {
      setUploadError("Unable to read the selected file.");
    };

    reader.readAsArrayBuffer(file);

    // Allows the same file to be selected again after replacing the class list.
    event.target.value = "";
  };

  const clearClassList = () => {
    if (students.length === 0) return;

    if (window.confirm("Remove the current class list?")) {
      setStudents([]);
      setFileName("");
      setParticipation({});
    }
  };

  const generateQuestion = () => {
    if (isRolling) return;

    setIsRolling(true);

    setTimeout(() => {
      setQuestion((currentQuestion) => {
        const available = QUESTIONS.filter((item) => item !== currentQuestion);
        return available[Math.floor(Math.random() * available.length)];
      });
      setIsRolling(false);
    }, 650);
  };

  const changeParticipation = (student, amount) => {
    setParticipation((current) => {
      const nextValue = Math.max(0, (current[student] || 0) + amount);
      return { ...current, [student]: nextValue };
    });
  };

  const resetParticipation = () => {
    if (window.confirm("Reset all participation stars for this class?")) {
      setParticipation({});
    }
  };

  return (
    <div className="classroom-activities-page">
      <ClassroomHeader />

      <div className="activities-background-grid" />
      <div className="activities-glow activities-glow-left" />
      <div className="activities-glow activities-glow-right" />

      <main className="activities-main">
        <section className="activities-hero">
          <div>
            <span className="activities-kicker">INTERACTIVE CLASSROOM TOOLS</span>
            <h1>
              Class <span>Activities</span>
            </h1>
            <p>
              Add a little interaction to your lesson with random questions
              and a simple participation reward system.
            </p>
          </div>

          <button
            type="button"
            className="activities-back-button"
            onClick={() => navigate("/classroom")}
          >
            ← Back to Classroom
          </button>
        </section>

        <section className="activities-grid">
          {/* RANDOM QUESTION */}
          <article className="activity-card question-card">
            <div className="activity-card-header">
              <div>
                <span className="activity-label">01 / QUICK GAME</span>
                <h2>Random Question</h2>
              </div>

              <span className="activity-status">NO DATABASE</span>
            </div>

            <div className="question-display">
              {question ? (
                <>
                  <span className="question-overline">YOUR QUESTION</span>
                  <p className="question-text">{question}</p>
                </>
              ) : (
                <>
                  <span className="question-overline">READY?</span>
                  <p className="question-placeholder">
                    Roll the dice to generate a question for the class.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              className={`dice-button ${isRolling ? "rolling" : ""}`}
              onClick={generateQuestion}
              disabled={isRolling}
              aria-label="Generate random question"
            >
              <span className="dice-face">⚄</span>
              <span>{isRolling ? "ROLLING..." : "ROLL THE DICE"}</span>
            </button>

            <div className="question-footer">
              <span>{QUESTIONS.length} questions available</span>
              <span>Stored in code</span>
            </div>
          </article>

          {/* PARTICIPATION TRACKER */}
          <article className="activity-card participation-card">
            <div className="activity-card-header">
              <div>
                <span className="activity-label">02 / CLASS ENGAGEMENT</span>
                <h2>Participation Tracker</h2>
              </div>

              <div className="total-stars">
                <span>★</span>
                <strong>{totalStars}</strong>
                <small>TOTAL</small>
              </div>
            </div>

            {/* EXCEL CLASS LIST UPLOAD */}
            <div className="student-upload-panel">
              <div className="student-upload-copy">
                <span className="student-upload-label">CLASS LIST</span>
                <strong>
                  {students.length > 0
                    ? `${students.length} students loaded`
                    : "Upload your student list"}
                </strong>
                <small>
                  Excel (.xlsx or .xls) · Student names must be in the first column
                </small>
                {fileName && (
                  <span className="student-upload-file">✓ {fileName}</span>
                )}
              </div>

              <div className="student-upload-actions">
                <label className="student-upload-button">
                  <span>{students.length > 0 ? "Replace List" : "Upload Excel"}</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleStudentFileUpload}
                    hidden
                  />
                </label>

                {students.length > 0 && (
                  <button
                    type="button"
                    className="student-clear-button"
                    onClick={clearClassList}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {uploadError && (
              <div className="student-upload-error" role="alert">
                {uploadError}
              </div>
            )}

            <div className="tracker-list">
              {students.length === 0 ? (
                <div className="tracker-empty-state">
                  <span>NO STUDENTS LOADED</span>
                  <p>
                    Upload an Excel class list above and the student names will
                    appear here automatically.
                  </p>
                </div>
              ) : (
                students.map((student, index) => {
                  const stars = participation[student] || 0;

                  return (
                    <div className="tracker-row" key={student}>
                      <div className="tracker-student">
                        <span className="tracker-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{student}</span>
                      </div>

                      <div className="tracker-score">
                        <div className="star-list" aria-label={`${stars} stars`}>
                          {stars === 0 ? (
                            <span className="empty-stars">No stars yet</span>
                          ) : (
                            Array.from({ length: stars }, (_, starIndex) => (
                              <span className="participation-star" key={starIndex}>
                                ★
                              </span>
                            ))
                          )}
                        </div>

                        <span className="star-count">{stars}</span>

                        <div className="tracker-actions">
                          <button
                            type="button"
                            onClick={() => changeParticipation(student, -1)}
                            disabled={stars === 0}
                            aria-label={`Remove one star from ${student}`}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="add-star-button"
                            onClick={() => changeParticipation(student, 1)}
                            aria-label={`Add one star to ${student}`}
                          >
                            +1
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="tracker-footer">
              <span>
                {students.length > 0
                  ? "Changes are saved automatically on this device."
                  : "Your uploaded list stays on this device only."}
              </span>
              {students.length > 0 && (
                <button type="button" onClick={resetParticipation}>
                  Reset All
                </button>
              )}
            </div>
          </article>
        </section>

<section className="activities-escape-section">
  <div className="activities-escape-content">
    <span className="activities-kicker">
      INTERACTIVE LEARNING
    </span>

    <h2>Escape Room</h2>

    <p>
      Create interactive learning missions with questions,
      clues, timed challenges, and multiple levels.
    </p>

    <button
      type="button"
      className="activities-escape-button"
      onClick={() => {
        const courseId =
          sessionStorage.getItem("selectedCourseId");

        if (!courseId) {
          window.alert(
            "Please select a course before opening Escape Room."
          );
          navigate("/courses");
          return;
        }

        navigate("/escape-room", {
          state: { courseId }
        });
      }}
    >
      Open Escape Room →
    </button>
  </div>
</section>


      </main>
    </div>
  );
}

export default ClassroomActivities;
