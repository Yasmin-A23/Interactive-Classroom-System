import React, { useState, useEffect } from "react"; // 1. Added useEffect
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import { Container, Card, CardBody } from "reactstrap";
import { useSelector } from "react-redux"; // 2. Added useSelector
import axios from "axios"; // 3. Added axios
import ClassroomHeader from "./ClassroomHeader";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "../App.css";

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [title, setTitle] = useState("");

  // 4. Get the logged-in user from Redux
  const user = useSelector((state) => state.users.user);

  // 5. ADDED: Load events from MongoDB when the page opens
  useEffect(() => {
    const fetchEvents = async () => {
      // Check for user name or fullName depending on your login storage
      const nameToQuery = user?.name || user?.fullName;
      
      if (nameToQuery) {
        try {
          const response = await axios.get(`http://localhost:5000/api/get-events/${nameToQuery}`);
          // Convert date strings from DB into real Javascript Date objects
          const formatted = response.data.map(ev => ({
            ...ev,
            start: new Date(ev.start),
            end: new Date(ev.end)
          }));
          setEvents(formatted);
        } catch (err) {
          console.error("Error loading events:", err);
        }
      }
    };
    fetchEvents();
  }, [user]);

  const getEventColor = (title) => {
    const t = title.toLowerCase();
    if (t.includes("quiz")) return "green";
    if (t.includes("assignment")) return "blue";
    if (t.includes("final")) return "red";
    if (t.includes("practical")) return "yellow";
    return "black";
  };

  const getColorHex = (colorName) => {
    switch (colorName) {
      case "blue": return "#3b82f6";
      case "green": return "#22c55e";
      case "red": return "#ef4444";
      case "yellow": return "#eab308";
      default: return "#2d3436";
    }
  };

  const handleSelectSlot = (slotInfo) => {
    setSelectedSlot(slotInfo);
    setShowForm(true);
  };

  // 6. UPDATED: Save the event to MongoDB instead of just local state
  const handleAddEvent = async () => {
    if (!title || !user) return;
    const color = getEventColor(title);
    const nameToSave = user.name || user.fullName;

    const eventData = {
      title,
      start: selectedSlot.start,
      end: selectedSlot.end,
      color,
      userName: nameToSave // This links the event to this specific user
    };

    try {
      const response = await axios.post("http://localhost:5000/api/add-event", eventData);
      
      // Update local state with the saved event from the database
      setEvents([
        ...events,
        {
          ...response.data,
          start: new Date(response.data.start),
          end: new Date(response.data.end),
        },
      ]);

      setTitle("");
      setShowForm(false);
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save event to database");
    }
  };

  const eventStyleGetter = (event) => {
    return {
      style: {
        backgroundColor: getColorHex(event.color),
        borderRadius: "10px",
        color: "white",
        border: "none",
        padding: "5px",
      },
    };
  };

  return (
    <div className="app-container">
      <ClassroomHeader />
      <div className="calendar-bg">
        <Container className="d-flex justify-content-center">
          <Card className="calendar-card shadow-lg">
            <CardBody>
              <h5 className="calendar-title">📅 Class Calendar</h5>

              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: 450 }}
                eventPropGetter={eventStyleGetter}
                selectable
                onSelectSlot={handleSelectSlot}
                views={['month', 'week', 'day', 'agenda']}
                defaultView={Views.MONTH}
              />

              {showForm && (
                <div className="add-event-form shadow-sm">
                  <h6>Add New Event</h6>
                  <p className="text-muted small">Selected: {moment(selectedSlot.start).format("LL")}</p>
                  <input
                    type="text"
                    placeholder="e.g. Math Quiz, Java Assignment, Final Exam..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="form-control mb-2"
                  />
                  <div className="d-flex gap-2">
                    <button onClick={handleAddEvent} className="btn btn-primary btn-sm flex-grow-1">
                      Add to Calendar
                    </button>
                    <button onClick={() => setShowForm(false)} className="btn btn-light btn-sm">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="upcoming-section">
                <h6 className="mb-3">Upcoming Schedule</h6>
                {events.length === 0 && <p className="text-muted small">Click a date on the calendar to add events.</p>}
                
                {events.map((event, index) => (
                  <div key={index} className="event-item mb-2 shadow-sm">
                    <span 
                      className="event-badge" 
                      style={{ backgroundColor: getColorHex(event.color) }}
                    >
                      {event.start.getDate()}
                    </span>
                    <div className="ms-3">
                      <div className="fw-bold" style={{ fontSize: '0.9rem' }}>{event.title}</div>
                      <small className="text-muted">
                        {moment(event.start).format("dddd, MMMM D")}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </Container>
      </div>
    </div>
  );
};

export default CalendarPage;