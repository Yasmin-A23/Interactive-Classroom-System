import { useEffect } from "react";
import axios from "axios";
import React, { useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import ClassroomHeader from "./ClassroomHeader";
import "./attendance.css";


const todayKey = () => new Date().toLocaleDateString("en-CA");



function AttendanceTracking() {
  const location = useLocation();
const courseId =
  location.state?.courseId ||
  sessionStorage.getItem("selectedCourseId");
  const [students, setStudents] = useState([]);  
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [recordsError, setRecordsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedAbsent, setSelectedAbsent] = useState(new Set());
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);



useEffect(() => {
  let cancelled = false;

  const fetchAttendanceHistory = async () => {
    setRecords([]);
    setSelectedAbsent(new Set());
    setSelectedStudent(null);
    setLoadingRecords(true);
    setRecordsError(false);

    if (!courseId) {
      setLoadingRecords(false);
      return;
    }

    try {
      const token = sessionStorage.getItem("teacherToken");

      const response = await axios.get(
        `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/attendance`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!cancelled) {
        setRecords(response.data);
        setRecordsError(false);
      }
    } catch (error) {
      console.error("Error loading attendance history:", error);

      if (!cancelled) {
        setRecordsError(true);

        setMessage({
          type: "error",
          text: "Unable to load attendance history."
        });
      }
    } finally {
      if (!cancelled) {
        setLoadingRecords(false);
      }
    }
  };

  fetchAttendanceHistory();

  return () => {
    cancelled = true;
  };
}, [courseId]);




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
        setStudents(response.data);
        setSelectedAbsent(new Set());
      }
    } catch (error) {
      console.error("Error loading students:", error);

      if (!cancelled) {
        setStudents([]);
        setMessage({
          type: "error",
          text: "Unable to load students from the database."
        });
      }
    }
  };

  fetchStudents();

  return () => {
    cancelled = true;
  };
}, [courseId]);


  const todayRecord = records.find((record) => record.dateKey === todayKey());
  const totalStudents = students.length;
  const todayAbsent = todayRecord ? todayRecord.students.filter((student) => student.absent).length : selectedAbsent.size;
  const todayPresent = Math.max(totalStudents - todayAbsent, 0);
  const absenceRate = totalStudents ? ((todayAbsent / totalStudents) * 100).toFixed(1) : "0.0";

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) => `${student.name} ${student.studentId || ""}`.toLowerCase().includes(query));
  }, [students, search]);

  const getStudentKey = (student) => student.studentId || student.name;
  const getAbsenceCount = (student) => records.reduce((count, record) => {
    const match = record.students.find((item) => (student.studentId && item.studentId === student.studentId) || item.name === student.name);
    return count + (match?.absent ? 1 : 0);
  }, 0);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    window.setTimeout(() => setMessage(null), 3500);
  };

  
  
  const toggleAbsent = (key) => {
    setSelectedAbsent((current) => {
      const next = new Set(current);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const selectAllVisible = () => setSelectedAbsent((current) => new Set([...current, ...filteredStudents.map(getStudentKey)]));
  const clearVisible = () => setSelectedAbsent((current) => {
    const next = new Set(current);
    filteredStudents.forEach((student) => next.delete(getStudentKey(student)));
    return next;
  });


const submitAttendance = async () => {
  if (!courseId) {
    return showMessage("error", "Please select a course first.");
  }
  if (loadingRecords) {
  return showMessage("error", "Please wait for attendance history to load.");
}
if (recordsError) {
  return showMessage(
    "error",
    "Attendance history could not be loaded. Please refresh the page."
  );
}

if (submitting) return;



  if (!students.length) {
    return showMessage("error", "No students are enrolled in this course.");
  }

  if (todayRecord) {
    return showMessage("error", "Attendance for today has already been submitted.");
  }

  const confirmed = window.confirm(
    `Submit attendance for ${todayKey()}? ${selectedAbsent.size} student(s) will be marked absent.`
  );
  setSubmitting(true);


  if (!confirmed) return;

  const record = {
    dateKey: todayKey(),
    students: students.map((student) => ({
      studentId: String(student.studentId),
      name: student.name,
      absent: selectedAbsent.has(getStudentKey(student))
    }))
  };

  try {
    const token = sessionStorage.getItem("teacherToken");

    const response = await axios.post(
      `http://127.0.0.1:5001/api/courses/${encodeURIComponent(courseId)}/attendance`,
      record,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const savedRecord = response.data.attendance;

    setRecords((previous) => [savedRecord, ...previous]);
    setSelectedAbsent(new Set());

    showMessage(
      "success",
      "Attendance successfully saved to MongoDB!"
    );

  } catch (error) {
    console.error("Attendance submission error:", error);

    showMessage(
      "error",
      error.response?.data?.message ||
        "Unable to submit attendance."
    );
  }
  finally {
  setSubmitting(false);
}

};


  

////
  const history = selectedStudent ? records.map((record) => {
    const match = record.students.find((item) => (selectedStudent.studentId && item.studentId === selectedStudent.studentId) || item.name === selectedStudent.name);
    return match ? { dateKey: record.dateKey, absent: match.absent } : null;
  }).filter(Boolean) : [];
  const absentCount = history.filter((item) => item.absent).length;
  const presentCount = history.length - absentCount;
  const historyRate = history.length ? ((presentCount / history.length) * 100).toFixed(1) : "0.0";

  return (
    <div className="app-container attendance-page">
      <ClassroomHeader />
      <main className="attendance-main">
        <div className="attendance-heading">
          <div><span className="attendance-kicker">TEACHER WORKSPACE</span><h1>Attendance Tracking</h1><p>Load your class list, mark absences, and preview daily attendance directly in the interface.</p></div>
          <div className="attendance-date-chip"><span className="attendance-live-dot" /> {todayKey()}</div>
        </div>

        {message && <div className={`attendance-alert ${message.type}`}>{message.text}<button onClick={() => setMessage(null)}>×</button></div>}

        <section className="attendance-stats-grid">
          <div className="attendance-stat-card"><span>Total Students</span><strong>{totalStudents}</strong><small>Current roster</small></div>
          <div className="attendance-stat-card"><span>Absent Today</span><strong>{todayAbsent}</strong><small>{todayRecord ? "Submitted" : "Ready to submit"}</small></div>
          <div className="attendance-stat-card"><span>Present Today</span><strong>{todayPresent}</strong><small>Calculated automatically</small></div>
          <div className="attendance-stat-card"><span>Absence Rate</span><strong>{absenceRate}%</strong><small>For today</small></div>
        </section>

        <section className="attendance-workspace-card">
          <div className="attendance-toolbar">
            <div><span className="attendance-section-kicker">ROSTER</span><h2>Student List</h2></div>
            
<div className="attendance-actions">
  <button
    className="attendance-primary-btn"
    onClick={submitAttendance}
disabled={
  !students.length ||
  Boolean(todayRecord) ||
  loadingRecords ||
  recordsError ||
  submitting
}  >
{todayRecord
  ? "Submitted Today"
  : submitting
  ? "Submitting..."
  : "Submit Attendance"}  </button>
</div>

          </div>

          <div className="attendance-list-tools">
            <div className="attendance-search"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students by name or ID…" /></div>
            <div className="attendance-bulk"><button onClick={selectAllVisible} disabled={!filteredStudents.length || Boolean(todayRecord)}>Select visible</button><button onClick={clearVisible}
            disabled={!filteredStudents.length || Boolean(todayRecord)}>Clear visible</button><b>{selectedAbsent.size} absent selected</b></div>
          </div>


{!students.length ? (
  <div className="attendance-upload-empty">
    <div className="attendance-upload-icon">👥</div>
    <h3>No Students Found</h3>
    <p>
      No students are currently enrolled in this course.
      Student names will appear here automatically
      when they are registered in the database.
    </p>
  </div>
) : (


            <div className="attendance-student-list">
              {filteredStudents.map((student, index) => {
                const key = getStudentKey(student);
                const savedAbsent = Boolean(todayRecord?.students.find((item) => (student.studentId && item.studentId === student.studentId) || item.name === student.name)?.absent);
                const absent = savedAbsent || selectedAbsent.has(key);
                return <div className={`attendance-student-row ${absent ? "is-absent" : ""}`} key={`${key}-${index}`}>
                  <label className="attendance-check"><input type="checkbox" checked={absent} disabled={Boolean(todayRecord)} onChange={() => toggleAbsent(key)} /><span /></label>
                  <div className="attendance-student-avatar">{student.name.charAt(0).toUpperCase()}</div>
                  <div className="attendance-student-info"><strong>{student.name}</strong><small>{student.studentId ? `ID: ${student.studentId}` : "Student ID not provided"}</small></div>
                  <div className="attendance-row-count">Absent <strong>{getAbsenceCount(student)}</strong></div>
                  <button className="attendance-history-btn" onClick={() => setSelectedStudent(student)}>History</button>
                </div>;
              })}
              {!filteredStudents.length && <div className="attendance-empty">No students match your search.</div>}
            </div>
          )}
        </section>

        <section className="attendance-history-panel">
          <div><span className="attendance-section-kicker">RECENT RECORDS</span><h2>Attendance History</h2></div>
          <div className="attendance-records-list">{records.length ? records.slice(0, 7).map((record) => <div className="attendance-record-row" key={record.id || record.dateKey}><span>{record.dateKey}</span><span>{record.students.length} students</span><strong>{record.students.filter((s) => s.absent).length} absent</strong></div>) : <p>No attendance records have been submitted yet.</p>}</div>
        </section>
      </main>

      {selectedStudent && <div className="attendance-modal-backdrop" onClick={() => setSelectedStudent(null)}><div className="attendance-modal" onClick={(e) => e.stopPropagation()}>
        <button className="attendance-modal-close" onClick={() => setSelectedStudent(null)}>×</button><span className="attendance-section-kicker">STUDENT HISTORY</span><h2>{selectedStudent.name}</h2>
        <div className="attendance-history-stats"><div><strong>{absentCount}</strong><span>Total Absences</span></div><div><strong>{presentCount}</strong><span>Total Present</span></div><div><strong>{historyRate}%</strong><span>Attendance Rate</span></div></div>
        <div className="attendance-date-history">{history.length ? history.map((item) => <div key={item.dateKey}><span>{item.dateKey}</span><strong className={item.absent ? "absent-text" : "present-text"}>{item.absent ? "Absent" : "Present"}</strong></div>) : <p>No submitted attendance history for this student.</p>}</div>
      </div></div>}
    </div>
  );
}

export default AttendanceTracking;
