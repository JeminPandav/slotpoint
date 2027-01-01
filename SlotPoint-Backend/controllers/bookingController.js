const { Op } = require("sequelize");
const { Booking } = require("../models");
const { updateSlotStatus } = require("../services/slotService");
const { createNewBooking, completeBookingExit } = require("../services/bookingService");

exports.getBookings = async (req, res) => {
  try {
    const where = req.query.user_id ? { user_id: req.query.user_id } : {};
    const bookings = await Booking.findAll({ where, order: [["id", "DESC"]] });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getActiveBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({ where: { status: "Active" }, order: [["parked_at", "DESC"]] });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createBooking = async (req, res) => {
  try {
    const booking = await createNewBooking(req.body);
    res.status(201).json(booking);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const id = String(req.params.id);
    const booking = await Booking.findOne({ where: { [Op.or]: [{ id: Number(id) || 0 }, { booking_code: id }] } });
    if (booking) {
      booking.status = req.body.status || "Cancelled";
      await booking.save();
      await updateSlotStatus(booking.slot_number, "available");
    }
    res.json(booking || { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exitBooking = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { extra_hours = 0, extra_fee_paid = 0 } = req.body;
    const booking = await completeBookingExit(ticketId, extra_hours, extra_fee_paid);
    res.json(booking || { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

