const express = require("express");
const router = express.Router();
const pool = require("../config/db");


// ===============================
// REGISTER CONVOCATION FORM
// ===============================
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      roll_number,
      department,
      email,
      mobile,
      attendance_type,
      course_type,
    } = req.body;

    // Insert data into PostgreSQL
    const result = await pool.query(
      `INSERT INTO convocation_applications 
      (name, roll_number, department, email, mobile, attendance_type, status,course_type)
      VALUES ($1,$2,$3,$4,$5,$6,'Pending')
      RETURNING *`,
      [name, roll_number, department, email, mobile, attendance_type,course_type]
    );

    // send created record back
    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error("REGISTER ERROR:", err.message);
    res.status(500).json({ error: "Registration failed" });
  }
});


// ===============================
// GET APPLICATION STATUS
// ===============================
router.get("/dashboard-stats", async (req, res) => {
  try {

    const totalResult = await pool.query(
      "SELECT COUNT(*) FROM convocation_registrations"
    );

    const approvedResult = await pool.query(
      "SELECT COUNT(*) FROM convocation_registrations WHERE LOWER(status)='approved'"
    );

    const pendingResult = await pool.query(
      "SELECT COUNT(*) FROM convocation_registrations WHERE LOWER(status)='pending'"
    );

    const rejectedResult = await pool.query(
      "SELECT COUNT(*) FROM convocation_registrations WHERE LOWER(status)='rejected'"
    );

    res.json({
      total: parseInt(totalResult.rows[0].count),
      approved: parseInt(approvedResult.rows[0].count),
      pending: parseInt(pendingResult.rows[0].count),
      rejected: parseInt(rejectedResult.rows[0].count),
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

module.exports = router;