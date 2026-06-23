import { useState } from "react";
import axios from "axios";
import "./AssignSeat.css";

function AssignSeat() {
  const [formData, setFormData] = useState({
    student_id: "",
    venue_name: "",
    block: "",
    row_number: "",
    seat_number: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    try {
      await axios.post(
        "http://localhost:5000/api/seating/assign",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Seat assigned successfully");

      setFormData({
        student_id: "",
        venue_name: "",
        block: "",
        row_number: "",
        seat_number: "",
      });
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  return (
    <div className="assign-seat-container">
      <div className="assign-seat-card">
        <h2>Assign Seat</h2>

        <form className="assign-seat-form" onSubmit={handleSubmit}>
          <input
            type="number"
            name="student_id"
            placeholder="Student ID"
            value={formData.student_id}
            onChange={handleChange}
          />

          <input
            type="text"
            name="venue_name"
            placeholder="Venue Name"
            value={formData.venue_name}
            onChange={handleChange}
          />

          <input
            type="text"
            name="block"
            placeholder="Block"
            value={formData.block}
            onChange={handleChange}
          />

          <input
            type="number"
            name="row_number"
            placeholder="Row Number"
            value={formData.row_number}
            onChange={handleChange}
          />

          <input
            type="number"
            name="seat_number"
            placeholder="Seat Number"
            value={formData.seat_number}
            onChange={handleChange}
          />

          <button className="assign-seat-btn" type="submit">
            Assign Seat
          </button>
        </form>
      </div>
    </div>
  );
}

export default AssignSeat;