const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

router.get("/", bookingController.getBookings);
router.get("/active", bookingController.getActiveBookings);
router.post("/", bookingController.createBooking);
router.put("/:id", bookingController.cancelBooking);
router.patch("/:ticketId/exit", bookingController.exitBooking);

module.exports = router;

