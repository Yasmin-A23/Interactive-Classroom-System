import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";import ClassroomHeader from "../../components/ClassroomHeader";
import SessionControls from "./components/SessionControls";
import FeedbackCards from "./components/FeedbackCards";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import UnderstandingIndicator from "./components/UnderstandingIndicator";
import SessionSummary from "./components/SessionSummary";
import { emptyCounts, getPulseMetrics } from "./utils/pulseMetrics";
import "./ClassroomPulse.css";
import SessionHistory from "./components/SessionHistory";
import { useNavigate } from "react-router-dom";


export default function ClassroomPulse() {
  const user = useSelector((state) => state.users.user);
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState("");
const [startedAt, setStartedAt] = useState(null);
const [saving, setSaving] = useState(false);
const [saveError, setSaveError] = useState("");
const [courses, setCourses] = useState([]);
const [coursesLoading, setCoursesLoading] = useState(true);
const [coursesError, setCoursesError] = useState("");
  const [course, setCourse] = useState("");
  const [lecture, setLecture] = useState("");
  const [active, setActive] = useState(false);
  const [counts, setCounts] = useState(emptyCounts);
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const metrics = useMemo(() => getPulseMetrics(counts), [counts]);


  useEffect(() => {

  const token =
    sessionStorage.getItem("teacherToken");

  const selectedCourseId =
    sessionStorage.getItem("selectedCourseId");

  if (!token) {
    navigate("/", { replace: true });
    return;
  }

  if (!selectedCourseId) {
    navigate("/courses", { replace: true });
  }

}, [navigate]);
  useEffect(() => {

  setHistory([]);
  setHistoryError("");

  if (!course) {
    setHistoryLoading(false);
    return;
  }

  let cancelled = false;

  const fetchHistory = async () => {

    setHistoryLoading(true);

    try {

      const token =
        sessionStorage.getItem("teacherToken");

      const response = await axios.get(
        `http://127.0.0.1:5001/api/courses/${course}/pulse-sessions`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!cancelled) {
        setHistory(response.data);
      }

    } catch (err) {

      if (!cancelled) {

        setHistoryError(
          err.response?.data?.message ||
          "Unable to load session history."
        );

      }

    } finally {

      if (!cancelled) {
        setHistoryLoading(false);
      }

    }

  };

  fetchHistory();

  return () => {
    cancelled = true;
  };

}, [course, session?._id]);


  useEffect(() => {
  if (!user?.teacherId) {
    setCourses([]);
    setCoursesLoading(false);
    return;
  }

  let cancelled = false;

  const fetchCourses = async () => {
    setCoursesLoading(true);
    setCoursesError("");

    try {
      const response = await axios.get(
  `http://127.0.0.1:5001/api/teacher-courses/${user.teacherId}`,
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("teacherToken")}`
    }
  }
)

      if (cancelled) return;

      setCourses(response.data);

      const selectedCourseId =
        sessionStorage.getItem("selectedCourseId");

      const selectedCourse = response.data.find(
        (item) => String(item.courseId) === selectedCourseId
      );

      setCourse(selectedCourse ? String(selectedCourse.courseId) : "");

    } catch (err) {
      if (!cancelled) {
        setCourses([]);
        setCourse("");
        setCoursesError("Unable to load your courses.");
      }
    } finally {
      if (!cancelled) {
        setCoursesLoading(false);
      }
    }
  };

  fetchCourses();

  return () => {
    cancelled = true;
  };
}, [user?.teacherId]);

  const startSession = () => {

  if (!course || !lecture.trim()) {
    setError("Please select a course and enter a lecture title.");
    return;
  }

  setCounts(emptyCounts());
  setSession(null);
  setLecture(lecture.trim());

  setError("");
  setSaveError("");

  setStartedAt(new Date().toISOString());

  setActive(true);
};


const endSession = async () => {

  if (saving || !active) return;

  setSaving(true);
  setSaveError("");

  try {

    const token =
      sessionStorage.getItem("teacherToken");

    const endedAt = new Date().toISOString();

    const response = await axios.post(
      `http://127.0.0.1:5001/api/courses/${course}/pulse-sessions`,

      {
        lecture,
        counts,
        startedAt,
        endedAt
      },

      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const selectedCourse = courses.find(
      item => String(item.courseId) === course
    );

    setSession({
      ...response.data,
      course: selectedCourse?.title || course
    });

    setActive(false);

  } catch (err) {

    setSaveError(
      err.response?.data?.message ||
      "Unable to save session. Please try again."
    );

  } finally {

    setSaving(false);

  }
};
  
  const addResponse = (key) => {
if (!active || saving) return;
    setCounts((current) => ({ ...current, [key]: current[key] + 1 }));
  };

  const resetResponses = () => {

  if (saving || !active) return;

  if (
    window.confirm(
      "Reset all responses for this session? This cannot be undone."
    )
  ) {
    setCounts(emptyCounts());
  }
};
  

  const startNewSession = () => {
  setCounts(emptyCounts());
  setSession(null);
  setActive(false);
  setLecture("");
  setError("");
  setSaveError("");
  setStartedAt(null);
};
  

  return <div className="classroom-pulse-page">
    <ClassroomHeader />
    <main className="classroom-pulse-main">
      <div className="classroom-pulse-hero"><div><span className="classroom-pulse-eyebrow">TEACHER WORKSPACE / CLASSROOM TOOLS</span><h1>LIVE CLASSROOM <em>PULSE</em></h1><p>Understand how your students are feeling, in real time.</p></div><div className="classroom-pulse-hero-mark"><span>◉</span><small>CLASSIVE<br/>LEARNING SIGNAL</small></div></div>
      <SessionControls
  courses={courses}
  coursesLoading={coursesLoading}
  coursesError={coursesError}
  course={course}
  setCourse={setCourse}
  lecture={lecture}
  setLecture={setLecture}
  active={active}
  onStart={startSession}
  onEnd={endSession}
  error={error}
/>
{saving && (
  <p style={{ color: "#67e8f9", textAlign: "center" }}>
    Saving session...
  </p>
)}

{saveError && (
  <p style={{ color: "#ef4444", textAlign: "center" }}>
    {saveError}
  </p>
)}




      {session ?  <SessionSummary
  session={session}
  metrics={metrics}
  onNew={startNewSession}
/>: <>
        <FeedbackCards metrics={metrics} active={active} onRespond={addResponse} />
        <div className="classroom-pulse-dashboard-grid">
          
<AnalyticsDashboard
  metrics={metrics}
  active={active}
/>          
          <UnderstandingIndicator metrics={metrics} /></div>
        <div className="classroom-pulse-footer-actions"><p>{active ? "Feedback is simulated in Demo Mode. Session results are saved when the session ends.": "Start a session to enable student feedback and live analytics."}</p>{active && <button className="classroom-pulse-btn subtle" onClick={resetResponses}>↻ Reset responses</button>}</div>
      </>}
          

      <SessionHistory
        sessions={history}
        loading={historyLoading}
        error={historyError}
        course={course}
      />

    </main>
  </div>;
}
      

