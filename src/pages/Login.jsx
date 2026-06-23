import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";;
import "./Login.css";
import API from "../api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post(
        "/auth/login",
        formData
      );

      console.log("Login Response:", response.data);

      // Save complete user
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      // Save email separately for Application Status page
      localStorage.setItem(
        "email",
        response.data.user.email
      );

      // Save student ID
      localStorage.setItem(
        "studentId",
        response.data.user.id
      );

      console.log(
        "Saved User:",
        localStorage.getItem("user")
      );

      console.log(
        "Saved Email:",
        localStorage.getItem("email")
      );

      alert("Login Successful 🎉");

      navigate("/dashboard");

    } catch (error) {
      console.error(
        "Login Error:",
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        "Login Failed ❌"
      );
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h1>Student Login</h1>

        <p>Login to access your Convocation Dashboard</p>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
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
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="login-btn"
          >
            Login
          </button>

        </form>

        <div className="extra-links">
  <Link to="/forgot-password">Forgot Password?</Link>
  <Link to="/register">Create Account</Link>
</div>

      </div>
    </div>
  );
}

export default Login;