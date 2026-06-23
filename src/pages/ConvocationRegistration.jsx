import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./ConvocationRegistration.css";

function ConvocationRegistration() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    studentEmail: "",
    attendanceType: "",
    participation: "",
    declaration: false,
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (user) {
      setFormData((prev) => ({
        ...prev,
        studentEmail: user.email,
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const user = JSON.parse(localStorage.getItem("user"));

    const res = await API.post("/convocation/register", {
      studentEmail: user.email,
      attendanceType: formData.attendanceType,
      participation: formData.participation,
      declaration: formData.declaration
    });

    console.log("SUCCESS:", res.data);

    alert("Registration Successful 🎉");

    // 🚀 REDIRECT TO APPLICATION STATUS
    navigate("/application-status");

  } catch (err) {
    console.log("ERROR:", err.response?.data || err.message);
    alert("Server Error - Check Backend");
  }
};
  return (
    <div className="convocation-container">
      <div className="convocation-card">

        <h1>🎓 Convocation Registration</h1>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <label>Attendance Type</label>

            <select
              name="attendanceType"
              value={formData.attendanceType}
              onChange={handleChange}
              required
            >
              <option value="">Select Attendance Type</option>
              <option value="In Person">In Person</option>
              <option value="In Absentia">In Absentia</option>
            </select>
          </div>

          <div className="input-group">
            <label>Participation</label>

            <select
              name="participation"
              value={formData.participation}
              onChange={handleChange}
              required
            >
              <option value="">Select Option</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="checkbox-group">
            <input
              type="checkbox"
              name="declaration"
              checked={formData.declaration}
              onChange={handleChange}
            />

            <label>
              I hereby declare that all information provided is correct.
            </label>
          </div>

          <button
            type="submit"
            className="submit-btn"
          >
            Submit Registration
          </button>

        </form>

      </div>
    </div>
  );
}

export default ConvocationRegistration;