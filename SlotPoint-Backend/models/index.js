const { sequelize } = require("../config/db");
const User = require("./User");
const Vehicle = require("./Vehicle");
const ParkingLocation = require("./ParkingLocation");
const ParkingSlot = require("./ParkingSlot");
const Booking = require("./Booking");
const EvStation = require("./EvStation");
const Notification = require("./Notification");
const PricingRule = require("./PricingRule");
const SystemSetting = require("./SystemSetting");
const Violation = require("./Violation");

module.exports = {
  sequelize, User, Vehicle, ParkingLocation, ParkingSlot,
  Booking, EvStation, Notification, PricingRule, SystemSetting, Violation
};

