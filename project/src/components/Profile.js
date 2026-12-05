import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ClassroomHeader from "./ClassroomHeader";
import { updateProfile } from "../Store/UserSlice";
import axios from "axios";

const Profile = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.users.user);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [courses, setCourses] = useState([]);
const [coursesLoading, setCoursesLoading] = useState(false);
const [coursesError, setCoursesError] = useState(false);

useEffect(() => {
  let cancelled = false;

  const fetchCourses = async () => {
    setCourses([]);
    setCoursesError(false);
    setCoursesLoading(false);

    const token = sessionStorage.getItem("teacherToken");

    if (!user?.teacherId || !token) return;

    setCoursesLoading(true);

    try {
      const response = await axios.get(
        `http://127.0.0.1:5001/api/teacher-courses/${user.teacherId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!cancelled) {
        setCourses(response.data);
      }
    } catch (error) {
      if (!cancelled) {
        setCoursesError(true);
      }
      console.error("Error loading courses:", error);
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

  /* =========================
     CLEAN PREVIEW URL
  ========================= */
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  /* =========================
     SELECT PHOTO
  ========================= */
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  /* =========================
     SAVE PHOTO
  ========================= */
  const handleUpdate = async () => {
    if (!file) {
      alert("Please select a photo first!");
      return;
    }

    if (!user) return;

    const formData = new FormData();

    formData.append("name", user.name);
    formData.append("file", file);

    try {
      setIsSaving(true);

      await dispatch(
        updateProfile({
          name: user.name,
          formData,
        })
      ).unwrap();

      alert("Profile Photo Updated Successfully!");

      setFile(null);
      setPreview(null);
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to update profile photo.");
    } finally {
      setIsSaving(false);
    }
  };

  /* =========================
     PROFILE IMAGE
  ========================= */
  const currentImage =
    preview ||
    (user?.profilePic
      ? `http://127.0.0.1:5001/uploads/${user.profilePic}`
      : null);

  return (
    <div className="classive-profile-page">

      <ClassroomHeader />

      {/* Background */}
      <div className="profile-background-grid"></div>
      <div className="profile-glow profile-glow-one"></div>
      <div className="profile-glow profile-glow-two"></div>

      <main className="classive-profile-main">

        {/* =========================
            PAGE HEADING
        ========================= */}
        <section className="profile-page-heading">

          <div>
            <span className="profile-kicker">
              TEACHER ACCOUNT
            </span>

            <h1>
              Your <span>Profile.</span>
            </h1>

            <p>
              Manage your profile photo and view your
              teaching account information.
            </p>
          </div>

          <div className="profile-account-status">
            <span className="profile-status-dot"></span>
            ACCOUNT ACTIVE
          </div>

        </section>

        {/* =========================
            PROFILE WORKSPACE
        ========================= */}
        <section className="profile-dashboard">

          {/* ================= LEFT ================= */}

          <aside className="profile-identity-card">

            <div className="profile-card-label">
              <span>PROFILE</span>
              <span className="profile-card-number">01</span>
            </div>

            {/* Avatar */}
            <div className="profile-avatar-area">

              <div className="profile-avatar-glow"></div>

              <div className="profile-avatar-ring">

                {currentImage ? (
                  <img
                    src={currentImage}
                    alt="Teacher"
                    className="classive-profile-avatar"
                  />
                ) : (
                  <div className="profile-avatar-placeholder">
                    {user?.name
                      ? user.name
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()
                      : "T"}
                  </div>
                )}

              </div>

              <label className="profile-photo-change">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  hidden
                />

                Change Photo
              </label>

            </div>

            {/* Teacher identity */}
            <div className="profile-identity-info">

              <span className="profile-role">
                EDUCATOR
              </span>

              <h2>
                {user?.name || "Teacher"}
              </h2>

              <p>
  {coursesLoading
    ? "Loading courses..."
    : coursesError
    ? "Interactive Classroom"
    : `${courses.length} Assigned Courses`}
</p>

            </div>

            <div className="profile-identity-divider"></div>

            <div className="profile-id-mini">

              <span>TEACHER ID</span>

              <strong>
                {user?.teacherId || "—"}
              </strong>

            </div>

            <button
              className={`profile-save-button ${
                file ? "ready" : ""
              }`}
              onClick={handleUpdate}
              disabled={isSaving}
            >
              <span>
                {isSaving
                  ? "Saving..."
                  : file
                  ? "Save New Photo"
                  : "Select a Photo"}
              </span>

              <span>→</span>
            </button>

          </aside>

          {/* ================= RIGHT ================= */}

          <div className="profile-details-column">

            {/* ACCOUNT INFORMATION */}

            <section className="profile-info-panel">

              <div className="profile-panel-heading">

                <div>
                  <span className="profile-small-label">
                    ACCOUNT DETAILS
                  </span>

                  <h2>
                    Teacher Information
                  </h2>
                </div>

                <span className="profile-panel-number">
                  02
                </span>

              </div>

              <div className="profile-details-grid">

                <div className="profile-detail-item">

                  <span className="profile-detail-label">
                    FULL NAME
                  </span>

                  <strong>
                    {user?.name || "Loading..."}
                  </strong>

                  <span className="profile-detail-line"></span>

                </div>

                <div className="profile-detail-item">

                  <span className="profile-detail-label">
                    TEACHER ID
                  </span>

                  <strong>
                    {user?.teacherId || "—"}
                  </strong>

                  <span className="profile-detail-line"></span>

                </div>
<div className="profile-detail-item profile-detail-wide">

  <span className="profile-detail-label">
    ASSIGNED COURSES
  </span>

  <div style={{
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "12px"
  }}>

    {coursesLoading ? (
      <strong>Loading courses...</strong>
    ) : coursesError ? (
      <strong>Unable to load courses</strong>
    ) : courses.length > 0 ? (
      courses.map((course) => (
        <span
          key={course.courseId}
          style={{
            padding: "10px 16px",
            borderRadius: "8px",
            background: "rgba(34, 211, 238, 0.08)",
            border: "1px solid rgba(34, 211, 238, 0.25)",
            color: "#22d3ee",
            fontSize: "13px",
            fontWeight: "600"
          }}
        >
          {course.title}
        </span>
      ))
    ) : (
      <strong>No assigned courses</strong>
    )}

  </div>

  <span className="profile-detail-line"></span>

</div>

              </div>

            </section>

            {/* ================= ACCOUNT OVERVIEW ================= */}

            <section className="profile-location-panel">

              <div className="profile-panel-heading">

                <div>
                  <span className="profile-small-label">
                    SESSION INFORMATION
                  </span>

                  <h2>
                    Account Overview
                  </h2>
                </div>

              </div>

              <div className="profile-location-grid">

                <div className="location-data-item">
                  <span>ACCOUNT TYPE</span>

                  <strong>
                    Teacher
                  </strong>
                </div>

                <div className="location-data-item">
                  <span>ACCOUNT STATUS</span>

                  <strong>
                    {user ? "Signed In" : "Not Signed In"}
                  </strong>
                </div>

                <div className="location-data-item">
                  <span>WORKSPACE</span>

                  <strong>
                    Classive
                  </strong>
                </div>

                <div className="location-data-item">
                  <span>ROLE</span>

                  <strong>
                    Educator
                  </strong>
                </div>

              </div>

            </section>

            {/* Bottom system strip */}

            <div className="profile-system-strip">

              <div>
                <span className="profile-system-dot"></span>
                CLASSIVE ACCOUNT CONNECTED
              </div>

              <span>
                TEACHER WORKSPACE
              </span>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
};

export default Profile;