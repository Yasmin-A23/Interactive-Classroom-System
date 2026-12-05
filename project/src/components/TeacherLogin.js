import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { loginTeacher } from "../Store/UserSlice";

const teacherSchema = yup.object().shape({
  teacherId: yup
    .string()
    .required("Teacher ID is required"),

  password: yup
    .string()
    .required("Password is required"),
});

function TeacherLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const user = useSelector((state) => state.users.user);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(teacherSchema),
  });

  const onSubmit = async (data) => {
    setLoginError("");

    try {
      await dispatch(
        loginTeacher({
          teacherId: data.teacherId,
          password: data.password,
        })
      ).unwrap();
    } catch (error) {
  setLoginError(
    error || "Invalid Teacher ID or password."
  );
}
  };

  useEffect(() => {
    if (user) {
      navigate("/courses");
    }
  }, [user, navigate]);

  return (
    <div className="teacher-login-page">

      {/* Background decoration */}
      <div className="teacher-login-grid"></div>
      <div className="teacher-login-glow teacher-glow-one"></div>
      <div className="teacher-login-glow teacher-glow-two"></div>

      {/* Back button */}
      <button
        type="button"
        className="teacher-login-back"
        onClick={() => navigate("/")}
      >
        <span>←</span>
        Back to Home
      </button>

      <div className="teacher-login-wrapper">

        {/* ================= LEFT SIDE ================= */}
        <section className="teacher-login-info">

         <div className="teacher-brand">
  <div className="teacher-brand-icon teacher-glowing-cap">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient
          id="teacherCapGradient"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#27e8ff" />
          <stop offset="50%" stopColor="#74a7ff" />
          <stop offset="100%" stopColor="#b43cff" />
        </linearGradient>

        <filter id="teacherCapGlow">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g
        fill="none"
        stroke="url(#teacherCapGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#teacherCapGlow)"
      >
        <path d="M5 24 32 11l27 13-27 13L5 24Z" />
        <path d="M16 31v12c8 7 24 7 32 0V31" />
        <path d="M55 27v15" />
      </g>
    </svg>
  </div>

  <span>CLASSIVE</span>
</div>

          <div className="teacher-login-copy">

            <span className="teacher-login-kicker">
              TEACH • CONNECT • INSPIRE
            </span>

            <h1>
              Welcome back,
              <span> Educator.</span>
            </h1>

            <p>
              Everything you need to teach, manage your classroom,
              and stay connected with your students — all in one
              intelligent learning space.
            </p>

          </div>

          <div className="teacher-feature-list">

            <div className="teacher-feature">
              <div className="teacher-feature-icon">✦</div>

              <div>
                <h3>Smart Classroom</h3>
                <p>
                  Manage interactive learning experiences with ease.
                </p>
              </div>
            </div>

            <div className="teacher-feature">
              <div className="teacher-feature-icon">⌁</div>

              <div>
                <h3>Connected Learning</h3>
                <p>
                  Keep students, lessons, and resources connected.
                </p>
              </div>
            </div>

            <div className="teacher-feature">
              <div className="teacher-feature-icon">✓</div>

              <div>
                <h3>Simple & Organized</h3>
                <p>
                  Your teaching tools are always within reach.
                </p>
              </div>
            </div>

          </div>

        </section>


        {/* ================= RIGHT SIDE ================= */}
        <section className="teacher-login-form-side">

          <div className="teacher-login-card">

            <div className="teacher-card-top">

              <div className="teacher-card-icon">
                👩‍🏫
              </div>

              <span className="teacher-card-badge">
                Teacher Portal
              </span>

            </div>

            <h2>Welcome Back</h2>

            <p className="teacher-card-subtitle">
              Sign in to continue to your classroom.
            </p>


            <form
              onSubmit={handleSubmit(onSubmit)}
              className="teacher-login-form"
            >

              {/* Teacher ID */}
              <div className="teacher-field">

                <label htmlFor="teacherId">
                  Teacher ID
                </label>

                <div className="teacher-input-wrapper">

                  <span className="teacher-input-icon">
                    🪪
                  </span>

                  <input
                    id="teacherId"
                    type="text"
                    {...register("teacherId")}
                    placeholder="Enter your teacher ID"
                    autoComplete="username"
                  />

                </div>

                {errors.teacherId && (
                  <p className="teacher-error">
                    {errors.teacherId.message}
                  </p>
                )}

              </div>


              {/* Password */}
              <div className="teacher-field">

                <div className="teacher-label-row">
                  <label htmlFor="teacherPassword">
                    Password
                  </label>
                </div>

                <div className="teacher-input-wrapper">

                  <span className="teacher-input-icon">
                    🔒
                  </span>

                  <input
                    id="teacherPassword"
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="teacher-password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>

                </div>

                {errors.password && (
                  <p className="teacher-error">
                    {errors.password.message}
                  </p>
                )}

              </div>


              {/* Backend login error */}
              {loginError && (
                <div className="teacher-login-error-box">
                  ⚠ {loginError}
                </div>
              )}


              <button
                type="submit"
                className="teacher-login-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Signing in..."
                ) : (
                  <>
                    Enter Classroom
                    <span>→</span>
                  </>
                )}
              </button>

            </form>


            <div className="teacher-card-footer">
              <span className="teacher-security-dot"></span>
              Secure access to CLASSIVE
            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

export default TeacherLogin;