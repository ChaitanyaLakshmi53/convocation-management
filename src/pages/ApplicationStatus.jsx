import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ApplicationStatus.css";

function ApplicationStatus() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser || storedUser === "undefined") {
          setErrorMsg("Please login first.");
          setLoading(false);
          return;
        }

        const user = JSON.parse(storedUser);

        console.log("Logged User:", user);

        const res = await axios.get(
          `http://localhost:5000/api/application-status/${user.email}`
        );

        console.log("Application Status:", res.data);

        if (res.data.success) {
          setData(res.data.student);
        } else {
          setErrorMsg("No application found. Please register first.");
        }
      } catch (err) {
        console.error("Status Error:", err);
        setErrorMsg("Server error. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="status-container">
        <div className="loading-box">
          <div className="spinner"></div>
          <p>Loading Application Status...</p>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="status-container">
        <div className="error-card">
          <h2>⚠️ Error</h2>
          <p>{errorMsg}</p>
          <button onClick={() => navigate("/dashboard")}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="status-container fade-in">
      <div className="status-header">
        <h1>🎓 Application Status</h1>
        <p>Convocation Management System</p>
      </div>

      <div className="info-card">
        <p>
          <strong>Name:</strong> {data.name}
        </p>

        <p>
          <strong>Roll Number:</strong> {data.roll_number}
        </p>

        <p>
          <strong>Email:</strong> {data.email}
        </p>

        <p>
          <strong>Department:</strong> {data.department}
        </p>

        <p>
          <strong>Course:</strong> {data.course_type}
        </p>

        <p>
          <strong>Graduation Year:</strong> {data.graduation_year}
        </p>
      </div>

      <div className="status-grid">
        <div className={`status-box ${data.status || "pending"}`}>
          <h3>Application Status</h3>
          <p>{data.status || "Pending"}</p>
        </div>

        <div className="status-box pending">
          <h3>Document Verification</h3>
          <p>Pending</p>
        </div>

        <div className="status-box pending">
          <h3>Payment Verification</h3>
          <p>Pending</p>
        </div>

        <div className="status-box pending">
          <h3>Certificate Status</h3>
          <p>Not Generated</p>
        </div>
      </div>

      <div className="updates">
        <h2>Latest Updates</h2>

        <ul>
          <li>✔ Registration submitted successfully</li>
          <li>✔ Student record found</li>
          <li>⏳ Documents under verification</li>
          <li>⏳ Payment verification pending</li>
          <li>📢 Wait for admin approval</li>
        </ul>
      </div>
    </div>
  );
}

export default ApplicationStatus;