const mongoose = require("mongoose");

const convocationSchema = new mongoose.Schema({
  email: String,
  roll_number: String,
  payment_status: { type: String, default: "Unpaid" },
  application_status: { type: String, default: "Pending" },
  documents_verified: { type: Boolean, default: false },
  transaction_id: String,
  attendance_type: String,
  participation: String,
  declaration: Boolean
});

module.exports = mongoose.model("Convocation", convocationSchema);