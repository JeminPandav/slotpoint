const generateBookingId = () => "SLP" + Date.now().toString().slice(-8);
module.exports = generateBookingId;

