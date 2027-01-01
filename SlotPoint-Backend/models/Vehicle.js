const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const Vehicle = sequelize.define("Vehicle", {
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  plate_number: { type: DataTypes.STRING, allowNull: false },
  model: { type: DataTypes.STRING, allowNull: false },
  vehicle_type: { type: DataTypes.STRING, defaultValue: "Car" },
}, { tableName: "vehicles", underscored: true });

module.exports = Vehicle;

