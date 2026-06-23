const express = require("express");
const cors = require("cors");
const multer = require("multer");
const bcrypt = require("bcrypt");
require("dotenv").config();
const PDFDocument = require("pdfkit");
const puppeteer = require("puppeteer");
const pool = require("./db");
const path = require("path");
const fs = require("fs");
const app = express();
const { Pool } = require("pg");
const transporter = require("./config/mailer");


app.get("/test-db", async (req, res) => {
  const data = await Convocation.find();
  res.json(data);
});
// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const adminRoutes = require("./routes/adminRoutes");
const eventRoutes = require("./routes/eventRoutes");
const authRoutes = require("./routes/authRoutes");
const seatingRoutes = require("./routes/seatingRoutes");
const testMailRoutes = require("./routes/testMailRoutes");
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/seating", seatingRoutes);
app.use("/api", testMailRoutes);
// ================= MULTER =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// ================= TEST =================
app.get("/", (req, res) => {
  res.send("🎓 Backend Running Successfully!");
});

// ================= REGISTER =================
app.post("/api/auth/register", async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const {
      fullName,
      rollNumber,
      email,
      password,
      department,
      graduationYear,
      mobile,
      course_type
    } = req.body;

    const finalCourseType = course_type || "UG";

    const result = await pool.query(
      `INSERT INTO students
      (name, roll_number, email, password, department, graduation_year, mobile, course_type)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *`,
      [
        fullName,
        rollNumber,
        email,
        password,
        department,
        graduationYear,
        mobile,
        finalCourseType
      ]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.log("REGISTER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});// ================= LOGIN =================
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

   const result = await pool.query(
  "SELECT * FROM students WHERE email=$1",
  [email]
);

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "User not found ❌" });
    }

    const user = result.rows[0];

    if (user.password !== password) {
      return res.status(400).json({ message: "Incorrect password ❌" });
    }

    res.json({
      message: "Login successful 🎉",
      user: {
        id: user.id,
        fullName: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    console.log("LOGIN ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// ================= PROFILE =================
app.get("/api/student/profile/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM students WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    res.json({
      student: result.rows[0]
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server error"
    });
  }
});
// ================= DOCUMENT UPLOAD =================
app.post(
  "/api/documents/upload",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "aadhaar", maxCount: 1 },
    { name: "certificate", maxCount: 1 },
    { name: "receipt", maxCount: 1 },
    { name: "signature", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const email = req.body.email;
      const files = req.files;

      for (const type in files) {
        const file = files[type][0];

        await pool.query(
          `INSERT INTO documents
          (student_email, document_type, file_path)
          VALUES ($1,$2,$3)`,
          [email, type, file.path]
        );
      }

      res.json({ message: "Documents uploaded successfully 🎉" });

    } catch (error) {
      console.log("UPLOAD ERROR:", error);
      res.status(500).json({ message: error.message });
    }
  }
);

