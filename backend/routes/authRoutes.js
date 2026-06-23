const express = require("express");
const router = express.Router();

const {
  register,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
} = require("../controllers/authController");

// =========================
// AUTH ROUTES
// =========================

router.post("/register", register);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/reset-password", resetPassword);

// =========================
// STUDENT STATUS ROUTE
// =========================

router.get("/status/:id", async (req, res) => {
  try {
    const db = require("../db");

    const result = await pool.query(
      "SELECT * FROM students WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("STATUS ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;