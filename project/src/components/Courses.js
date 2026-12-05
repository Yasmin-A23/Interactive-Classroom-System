import ClassroomHeader from "./ClassroomHeader";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";


function Courses() {
  const navigate = useNavigate();
 // const dispatch = useDispatch();

  const user = useSelector((state) => state.users.user);

const [coursesData, setCoursesData] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
  if (!user?.teacherId) {
    setCoursesData([]);
    setLoading(false);
    return;
  }

  let cancelled = false;

  const fetchCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
  `http://127.0.0.1:5001/api/teacher-courses/${user.teacherId}`,
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("teacherToken")}`
    }
  }
);
     

      if (!cancelled) {
        setCoursesData(response.data);
      }
    } catch (err) {
      if (!cancelled) {
        console.error("Error fetching courses:", err);
        setError("Unable to load your courses.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };
  fetchCourses();

  return () => {
    cancelled = true;
  };

}, [user?.teacherId]);


// Quick Access Navigation
const openQuickAction = (path, requiresCourse = false) => {
  if (requiresCourse) {
    const courseId = sessionStorage.getItem("selectedCourseId");

    if (!courseId) {
      alert("Please select a course first.");
      return;
    }

    navigate(path, {
      state: { courseId }
    });

    return;
  }

  navigate(path);
};







  return (
    <div className="teacher-courses-page">

      {/* Background decoration */}
      <div className="courses-background-grid"></div>
      <div className="courses-glow courses-glow-one"></div>
      <div className="courses-glow courses-glow-two"></div>

     <ClassroomHeader />

      {/* ================= MAIN ================= */}
      <main className="courses-main">

        {/* HERO */}
        <section className="courses-welcome">

          <div className="courses-welcome-copy">

            <span className="courses-kicker">
              TEACHER WORKSPACE
            </span>

            <h1>
              Welcome back,
              <br />

              <span>
                {user?.name || "Teacher"}.
              </span>
            </h1>

            <p>
              Manage your courses, enter your interactive classrooms,
              and keep your teaching experience organized in one place.
            </p>

          </div>


          {/* Small status panel */}
          <div className="courses-status-panel">

            <div className="courses-status-top">
              <span className="status-live-dot"></span>
              <span>WORKSPACE STATUS</span>
            </div>

            <div className="courses-status-number">
              {coursesData.length}
            </div>

            <p>Active Courses</p>

            <div className="courses-status-line"></div>

            <span className="courses-status-teacher">
              {user?.name || "Teacher"}
            </span>

          </div>

        </section>


        {/* ================= COURSES ================= */}
        <section className="courses-section">

          <div className="courses-section-heading">

            <div>
              <span className="courses-section-kicker">
                YOUR WORKSPACE
              </span>

              <h2>Your Courses</h2>

              <p>
                Select a course to enter its interactive classroom.
              </p>
            </div>

            <div className="courses-count">
              {String(coursesData.length).padStart(2, "0")} COURSES
            </div>

          </div>


          <div className="teacher-courses-grid">

            {loading ? (
  <p>Loading your courses...</p>
) : error ? (
  <p role="alert">{error}</p>
) : coursesData.length === 0 ? (
  <p>No courses assigned to your account yet.</p>
) : (
  coursesData.map((course, index) => (

              <article
                key={course.courseId}
                className={`teacher-course-card course-${course.accent}`}
              >

                <div className="course-card-number">
                  0{index + 1}
                </div>


                <div className="course-card-icon">
                  {course.icon}
                </div>


                <div className="course-card-info">

                  <span className="course-code">
                    {course.courseId}
                  </span>

                  <h3>{course.title}</h3>

                  <p>{course.description}</p>

                </div>


                <div className="course-progress-area">

                  <div className="course-progress-label">

                    <span>Course progress</span>

                    <strong>
                      {course.progress}%
                    </strong>

                  </div>

                  <div className="course-progress-track">

                    <div
                      className="course-progress-fill"
                      style={{
                        width: `${course.progress}%`,
                      }}
                    ></div>

                  </div>

                </div>


<button
  className="course-enter-button"
  onClick={() => {
    sessionStorage.setItem("selectedCourseId", course.courseId);

    navigate("/classroom", {
      state: { courseId: course.courseId }
    });
  }}
>
  <span>Enter Classroom</span>
  <span className="course-arrow">→</span>
</button>




              </article>

              ))
)}

          </div>

        </section>


        
{/* ================= QUICK ACCESS ================= */}

<section className="courses-quick-section">

  <div className="courses-section-heading">
    <div>
      <span className="courses-section-kicker">
        SHORTCUTS
      </span>

      <h2>Quick Access</h2>

      <p>Your essential teaching tools in one place.</p>
    </div>
  </div>

  <div className="classive-quick-list">

    {[
      {
        icon: "◫",
        title: "Schedule",
        description: "Manage upcoming classes and events.",
        path: "/calendar",
        course: false
      },
      {
        icon: "✓",
        title: "Attendance",
        description: "Track student attendance.",
        path: "/attendance",
        course: true
      },
      {
        icon: "∿",
        title: "Classroom Pulse",
        description: "Monitor classroom understanding.",
        path: "/classroom-pulse",
        course: true
      },
      {
        icon: "✦",
        title: "Class Activities",
        description: "Make learning more interactive.",
        path: "/activities",
        course: true
      },
      {
        icon: "◷",
        title: "Focus Timer",
        description: "Manage classroom time.",
        path: "/focus-timer",
        course: false
      },
      {
        icon: "◎",
        title: "Name Wheel",
        description: "Pick students interactively.",
        path: "/wheel",
        course: true
      }
    ].map((item) => (

      <button
        type="button"
        key={item.path}
        className="classive-quick-item"
        onClick={() =>
          openQuickAction(item.path, item.course)
        }
      >

        <span className="classive-quick-icon">
          {item.icon}
        </span>

        <div className="classive-quick-info">
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </div>

        <span className="classive-quick-arrow">
          →
        </span>

      </button>

    ))}

  </div>

</section>


      </main>

    </div>
  );
}

export default Courses;