// ================= CONVOCATION REGISTER =================
app.post("/api/convocation/register", async (req, res) => {
  try {
    const {
      studentEmail,
      attendanceType,
      participation,
      declaration,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO convocation_registrations
      (student_email, attendance_type, participation, declaration, status)
      VALUES ($1,$2,$3,$4,'pending')
      RETURNING *`,
      [
        studentEmail,
        attendanceType,
        participation,
        declaration,
      ]
    );

    res.json({
      message: "Convocation Registration Successful 🎉",
      registration: result.rows[0],
    });

  } catch (error) {
    console.log("CONVOCATION ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// ================= GET CONVOCATION =================
app.get("/api/convocation/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM convocation WHERE email=$1",
      [email]
    );

    res.json(result.rows[0] || null);
  } catch (err) {
    console.error("GET CONVOCATION ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});
app.put("/api/admin/document-status/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await pool.query(
      "UPDATE students SET status = $1 WHERE id = $2",
      [status, id]
    );

    res.json({ success: true });
  } catch (err) {
    console.log(err);
    res.json({ success: false });
  }
});

app.get("/api/application-status/:email", async (req, res) => {
  try {
    const { email } = req.params;

    const result = await pool.query(
      "SELECT * FROM students WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No application found",
      });
    }

    res.json({
      success: true,
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Application Status Error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

app.get("/api/certificate-pdf/:type/:email", async (req, res) => {
  try {
    const { type, email } = req.params;

    // Get student details
    const studentResult = await pool.query(
      "SELECT * FROM students WHERE email = $1",
      [email]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).send("Student not found");
    }

    const student = studentResult.rows[0];

    // Get convocation details
    const convocationResult = await pool.query(
      "SELECT * FROM convocation WHERE email = $1",
      [email]
    );

    const convocation = convocationResult.rows[0];

    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${type}-certificate.pdf`
    );

    doc.pipe(res);

    // Border
    doc.rect(40, 40, 520, 700).stroke();

    // Header
    doc
      .fillColor("#3b5bdb")
      .rect(40, 40, 520, 60)
      .fill();

    doc.fillColor("white")
      .fontSize(22)
      .text("JNTUGV UCEV", 40, 60, {
        align: "center",
      });

    doc.fillColor("black");
    doc.moveDown(4);

    if (type === "pass") {
      doc
        .fontSize(20)
        .text("CONVOCATION ENTRY PASS", {
          align: "center",
        });

      doc.moveDown(2);

      doc.fontSize(14);
      doc.text(`Name: ${student.name || "N/A"}`);
      doc.text(`Roll Number: ${student.roll_number || "N/A"}`);
      doc.text(`Department: ${student.department || "N/A"}`);
      doc.text(`Email: ${student.email}`);
      doc.text(`Reporting Time: 09:00 AM`);
      doc.text(`Venue: Main Auditorium`);

      doc.moveDown(2);

      doc.text(
        `Payment Status: ${
          student?.payment_status || "Pending"
        }`
      );

      doc.text(
        `Application Status: ${
          student?.application_status || "Pending"
        }`
      );

    } else if (type === "degree") {

      doc
        .fontSize(20)
        .text("PROVISIONAL DEGREE CERTIFICATE", {
          align: "center",
        });

      doc.moveDown(3);

      doc.fontSize(14).text(
        `This is to certify that ${
          student.name || "Student"
        } has successfully completed all academic requirements.`
      );

      doc.moveDown();

      doc.text(
        `Roll Number: ${student.roll_number || "N/A"}`
      );

      doc.text(
        `Department: ${student.department || "N/A"}`
      );

      doc.text(
        `Graduation Year: ${
          student.graduation_year || "2026"
        }`
      );

      doc.moveDown(3);

      doc.text(
        "Controller of Examinations",
        {
          align: "left",
        }
      );

      doc.text(
        "Vice Chancellor",
        {
          align: "right",
        }
      );

    } else {
      return res.status(400).send("Invalid certificate type");
    }

    doc.end();

  } catch (err) {
    console.error("PDF ERROR:", err);
    res.status(500).send("Server error generating PDF");
  }
});
// ================= ADMIN LOGIN =================
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
  "SELECT * FROM admin WHERE username=$1",
  [username]
);

    if (result.rows.length === 0) {
      return res.json({ success: false, message: "Admin not found" });
    }

    const admin = result.rows[0];

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.json({ success: false, message: "Invalid password" });
    }

    res.json({ success: true, admin });

  } catch (error) {
    console.log("ADMIN LOGIN ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});


// ================= RECENT APPLICATIONS =================
app.get("/api/admin/recent-applications", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT name, roll_number, department, status
      FROM students
      ORDER BY id DESC
      LIMIT 10
    `);

    res.json(result.rows);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

// ================= DOCUMENT VERIFICATION (FIXED) =================
app.get("/api/admin/document-verification", async (req, res) => {
  try {
    const studentsResult = await pool.query(`
      SELECT *
      FROM students
      ORDER BY id DESC
    `);

    const documentsResult = await pool.query(`
      SELECT *
      FROM documents
    `);

    const studentsWithDocuments = studentsResult.rows.map((student) => ({
      ...student,
      documents: documentsResult.rows.filter(
        (doc) =>
          doc.student_email?.toLowerCase() ===
          student.email?.toLowerCase()
      ),
    }));

    console.log("FETCH RESPONSE:", studentsWithDocuments);

    res.json(studentsWithDocuments);
  } catch (error) {
    console.error("DOCUMENT VERIFICATION ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


app.get("/api/admin/dashboard-stats", async (req, res) => {
  try {
    const approved = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status='approved'"
    );

    const rejected = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status='rejected'"
    );

    const pending = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status IS NULL OR status='pending'"
    );

    const total = await pool.query(
      "SELECT COUNT(*) FROM students"
    );

    res.json({
      success: true,
      total: Number(total.rows[0].count),
      approved: Number(approved.rows[0].count),
      rejected: Number(rejected.rows[0].count),
      pending: Number(pending.rows[0].count),
    });
  } catch (error) {
    console.log("DASHBOARD ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// ================= UPDATE STATUS (ONLY ONE VERSION) =================
app.put("/api/admin/document-status/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    console.log("APPROVE/REJECT ROUTE HIT");
    console.log("Student ID:", id);
    console.log("Status:", status);

    const studentResult = await pool.query(
      `
      UPDATE students
      SET status = $1
      WHERE id = $2
      RETURNING *
      `,
      [status, id]
    );

    if (studentResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const student = studentResult.rows[0];

    console.log("Student email:", student.email);

    await pool.query(
      `
      UPDATE documents
      SET status = $1
      WHERE email = $2
      `,
      [status, student.email]
    );

    let subject = "";
    let html = "";

    if (status === "Approved") {
      subject = "Convocation Application Approved";

      html = `
        <h2>Congratulations ${student.name}!</h2>
        <p>Your convocation application has been approved.</p>
        <p>Your seating arrangement and entry pass will be sent after seat assignment.</p>
      `;
    } else if (status === "Rejected") {
      subject = "Convocation Application Rejected";

      html = `
        <h2>Hello ${student.name}</h2>
        <p>Your convocation application has been rejected.</p>
      `;
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: student.email,
      subject,
      html,
    });

    console.log("EMAIL RESULT:", info);

    res.json({
      success: true,
      student,
    });
  } catch (error) {
    console.error("STATUS UPDATE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
app.get("/api/admin/dashboard-count", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'Approved') AS approved,
        COUNT(*) FILTER (WHERE status = 'Rejected') AS rejected,
        COUNT(*) FILTER (WHERE status IS NULL OR status = 'Pending') AS pending
      FROM students;
    `);

    console.log("DB RESULT:", result.rows[0]); // 🔴 IMPORTANT

    res.json(result.rows[0]);

  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false });
  }
});
app.post(
  "/api/documents/upload",
  upload.single("file"),
  async (req, res) => {
    try {
      const { studentId, type } = req.body;

      console.log(
        "UPLOAD:",
        studentId,
        type,
        req.file.path
      );

      await pool.query(
        `
        INSERT INTO documents (student_id, type, file)
        VALUES ($1, $2, $3)
        `,
        [studentId, type, req.file.path]
      );

      res.json({ success: true });
    } catch (error) {
      console.log(error);
      res.status(500).json({ success: false });
    }
  }
);
app.get("/api/admin/dashboard", async (req, res) => {
  try {
    const result = await pool.query("SELECT status FROM students");

    const students = result.rows;

    const approved = students.filter(
      (s) => (s.status || "").toLowerCase() === "approved"
    ).length;

    const rejected = students.filter(
      (s) => (s.status || "").toLowerCase() === "rejected"
    ).length;

    const pending = students.filter(
      (s) => !s.status || s.status.toLowerCase() === "pending"
    ).length;

    res.json({
      success: true,
      approved,
      rejected,
      pending,
      total: students.length
    });

  } catch (err) {
    console.log(err);
    res.json({ success: false });
  }
});
app.get("/api/admin/dashboard-stats", async (req, res) => {
  try {
    const totalStudents = await pool.query(
      "SELECT COUNT(*) FROM students"
    );

    const approved = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status ILIKE 'approved'"
    );

    const rejected = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status ILIKE 'rejected'"
    );

    const pending = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status ILIKE 'pending'"
    );

    res.json({
      totalStudents: Number(totalStudents.rows[0].count),
      approved: Number(approved.rows[0].count),
      rejected: Number(rejected.rows[0].count),
      pending: Number(pending.rows[0].count),
    });

  } catch (err) {
    console.error("REPORT ERROR:", err.message);

    res.status(500).json({
      error: err.message
    });
  }
});


