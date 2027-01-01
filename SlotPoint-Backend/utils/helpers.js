const generateBookingId = require("./generateBookingId");

const calculateFee = (hours, rate, isEv = false) => {
  const h = Math.max(1, Number(hours || 1));
  return Math.round(h * (Number(rate) + (isEv ? 50 : 0)));
};

module.exports = { generateBookingId, calculateFee };

