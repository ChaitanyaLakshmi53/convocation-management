const express = require("express");
const router = express.Router();
const pool = require("../db");

// Create event
router.post("/", async (req, res) => {
  try {
    const {
      event_name,
      event_date,
      event_time,
      venue,
      description,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO events
       (event_name, event_date, event_time, venue, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        event_name,
        event_date,
        event_time,
        venue,
        description,
      ]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("CREATE EVENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all events
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM events ORDER BY event_date ASC"
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("FETCH EVENTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;