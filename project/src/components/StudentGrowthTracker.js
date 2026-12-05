
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import ClassroomHeader from "./ClassroomHeader";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import "./StudentGrowthTracker.css";

const SKILLS = [
  "Participation",
  "Problem Solving",
  "Teamwork",
  "Communication",
  "Critical Thinking",
];

const COLORS = [
  "#8065d1",
  "#15a9bc",
  "#f0a34c",
  "#37a888",
  "#e77994",
];

const DEFAULT_SCORES = {
  Participation: 3,
  "Problem Solving": 3,
  Teamwork: 3,
  Communication: 3,
  "Critical Thinking": 3,
};

function StudentGrowthTracker() {
  const location = useLocation();

  const courseId =
    location.state?.courseId ||
    sessionStorage.getItem("selectedCourseId");

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [scores, setScores] = useState({ ...DEFAULT_SCORES });
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [evaluations, setEvaluations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const historyRequestRef = useRef(0);

  // Fetch enrolled students from MongoDB
  useEffect(() => {
    let active = true;

    if (!courseId) {
      setLoading(false);
      setStudents([]);
      return;
    }

    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const token = sessionStorage.getItem("teacherToken");

        const response = await axios.get(
          `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/students`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (active) {
          setStudents(response.data);
        }
      } catch (err) {
        console.error("Error fetching students:", err);

        if (active) {
          setError("Unable to load students.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchStudents();

    return () => {
      active = false;
    };
  }, [courseId]);

  // Fetch evaluation history
  const fetchEvaluationHistory = async (studentId) => {
    if (!studentId || !courseId) return;

    const requestId = ++historyRequestRef.current;

    try {
      setHistoryLoading(true);
      setHistoryError("");

      const token = sessionStorage.getItem("teacherToken");

      const response = await axios.get(
        `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/student-growth/${encodeURIComponent(studentId)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (requestId === historyRequestRef.current) {
        setEvaluations(response.data);
      }
    } catch (err) {
      console.error("Error fetching evaluation history:", err);

      if (requestId === historyRequestRef.current) {
        setHistoryError("Unable to load evaluation history.");
      }
    } finally {
      if (requestId === historyRequestRef.current) {
        setHistoryLoading(false);
      }
    }
  };

  // Select a student
  const selectStudent = (student) => {
    if (saving) return;

    setSelectedStudent(student);
    setEvaluations([]);
    setScores({ ...DEFAULT_SCORES });
    setNotes("");
    setSaveMessage("");
    setSaveError("");

    fetchEvaluationHistory(student.studentId);
  };

  // Save evaluation to MongoDB
  const handleSaveEvaluation = async () => {
    if (!selectedStudent || !courseId || saving) return;

    try {
      setSaving(true);
      setSaveMessage("");
      setSaveError("");

      const token = sessionStorage.getItem("teacherToken");

      if (!token) {
        setSaveError("Please log in as a teacher.");
        return;
      }

      const response = await axios.post(
        `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/student-growth`,
        {
          studentId: String(selectedStudent.studentId),
          scores,
          notes,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSaveMessage(
        response.data.message ||
        "Evaluation saved successfully."
      );

      await fetchEvaluationHistory(selectedStudent.studentId);
    } catch (err) {
      console.error("Error saving evaluation:", err);

      setSaveError(
        err.response?.data?.message ||
        "Unable to save evaluation."
      );
    } finally {
      setSaving(false);
    }
  };

  // Prepare chart data from oldest to newest
  const chartData = [...evaluations]
    .reverse()
    .map((evaluation, index) => ({
      evaluation: `Eval ${index + 1}`,
      ...Object.fromEntries(
        SKILLS.map((skill) => [
          skill,
          evaluation.scores?.[skill] ?? null,
        ])
      ),
    }));

  // Calculate latest average score
  const latest = evaluations[0];

  const average = latest
    ? (
        SKILLS.reduce(
          (total, skill) =>
            total + (latest.scores?.[skill] || 0),
          0
        ) / SKILLS.length
      ).toFixed(1)
    : "—";

  return (
    <div className="sgt-page">
      <ClassroomHeader />

      <main className="sgt-shell">

        {/* Page Header */}
        <header className="sgt-hero">
          <div>
            <span className="sgt-eyebrow">
              CLASSIVE · TEACHER WORKSPACE
            </span>

            <h1>Student Growth Tracker</h1>

            <p>
              Recognize progress, evaluate skills,
              and help every learner grow.
            </p>
          </div>

          <span className="sgt-course">
            Course
            <strong>{courseId || "Not selected"}</strong>
          </span>
        </header>

        {/* Dashboard Statistics */}
        <section
          className="sgt-stats"
          aria-label="Dashboard overview"
        >
          <div className="sgt-stat">
            <span>Enrolled students</span>
            <strong>{students.length}</strong>
            <small>In this course</small>
          </div>

          <div className="sgt-stat">
            <span>Skills tracked</span>
            <strong>{SKILLS.length}</strong>
            <small>Across each evaluation</small>
          </div>

          <div className="sgt-stat">
            <span>Student evaluations</span>
            <strong>
              {selectedStudent ? evaluations.length : "—"}
            </strong>
            <small>For selected student</small>
          </div>

          <div className="sgt-stat">
            <span>Latest average</span>
            <strong>
              {average}
              {latest ? <em> / 5</em> : null}
            </strong>
            <small>For selected student</small>
          </div>
        </section>

        <div className="sgt-layout">

          {/* Student Sidebar */}
          <aside className="sgt-panel sgt-sidebar">
            <div className="sgt-panel-heading">
              <h2>Students</h2>

              <span className="sgt-count">
                {students.length}
              </span>
            </div>

            <p className="sgt-muted">
              Choose a student to review their growth.
            </p>

            {loading ? (
              <p className="sgt-muted">
                Loading students...
              </p>
            ) : error ? (
              <p className="sgt-error" role="alert">
                {error}
              </p>
            ) : students.length === 0 ? (
              <p className="sgt-muted">
                No students enrolled in this course.
              </p>
            ) : (
              <div className="sgt-student-list">
                {students.map((student) => {
                  const active =
                    String(selectedStudent?.studentId) ===
                    String(student.studentId);

                  return (
                    <button
                      key={student.studentId}
                      type="button"
                      disabled={saving}
                      className={`sgt-student ${
                        active ? "sgt-student-active" : ""
                      }`}
                      onClick={() => selectStudent(student)}
                      aria-pressed={active}
                    >
                      <span className="sgt-avatar">
                        {(student.name || "S")
                          .slice(0, 1)
                          .toUpperCase()}
                      </span>

                      <span className="sgt-student-info">
                        <strong>{student.name}</strong>
                        <small>
                          ID: {student.studentId}
                        </small>
                      </span>

                      <span className="sgt-student-arrow">
                        {active ? "✓" : "›"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          <div className="sgt-main-content">

            {!selectedStudent ? (
              <section className="sgt-panel sgt-empty">
                <div className="sgt-empty-icon">✦</div>

                <h2>Every step forward matters.</h2>

                <p>
                  Select a student from the list to start
                  evaluating their progress.
                </p>
              </section>
            ) : (
              <>

                {/* Selected Student Profile */}
                <section className="sgt-panel sgt-profile">
                  <div className="sgt-avatar sgt-avatar-large">
                    {(selectedStudent.name || "S")
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>

                  <div>
                    <span className="sgt-eyebrow">
                      STUDENT PROFILE
                    </span>

                    <h2>{selectedStudent.name}</h2>

                    <p>ID: {selectedStudent.studentId}</p>
                  </div>

                  <span className="sgt-profile-tag">
                    Growth overview
                  </span>
                </section>

                {/* Evaluation Form */}
                <section className="sgt-panel sgt-evaluation">
                  <div className="sgt-panel-heading">
                    <div>
                      <h2>Skill Evaluation</h2>

                      <p className="sgt-muted">
                        Rate each skill from 1 to 5.
                      </p>
                    </div>

                    <span className="sgt-pill">
                      New evaluation
                    </span>
                  </div>

                  <div className="sgt-skills">
                    {SKILLS.map((skill, index) => (
                      <div
                        className="sgt-skill"
                        key={skill}
                      >
                        <div className="sgt-skill-heading">
                          <label htmlFor={`sgt-${index}`}>
                            {skill}
                          </label>

                          <strong>
                            {scores[skill]}
                            <small> / 5</small>
                          </strong>
                        </div>

                        <input
                          id={`sgt-${index}`}
                          type="range"
                          min="1"
                          max="5"
                          step="1"
                          value={scores[skill]}
                          style={{
                            accentColor: COLORS[index],
                          }}
                          onChange={(event) =>
                            setScores((previous) => ({
                              ...previous,
                              [skill]: Number(
                                event.target.value
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>

                  <label
                    className="sgt-notes-label"
                    htmlFor="sgt-notes"
                  >
                    Teacher Notes
                  </label>

                  <textarea
                    id="sgt-notes"
                    value={notes}
                    maxLength={2000}
                    rows={4}
                    placeholder="Write your observations, achievements, or next steps..."
                    onChange={(event) =>
                      setNotes(event.target.value)
                    }
                  />

                  <div className="sgt-form-footer">
                    <span className="sgt-muted">
                      Your evaluation will be saved
                      to this student's history.
                    </span>

                    <button
                      className="sgt-save"
                      type="button"
                      disabled={saving}
                      onClick={handleSaveEvaluation}
                    >
                      {saving
                        ? "Saving..."
                        : "Save Evaluation"}
                    </button>
                  </div>

                  {saveMessage && (
                    <p
                      className="sgt-success"
                      role="status"
                    >
                      ✓ {saveMessage}
                    </p>
                  )}

                  {saveError && (
                    <p
                      className="sgt-error"
                      role="alert"
                    >
                      {saveError}
                    </p>
                  )}
                </section>

                {/* Growth Chart */}
                <section className="sgt-panel sgt-chart-panel">
                  <div className="sgt-panel-heading">
                    <div>
                      <h2>Growth Over Time</h2>

                      <p className="sgt-muted">
                        Skill scores across saved evaluations.
                      </p>
                    </div>

                    <span className="sgt-pill">
                      Progress chart
                    </span>
                  </div>

                  {historyLoading ? (
                    <p className="sgt-muted">
                      Loading growth data...
                    </p>
                  ) : historyError ? (
                    <p
                      className="sgt-error"
                      role="alert"
                    >
                      {historyError}
                    </p>
                  ) : evaluations.length === 0 ? (
                    <p className="sgt-muted">
                      Save the first evaluation to see
                      growth over time.
                    </p>
                  ) : (
                    <div className="sgt-chart-wrap">
                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >
                        <LineChart
                          data={chartData}
                          margin={{
                            top: 10,
                            right: 15,
                            left: -18,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            stroke="#eceaf4"
                            strokeDasharray="4 4"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="evaluation"
                            tick={{
                              fill: "#7a7890",
                              fontSize: 12,
                            }}
                          />

                          <YAxis
                            domain={[0, 5]}
                            ticks={[1, 2, 3, 4, 5]}
                            tick={{
                              fill: "#7a7890",
                              fontSize: 12,
                            }}
                          />

                          <Tooltip />

                          <Legend
                            wrapperStyle={{
                              fontSize: 12,
                            }}
                          />

                          {SKILLS.map((skill, index) => (
                            <Line
                              key={skill}
                              type="monotone"
                              dataKey={skill}
                              stroke={COLORS[index]}
                              strokeWidth={2.5}
                              dot={{ r: 4 }}
                              activeDot={{ r: 6 }}
                              connectNulls
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </section>

                {/* Evaluation History */}
                <section className="sgt-panel sgt-history">
                  <div className="sgt-panel-heading">
                    <div>
                      <h2>Evaluation History</h2>

                      <p className="sgt-muted">
                        A record of previous evaluations,
                        newest first.
                      </p>
                    </div>

                    <span className="sgt-count">
                      {evaluations.length}
                    </span>
                  </div>

                  {historyLoading ? (
                    <p className="sgt-muted">
                      Loading evaluation history...
                    </p>
                  ) : historyError ? (
                    <p
                      className="sgt-error"
                      role="alert"
                    >
                      {historyError}
                    </p>
                  ) : evaluations.length === 0 ? (
                    <p className="sgt-muted">
                      No previous evaluations for this student.
                    </p>
                  ) : (
                    <div className="sgt-history-list">
                      {evaluations.map((evaluation, index) => (
                        <article
                          className="sgt-history-card"
                          key={evaluation._id}
                        >
                          <div className="sgt-history-head">
                            <div>
                              <span className="sgt-history-number">
                                Evaluation{" "}
                                {evaluations.length - index}
                              </span>

                              <h3>
                                {new Date(
                                  evaluation.createdAt
                                ).toLocaleString()}
                              </h3>
                            </div>

                            {index === 0 && (
                              <span className="sgt-pill">
                                Latest
                              </span>
                            )}
                          </div>

                          <div className="sgt-history-scores">
                            {SKILLS.map((skill) => (
                              <div key={skill}>
                                <span>{skill}</span>

                                <strong>
                                  {evaluation.scores?.[skill] ??
                                    "—"}
                                  /5
                                </strong>
                              </div>
                            ))}
                          </div>

                          <div className="sgt-history-notes">
                            <strong>Teacher Notes</strong>

                            <p>
                              {evaluation.notes ||
                                "No notes added."}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default StudentGrowthTracker;
