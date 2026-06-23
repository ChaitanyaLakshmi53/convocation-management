import { useEffect, useState } from "react";
import axios from "axios";
import "./NoticeManagement.css";

function NoticeManagement() {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const fetchNotices = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/admin/notices"
      );

      setNotices(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
  fetch("http://localhost:5000/api/admin/notices")
    .then((res) => res.json())
    .then((data) => {
      setNotices(data.data || []);
    })
    .catch((err) => console.error(err));
}, []);

  const addNotice = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/admin/notices",
        { title, message }
      );

      setTitle("");
      setMessage("");

      fetchNotices();
    } catch (error) {
      console.error(error);
      alert("Failed to add notice");
    }
  };

  const deleteNotice = async (id) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/notices/${id}`
      );

      fetchNotices();
    } catch (error) {
      console.error(error);
      alert("Failed to delete notice");
    }
  };

  return (
    <div className="notice-container">
      <h1>📢 Notice Management</h1>

      <form className="notice-form" onSubmit={addNotice}>
        <input
          type="text"
          placeholder="Notice Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Notice Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />

        <button type="submit">Add Notice</button>
      </form>

      <div className="notice-list">
        {notices.map((notice) => (
          <div key={notice.id} className="notice-card">
            <h3>{notice.title}</h3>

            <p>{notice.message}</p>

            <small>
              {new Date(notice.created_at).toLocaleString()}
            </small>

            <button
              className="delete-btn"
              onClick={() => deleteNotice(notice.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NoticeManagement;