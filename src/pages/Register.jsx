import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    rollNumber: "",
    email: "",
    password: "",
    department: "",
    graduationYear: "",
    courseType: "",
    mobile: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("📦 FULL FORM DATA:", formData);

    // ✅ SEND ALL FIELDS (IMPORTANT FIX)
    const payload = {
      name: formData.fullName?.trim(),
      rollNumber: formData.rollNumber?.trim(),
      email: formData.email?.trim(),
      password: formData.password?.trim(),
      department: formData.department,
      graduationYear: formData.graduationYear,
      courseType: formData.courseType,
      mobile: formData.mobile,
    };

    console.log("📤 SENDING TO BACKEND:", payload);

    // validation
    if (
      !payload.name ||
      !payload.email ||
      !payload.password ||
      !payload.rollNumber ||
      !payload.department ||
      !payload.graduationYear ||
      !payload.courseType ||
      !payload.mobile
    ) {
      alert("All fields are required");
      return;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordRegex.test(payload.password)) {
      alert(
        "Password must contain 8+ chars, uppercase, lowercase, number, special character"
      );
      return;
    }

    try {
      const res = await API.post("/auth/register", payload);

      console.log("✅ SERVER RESPONSE:", res.data);

      alert("Registration Successful 🎉");
      navigate("/login");

    } catch (error) {
      console.error("❌ REGISTER ERROR:", error.response?.data || error.message);

      alert(error.response?.data?.message || "Registration Failed");
    }
  };

  return (
    <div className="register-container">
      <div className="register-card animate-card">
        <h1 className="title">Student Registration</h1>

        <form onSubmit={handleSubmit} className="form">

          <input
            name="fullName"
            placeholder="Full Name"
            onChange={handleChange}
            required
          />

          <input
            name="rollNumber"
            placeholder="Roll Number"
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
          />

          <select name="courseType" onChange={handleChange} required>
            <option value="">Select Course Type</option>
            <option value="UG">UG</option>
            <option value="PG">PG</option>
          </select>

          <select name="department" onChange={handleChange} required>
            <option value="">Select Department</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="IT">IT</option>
            <option value="MECH">MECH</option>
            <option value="CIVIL">CIVIL</option>
          </select>

          <input
            type="number"
            name="graduationYear"
            placeholder="Graduation Year"
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="mobile"
            placeholder="Mobile Number"
            onChange={handleChange}
            required
          />

          <button type="submit" className="btn-animate">
            Register
          </button>

        </form>
      </div>
    </div>
  );
}

export default Register;