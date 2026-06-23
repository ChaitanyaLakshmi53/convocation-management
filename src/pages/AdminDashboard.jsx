import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";

function AdminDashboard() {
  // ================= STATES =================
  const [counts, setCounts] = useState({
    approved: 0,
    rejected: 0,
    pending: 0,
    total: 0,
  });

  const [applications, setApplications] = useState([]);

  // ================= FETCH DASHBOARD COUNTS =================
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/admin/dashboard-count")
      .then((res) => {
        setCounts({
          approved: Number(res.data.approved || 0),
          rejected: Number(res.data.rejected || 0),
          pending: Number(res.data.pending || 0),
          total:
            Number(res.data.approved || 0) +
            Number(res.data.rejected || 0) +
            Number(res.data.pending || 0),
        });
      })
      .catch((err) => console.log(err));
  }, []);

  // ================= FETCH STUDENTS =================
  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/students");
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log("Students API Error:", err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // ================= STATUS UPDATE (IMPORTANT FIX) =================
  const updateStatus = async (id, status) => {
    try {
      const res = await axios.put(
        `http://localhost:5000/api/student-status/${id}`,
        { status }
      );

      alert(res.data.message);

      // refresh data after update
      fetchStudents();
    } catch (err) {
      console.log("STATUS UPDATE ERROR:", err);
      alert("Failed to update status");
    }
  };

  // ================= STATUS STYLE =================
  const getStatusClass = (status) => {
    switch ((status || "").toLowerCase()) {
      case "approved":
        return "status approved";
      case "rejected":
        return "status rejected";
      default:
        return "status pending";
    }
  };

  return (
    <div className="dashboard-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2>🎓 Admin Panel</h2>

        <nav>
          <Link to="/">📊 Dashboard</Link>
          <Link to="/manage-students">👨‍🎓 Students</Link>
          <Link to="/document-verification">📂 Documents</Link>
          <Link to="/admin/certificates">🎓 Certificates</Link>
          <Link to="/admin/payments">💳 Payments</Link>
          <Link to="/admin/seating">🪑 Seating Arrangement</Link>
          <Link to="/admin/events">📅 Events</Link>
          <Link to="/admin/notices">📢 Notices</Link>
          <Link to="/admin/reports">📊 Reports</Link>
          <Link to="/settings">⚙️ Settings</Link>
          <Link to="/" className="logout">🚪 Logout</Link>
        </nav>
      </aside>

      {/* MAIN */}
      <main className="main-content">
        {/* HEADER */}
        <header className="header">
          <h1>University Convocation Admin Dashboard</h1>
          <p>Manage Students, Events, Documents & Convocation System</p>
        </header>

        {/* STATS */}
        <section className="stats-grid">
          <div className="card blue">
            <h2>{counts.total}</h2>
            <p>Total Applications</p>
          </div>

          <div className="card green">
            <h2>{counts.approved}</h2>
            <p>Approved</p>
          </div>

          <div className="card orange">
            <h2>{counts.pending}</h2>
            <p>Pending</p>
          </div>

          <div className="card red">
            <h2>{counts.rejected}</h2>
            <p>Rejected</p>
          </div>
        </section>

        {/* MODULES */}
        <section className="modules">
          <Link to="/manage-students" className="module-card">👨‍🎓 Students</Link>
          <Link to="/document-verification" className="module-card">📂 Document Verification</Link>
          <Link to="/admin/seating" className="module-card">🪑 Seating Arrangement</Link>
          <Link to="/admin/events" className="module-card">📅 Events Management</Link>
          <Link to="/admin/payments" className="module-card">💳 Payments</Link>
          <Link to="/admin/certificates" className="module-card">📜 Certificates</Link>
          <Link to="/admin/notices" className="module-card">📢 Notices</Link>
          <Link to="/admin/reports" className="module-card">📊 Reports</Link>
        </section>

        {/* RECENT APPLICATIONS */}
        <section className="recent">
          <h2>📌 Recent Applications</h2>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Status</th>
               
              </tr>
            </thead>

            <tbody>
              {applications.slice(0, 5).map((s, index) => (
                <tr key={s.id || index}>
                  <td>{s.name}</td>
                  <td>{s.roll_number}</td>
                  <td>{s.department}</td>

                  <td>
                    <span className={getStatusClass(s.status)}>
                      {(s.status || "pending").toUpperCase()}
                    </span>
                  </td>

                 
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;