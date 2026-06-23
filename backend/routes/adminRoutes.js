const express = require("express");
const router = express.Router();
const pool = require("../db");
const transporter = require("../config/mailer");

// ===============================
// GET ALL NOTICES
// ===============================
router.get("/notices", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notices ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (err) {
    console.error("FETCH NOTICE ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ===============================
// ADD NOTICE
// ===============================
router.post("/notices", async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO notices (title, message)
       VALUES ($1, $2)
       RETURNING *`,
      [title, message]
    );

    res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  } catch (err) {
    console.error("ADD NOTICE ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

// ===============================
// APPROVE / REJECT + EMAIL + ENTRY PASS BUTTON
// ===============================
router.put("/document-status/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    // 1. GET STUDENT
    const result = await pool.query(
      "SELECT name, email FROM students WHERE id = $1",
      [id]
    );

    const student = result.rows[0];

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (!student.email) {
      return res.status(400).json({
        success: false,
        message: "Student email missing in database",
      });
    }

    // 2. UPDATE STATUS
    await pool.query(
      "UPDATE students SET status = $1 WHERE id = $2",
      [status, id]
    );

    // 3. ENTRY PASS LINK
    const entryPassLink = `http://localhost:5000/api/admin/entry-pass/${id}`;

    // 4. EMAIL WITH BUTTON (HTML)
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: student.email,
      subject: `🎓 Document ${status}`,

      html: `
        <div style="font-family:Arial;padding:20px">
          <h2 style="color:green;">🎉 Document ${status}</h2>

          <p>Hello <b>${student.name}</b>,</p>

          <p>Your documents are <b>${status}</b>.</p>

          <p>Click below to download your Entry Pass:</p>

          <a href="${entryPassLink}"
             style="
              display:inline-block;
              padding:12px 20px;
              background:green;
              color:white;
              text-decoration:none;
              border-radius:5px;
              font-weight:bold;
             ">
             🎫 Download Entry Pass
          </a>

          <p style="margin-top:20px;font-size:12px;color:gray;">
            If button doesn’t work:<br/>
            ${entryPassLink}
          </p>
        </div>
      `,
    };

    // 5. SEND EMAIL
    const info = await transporter.sendMail(mailOptions);

    console.log("EMAIL SENT:", info.messageId);

    return res.json({
      success: true,
      message: `Student ${status} and email sent successfully`,
    });

  } catch (error) {
    console.log("🔥 FULL ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===============================
// ENTRY PASS PAGE (PRINTABLE)
// ===============================
router.get("/entry-pass/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "SELECT name, email, status FROM students WHERE id = $1",
      [id]
    );

    const student = result.rows[0];

    if (!student) {
      return res.status(404).send("Student not found");
    }

    const html = `
      <html>
        <head>
          <title>Entry Pass</title>
          <style>
            body {
              font-family: Arial;
              text-align: center;
              padding: 50px;
              background:#f4f4f4;
            }
            .card {
              border: 2px solid #000;
              padding: 20px;
              display: inline-block;
              background:white;
              border-radius:10px;
            }
            h2 { color: green; }
            button {
              margin-top: 15px;
              padding: 10px 20px;
              background: blue;
              color: white;
              border: none;
              cursor: pointer;
            }
          </style>
        </head>

        <body>
          <div class="card">
            <h2>🎓 CONVOCATION ENTRY PASS</h2>

            <p><b>Name:</b> ${student.name}</p>
            <p><b>Email:</b> ${student.email}</p>
            <p><b>Status:</b> ${student.status}</p>
            <p><b>Student ID:</b> ${id}</p>

            <button onclick="window.print()">
              🖨 Download / Print Entry Pass
            </button>
          </div>
        </body>
      </html>
    `;

    res.send(html);

  } catch (error) {
    console.log("ENTRY PASS ERROR:", error);
    res.status(500).send("Error generating entry pass");
  }
});

module.exports = router;