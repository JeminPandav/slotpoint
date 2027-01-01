const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");
const { pool } = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const vehicleRoutes = require("./routes/vehicle.routes");
const bookingRoutes = require("./routes/booking.routes");
const slotRoutes = require("./routes/slot.routes");
const evRoutes = require("./routes/ev.routes");
const notificationRoutes = require("./routes/notification.routes");
const operatorRoutes = require("./routes/operator.routes");
const adminRoutes = require("./routes/admin.routes");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "../SlotPoint-Frontend")));
app.use(express.static(path.join(__dirname, "../project fsd")));

app.use("/api/auth", authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/ev-stations", evRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/operator", operatorRoutes);
app.use("/api/admin", adminRoutes);

async function initDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        phone VARCHAR(30) DEFAULT '',
        password_hash TEXT NOT NULL,
        role VARCHAR(30) DEFAULT 'user',
        is_blocked BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        plate_number VARCHAR(30) NOT NULL,
        model VARCHAR(100) NOT NULL,
        vehicle_type VARCHAR(30) DEFAULT 'Car',
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        booking_code VARCHAR(50),
        ticket_id VARCHAR(50),
        user_email VARCHAR(150),
        owner_name VARCHAR(150),
        location VARCHAR(150),
        slot_number VARCHAR(30),
        slot_code VARCHAR(30),
        plate_number VARCHAR(30),
        vehicle_number VARCHAR(30),
        category VARCHAR(50),
        booking_date VARCHAR(30),
        entry_time VARCHAR(30),
        exit_time VARCHAR(30),
        booked_hours NUMERIC DEFAULT 1,
        ev_charging BOOLEAN DEFAULT FALSE,
        initial_fee NUMERIC DEFAULT 0,
        total_amount NUMERIC DEFAULT 0,
        total_fee NUMERIC DEFAULT 0,
        extra_hours NUMERIC DEFAULT 0,
        extra_fee_paid NUMERIC DEFAULT 0,
        status VARCHAR(30) DEFAULT 'Upcoming',
        parked_at TIMESTAMP DEFAULT NOW(),
        exited_at TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS pricing_rates (
        category VARCHAR(30) PRIMARY KEY,
        hourly_rate NUMERIC NOT NULL
      );
      CREATE TABLE IF NOT EXISTS violations (
        id VARCHAR(50) PRIMARY KEY,
        vehicle_number VARCHAR(30),
        slot_code VARCHAR(30),
        reason TEXT,
        fine NUMERIC DEFAULT 0,
        resolved BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS locations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150),
        address TEXT,
        total_slots INTEGER DEFAULT 1000,
        status VARCHAR(30) DEFAULT 'Active',
        closing_at TIMESTAMP
      );
    `);

    await pool.query("INSERT INTO pricing_rates (category, hourly_rate) VALUES ('two', 20), ('four', 50), ('ev', 80) ON CONFLICT (category) DO NOTHING;");

    const adminHash = await bcrypt.hash("admin123", 10);
    await pool.query(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, 'admin') ON CONFLICT (email) DO NOTHING",
      ["SlotPoint Admin", "admin@slotpoint.com", "9999999999", adminHash]
    );
    console.log("PostgreSQL Connected & All Tables Ready!");
  } catch (err) {
    console.error("PostgreSQL Init Error:", err.message);
  }
}
initDatabase();

app.get("/api/rates", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM pricing_rates");
    const rates = { two: 20, four: 50, ev: 80 };
    rows.forEach((r) => (rates[r.category] = Number(r.hourly_rate)));
    res.json(rates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/rates/:category", async (req, res) => {
  try {
    await pool.query("UPDATE pricing_rates SET hourly_rate = $1 WHERE category = $2", [req.body.hourly_rate, req.params.category]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/users", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT id, name, name AS full_name, email, phone, role, is_blocked, created_at FROM users ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/users/sync", async (req, res) => {
  try {
    const { name, email, phone = "", password = "User@1234", role = "user", is_blocked = false } = req.body;
    if (!email) return res.status(400).json({ error: "Email is required" });
    const password_hash = await bcrypt.hash(String(password), 10);
    const { rows } = await pool.query(
      "INSERT INTO users (name, email, phone, password_hash, role, is_blocked) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, phone = COALESCE(NULLIF(EXCLUDED.phone, ''), users.phone), is_blocked = EXCLUDED.is_blocked RETURNING id, name, email, phone, role, is_blocked",
      [name || "SlotPoint User", email.trim().toLowerCase(), phone, password_hash, role, Boolean(is_blocked)]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/violations", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM violations ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/violations/sync", async (req, res) => {
  try {
    const { id, vehicle_number, slot_code, reason, fine, resolved = false } = req.body;
    const { rows } = await pool.query(
      "INSERT INTO violations (id, vehicle_number, slot_code, reason, fine, resolved) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO UPDATE SET resolved = EXCLUDED.resolved RETURNING *",
      [id, vehicle_number, slot_code, reason, fine, Boolean(resolved)]
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/locations", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM locations ORDER BY id ASC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/locations/sync", async (req, res) => {
  try {
    const locs = req.body.locations || [];
    await pool.query("DELETE FROM locations");
    for (const l of locs) {
      await pool.query(
        "INSERT INTO locations (name, address, total_slots, status, closing_at) VALUES ($1, $2, $3, $4, $5)",
        [l.name, l.address, Number(l.totalSlots || 1000), l.status || "Active", l.closingAt ? new Date(Number(l.closingAt)) : null]
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "SlotPoint Server & PostgreSQL Connected" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("SlotPoint Server running at http://localhost:" + PORT));
