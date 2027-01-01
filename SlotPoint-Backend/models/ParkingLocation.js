const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const ParkingLocation = sequelize.define("ParkingLocation", {
  name: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.TEXT, allowNull: false },
  total_slots: { type: DataTypes.INTEGER, defaultValue: 1000 },
  status: { type: DataTypes.STRING, defaultValue: "Active" },
  closing_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: "locations", underscored: true });

module.exports = ParkingLocation;

