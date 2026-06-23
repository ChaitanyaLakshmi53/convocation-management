import { useEffect, useState } from "react";
import axios from "axios";
import "./EventManagement.css";

function EventManagement() {
  const [events, setEvents] = useState([]);

  const [form, setForm] = useState({
    event_name: "",
    description: "",
    event_date: "",
    event_time: "",
    venue: "",
  });

  const fetchEvents = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/events"
      );

      setEvents(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      console.error("FETCH EVENTS ERROR:", error);
      setEvents([]);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/events",
        form
      );

      alert("Event added successfully");

      setForm({
        event_name: "",
        description: "",
        event_date: "",
        event_time: "",
        venue: "",
      });

      fetchEvents();
    } catch (error) {
      console.error("ADD EVENT ERROR:", error);
      alert("Failed to add event");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/events/${id}`
      );

      fetchEvents();
    } catch (error) {
      console.error("DELETE EVENT ERROR:", error);
      alert("Failed to delete event");
    }
  };

  return (
    <div className="event-management-container">
      <h2 className="event-management-title">
        🎓 Event Management
      </h2>

      <form className="event-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="event_name"
          placeholder="Event Title"
          value={form.event_name}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Event Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="event_date"
          value={form.event_date}
          onChange={handleChange}
          required
        />

        <input
          type="time"
          name="event_time"
          value={form.event_time}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="venue"
          placeholder="Venue"
          value={form.venue}
          onChange={handleChange}
          required
        />

        <button type="submit" className="add-event-btn">
          Add Event
        </button>
      </form>

      {events.length === 0 ? (
        <div className="no-events">
          No events available.
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div key={event.id} className="event-card">
              <h3>{event.event_name}</h3>

              <p className="event-description">
                {event.description}
              </p>

              <p className="event-meta">
                📅 {event.event_date}
              </p>

              <p className="event-meta">
                🕒 {event.event_time}
              </p>

              <p className="event-meta">
                📍 {event.venue}
              </p>

              <button
                className="delete-btn"
                onClick={() => handleDelete(event.id)}
              >
                Delete Event
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EventManagement;