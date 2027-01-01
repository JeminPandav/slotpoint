const bcrypt = require("bcryptjs");
const { User, ParkingLocation, ParkingSlot, EvStation, PricingRule, SystemSetting } = require("../models");

async function runSeeders() {
  const adminHash = await bcrypt.hash("admin123", 10);
  await User.findOrCreate({
    where: { email: "admin@slotpoint.com" },
    defaults: { name: "SlotPoint Admin", phone: "9999999999", password_hash: adminHash, role: "admin" }
  });

  const opHash = await bcrypt.hash("operator123", 10);
  await User.findOrCreate({
    where: { email: "operator@slotpoint.com" },
    defaults: { name: "Gate Operator", phone: "8888888888", password_hash: opHash, role: "operator" }
  });

  const rates = [
    { category: "two", hourly_rate: 20 },
    { category: "four", hourly_rate: 50 },
    { category: "ev", hourly_rate: 80 }
  ];
  for (const r of rates) {
    await PricingRule.findOrCreate({ where: { category: r.category }, defaults: r });
  }

  const locs = [
    { name: "Central Mall Parking", address: "SG Highway, Ahmedabad", total_slots: 1000 },
    { name: "VR Mall Parking", address: "Dumas Road, Surat", total_slots: 1000 },
    { name: "Alpha One Mall", address: "Vastrapur, Ahmedabad", total_slots: 1000 }
  ];
  for (const l of locs) {
    await ParkingLocation.findOrCreate({ where: { name: l.name }, defaults: l });
  }

  const slots = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"];
  for (const s of slots) {
    await ParkingSlot.findOrCreate({
      where: { slot_number: s },
      defaults: { slot_type: s.startsWith("B") ? "EV" : "Car", is_ev: s.startsWith("B"), status: "available" }
    });
  }

  const stations = [
    { name: "Central Mall Fast Charger", location: "Central Mall Parking", charger_type: "60 kW DC", rate_per_hour: 50, available_ports: 8 },
    { name: "VR Mall Supercharger", location: "VR Mall Parking", charger_type: "120 kW DC", rate_per_hour: 50, available_ports: 5 }
  ];
  for (const st of stations) {
    await EvStation.findOrCreate({ where: { name: st.name }, defaults: st });
  }

  const settings = [
    { key: "platform_name", value: "SlotPoint", description: "Platform brand name" },
    { key: "currency", value: "INR", description: "Default currency" },
    { key: "currency_symbol", value: "₹", description: "Currency symbol" },
    { key: "tax_gst_percent", value: "18", description: "Tax/GST percentage" }
  ];
  for (const d of settings) {
    await SystemSetting.findOrCreate({ where: { key: d.key }, defaults: d });
  }
}

module.exports = { runSeeders };

