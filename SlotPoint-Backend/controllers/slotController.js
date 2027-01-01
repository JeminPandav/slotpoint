const { listSlots } = require("../services/slotService");

exports.getAllSlots = async (req, res) => {
  try {
    const slots = await listSlots();
    res.json(slots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

