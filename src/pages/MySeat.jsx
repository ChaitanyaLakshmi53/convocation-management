import { useEffect, useState } from "react";
import axios from "axios";
import "./MySeat.css";

function MySeat() {
  const [seat, setSeat] = useState(null);

  useEffect(() => {
    const fetchSeat = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/seating/my-seat",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setSeat(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchSeat();
  }, []);

  return (
    <div className="my-seat-container">
      <div className="my-seat-card">
        <h2>Seating Arrangement</h2>

        {seat ? (
          <div className="seat-details">
            <div className="seat-item">
              <span className="seat-label">Venue</span>
              <span className="seat-value">{seat.venue_name}</span>
            </div>

            <div className="seat-item">
              <span className="seat-label">Block</span>
              <span className="seat-value">{seat.block}</span>
            </div>

            <div className="seat-item">
              <span className="seat-label">Row</span>
              <span className="seat-value">{seat.row_number}</span>
            </div>

            <div className="seat-item">
              <span className="seat-label">Seat Number</span>
              <span className="seat-badge">{seat.seat_number}</span>
            </div>
          </div>
        ) : (
          <p className="no-seat">Seat not assigned yet.</p>
        )}
      </div>
    </div>
  );
}

export default MySeat;