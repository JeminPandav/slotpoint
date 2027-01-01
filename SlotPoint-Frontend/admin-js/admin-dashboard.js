(function () {
  const X_7 = new Array(48, 113, 178, 243, 308, 373, 438);
  const X_EV = new Array(48, 104, 160, 216, 272, 328, 384);

  function updateAdminLiveDate() {
    const el = document.getElementById("adminLiveDate");
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function renderAdminDashboard() {
    updateAdminLiveDate();

    // 1. Registered Users Count
    const usersA = JSON.parse(localStorage.getItem("slotpoint_users") || "[]");
    const usersB = JSON.parse(localStorage.getItem("parkvex_users") || "[]");
    const uniqueEmails = new Set();
    [...usersA, ...usersB].forEach((u) => {
      if (u && u.email) uniqueEmails.add(u.email.trim().toLowerCase());
    });
    const usersEl = document.getElementById("adTotalUsers");
    if (usersEl) usersEl.textContent = uniqueEmails.size.toLocaleString();

    // 2. All Platform Bookings & Revenue
    const vehicles = JSON.parse(localStorage.getItem("parkvex_vehicles") || "[]");
    const activeList = vehicles.filter((v) =>
      ["active", "booked", "reserved"].includes((v.status || "Active").toLowerCase())
    );
    const reservedList = activeList.filter((v) => (v.status || "").toLowerCase() === "reserved");
    const evActiveList = activeList.filter(
      (v) => (v.type || "").toLowerCase().includes("ev") || (v.slotCode || "").toUpperCase().startsWith("E")
    );

    const totalRev = vehicles.reduce((s, v) => s + Number(v.fee || 0) + Number(v.extraFeePaid || 0), 0);
    const evRev = vehicles
      .filter((v) => (v.type || "").toLowerCase().includes("ev") || (v.slotCode || "").toUpperCase().startsWith("E"))
      .reduce((s, v) => s + Number(v.fee || 0) + Number(v.extraFeePaid || 0), 0);

    document.getElementById("adTotalBookings").textContent = vehicles.length.toLocaleString();
    document.getElementById("adActiveSub").textContent = `${activeList.length} Active Now`;
    const revStr = `₹${totalRev.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById("adTotalRevenue").textContent = revStr;
    document.getElementById("adChartRevBig").textContent = revStr;
    document.getElementById("adEvRevSub").textContent = `EV Share: ₹${evRev.toFixed(0)}`;

    // 3. Live Occupancy Donut Ring (Out of 3,000 Bays)
    const occCount = activeList.length;
    const availCount = Math.max(0, 3000 - occCount);
    const pct = Math.min(100, Math.round((occCount / 3000) * 100));

    document.getElementById("adOccPct").textContent = `${pct}%`;
    document.getElementById("adLegOcc").textContent = occCount.toLocaleString();
    document.getElementById("adLegAvail").textContent = availCount.toLocaleString();
    document.getElementById("adLegRes").textContent = reservedList.length.toLocaleString();
    document.getElementById("adLegEv").textContent = evActiveList.length.toLocaleString();

    const ring = document.getElementById("adOccRing");
    if (ring) {
      ring.setAttribute("stroke", occCount > 0 ? "#10b981" : "#e2e8f0");
    }

    // 4. Weekly Revenue, Bookings & EV Revenue Arrays [Mon..Sun]
    const dayRev = new Array(0, 0, 0, 0, 0, 0, 0);
    const dayEvRev = new Array(0, 0, 0, 0, 0, 0, 0);
    const dayBook = new Array(0, 0, 0, 0, 0, 0, 0);
    const dayDone = new Array(0, 0, 0, 0, 0, 0, 0);

    vehicles.forEach((v) => {
      const ts = Number(v.parkedAt || v.startTime || v.createdAt) || Date.now();
      const d = new Date(ts).getDay();
      const idx = d === 0 ? 6 : d - 1;
      const amt = Number(v.fee || 0) + Number(v.extraFeePaid || 0);
      const isEv = (v.type || "").toLowerCase().includes("ev") || (v.slotCode || "").toUpperCase().startsWith("E");
      const isDone = ["completed", "exited"].includes((v.status || "").toLowerCase());

      dayRev[idx] += amt;
      if (isEv) dayEvRev[idx] += amt;
      dayBook[idx] += 1;
      if (isDone) dayDone[idx] += 1;
    });

    // Revenue Overview Line (Max ₹5,000)
    const revPts = dayRev.map((val, i) => ({
      x: X_7[i],
      y: Number((132 - (Math.min(5000, val) / 5000) * 112).toFixed(1)),
      v: val
    }));
    const dRevLine = revPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
    document.getElementById("adRevLine").setAttribute("d", dRevLine);
    document.getElementById("adRevArea").setAttribute("d", `${dRevLine} L438 132 L48 132 Z`);
    document.getElementById("adRevDots").innerHTML = revPts
      .filter((p) => p.v > 0)
      .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4.2" fill="#10b981" stroke="#fff" stroke-width="1.5"></circle>`)
      .join("");

    // EV Revenue Line
    const evPts = dayEvRev.map((val, i) => ({
      x: X_EV[i],
      y: Number((110 - (Math.min(3000, val) / 3000) * 90).toFixed(1)),
      v: val
    }));
    const dEvLine = evPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
    document.getElementById("adEvLine").setAttribute("d", dEvLine);
    document.getElementById("adEvArea").setAttribute("d", `${dEvLine} L384 110 L48 110 Z`);
    document.getElementById("adEvDots").innerHTML = evPts
      .filter((p) => p.v > 0)
      .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#2563eb" stroke="#fff" stroke-width="1.5"></circle>`)
      .join("");

    // Grouped Bars (Bookings vs Completed)
    const barWrap = document.getElementById("adBarGroup");
    if (barWrap) {
      barWrap.innerHTML = dayBook
        .map((bCnt, i) => {
          const bx = 42 + i * 54;
          const h1 = Math.min(88, bCnt * 14);
          const h2 = Math.min(88, dayDone[i] * 14);
          return `
            <rect x="${bx}" y="${110 - h1}" width="11" height="${h1}" rx="3" fill="#10b981"></rect>
            <rect x="${bx + 14}" y="${110 - h2}" width="11" height="${h2}" rx="3" fill="#2563eb"></rect>
          `;
        })
        .join("");
    }

    // 5. Recent Activities Feed
    const actBox = document.getElementById("adRecentActivities");
    if (actBox && vehicles.length > 0) {
      actBox.innerHTML = vehicles
        .slice(0, 4)
        .map((v) => {
          const isEv = (v.type || "").toLowerCase().includes("ev") || (v.slotCode || "").toUpperCase().startsWith("E");
          const isDone = ["completed", "exited"].includes((v.status || "").toLowerCase());
          const ico = isDone ? "🚘" : isEv ? "⚡" : "🅿️";
          const bg = isDone ? "#f1f5f9" : isEv ? "#dbeafe" : "#dcfce7";
          const title = isDone
            ? `Vehicle Exited — Slot ${v.slotCode} (${v.vehicleNumber})`
            : isEv
            ? `EV Charging Session — Bay ${v.slotCode} (${v.vehicleNumber})`
            : `New Booking #${v.ticketId} — Slot ${v.slotCode} (${v.vehicleNumber})`;
          return `
            <div class="ad-act-row">
              <div class="ad-act-left">
                <div class="ad-act-ico" style="background:${bg};">${ico}</div>
                <div>
                  <div class="ad-act-title">${title}</div>
                  <div class="ad-act-sub">User: ${v.ownerName || "Customer"} • Paid ₹${Number(v.fee || 0).toFixed(2)}</div>
                </div>
              </div>
              <span class="ad-act-time">${v.time || "Recent"}</span>
            </div>
          `;
        })
        .join("");
    }
  }

  window.addEventListener("load", renderAdminDashboard);
  setTimeout(renderAdminDashboard, 150);
  setInterval(renderAdminDashboard, 2000);
})();
