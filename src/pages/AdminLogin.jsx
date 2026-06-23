import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [adminData, setAdminData] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setAdminData({
      ...adminData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/admin/login", adminData);

      console.log("Admin Login Response:", res.data);

      if (res.data.success) {
        localStorage.setItem(
          "admin",
          JSON.stringify(res.data.admin)
        );

        alert("Admin Login Successful 🎉");

        navigate("/admin-dashboard");
      } else {
        setError(res.data.message || "Login failed ❌");
      }

    } catch (error) {
      console.log("Admin Login Error:", error);

      setError(
        error.response?.data?.message ||
        "Server error. Try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">

      <div className="admin-login-card">

        <h1>🎓 Admin Login</h1>
        <p>JNTUGV UCEV Convocation Management System</p>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-box">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Enter Username"
              value={adminData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={adminData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="admin-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default AdminLogin;