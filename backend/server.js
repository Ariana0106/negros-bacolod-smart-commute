require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Stop = require("./models/Stop");
const Route = require("./models/Route");
const Alert = require("./models/Alert");
const Admin = require("./models/Admin");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

// Auth middleware for admin endpoints
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "Bacolod Smart Commute API" });
});

// Cached payload for offline-first PWA
app.get("/api/data", async (req, res) => {
  try {
    const [stops, routes] = await Promise.all([
      Stop.find().sort({ name: 1 }),
      Route.find().populate("stops", "name barangay lat lng photoUrl boardingNote")
    ]);
    res.json({ stops, routes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Active community alerts
app.get("/api/alerts", async (req, res) => {
  try {
    const alerts = await Alert.find({ expiresAt: { $gt: new Date() } })
      .populate("stopId", "name barangay")
      .sort({ createdAt: -1 });
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a 1-tap community alert (expires in 2 hours)
app.post("/api/alerts", async (req, res) => {
  try {
    const { stopId, type, message } = req.body;
    if (!stopId || !type || !message) {
      return res.status(400).json({ error: "stopId, type, and message are required" });
    }
    const alert = await Alert.create({ stopId, type, message });
    res.status(201).json(alert);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ error: "Invalid credentials" });

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: admin._id, username: admin.username }, JWT_SECRET, {
      expiresIn: "12h"
    });
    res.json({ token, username: admin.username });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: create stop
app.post("/api/admin/stops", requireAdmin, async (req, res) => {
  try {
    const stop = await Stop.create(req.body);
    res.status(201).json(stop);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: create route
app.post("/api/admin/routes", requireAdmin, async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json(route);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: delete alert
app.delete("/api/admin/alerts/:id", requireAdmin, async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});