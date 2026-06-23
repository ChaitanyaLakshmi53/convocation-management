const express = require("express");
const router = express.Router();

const seatingController = require("../controllers/seatingController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin routes
router.post(
  "/assign",
  authMiddleware,
  adminMiddleware,
  seatingController.assignSeat
);

router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  seatingController.getAllSeats
);

// Student route
router.get(
  "/my-seat",
  authMiddleware,
  seatingController.getMySeat
);

module.exports = router;