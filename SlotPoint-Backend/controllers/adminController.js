const { getSystemStats } = require("../services/analyticsService");

exports.getAdminDashboard = async (req, res) => {
  try {
    const stats = await getSystemStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

