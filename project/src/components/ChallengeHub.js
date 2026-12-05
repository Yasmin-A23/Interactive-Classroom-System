
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import ClassroomHeader from "./ClassroomHeader";
import "./ChallengeHub.css";

const API = "http://127.0.0.1:5001";

const CATEGORIES = [
  { value: "Reading", icon: "📚", label: "Reading", color: "reading" },
  { value: "Coding", icon: "💻", label: "Coding", color: "coding" },
  { value: "Science", icon: "🔬", label: "Science", color: "science" },
  { value: "Creative", icon: "🎨", label: "Creative", color: "creative" },
  { value: "Custom", icon: "✨", label: "Custom", color: "custom" },
];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Reading",
  targetTasks: 3,
  startDate: "",
  endDate: "",
};

const localDateKey = () => {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

const getStatus = (challenge) => {
  const today = localDateKey();
  if (today < challenge.startDate) return "Upcoming";
  if (today > challenge.endDate) return "Ended";
  return "Active";
};

const getCategory = (value) =>
  CATEGORIES.find((item) => item.value === value) ||
  CATEGORIES[4];

function ChallengeHub() {
  const location = useLocation();
  const courseId =
    location.state?.courseId ||
    sessionStorage.getItem("selectedCourseId");

  const [students, setStudents] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [progress, setProgress] = useState([]);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDetails, setTaskDetails] = useState("");

  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("challenges");

const [editingChallengeId, setEditingChallengeId] = useState(null);
const [deletingChallengeId, setDeletingChallengeId] = useState(null);
const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);


  const headers = () => ({
    Authorization: `Bearer ${
      sessionStorage.getItem("teacherToken") || ""
    }`,
  });

  const courseUrl = `/api/courses/${encodeURIComponent(courseId)}`;

  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!courseId) {
        setError("Please select a course first.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [studentsResponse, challengesResponse] =
          await Promise.all([
            axios.get(`${API}${courseUrl}/students`, {
              headers: headers(),
            }),
            axios.get(`${API}${courseUrl}/challenges`, {
              headers: headers(),
            }),
          ]);

        if (!active) return;

        setStudents(studentsResponse.data);
        setChallenges(challengesResponse.data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load Challenge Hub."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [courseId]);

  async function selectChallenge(challenge) {
    setSelectedChallenge(challenge);
    setSelectedStudentId("");
    setProgress([]);
    setTaskTitle("");
    setTaskDetails("");
    setMessage("");
    setError("");
    setProgressLoading(true);
    setActiveTab("details");

    try {
      const response = await axios.get(
        `${API}${courseUrl}/challenges/${challenge._id}/progress`,
        { headers: headers() }
      );

      setProgress(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load challenge progress."
      );
    } finally {
      setProgressLoading(false);
    }
  }

function startEditing(challenge) {
  setEditingChallengeId(challenge._id);

  setForm({
    title: challenge.title,
    description: challenge.description || "",
    category: challenge.category,
    targetTasks: challenge.targetTasks,
    startDate: challenge.startDate,
    endDate: challenge.endDate,
  });

  setMessage("");
  setError("");
  setActiveTab("create");
}

function cancelEditing() {
  setEditingChallengeId(null);
  setForm({ ...EMPTY_FORM });
  setActiveTab("challenges");
}



async function createChallenge(event) {
  event.preventDefault();
  if (creating) return;

  try {
    setCreating(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      targetTasks: Number(form.targetTasks),
    };

    if (editingChallengeId) {
      const response = await axios.put(
        `${API}${courseUrl}/challenges/${editingChallengeId}`,
        payload,
        { headers: headers() }
      );

      setChallenges((previous) =>
        previous.map((challenge) =>
          challenge._id === editingChallengeId
            ? response.data.challenge
            : challenge
        )
      );

      setSelectedChallenge((previous) =>
        previous?._id === editingChallengeId
          ? response.data.challenge
          : previous
      );

      setMessage("Challenge updated successfully!");
    } else {
      const response = await axios.post(
        `${API}${courseUrl}/challenges`,
        payload,
        { headers: headers() }
      );

      setChallenges((previous) => [
        response.data.challenge,
        ...previous,
      ]);

      setMessage("Challenge created successfully!");
    }

    setForm({ ...EMPTY_FORM });
    setEditingChallengeId(null);
    setActiveTab("challenges");
  } catch (err) {
    setError(
      err.response?.data?.message ||
        (editingChallengeId
          ? "Unable to update challenge."
          : "Unable to create challenge.")
    );
  } finally {
    setCreating(false);
  }
}


async function deleteChallenge(challengeId) {
  if (deletingChallengeId) return;

  try {
    setDeletingChallengeId(challengeId);
    setError("");
    setMessage("");

    await axios.delete(
      `${API}${courseUrl}/challenges/${challengeId}`,
      { headers: headers() }
    );

    setChallenges((previous) =>
      previous.filter(
        (challenge) => challenge._id !== challengeId
      )
    );

    if (selectedChallenge?._id === challengeId) {
      setSelectedChallenge(null);
      setSelectedStudentId("");
      setProgress([]);
    }

    if (editingChallengeId === challengeId) {
      setEditingChallengeId(null);
      setForm({ ...EMPTY_FORM });
    }

    setShowDeleteConfirm(null);
    setMessage("Challenge deleted successfully!");
    setActiveTab("challenges");
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to delete challenge."
    );
  } finally {
    setDeletingChallengeId(null);
  }
}



  const studentProgress = (studentId) =>
    progress.filter(
      (item) =>
        String(item.studentId) === String(studentId)
    );

  const completedTasks = selectedStudentId
    ? studentProgress(selectedStudentId).length
    : 0;

  const targetTasks = selectedChallenge?.targetTasks || 1;

  const percentage = Math.min(
    100,
    Math.round((completedTasks / targetTasks) * 100)
  );

  const badgeEarned =
    Boolean(selectedStudentId) &&
    completedTasks >= targetTasks;

  const canRecord =
    Boolean(selectedChallenge) &&
    Boolean(selectedStudentId) &&
    getStatus(selectedChallenge) === "Active" &&
    completedTasks < targetTasks &&
    !progressLoading &&
    !saving;

  async function saveProgress(event) {
    event.preventDefault();

    if (!canRecord || !taskTitle.trim()) return;

    const challengeId = selectedChallenge._id;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await axios.post(
        `${API}${courseUrl}/challenges/${challengeId}/progress`,
        {
          studentId: String(selectedStudentId),
          taskTitle: taskTitle.trim(),
          details: taskDetails.trim(),
        },
        { headers: headers() }
      );

      const updated = await axios.get(
        `${API}${courseUrl}/challenges/${challengeId}/progress`,
        { headers: headers() }
      );

      setProgress(updated.data);
      setTaskTitle("");
      setTaskDetails("");

      setMessage(
        response.data.badgeEarned
          ? "🏆 Challenge completed! Champion badge earned!"
          : "Achievement recorded successfully!"
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save completed task."
      );
    } finally {
      setSaving(false);
    }
  }

  const activeCount = challenges.filter(
    (challenge) => getStatus(challenge) === "Active"
  ).length;

  const upcomingCount = challenges.filter(
    (challenge) => getStatus(challenge) === "Upcoming"
  ).length;

  const statusClass = (status) => status.toLowerCase();

  return (
    <div className="ch-page">
      <ClassroomHeader />

      <main className="ch-container">
        <section className="ch-hero">
          <div className="ch-hero-content">
            <span className="ch-eyebrow">
              CLASSIVE · LEARNING EXPERIENCE
            </span>

            <h1>
              Challenge <span>Hub.</span>
            </h1>

            <p>
              Inspire curiosity, celebrate achievements,
              and encourage continuous learning beyond
              the classroom.
            </p>

            <div className="ch-course-pill">
              <span>◈</span>
              Course: {courseId || "Not selected"}
            </div>
          </div>

          <div className="ch-hero-art" aria-hidden="true">
            <div className="ch-orbit ch-orbit-one" />
            <div className="ch-orbit ch-orbit-two" />
            <div className="ch-trophy">🏆</div>
            <span className="ch-float ch-float-one">✦</span>
            <span className="ch-float ch-float-two">★</span>
            <span className="ch-float ch-float-three">✧</span>
          </div>
        </section>

        <section className="ch-stats">
          <div className="ch-stat-card">
            <div className="ch-stat-icon purple">🎯</div>
            <div>
              <span>Total Challenges</span>
              <strong>{challenges.length}</strong>
            </div>
          </div>

          <div className="ch-stat-card">
            <div className="ch-stat-icon green">⚡</div>
            <div>
              <span>Active Challenges</span>
              <strong>{activeCount}</strong>
            </div>
          </div>

          <div className="ch-stat-card">
            <div className="ch-stat-icon blue">👥</div>
            <div>
              <span>Enrolled Students</span>
              <strong>{students.length}</strong>
            </div>
          </div>

          <div className="ch-stat-card">
            <div className="ch-stat-icon gold">✨</div>
            <div>
              <span>Upcoming Challenges</span>
              <strong>{upcomingCount}</strong>
            </div>
          </div>
        </section>

        <nav className="ch-tabs" aria-label="Challenge Hub sections">
          <button
            type="button"
            className={activeTab === "challenges" ? "active" : ""}
            onClick={() => setActiveTab("challenges")}
          >
            ◈ Challenges
          </button>

          <button
            type="button"
            className={activeTab === "create" ? "active" : ""}
            onClick={() => setActiveTab("create")}
          >
            ＋ Create Challenge
          </button>

          {selectedChallenge && (
            <button
              type="button"
              className={activeTab === "details" ? "active" : ""}
              onClick={() => setActiveTab("details")}
            >
              ◎ Challenge Details
            </button>
          )}
        </nav>

        {message && (
          <div className="ch-alert ch-success" role="status">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="ch-alert ch-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="ch-empty">
            <div className="ch-spinner" />
            <p>Loading Challenge Hub...</p>
          </div>
        ) : (
          <>
            {activeTab === "challenges" && (
              <section className="ch-section ch-fade">
                <div className="ch-section-heading">
                  <div>
                    <span className="ch-section-kicker">
                      EXPLORE & MANAGE
                    </span>
                    <h2>Course Challenges</h2>
                    <p>
                      Explore activities designed for
                      long-term learning engagement.
                    </p>
                  </div>

                  <button
                    className="ch-primary-btn"
                    onClick={() => {
  setEditingChallengeId(null);
  setForm({ ...EMPTY_FORM });
  setActiveTab("create");
}}
                    type="button"
                  >
                    + New Challenge
                  </button>
                </div>

                {challenges.length === 0 ? (
                  <div className="ch-empty">
                    <div className="ch-empty-icon">🚀</div>
                    <h3>No challenges yet</h3>
                    <p>
                      Create your first challenge to inspire
                      your students.
                    </p>
                    <button
                      type="button"
                      className="ch-primary-btn"
                      onClick={() => {
  setEditingChallengeId(null);
  setForm({ ...EMPTY_FORM });
  setActiveTab("create");
}}
                    >
                      Create Challenge
                    </button>
                  </div>
                ) : (
                  <div className="ch-challenge-grid">
                    {challenges.map((challenge) => {
                      const category = getCategory(
                        challenge.category
                      );
                      const status = getStatus(challenge);

                      return (
                        <article
                          className={`ch-challenge-card ${category.color}`}
                          key={challenge._id}
                        >
                          <div className="ch-card-top">
                            <div className="ch-category-icon">
                              {category.icon}
                            </div>
                            <span
                              className={`ch-status ${statusClass(status)}`}
                            >
                              <i />
                              {status}
                            </span>
                          </div>

                          <span className="ch-category-label">
                            {category.label} Challenge
                          </span>

                          <h3>{challenge.title}</h3>

                          <p className="ch-card-description">
                            {challenge.description ||
                              "An exciting learning challenge."}
                          </p>

                          <div className="ch-card-info">
                            <span>
                              📅 {challenge.startDate} →{" "}
                              {challenge.endDate}
                            </span>
                            <span>
                              🎯 {challenge.targetTasks} Tasks
                            </span>
                          </div>


<div className="ch-card-controls">
  <button
    type="button"
    className="ch-edit-btn"
    onClick={() => startEditing(challenge)}
  >
    ✎ Edit
  </button>

  <button
    type="button"
    className="ch-delete-btn"
    onClick={() => setShowDeleteConfirm(challenge)}
  >
    🗑 Delete
  </button>
</div>



                          <button
                            type="button"
                            className="ch-card-action"
                            onClick={() =>
                              selectChallenge(challenge)
                            }
                            disabled={saving}
                          >
                            View Challenge <span>→</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {activeTab === "create" && (
              <section className="ch-section ch-fade">
                <div className="ch-section-heading">
                  <div>
                    <span className="ch-section-kicker">
                      CREATE SOMETHING INSPIRING
                    </span>
                    <h2>
  {editingChallengeId ? "Edit Challenge" : "New Challenge"}
</h2>
                    <p>
                      Design an activity that motivates
                      students beyond classroom sessions.
                    </p>
                  </div>
                </div>

                <div className="ch-form-layout">
                  <form
                    className="ch-panel ch-create-form"
                    onSubmit={createChallenge}
                  >
                    <div className="ch-panel-heading">
                      <div className="ch-heading-icon">✦</div>
                      <div>
                        <h3>Challenge Information</h3>
                        <p>Fill in the challenge details below.</p>
                      </div>
                    </div>

                    <label className="ch-field">
                      Challenge Title
                      <input
                        required
                        maxLength={120}
                        value={form.title}
                        placeholder="e.g. 14-Day Coding Challenge"
                        onChange={(e) =>
                          setForm({
                            ...form,
                            title: e.target.value,
                          })
                        }
                      />
                    </label>

                    <div className="ch-field">
                      <span>Challenge Category</span>

                      <div className="ch-category-picker">
                        {CATEGORIES.map((category) => (
                          <button
                            type="button"
                            key={category.value}
                            className={
                              form.category === category.value
                                ? "selected"
                                : ""
                            }
                            onClick={() =>
                              setForm({
                                ...form,
                                category: category.value,
                              })
                            }
                          >
                            <span>{category.icon}</span>
                            <small>{category.label}</small>
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="ch-field">
                      Description / Instructions
                      <textarea
                        rows={4}
                        maxLength={2000}
                        value={form.description}
                        placeholder="Describe the challenge and what students should accomplish..."
                        onChange={(e) =>
                          setForm({
                            ...form,
                            description: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="ch-field">
                      Required Number of Tasks
                      <input
                        type="number"
                        min="1"
                        max="100"
                        required
                        value={form.targetTasks}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            targetTasks: e.target.value,
                          })
                        }
                      />
                    </label>

                    <div className="ch-two-fields">
                      <label className="ch-field">
                        Start Date
                        <input
                          type="date"
                          required
                          value={form.startDate}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              startDate: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label className="ch-field">
                        End Date
                        <input
                          type="date"
                          required
                          min={form.startDate || undefined}
                          value={form.endDate}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              endDate: e.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <button
                      className="ch-primary-btn ch-full-btn"
                      type="submit"
                      disabled={creating}
                    >{creating
  ? editingChallengeId
    ? "Saving Changes..."
    : "Creating..."
  : editingChallengeId
    ? "✓ Save Changes"
    : "✦ Create Challenge"}
                    </button>

{editingChallengeId && (
  <button
    type="button"
    className="ch-cancel-btn"
    onClick={cancelEditing}
    disabled={creating}
  >
    Cancel Editing
  </button>
)}


                  </form>

                  <aside className="ch-side-panel">
                    <div className="ch-tip-icon">💡</div>
                    <h3>Learning Beyond the Classroom</h3>
                    <p>
                      Challenge Hub encourages students to
                      develop skills over time through
                      continuous learning, independent
                      practice, and meaningful achievements.
                    </p>

                    <div className="ch-tip-divider" />

                    <div className="ch-tip-point">
                      <span>01</span>
                      <div>
                        <strong>Choose a Goal</strong>
                        <p>
                          Set a clear and achievable learning
                          objective.
                        </p>
                      </div>
                    </div>

                    <div className="ch-tip-point">
                      <span>02</span>
                      <div>
                        <strong>Set a Timeline</strong>
                        <p>
                          Allow students days or weeks to
                          complete their tasks.
                        </p>
                      </div>
                    </div>

                    <div className="ch-tip-point">
                      <span>03</span>
                      <div>
                        <strong>Celebrate Progress</strong>
                        <p>
                          Track achievements and reward
                          completed challenges.
                        </p>
                      </div>
                    </div>
                  </aside>
                </div>
              </section>
            )}

            {activeTab === "details" && selectedChallenge && (
              <section className="ch-section ch-fade">
                <button
                  type="button"
                  className="ch-back-btn"
                  onClick={() => setActiveTab("challenges")}
                >
                  ← Back to Challenges
                </button>

                <div className="ch-detail-banner">
                  <div className="ch-detail-emoji">
                    {getCategory(selectedChallenge.category).icon}
                  </div>

                  <div className="ch-detail-copy">
                    <span className="ch-section-kicker">
                      {selectedChallenge.category.toUpperCase()} CHALLENGE
                    </span>

                    <h2>{selectedChallenge.title}</h2>
                    <p>
                      {selectedChallenge.description ||
                        "Track student achievements and progress."}
                    </p>

                    <div className="ch-detail-tags">
                      <span>
                        📅 {selectedChallenge.startDate} →{" "}
                        {selectedChallenge.endDate}
                      </span>
                      <span>
                        🎯 {selectedChallenge.targetTasks} Tasks
                      </span>
                      <span>
                        {getStatus(selectedChallenge)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="ch-section-heading ch-space-top">
                  <div>
                    <span className="ch-section-kicker">
                      CLASS PERFORMANCE
                    </span>
                    <h2>Student Progress</h2>
                    <p>
                      Monitor achievements throughout the
                      challenge.
                    </p>
                  </div>
                </div>

                {progressLoading ? (
                  <div className="ch-empty">
                    <div className="ch-spinner" />
                    <p>Loading progress...</p>
                  </div>
                ) : students.length === 0 ? (
                  <div className="ch-empty">
                    No enrolled students found.
                  </div>
                ) : (
                  <div className="ch-student-grid">
                    {students.map((student) => {
                      const count = studentProgress(
                        student.studentId
                      ).length;

                      const percent = Math.min(
                        100,
                        Math.round(
                          (count /
                            selectedChallenge.targetTasks) *
                            100
                        )
                      );

                      const earned =
                        count >= selectedChallenge.targetTasks;

                      return (
                        <article
                          key={student.studentId}
                          className={`ch-student-card ${
                            earned ? "completed" : ""
                          }`}
                        >
                          <div className="ch-student-top">
                            <div className="ch-avatar">
                              {student.name?.charAt(0).toUpperCase() ||
                                "S"}
                            </div>

                            <div className="ch-student-name">
                              <h3>{student.name}</h3>
                              <span>ID: {student.studentId}</span>
                            </div>

                            {earned && (
                              <span
                                className="ch-mini-trophy"
                                title="Challenge Champion"
                              >
                                🏆
                              </span>
                            )}
                          </div>

                          <div className="ch-progress-meta">
                            <span>Challenge Progress</span>
                            <strong>{percent}%</strong>
                          </div>

                          <div className="ch-progress-track">
                            <div
                              className={`ch-progress-fill ${
                                earned ? "complete" : ""
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>

                          <div className="ch-student-footer">
                            <span>
                              {count} /{" "}
                              {selectedChallenge.targetTasks} Tasks
                            </span>
                            <span>
                              {earned
                                ? "🏅 Champion"
                                : "In Progress"}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                <div className="ch-detail-columns">
                  <section className="ch-panel">
                    <div className="ch-panel-heading">
                      <div className="ch-heading-icon">✓</div>
                      <div>
                        <h3>Record Student Achievement</h3>
                        <p>
                          Verify and record completed tasks.
                        </p>
                      </div>
                    </div>

                    <label className="ch-field">
                      Select Student
                      <select
                        value={selectedStudentId}
                        disabled={saving}
                        onChange={(e) => {
                          setSelectedStudentId(e.target.value);
                          setTaskTitle("");
                          setTaskDetails("");
                        }}
                      >
                        <option value="">
                          -- Select Student --
                        </option>

                        {students.map((student) => (
                          <option
                            key={student.studentId}
                            value={String(student.studentId)}
                          >
                            {student.name} ({student.studentId})
                          </option>
                        ))}
                      </select>
                    </label>

                    {selectedStudentId && !progressLoading && (
                      <div
                        className={`ch-selected-progress ${
                          badgeEarned ? "is-complete" : ""
                        }`}
                      >
                        <div className="ch-selected-progress-top">
                          <span>Student Achievement</span>
                          <strong>{percentage}%</strong>
                        </div>

                        <div className="ch-progress-track">
                          <div
                            className={`ch-progress-fill ${
                              badgeEarned ? "complete" : ""
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                        <small>
                          {completedTasks} of {targetTasks} tasks
                          completed
                        </small>

                        {badgeEarned && (
                          <div className="ch-earned-badge">
                            🏆 Challenge Champion
                          </div>
                        )}
                      </div>
                    )}

                    <form onSubmit={saveProgress}>
                      <label className="ch-field">
                        Completed Task Title
                        <input
                          required
                          maxLength={150}
                          value={taskTitle}
                          disabled={!canRecord}
                          placeholder="e.g. Python Exercise 1"
                          onChange={(e) =>
                            setTaskTitle(e.target.value)
                          }
                        />
                      </label>

                      <label className="ch-field">
                        Achievement Details (Optional)
                        <textarea
                          rows={4}
                          maxLength={1000}
                          value={taskDetails}
                          disabled={!canRecord}
                          placeholder="Add notes about this achievement..."
                          onChange={(e) =>
                            setTaskDetails(e.target.value)
                          }
                        />
                      </label>

                      <button
                        className="ch-primary-btn ch-full-btn"
                        type="submit"
                        disabled={!canRecord || !taskTitle.trim()}
                      >
                        {saving
                          ? "Saving..."
                          : "✓ Record Completed Task"}
                      </button>

                      {getStatus(selectedChallenge) !== "Active" && (
                        <p className="ch-field-note">
                          Achievements can only be recorded
                          while the challenge is active.
                        </p>
                      )}

                      {badgeEarned && (
                        <p className="ch-field-note">
                          This student has completed the
                          challenge!
                        </p>
                      )}
                    </form>
                  </section>

                  <section className="ch-panel">
                    <div className="ch-panel-heading">
                      <div className="ch-heading-icon">◷</div>
                      <div>
                        <h3>Achievement History</h3>
                        <p>
                          A timeline of completed activities.
                        </p>
                      </div>
                    </div>

                    {!selectedStudentId ? (
                      <div className="ch-history-empty">
                        <span>📖</span>
                        <p>
                          Select a student to explore their
                          achievements.
                        </p>
                      </div>
                    ) : progressLoading ? (
                      <p>Loading achievements...</p>
                    ) : studentProgress(selectedStudentId).length === 0 ? (
                      <div className="ch-history-empty">
                        <span>🌱</span>
                        <p>
                          No achievements recorded yet.
                        </p>
                      </div>
                    ) : (
                      <div className="ch-timeline">
                        {studentProgress(selectedStudentId).map(
                          (item) => (
                            <article
                              className="ch-timeline-item"
                              key={item._id}
                            >
                              <div className="ch-timeline-dot">
                                ✓
                              </div>

                              <div className="ch-timeline-content">
                                <h4>{item.taskTitle}</h4>

                                {item.details && (
                                  <p>{item.details}</p>
                                )}

                                <time>
                                  {new Date(
                                    item.completedAt
                                  ).toLocaleString()}
                                </time>
                              </div>
                            </article>
                          )
                        )}
                      </div>
                    )}
                  </section>
                </div>
              </section>
            )}
          </>
        )}

        <footer className="ch-footer">
          CLASSIVE · Empowering Continuous Learning
        </footer>

{showDeleteConfirm && (
  <div
    className="ch-modal-overlay"
    role="presentation"
    onClick={() => {
      if (!deletingChallengeId) {
        setShowDeleteConfirm(null);
      }
    }}
  >
    <div
      className="ch-delete-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ch-delete-title"
      aria-describedby="ch-delete-description"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="ch-delete-icon">🗑️</div>

      <h2 id="ch-delete-title">Delete Challenge?</h2>

      <p id="ch-delete-description">
        Are you sure you want to delete
        <strong> "{showDeleteConfirm.title}"</strong>?
      </p>

      <div className="ch-delete-warning">
        This will permanently delete the challenge and
        all associated student achievements.
        This action cannot be undone.
      </div>

      <div className="ch-modal-actions">
        <button
          type="button"
          className="ch-modal-cancel"
          disabled={Boolean(deletingChallengeId)}
          onClick={() => setShowDeleteConfirm(null)}
        >
          Cancel
        </button>

        <button
          type="button"
          className="ch-modal-delete"
          disabled={Boolean(deletingChallengeId)}
          onClick={() =>
            deleteChallenge(showDeleteConfirm._id)
          }
        >
          {deletingChallengeId
            ? "Deleting..."
            : "Yes, Delete"}
        </button>
      </div>
    </div>
  </div>
)}


      </main>
    </div>
  );
}

export default ChallengeHub;
