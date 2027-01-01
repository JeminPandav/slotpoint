const API_URL = "http://localhost:5000/api";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const load = (k, d) => { try { return JSON.parse(localStorage.getItem("pvx_" + k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem("pvx_" + k, JSON.stringify(v));
const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

const currentUser = (() => {
  try {
    return JSON.parse(localStorage.getItem("slotpoint_current_user")) ||
           JSON.parse(localStorage.getItem("parkvex_currentUser")) ||
           { id: 1, name: "Pandav Jemin", email: "user@slotpoint.com" };
  } catch {
    return { id: 1, name: "Pandav Jemin", email: "user@slotpoint.com" };
  }
})();

const initials = currentUser.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
const places = ["Central Mall Parking", "VR Mall Parking", "Alpha One Mall"];
const rates = { Car: 60, Bike: 30, SUV: 80 };

let cars = load("vehicles", []);
let books = load("bookings", []);
let slotStats = { total: 980, available: 620, occupied: 180, reserved: 60, ev: 120, pct: 78 };

const status = (b) => {
  if (b.cancelled || b.status === "Cancelled") return "Cancelled";
  const n = new Date();
  if (n < new Date(b.date + "T" + b.entry)) return "Upcoming";
  if (n < new Date(b.date + "T" + b.exit)) return "Active";
  return "Completed";
};

const page = document.body.dataset.page || "user-dashboard";
const nav = [
  ["user-dashboard", "🏠 Dashboard"],
  ["find-parking", "🔍 Find Parking"],
  ["my-bookings", "📅 My Bookings"],
  ["my-vehicles", "🚗 My Vehicles"],
  ["ev-charging-stations", "⚡ EV Charging"],
  ["notifications", "🔔 Notifications"],
  ["user-profile", "👤 My Profile"],
  ["user-settings", "⚙️ Settings"]
];

const rows = (list, act) => list.length
  ? `<table><tr><th>Booking ID<th>Location<th>Slot<th>Date & Time<th>Status<th>₹${act ? "<th>Action" : ""}</tr>` +
    list.map((b) => `<tr><td>#${esc(b.id)}<td>${esc(b.place)}<td>${esc(b.slot)}<td>${esc(b.date)}, ${esc(b.entry)}-${esc(b.exit)}<td><span class="tag ${status(b)}">${status(b)}</span><td>${b.amount}${act ? `<td>${status(b) == "Upcoming" ? `<button class="del" data-cancel="${esc(b.id)}">Cancel</button>` : "-"}` : ""}</tr>`).join("") +
    `</table>`
  : `<p>No bookings yet. <a class="g" href="book-parking.html">Book your first slot →</a></p>`;

const live = () => books.filter((b) => !b.cancelled && b.status !== "Cancelled");
const stat = (i, v, l) => `<div class="card stat"><i>${i}</i><strong>${v}</strong>${l}</div>`;

const views = {
  "user-dashboard": () => `<div class="top"><div><h1>Dashboard</h1>Welcome back, <b class="g">${esc(currentUser.name)}!</b></div><div>📅 ${new Date().toDateString()}</div></div>
<div class="grid r1"><div class="hero"><h2>Smart Parking for<br>a Smarter Tomorrow</h2><p>Book • Park • Charge • Go Green</p><a class="btn" href="find-parking.html">Find Parking →</a></div>
${stat("🚗", live().filter((b) => status(b) != "Completed").length, "Active Bookings")}${stat("💳", "₹" + live().reduce((s, b) => s + Number(b.amount || 0), 0), "Total Spent")}${stat("⚡", live().filter((b) => b.ev).length, "EV Sessions")}${stat("⭐", "4.8", "Rating")}</div>
<div class="grid r2"><div class="card"><h3>Parking Availability</h3><div class="flex"><div class="donut"><span>${slotStats.pct}%</span></div><div class="legend"><p>🟢 Available<b>${slotStats.available}</b></p><p>🔴 Occupied<b>${slotStats.occupied}</b></p><p>🟡 Reserved<b>${slotStats.reserved}</b></p><p>🔵 EV Charging<b>${slotStats.ev}</b></p></div></div></div>
<div class="card"><h3>Nearby Parking Locations<a href="find-parking.html">View Map →</a></h3><svg viewBox="0 0 300 130" width="100%" style="background:#eaf2ea;border-radius:8px"><path d="M0 30L300 90M0 90L300 20M70 0L130 130M210 0L180 130" stroke="#fff" stroke-width="8"/><path d="M0 70L60 130" stroke="#9cc8f5" stroke-width="12"/><g font-size="24"><text x="50" y="50">📍</text><text x="140" y="75">📍</text><text x="235" y="45">📍</text></g><text x="95" y="100" font-size="11" fill="#0f2a4a">Central Mall Parking · 2.1 km</text></svg></div>
<div class="card ev"><h3>EV Charging Stations</h3><p>Charge Your EV<br>Anywhere, Anytime</p><a class="btn" href="ev-charging-stations.html">Find Stations →</a></div></div>
<div class="grid r3"><div class="card"><h3>Recent Bookings<a href="my-bookings.html">View All →</a></h3>${rows(books.slice(-3).reverse())}</div>
<div class="card"><h3>Quick Actions</h3><div class="quick"><a href="book-parking.html">🚘<br>Book Parking</a><a href="ev-charging-stations.html">⚡<br>EV Charging</a><a href="my-vehicles.html">➕<br>Add Vehicle</a><a href="user-settings.html">⚙️<br>Settings</a></div></div>
<div class="card"><h3>Notifications</h3>${books.slice(-3).reverse().map((b) => `<p class="note">ℹ️ Booking #${esc(b.id)} ${b.cancelled || b.status === "Cancelled" ? "cancelled" : "is confirmed"}.</p>`).join("") || '<p class="note">No notifications yet.</p>'}</div></div>`,
  "my-vehicles": () => `<h1>My Vehicles</h1><div class="card grid"><h3>Add Vehicle</h3><form id="vf"><input name="number" placeholder="Number, e.g. GJ05AB1234" required maxlength="12"><input name="model" placeholder="Model, e.g. BMW X1" required maxlength="30"><select name="type"><option>Car<option>Bike<option>SUV</select><button class="btn">Add Vehicle</button></form></div>
<div class="card">${cars.length ? `<table><tr><th>Number<th>Model<th>Type<th></tr>${cars.map((c) => `<tr><td>${esc(c.number)}<td>${esc(c.model)}<td>${esc(c.type)}<td><button class="del" data-del="${esc(c.number)}">Delete</button></tr>`).join("")}</table>` : "No vehicles added yet."}</div>`,
  "book-parking": () => cars.length ? `<h1>Book Parking</h1><div class="card"><form id="bf"><select name="place">${places.map((p) => `<option>${p}`).join("")}</select><select name="slot">${["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4"].map((s) => `<option>${s}`).join("")}</select><input type="date" name="date" min="${iso(new Date())}" required><select name="car">${cars.map((c) => `<option value="${esc(c.number)}">${esc(c.number)} (${esc(c.type)})`).join("")}</select><label>Entry<input type="time" name="entry" required></label><label>Exit<input type="time" name="exit" required></label><label>EV charging (+₹50/hr)<select name="ev"><option value="">No<option value="1">Yes</select></label><button class="btn">Confirm Booking</button></form></div>` : '<div class="card">Add a vehicle first. <a class="g" href="my-vehicles.html">Add Vehicle →</a></div>',
  "my-bookings": () => `<h1>My Bookings</h1><div class="card">${rows([...books].reverse(), true)}</div>`
};

async function syncFromPostgreSQL() {
  try {
    const uid = currentUser.id ? `?user_id=${currentUser.id}` : "";
    const [vRes, bRes, sRes] = await Promise.all([
      fetch(`${API_URL}/vehicles${uid}`).catch(() => null),
      fetch(`${API_URL}/bookings${uid}`).catch(() => null),
      fetch(`${API_URL}/slots`).catch(() => null)
    ]);

    if (vRes && vRes.ok) {
      const vData = await vRes.json();
      const list = Array.isArray(vData) ? vData : (vData.vehicles || []);
      cars = list.map((v) => ({
        id: v.id,
        number: v.plate_number || v.number,
        model: v.model || v.vehicle_model || "Standard",
        type: v.vehicle_type || v.type || "Car"
      }));
      save("vehicles", cars);
    }

    if (bRes && bRes.ok) {
      const bData = await bRes.json();
      const list = Array.isArray(bData) ? bData : (bData.bookings || []);
      books = list.map((b) => ({
        id: b.booking_code || b.id,
        dbId: b.id,
        place: b.location || b.place || "Central Mall Parking",
        slot: b.slot_number || b.slot || "A1",
        date: b.booking_date || b.date,
        entry: b.entry_time || b.entry,
        exit: b.exit_time || b.exit,
        car: b.plate_number || b.car,
        ev: Boolean(b.ev_charging || b.ev),
        amount: Number(b.total_amount || b.amount || 0),
        cancelled: b.status === "Cancelled" || Boolean(b.cancelled)
      }));
      save("bookings", books);
    }

    if (sRes && sRes.ok) {
      const sData = await sRes.json();
      const list = Array.isArray(sData) ? sData : (sData.slots || []);
      if (list.length > 0) {
        const avail = list.filter((s) => s.status === "available").length;
        const occ = list.filter((s) => s.status === "occupied").length;
        const resv = list.filter((s) => s.status === "reserved").length;
        const evCnt = list.filter((s) => s.is_ev || s.slot_type === "EV").length;
        slotStats = {
          total: list.length,
          available: avail,
          occupied: occ,
          reserved: resv,
          ev: evCnt,
          pct: Math.round((avail / list.length) * 100)
        };
      }
    }
    render();
  } catch (err) {
    console.warn("Running with local cache:", err);
  }
}

function render() {
  if (!views[page]) return;
  document.body.innerHTML = `<aside><div class="logo">🅿️ SLOT<b>POINT</b></div>${nav.map(([f, t]) => `<a class="${f == page ? "on" : ""}" href="${f}.html">${t}</a>`).join("")}<a class="out" id="logoutBtn" href="../public-pages/login.html">↩ Logout</a></aside>
<div class="wrap"><header><button id="menu">☰</button><input placeholder="Search parking locations..."><span class="me">🔔 &nbsp; ${esc(initials)} ${esc(currentUser.name)}</span></header><main>${views[page]()}</main><footer>© 2026 SlotPoint. All rights reserved.</footer></div>`;

  $("#menu").onclick = () => document.body.classList.toggle("open");
  $("header input").onkeydown = (e) => { if (e.key == "Enter") location.href = "find-parking.html"; };
  const logoutBtn = $("#logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      localStorage.removeItem("slotpoint_current_user");
      localStorage.removeItem("parkvex_currentUser");
    };
  }

  const vf = $("#vf");
  if (vf) {
    vf.onsubmit = async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(vf));
      v.number = v.number.toUpperCase().replace(/\s/g, "");
      v.model = v.model.trim();
      if (!v.number || !v.model) return alert("Fill all fields");
      if (cars.some((c) => c.number == v.number)) return alert("Vehicle already added");

      try {
        const res = await fetch(API_URL + "/vehicles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: currentUser.id,
            plate_number: v.number,
            model: v.model,
            vehicle_type: v.type
          })
        });
        if (res.ok) {
          const saved = await res.json();
          v.id = saved.id || (saved.vehicle && saved.vehicle.id);
        }
      } catch (err) {}

      cars.push(v);
      save("vehicles", cars);
      render();
    };
  }

  const bf = $("#bf");
  if (bf) {
    bf.onsubmit = async (e) => {
      e.preventDefault();
      const b = Object.fromEntries(new FormData(bf));
      if (b.exit <= b.entry) return alert("Exit time must be after entry time");
      if (new Date(b.date + "T" + b.entry) < new Date()) return alert("Choose a future time");
      if (live().some((x) => x.date == b.date && b.entry < x.exit && b.exit > x.entry && ((x.place == b.place && x.slot == b.slot) || x.car == b.car))) {
        return alert("This slot or vehicle is already booked for that time");
      }

      const hrs = (new Date("2000-01-01T" + b.exit) - new Date("2000-01-01T" + b.entry)) / 36e5;
      const carObj = cars.find((c) => c.number == b.car);
      b.amount = Math.round(hrs * (rates[carObj ? carObj.type : "Car"] + (b.ev ? 50 : 0)));
      b.id = "SLP" + Date.now().toString().slice(-8);

      try {
        await fetch(API_URL + "/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: currentUser.id,
            booking_code: b.id,
            location: b.place,
            slot_number: b.slot,
            plate_number: b.car,
            booking_date: b.date,
            entry_time: b.entry,
            exit_time: b.exit,
            ev_charging: Boolean(b.ev),
            total_amount: b.amount,
            status: "Upcoming"
          })
        });
      } catch (err) {}

      books.push(b);
      save("bookings", books);
      location.href = "my-bookings.html";
    };
  }

  document.querySelectorAll("[data-del]").forEach((x) => {
    x.onclick = async () => {
      const n = x.dataset.del;
      if (live().some((b) => b.car == n && status(b) != "Completed")) return alert("This vehicle has an active booking");
      const target = cars.find((c) => c.number == n);
      if (target && target.id) {
        try { await fetch(API_URL + "/vehicles/" + target.id, { method: "DELETE" }); } catch (err) {}
      }
      cars = cars.filter((c) => c.number != n);
      save("vehicles", cars);
      render();
    };
  });

  document.querySelectorAll("[data-cancel]").forEach((x) => {
    x.onclick = async () => {
      const id = x.dataset.cancel;
      const target = books.find((b) => String(b.id) === String(id));
      if (target) {
        target.cancelled = true;
        try {
          await fetch(API_URL + "/bookings/" + (target.dbId || target.id), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "Cancelled" })
          });
        } catch (err) {}
      }
      save("bookings", books);
      render();
    };
  });
}

render();
syncFromPostgreSQL();
