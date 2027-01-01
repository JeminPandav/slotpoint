const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const Violation = sequelize.define("Violation", {
  id: { type: DataTypes.STRING, primaryKey: true },
  vehicle_number: { type: DataTypes.STRING, allowNull: false },
  slot_code: { type: DataTypes.STRING, allowNull: false },
  reason: { type: DataTypes.TEXT, allowNull: false },
  fine: { type: DataTypes.FLOAT, defaultValue: 0 },
  resolved: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: "violations", underscored: true });

module.exports = Violation;

