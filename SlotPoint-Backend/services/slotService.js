const { ParkingSlot } = require("../models");

async function updateSlotStatus(slotNumber, status) {
  if (!slotNumber) return;
  await ParkingSlot.update({ status }, { where: { slot_number: slotNumber.toUpperCase() } });
}

async function listSlots() {
  return ParkingSlot.findAll({ order: [["slot_number", "ASC"]] });
}

module.exports = { updateSlotStatus, listSlots };

