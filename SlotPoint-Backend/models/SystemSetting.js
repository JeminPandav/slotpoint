const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const SystemSetting = sequelize.define("SystemSetting", {
  key: { type: DataTypes.STRING, primaryKey: true },
  value: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING, defaultValue: "" },
}, { tableName: "system_settings", timestamps: false });

module.exports = SystemSetting;

