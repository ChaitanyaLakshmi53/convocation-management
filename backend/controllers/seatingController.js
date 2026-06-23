const db = require("../db");

// Assign seat (Admin)
exports.assignSeat = async (req, res) => {
  try {
    const {
      student_id,
      venue_name,
      block,
      row_number,
      seat_number,
    } = req.body;

    const existingSeat = await pool.query(
      `SELECT * FROM seating_arrangements
       WHERE block = $1
       AND row_number = $2
       AND seat_number = $3`,
      [block, row_number, seat_number]
    );

    if (existingSeat.rows.length > 0) {
      return res.status(400).json({
        message: "Seat already assigned",
      });
    }

    const result = await pool.query(
      `INSERT INTO seating_arrangements
      (student_id, venue_name, block, row_number, seat_number)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [
        student_id,
        venue_name,
        block,
        row_number,
        seat_number,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to assign seat",
    });
  }
};

// Get all seats (Admin)
exports.getAllSeats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.id,
        s.full_name,
        s.roll_number,
        s.department,
        sa.venue_name,
        sa.block,
        sa.row_number,
        sa.seat_number
      FROM seating_arrangements sa
      JOIN students s ON sa.student_id = s.id
      ORDER BY sa.block, sa.row_number, sa.seat_number
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch seating data",
    });
  }
};

// Get logged-in student's seat
exports.getMySeat = async (req, res) => {
  try {
    const studentId = req.user.id;

    const result = await pool.query(
      `
      SELECT
        venue_name,
        block,
        row_number,
        seat_number
      FROM seating_arrangements
      WHERE student_id = $1
      `,
      [studentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Seat not assigned yet",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch seat details",
    });
  }
};