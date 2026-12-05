import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../Store/UserSlice";

function ClassroomHeader() {
  
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [openMenu, setOpenMenu] = useState(null);
const navRef = useRef(null);

const toggleMenu = (menu) => {
  setOpenMenu((current) => current === menu ? null : menu);
};

useEffect(() => {
  setOpenMenu(null);
}, [location.pathname]);

useEffect(() => {
  const handleOutsideClick = (event) => {
    if (navRef.current && !navRef.current.contains(event.target)) {
      setOpenMenu(null);
    }
  };

  const handleEscape = (event) => {
    if (event.key === "Escape") {
      setOpenMenu(null);
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);
  document.addEventListener("keydown", handleEscape);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscape);
  };
}, []);

const openPage = (path, requiresCourse = false) => {
  setOpenMenu(null);

  if (requiresCourse) {
    const courseId = sessionStorage.getItem("selectedCourseId");

    if (!courseId) {
      alert("Please select a course first.");
      navigate("/courses");
      return;
    }

    navigate(path, { state: { courseId } });
    return;
  }

  navigate(path);
};

const toolGroups = [
  {
    title: "Classroom Tools",
    items: [
      { label: "Classroom", path: "/classroom", course: true },
      { label: "Brainstorming", path: "/brainstorming" },
      { label: "Name Wheel", path: "/wheel", course: true },
      { label: "Focus Timer", path: "/focus-timer" },
      { label: "Live Classroom Pulse", path: "/classroom-pulse", course: true }
    ]
  },
  {
    title: "Student Management",
    items: [
      { label: "Attendance", path: "/attendance", course: true },
      { label: "Student Growth Tracker", path: "/student-growth", course: true }
    ]
  },
  {
    title: "Learning Activities",
    items: [
      { label: "Classroom Activities", path: "/activities", course: true },
      { label: "Challenge Hub", path: "/challenge-hub", course: true },
      { label: "Escape Room", path: "/escape-room", course: true }
    ]
  }
];

  const isActive = (path) => {
    return location.pathname === path;
  };

  const openExternal = (url) => {
    window.open(`https://${url}`, "_blank", "noopener,noreferrer");
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <header className="classive-navbar">

      {/* ================= BRAND ================= */}
      <div
        className="classive-nav-brand"
        onClick={() => navigate("/courses")}
      >

        {/* Glowing Graduation Cap */}
        <div className="classive-nav-cap">

          <svg viewBox="0 0 64 64" aria-hidden="true">
            <defs>

              <linearGradient
                id="classiveNavGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#27e8ff" />
                <stop offset="50%" stopColor="#74a7ff" />
                <stop offset="100%" stopColor="#b43cff" />
              </linearGradient>

              <filter id="classiveNavGlow">
                <feGaussianBlur
                  stdDeviation="2"
                  result="blur"
                />

                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

            </defs>

            <g
              fill="none"
              stroke="url(#classiveNavGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#classiveNavGlow)"
            >
              <path d="M5 24 32 11l27 13-27 13L5 24Z" />
              <path d="M16 31v12c8 7 24 7 32 0V31" />
              <path d="M55 27v15" />
            </g>
          </svg>

        </div>

        <span className="classive-nav-name">
          CLASSIVE
        </span>

      </div>


<nav className="classive-nav-links" ref={navRef}>

  {/* COURSES */}
  <button
    className={`classive-nav-link ${
      isActive("/courses") ? "active" : ""
    }`}
    onClick={() => openPage("/courses")}
  >
    Courses
  </button>

  {/* CALENDAR */}
  <button
    className={`classive-nav-link ${
      isActive("/calendar") ? "active" : ""
    }`}
    onClick={() => openPage("/calendar")}
  >
    Calendar
  </button>

  {/* TEACHING TOOLS */}
  <div className="classive-dropdown">

    <button
      className={`classive-nav-link ${
        openMenu === "tools" ||
        toolGroups.some(group =>
          group.items.some(item => isActive(item.path))
        ) ? "active" : ""
      }`}
      onClick={() => toggleMenu("tools")}
      aria-expanded={openMenu === "tools"}
    >
      Teaching Tools
      <span className="classive-dropdown-arrow">⌄</span>
    </button>

    {openMenu === "tools" && (
      <div className="classive-dropdown-panel classive-mega-menu">

        {toolGroups.map((group) => (
          <div
            className="classive-menu-group"
            key={group.title}
          >
            <span className="classive-menu-heading">
              {group.title}
            </span>

            {group.items.map((item) => (
              <button
                key={item.path}
                className={`classive-menu-item ${
                  isActive(item.path) ? "selected" : ""
                }`}
                onClick={() => openPage(item.path, item.course)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ))}

      </div>
    )}

  </div>

  {/* RESOURCES */}
  <div className="classive-dropdown">

    <button
      className="classive-nav-link"
      onClick={() => toggleMenu("resources")}
      aria-expanded={openMenu === "resources"}
    >
      Resources
      <span className="classive-dropdown-arrow">⌄</span>
    </button>

    {openMenu === "resources" && (
      <div className="classive-dropdown-panel">

        <button
          className="classive-menu-item"
          onClick={() => {
            setOpenMenu(null);
            openExternal("moodle-suhar.utas.edu.om");
          }}
        >
          Moodle ↗
        </button>

        <button
          className="classive-menu-item"
          onClick={() => {
            setOpenMenu(null);
            openExternal(
              "cims.utas.edu.om/tcms/faces/login.jsf"
            );
          }}
        >
          CIMS ↗
        </button>

      </div>
    )}

  </div>

  <div className="classive-nav-divider"></div>

  {/* ACCOUNT */}
  <div className="classive-dropdown">

    <button
      className={`classive-nav-link ${
        isActive("/profile") ? "active" : ""
      }`}
      onClick={() => toggleMenu("account")}
      aria-expanded={openMenu === "account"}
    >
      Account
      <span className="classive-dropdown-arrow">⌄</span>
    </button>

    {openMenu === "account" && (
      <div className="classive-dropdown-panel">

        <button
          className="classive-menu-item"
          onClick={() => openPage("/profile")}
        >
          My Profile
        </button>

        <div className="classive-menu-divider"></div>

        <button
          className="classive-menu-item classive-menu-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
    )}

  </div>

</nav>

    </header>
  );
}

export default ClassroomHeader;