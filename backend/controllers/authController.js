const db = require("../db");
const bcrypt = require("bcrypt");
const transporter = require("../config/mailer");


// ================= REGISTER =================
exports.register = async (req, res) => {
  try {
    console.log("BODY:", req.body);

    const {
      name,
      email,
      password,
      rollNumber,
      department,
      graduationYear,
      mobile,
      courseType
    } = req.body;

    // validation
    if (
      !name ||
      !email ||
      !password ||
      !rollNumber ||
      !department ||
      !graduationYear ||
      !mobile ||
      !courseType
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // check duplicate email
    const existing = await db.query(
      "SELECT * FROM students WHERE email=$1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // FIXED INSERT (NO MISMATCH)
    const result = await db.query(
      `INSERT INTO students
      (name, email, password, roll_number, department, graduation_year, mobile, course_type, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        name,
        email,
        hashedPassword,
        rollNumber,
        department,
        graduationYear,
        mobile,
        courseType,
        "Pending"
      ]
    );

    return res.status(201).json({
      message: "Registered successfully",
      user: result.rows[0]
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    return res.status(500).json({
      message: error.message
    });
  }
};
// ================= LOGIN =================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await db.query(
      "SELECT * FROM students WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    return res.json({
      message: "Login successful",
      user
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({ message: error.message });
  }
};
// =========================
// FORGOT PASSWORD (OTP)
// =========================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await db.query(
      "SELECT id FROM students WHERE email = $1",
      [email.trim()]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "Email not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await db.query(
      `UPDATE students
       SET otp = $1,
           otp_expires = $2
       WHERE email = $3`,
      [otp, expiry, email.trim()]
    );

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP",
      html: `<h2>Your OTP: ${otp}</h2><p>Valid for 10 minutes</p>`,
    });

    return res.json({
      message: "OTP sent successfully",
    });

  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};

// =========================
// VERIFY OTP
// =========================
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const result = await db.query(
      `SELECT id FROM students
       WHERE email = $1 AND otp = $2 AND otp_expires > NOW()`,
      [email.trim(), otp]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid or expired OTP",
      });
    }

    return res.json({
      message: "OTP verified",
    });

  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};

// =========================
// RESET PASSWORD
// =========================
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const result = await db.query(
      `SELECT id FROM students
       WHERE email = $1 AND otp = $2 AND otp_expires > NOW()`,
      [email.trim(), otp]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid or expired OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword.trim(), 10);

    await db.query(
      `UPDATE students
       SET password = $1,
           otp = NULL,
           otp_expires = NULL
       WHERE email = $2`,
      [hashedPassword, email.trim()]
    );

    return res.json({
      message: "Password reset successful",
    });

  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};