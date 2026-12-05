
import React from "react";

export default function SessionControls({
  courses,
  coursesLoading,
  coursesError,
  course,
  setCourse,
  lecture,
  setLecture,
  active,
  onStart,
  onEnd,
  error
}) {
  return (
    <section className="classroom-pulse-panel classroom-pulse-session">

      <div className="classroom-pulse-panel-heading">
        <div>
          <span className="classroom-pulse-eyebrow">
            SESSION SETUP
          </span>
          <h2>Session controls</h2>
        </div>

        <span
          className={`classroom-pulse-status ${
            active ? "is-active" : "is-ended"
          }`}
        >
          <i />
          {active ? "SESSION ACTIVE" : "SESSION INACTIVE"}
        </span>
      </div>

      <div className="classroom-pulse-session-fields">

        <label>
          Course

          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            disabled={active || coursesLoading}
          >
            <option value="">
              {coursesLoading
                ? "Loading courses..."
                : "Select a course"}
            </option>

            {courses.map((item) => (
              <option
                key={item.courseId}
                value={String(item.courseId)}
              >
                {item.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          Lecture / topic title

          <input
            value={lecture}
            onChange={(e) => setLecture(e.target.value)}
            disabled={active}
            placeholder="e.g. Introduction to React Hooks"
          />
        </label>

        <div className="classroom-pulse-session-actions">

          {!active ? (
            <button
              className="classroom-pulse-btn primary"
              onClick={onStart}
              disabled={coursesLoading || courses.length === 0}
            >
              ▶ Start Session
            </button>
          ) : (
            <button
              className="classroom-pulse-btn danger"
              onClick={onEnd}
            >
              ■ End Session
            </button>
          )}

        </div>
      </div>

      {(error || coursesError) && (
        <p className="classroom-pulse-error" role="alert">
          {coursesError || error}
        </p>
      )}

    </section>
  );
}
