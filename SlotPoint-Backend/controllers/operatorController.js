const { getSystemStats } = require("../services/analyticsService");

exports.getOperatorStats = async (req, res) => {
  try {
    const stats = await getSystemStats();
    res.json({ activeCount: stats.activeBookings, availableSlots: stats.availableSlots, revenue: stats.totalRevenue });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

