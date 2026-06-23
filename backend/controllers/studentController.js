const db = require("../db");
const transporter = require("../config/mailer");

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Approved / Rejected

  try {
    console.log("API HIT: updateStatus");

    // 1. Get user email first
    const user = await db.query(
      "SELECT email FROM students WHERE id = $1",
      [id]
    );

    if (user.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const userEmail = user.rows[0].email;

    // 2. Update status in DB
    await db.query(
      "UPDATE students SET status = $1 WHERE id = $2",
      [status, id]
    );

    console.log("Status updated:", status);

    // 3. Send email based on status
    let subject = "";
    let message = "";

    if (status === "Approved") {
      subject = "Application Approved";
      message = "Congratulations! Your application has been approved.";
    } else if (status === "Rejected") {
      subject = "Application Rejected";
      message = "Sorry, your application has been rejected.";
    }

    console.log("Sending email to:", userEmail);

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: subject,
      text: message,
    });

    console.log("Email sent successfully");

    res.json({ message: "Status updated and email sent" });
  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};