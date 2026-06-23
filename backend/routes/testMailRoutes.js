const express = require("express");
const router = express.Router();
const transporter = require("../config/mailer");

router.get("/test-email", async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // send to yourself first
      subject: "Convocation Management Test Email",
      html: "<h2>Email setup is working successfully!</h2>",
    });

    res.json({ message: "Test email sent successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to send email",
      error: error.message,
    });
  }
});

module.exports = router;