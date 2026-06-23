const bcrypt = require("bcrypt");
const db = require("./db");

async function createAdmins() {
  const admin = await bcrypt.hash("Admin@123", 10);
  const hod = await bcrypt.hash("Hod@123", 10);

  await pool.query(
    "INSERT INTO admins (username, password, role) VALUES ($1,$2,$3)",
    ["admin", admin, "superadmin"]
  );

  await pool.query(
    "INSERT INTO admins (username, password, role) VALUES ($1,$2,$3)",
    ["hod_cse", hod, "department_admin"]
  );

  console.log("Admins created");
}

createAdmins();