import React from "react";

export default function SessionHistory({
  sessions,
  loading,
  error,
  course
}) {

  const getDuration = (start, end) => {

    const seconds = Math.max(
      0,
      Math.round(
        (new Date(end) - new Date(start)) / 1000
      )
    );

    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  };


  const getStatus = (percentage, total) => {

    if (total === 0) {
      return {
        text: "No Responses",
        color: "#94a3b8"
      };
    }

    if (percentage >= 80) {
      return {
        text: "Great Progress",
        color: "#22c55e"
      };
    }

    if (percentage >= 50) {
      return {
        text: "Consider Reviewing",
        color: "#facc15"
      };
    }

    return {
      text: "More Explanation Needed",
      color: "#ef4444"
    };
  };


  return (

    <section className="pulse-history">

      <div className="pulse-history-heading">
        <h2>Session History</h2>

        <p>
          Review your previous classroom sessions.
        </p>
      </div>

      {!course ? (

        <p className="pulse-history-message">
          Select a course to view its session history.
        </p>

      ) : loading ? (

        <p className="pulse-history-message">
          Loading previous sessions...
        </p>

      ) : error ? (

        <p className="pulse-history-error">
          {error}
        </p>

      ) : sessions.length === 0 ? (

        <p className="pulse-history-message">
          No previous sessions for this course.
        </p>

      ) : (

        <div className="pulse-history-grid">

          {sessions.map(item => {

            const status = getStatus(
              item.understandingPercentage,
              item.totalResponses
            );

            return (

              <article
                className="pulse-history-card"
                key={item._id}
              >

                <div className="pulse-history-card-header">

                  <h3>{item.lecture}</h3>

                  {item.isDemo && (
                    <span className="pulse-history-demo">
                      DEMO
                    </span>
                  )}

                </div>

                <p className="pulse-history-date">
                  {new Date(item.endedAt).toLocaleString()}
                </p>

                <div className="pulse-history-stats">

                  <div>
                    <span>Responses</span>
                    <strong>{item.totalResponses}</strong>
                  </div>

                  <div>
                    <span>Understanding</span>
                    <strong style={{ color: status.color }}>
                      {item.totalResponses === 0
                        ? "N/A"
                        : `${item.understandingPercentage}%`}
                    </strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>
                      {getDuration(
                        item.startedAt,
                        item.endedAt
                      )}
                    </strong>
                  </div>

                </div>

                <div className="pulse-history-progress">

                  <div
                    style={{
                      width: `${item.understandingPercentage}%`,
                      background: status.color
                    }}
                  />

                </div>

                <p style={{ color: status.color }}>
                  {status.text}
                </p>

                <div className="pulse-history-counts">

                  <span style={{ color: "#22c55e" }}>
                    Understand: {item.counts.understand}
                  </span>

                  <span style={{ color: "#facc15" }}>
                    Clarification: {item.counts.clarification}
                  </span>

                  <span style={{ color: "#ef4444" }}>
                    Confused: {item.counts.confused}
                  </span>

                </div>

              </article>

            );

          })}

        </div>

      )}

    </section>

  );
}