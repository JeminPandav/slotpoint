const { Op } = require("sequelize");
const { Booking, Notification } = require("../models");
const generateBookingId = require("../utils/generateBookingId");
const { updateSlotStatus } = require("./slotService");

async function createNewBooking(b) {
  const code = b.booking_code || b.ticket_id || generateBookingId();
  const slot = String(b.slot_number || b.slot_code || "A1").toUpperCase();
  const plate = String(b.plate_number || b.vehicle_number || "").toUpperCase();
  const fee = Number(b.total_amount || b.initial_fee || 0);

  const occupied = await Booking.findOne({ where: { slot_code: slot, status: "Active" } });
  if (occupied) {
    const err = new Error(`Slot ${slot} is already occupied.`);
    err.statusCode = 409;
    throw err;
  }

  const booking = await Booking.create({
    user_id: b.user_id || 1,
    booking_code: code,
    ticket_id: code,
    user_email: b.user_email || "",
    owner_name: b.owner_name || "",
    location: b.location || "Central Mall Parking",
    slot_number: slot,
    slot_code: slot,
    plate_number: plate,
    vehicle_number: plate,
    category: b.category || "Car",
    booking_date: b.booking_date || "",
    entry_time: b.entry_time || "",
    exit_time: b.exit_time || "",
    booked_hours: Number(b.booked_hours || 1),
    ev_charging: Boolean(b.ev_charging),
    initial_fee: fee,
    total_amount: fee,
    total_fee: fee,
    status: b.status || "Upcoming"
  });

  await updateSlotStatus(slot, b.status === "Active" ? "occupied" : "reserved");
  await Notification.create({
    user_id: b.user_id || 1,
    title: "Booking Confirmed",
    message: `Booking #${code} at ${booking.location} (Slot ${slot}) is confirmed.`
  });

  return booking;
}

async function completeBookingExit(ticketId, extraHours = 0, extraFeePaid = 0) {
  const booking = await Booking.findOne({ where: { [Op.or]: [{ ticket_id: ticketId }, { booking_code: ticketId }] } });
  if (booking) {
    booking.status = "Completed";
    booking.extra_hours = Number(extraHours);
    booking.extra_fee_paid = Number(extraFeePaid);
    booking.total_fee = Number(booking.initial_fee) + Number(extraFeePaid);
    booking.exited_at = new Date();
    await booking.save();
    await updateSlotStatus(booking.slot_number, "available");
  }
  return booking;
}

module.exports = { createNewBooking, completeBookingExit };

