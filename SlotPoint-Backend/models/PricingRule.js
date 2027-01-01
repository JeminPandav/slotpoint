const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const PricingRule = sequelize.define("PricingRule", {
  category: { type: DataTypes.STRING, primaryKey: true },
  hourly_rate: { type: DataTypes.FLOAT, allowNull: false },
}, { tableName: "pricing_rates", timestamps: false });

module.exports = PricingRule;

