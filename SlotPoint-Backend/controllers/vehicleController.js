const { Vehicle } = require("../models");

exports.getVehicles = async (req, res) => {
  try {
    const where = req.query.user_id ? { user_id: req.query.user_id } : {};
    const vehicles = await Vehicle.findAll({ where, order: [["id", "DESC"]] });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addVehicle = async (req, res) => {
  try {
    const { user_id = 1, plate_number, model, vehicle_type = "Car" } = req.body;
    const vehicle = await Vehicle.create({
      user_id,
      plate_number: String(plate_number).toUpperCase(),
      model,
      vehicle_type
    });
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteVehicle = async (req, res) => {
  try {
    await Vehicle.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

