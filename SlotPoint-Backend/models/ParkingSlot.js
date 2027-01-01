const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const ParkingSlot = sequelize.define("ParkingSlot", {
  location_id: { type: DataTypes.INTEGER, defaultValue: 1 },
  slot_number: { type: DataTypes.STRING, allowNull: false, unique: true },
  slot_type: { type: DataTypes.STRING, defaultValue: "Car" },
  is_ev: { type: DataTypes.BOOLEAN, defaultValue: false },
  status: { type: DataTypes.STRING, defaultValue: "available" },
}, { tableName: "parking_slots", underscored: true });

module.exports = ParkingSlot;

