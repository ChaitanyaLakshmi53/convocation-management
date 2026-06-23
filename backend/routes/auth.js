import express from "express";
import pool from "../db.js";

const router = express.Router();

// REGISTER API
router.post("/register", async (req, res) => {
  try {
    console.log("REQUEST BODY:", req.body);

    const {
      Name,
      rollNumber,
      email,
      password,
      department,
      graduationYear,
      mobile,
      courseType,
      status
    } = req.body;

    const result = await pool.query(
      `INSERT INTO students 
      (name, roll_number, email, password, department, graduation_year, mobile, course_type,status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        Name,
        rollNumber,
        email,
        password,
        department,
        graduationYear,
        mobile,
        courseType,
        "pending"
      ]
    );

    res.json({
      success: true,
      user: result.rows[0]
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);
    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
});

export default router;