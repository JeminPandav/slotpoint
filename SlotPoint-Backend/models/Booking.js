const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const Booking = sequelize.define("Booking", {
  user_id: { type: DataTypes.INTEGER, defaultValue: 1 },
  booking_code: { type: DataTypes.STRING, unique: true },
  ticket_id: { type: DataTypes.STRING },
  user_email: { type: DataTypes.STRING, defaultValue: "" },
  owner_name: { type: DataTypes.STRING, defaultValue: "" },
  location: { type: DataTypes.STRING, defaultValue: "Central Mall Parking" },
  slot_number: { type: DataTypes.STRING, allowNull: false },
  slot_code: { type: DataTypes.STRING },
  plate_number: { type: DataTypes.STRING, allowNull: false },
  vehicle_number: { type: DataTypes.STRING },
  category: { type: DataTypes.STRING, defaultValue: "Car" },
  booking_date: { type: DataTypes.STRING },
  entry_time: { type: DataTypes.STRING },
  exit_time: { type: DataTypes.STRING },
  booked_hours: { type: DataTypes.FLOAT, defaultValue: 1 },
  ev_charging: { type: DataTypes.BOOLEAN, defaultValue: false },
  initial_fee: { type: DataTypes.FLOAT, defaultValue: 0 },
  total_amount: { type: DataTypes.FLOAT, defaultValue: 0 },
  total_fee: { type: DataTypes.FLOAT, defaultValue: 0 },
  extra_hours: { type: DataTypes.FLOAT, defaultValue: 0 },
  extra_fee_paid: { type: DataTypes.FLOAT, defaultValue: 0 },
  status: { type: DataTypes.STRING, defaultValue: "Upcoming" },
  parked_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  exited_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: "bookings", underscored: true });

module.exports = Booking;

