import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import { useSelector } from "react-redux";
import axios from "axios";
import ClassroomHeader from "./ClassroomHeader";

import "react-big-calendar/lib/css/react-big-calendar.css";
import "../App.css";

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [title, setTitle] = useState("");

  // Logged-in user from Redux
  const user = useSelector((state) => state.users.user);

  /* =====================================================
     LOAD EVENTS FROM MONGODB
     ===================================================== */
  useEffect(() => {
    const fetchEvents = async () => {
      const token = sessionStorage.getItem("teacherToken");

if (!user?.teacherId || !token) {
  setEvents([]);
  return;
}
     

      try {
        const response = await axios.get(
  "http://127.0.0.1:5001/api/get-events",
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);
      

       const formattedEvents = response.data.map((event) => ({
  ...event,
  start: new Date(event.start),
  end: new Date(event.end),
}));

// Remove duplicate events from the UI
const uniqueEvents = formattedEvents.filter(
  (event, index, self) =>
    index ===
    self.findIndex(
      (item) =>
        item.title.trim().toLowerCase() ===
          event.title.trim().toLowerCase() &&
        moment(item.start).isSame(event.start, "day")
    )
);

setEvents(uniqueEvents);
      } catch (error) {
        console.error("Error loading events:", error);
      }
    };

    fetchEvents();
  }, [user]);

  /* =====================================================
     EVENT COLORS
     ===================================================== */
  const getEventColor = (eventTitle) => {
    const text = eventTitle.toLowerCase();

    if (text.includes("quiz")) return "green";
    if (text.includes("assignment")) return "blue";
    if (text.includes("final")) return "red";
    if (text.includes("practical")) return "yellow";

    return "cyan";
  };

  const getColorHex = (colorName) => {
    switch (colorName) {
      case "blue":
        return "#3b82f6";

      case "green":
        return "#10b981";

      case "red":
        return "#f43f5e";

      case "yellow":
        return "#f59e0b";

      case "cyan":
        return "#22d3ee";

      default:
        return "#22d3ee";
    }
  };

  /* =====================================================
     SELECT CALENDAR SLOT
     ===================================================== */
  const handleSelectSlot = (slotInfo) => {
    setSelectedSlot(slotInfo);
    setTitle("");
    setShowForm(true);
  };

  /* =====================================================
     SAVE EVENT TO MONGODB
     ===================================================== */
  const handleAddEvent = async () => {
  if (!title.trim() || !user || !selectedSlot) return;

  const cleanTitle = title.trim();
  const color = getEventColor(cleanTitle);

  // Prevent duplicate events on the same date
  const alreadyExists = events.some((event) => {
    return (
      event.title.trim().toLowerCase() === cleanTitle.toLowerCase() &&
      moment(event.start).isSame(selectedSlot.start, "day")
    );
  });

  if (alreadyExists) {
    alert("This event already exists on this date.");
    return;
  }

  const eventData = {
  title: cleanTitle,
  start: selectedSlot.start,
  end: selectedSlot.end,
  color,
};



  try {
    const response = await axios.post(
  "http://127.0.0.1:5001/api/add-event",
  eventData,
  {
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("teacherToken")}`
    }
  }
);


    const savedEvent = {
      ...response.data,
      start: new Date(response.data.start),
      end: new Date(response.data.end),
    };

    setEvents((previousEvents) => [
      ...previousEvents,
      savedEvent,
    ]);

    setTitle("");
    setSelectedSlot(null);
    setShowForm(false);

  } catch (error) {
    console.error("Save error:", error);
    alert("Failed to save event to database");
  }
};

  /* =====================================================
     CALENDAR EVENT STYLE
     ===================================================== */
  const eventStyleGetter = (event) => {
    const eventColor = getColorHex(event.color);

    return {
      style: {
        background: `${eventColor}18`,
        border: `1px solid ${eventColor}55`,
        borderLeft: `3px solid ${eventColor}`,
        borderRadius: "6px",
        color: eventColor,
        padding: "3px 6px",
        fontWeight: "700",
        fontSize: "10px",
        boxShadow: `0 0 12px ${eventColor}12`,
      },
    };
  };

  /* =====================================================
     UPCOMING EVENTS
     ===================================================== */
  const upcomingEvents = [...events]
    .filter((event) =>
      moment(event.start).endOf("day").isSameOrAfter(moment())
    )
    .sort(
      (a, b) =>
        new Date(a.start).getTime() -
        new Date(b.start).getTime()
    )
    .slice(0, 5);

  return (
    <div className="app-container">
      <ClassroomHeader />

      <main className="calendar-page">

        {/* Decorative Background */}
        <div className="calendar-background-grid"></div>
        <div className="calendar-glow calendar-glow-one"></div>
        <div className="calendar-glow calendar-glow-two"></div>

        <div className="calendar-content">

          {/* ================= HEADER ================= */}

          <section className="calendar-page-heading">

            <div>
              <span className="calendar-kicker">
                SCHEDULE
              </span>

              <h1>
                Class <span>Calendar</span>
              </h1>

              <p>
                Organize lectures, quizzes, assignments and
                important academic deadlines.
              </p>
            </div>

            <div className="calendar-summary">

              <div className="calendar-summary-top">
                <span className="calendar-live-dot"></span>
                YOUR SCHEDULE
              </div>

              <strong>
                {events.length
                  .toString()
                  .padStart(2, "0")}
              </strong>

              <p>
                {events.length === 1
                  ? "Scheduled event"
                  : "Scheduled events"}
              </p>

            </div>

          </section>

          {/* ================= MAIN AREA ================= */}

          <section className="calendar-dashboard">

            {/* CALENDAR */}

            <div className="calendar-panel">

              <div className="calendar-panel-heading">

                <div>
                  <span className="calendar-section-label">
                    ACADEMIC TIMELINE
                  </span>

                  <h2>Schedule Overview</h2>
                </div>

                <div className="calendar-legend">

                  <span>
                    <i className="legend-dot quiz-dot"></i>
                    Quiz
                  </span>

                  <span>
                    <i className="legend-dot assignment-dot"></i>
                    Assignment
                  </span>

                  <span>
                    <i className="legend-dot final-dot"></i>
                    Final
                  </span>

                  <span>
                    <i className="legend-dot practical-dot"></i>
                    Practical
                  </span>

                </div>

              </div>

              <div className="calendar-component-wrapper">

                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  eventPropGetter={eventStyleGetter}
                  selectable
                  onSelectSlot={handleSelectSlot}
                  views={[
                    "month",
                    "week",
                    "day",
                    "agenda",
                  ]}
                  defaultView={Views.MONTH}
                  style={{ height: 720 }}
                />

              </div>

            </div>

            {/* ================= UPCOMING ================= */}

            <aside className="upcoming-panel">

              <div className="upcoming-panel-heading">

                <span className="calendar-section-label">
                  NEXT UP
                </span>

                <h2>Upcoming</h2>

                <p>
                  Your nearest scheduled activities.
                </p>

              </div>

              <div className="upcoming-events-list">

                {upcomingEvents.length === 0 ? (

                  <div className="calendar-empty-state">

                    <div className="empty-calendar-icon">
                      +
                    </div>

                    <h3>No upcoming events</h3>

                    <p>
                      Select a date on the calendar to
                      create your first event.
                    </p>

                  </div>

                ) : (

                  upcomingEvents.map((event) => {

                    const eventColor =
                      getColorHex(event.color);

                    return (
                      <div
                        className="upcoming-event"
                        key={
                          event._id ||
                          `${event.title}-${event.start}`
                        }
                      >

                        <div
                          className="upcoming-date"
                          style={{
                            borderColor:
                              `${eventColor}40`,
                            background:
                              `${eventColor}0D`,
                          }}
                        >

                          <span>
                            {moment(event.start)
                              .format("MMM")
                              .toUpperCase()}
                          </span>

                          <strong>
                            {moment(event.start)
                              .format("DD")}
                          </strong>

                        </div>

                        <div className="upcoming-event-info">

                          <span
                            className="event-type-indicator"
                            style={{
                              color: eventColor,
                            }}
                          >
                            ● EVENT
                          </span>

                          <h3>
                            {event.title}
                          </h3>

                          <p>
                            {moment(event.start).format(
                              "dddd, MMMM D"
                            )}
                          </p>

                        </div>

                      </div>
                    );
                  })

                )}

              </div>

              <div className="upcoming-tip">

                <span>+</span>

                <p>
                  Click any date or time slot to add a
                  new event.
                </p>

              </div>

            </aside>

          </section>

        </div>

        {/* =====================================================
            ADD EVENT MODAL
            ===================================================== */}

        {showForm && selectedSlot && (

          <div
            className="calendar-modal-overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setShowForm(false);
              }
            }}
          >

            <div className="calendar-event-modal">

              <button
                className="calendar-modal-close"
                onClick={() => setShowForm(false)}
                type="button"
              >
                ×
              </button>

              <span className="calendar-modal-kicker">
                + NEW SCHEDULE
              </span>

              <h2>Add Event</h2>

              <p className="calendar-modal-description">
                Add an activity to your academic calendar.
              </p>

              <div className="selected-date-box">

                <div className="selected-date-icon">
                  ◫
                </div>

                <div>
                  <span>SELECTED DATE</span>

                  <strong>
                    {moment(
                      selectedSlot.start
                    ).format(
                      "dddd, MMMM D, YYYY"
                    )}
                  </strong>
                </div>

              </div>

              <div className="calendar-input-group">

                <label>EVENT TITLE</label>

                <input
                  type="text"
                  placeholder="e.g. FullStack Quiz"
                  value={title}
                  autoFocus
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddEvent();
                    }
                  }}
                />

                <small>
                  Use words like Quiz, Assignment,
                  Practical or Final for automatic
                  color coding.
                </small>

              </div>

              <div className="calendar-modal-actions">

                <button
                  type="button"
                  className="calendar-cancel-button"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="calendar-add-button"
                  onClick={handleAddEvent}
                  disabled={!title.trim()}
                >
                  Add Event
                  <span>→</span>
                </button>

              </div>

            </div>

          </div>

        )}

      </main>
    </div>
  );
};

export default CalendarPage;