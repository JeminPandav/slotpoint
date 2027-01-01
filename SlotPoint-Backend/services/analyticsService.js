const { User, Booking, ParkingLocation, ParkingSlot, Violation } = require("../models");

async function getSystemStats() {
  const totalUsers = await User.count();
  const totalBookings = await Booking.count();
  const activeBookings = await Booking.count({ where: { status: "Active" } });
  const availableSlots = await ParkingSlot.count({ where: { status: "available" } });
  const totalLocations = await ParkingLocation.count();
  const openViolations = await Violation.count({ where: { resolved: false } });
  const allBookings = await Booking.findAll();
  const totalRevenue = allBookings
    .filter((b) => b.status !== "Cancelled")
    .reduce((sum, b) => sum + Number(b.total_fee || b.total_amount || 0), 0);

  return { totalUsers, totalBookings, activeBookings, availableSlots, totalLocations, openViolations, totalRevenue };
}

module.exports = { getSystemStats };

