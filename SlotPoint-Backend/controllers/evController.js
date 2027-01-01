const { EvStation } = require("../models");

exports.getStations = async (req, res) => {
  try {
    const stations = await EvStation.findAll();
    res.json(stations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
