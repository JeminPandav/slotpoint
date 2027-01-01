const { getSystemStats } = require("../services/analyticsService");

exports.getDashboardSummary = async (req, res) => {
  try {
    const stats = await getSystemStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