app.get("/api/admin/total-applications", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT COUNT(*) FROM students"
    );

    res.json({ total: Number(result.rows[0].count) });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
});
app.get("/api/students", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM students ORDER BY id DESC"
    );

    res.json(result.rows);
  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).send("Server error");
  }
});
app.put("/api/convocation/payment/update", async (req, res) => {
  try {
    const { email, payment_status, application_status } = req.body;

    console.log("REQUEST BODY:", req.body);

    const result = await pool.query(
      `UPDATE students
       SET payment_status = $1,
           status = $2
       WHERE email = $3
       RETURNING *`,
      [payment_status, application_status, email]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.log("PAYMENT ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Server error during payment update",
    });
  }
});
app.get("/api/admin/students", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM students
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("FETCH STUDENTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
app.get("/api/admin/certificates", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        roll_number,
        email,
        status,
        payment_status
      FROM students
      WHERE status = 'Approved'
        AND payment_status = 'Paid'
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("CERTIFICATE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
app.get("/api/admin/payments", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        name,
        roll_number,
        email,
        department,
        course_type,
        graduation_year,
        status,
        payment_status
      FROM students
      ORDER BY id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("PAYMENTS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
app.get("/api/admin/notices", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notices ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch notices",
    });
  }
});
app.delete("/api/admin/notices/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      "DELETE FROM notices WHERE id = $1",
      [id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error("DELETE NOTICE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
app.get("/api/admin/reports", async (req, res) => {
  try {
    // Total students
    const totalStudents = await pool.query(
      "SELECT COUNT(*) FROM students"
    );

    // Registered students (assuming status = registered/approved/etc.)
    const registered = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status IS NOT NULL"
    );

    // Approved / active students (adjust based on your system)
    const approved = await pool.query(
      "SELECT COUNT(*) FROM students WHERE status = 'approved'"
    );

    // Payment completed students
    const paymentDone = await pool.query(
      "SELECT COUNT(*) FROM students WHERE payment_status = 'paid'"
    );

    // Payment pending students
    const paymentPending = await pool.query(
      "SELECT COUNT(*) FROM students WHERE payment_status = 'pending'"
    );

    res.json({
      totalStudents: Number(totalStudents.rows[0].count),
      registered: Number(registered.rows[0].count),
      approved: Number(approved.rows[0].count),
      paymentDone: Number(paymentDone.rows[0].count),
      paymentPending: Number(paymentPending.rows[0].count),
    });

  } catch (err) {
    console.error("REPORT ERROR:", err.message);

    res.status(500).json({
      error: "Internal Server Error",
      details: err.message,
    });
  }
});



// ================= START SERVER =================
const PORT = 5000;

app.listen(5000, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});