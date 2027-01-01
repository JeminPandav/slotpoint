const { Notification } = require("../models");

exports.getNotifications = async (req, res) => {
  try {
    const where = req.query.user_id ? { user_id: req.query.user_id } : {};
    const list = await Notification.findAll({ where, order: [["id", "DESC"]], limit: 20 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

