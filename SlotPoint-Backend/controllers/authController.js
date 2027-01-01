const bcrypt = require("bcryptjs");
const { User } = require("../models");

exports.register = async (req, res) => {
  try {
    const full_name = (req.body.full_name || req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const phone = (req.body.phone || "").trim();
    const password = String(req.body.password || "");
    const role = req.body.role || "user";

    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "This email is already registered." });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: full_name, email, phone, password_hash, role });

    res.status(201).json({
      success: true,
      user: { id: user.id, name: user.name, full_name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ success: false, message: "Invalid email address or password." });
    if (user.is_blocked) return res.status(403).json({ success: false, message: "Your account is blocked." });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ success: false, message: "Invalid email address or password." });

    res.json({
      success: true,
      user: { id: user.id, name: user.name, full_name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

