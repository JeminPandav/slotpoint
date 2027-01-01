const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const EvStation = sequelize.define("EvStation", {
  name: { type: DataTypes.STRING, allowNull: false },
  location: { type: DataTypes.STRING, allowNull: false },
  charger_type: { type: DataTypes.STRING, defaultValue: "60 kW DC Fast" },
  rate_per_hour: { type: DataTypes.FLOAT, defaultValue: 50 },
  available_ports: { type: DataTypes.INTEGER, defaultValue: 8 },
  status: { type: DataTypes.STRING, defaultValue: "Online" },
}, { tableName: "ev_stations", underscored: true });

module.exports = EvStation;

