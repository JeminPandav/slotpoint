document.addEventListener("DOMContentLoaded", () => {
      // Prevent error if loaded on inner pages without metricOccupied element

  const TOTAL_CAPACITY = 3000;
  const CAP_PER_TYPE = 1000;
  const RATES = JSON.parse(localStorage.getItem("parkvex_rates")) || { two: 20, four: 50, ev: 80 };

  const LABELS = { two: "Two-Wheeler", four: "Four-Wheeler", ev: "EV Charging" };
  const MERCHANT_UPI = "parkvex@upi";

  let pendingBooking = null;
  let pendingOvertimeExit = null; // Stores ticket info when paying overtime before exit

  function getCurrentUser() {
    return JSON.parse(localStorage.getItem("parkvex_currentUser"));
  }

  function isUserLoggedIn() {
    const user = getCurrentUser();
    return Boolean(user && user.name);
  }

  function getUserKey(user) {
    if (!user) return "";
    return (user.email || user.name).trim().toLowerCase();
  }

  function requireLogin(e) {
    if (!isUserLoggedIn()) {
      if (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      window.location.href = "public-pages/login.html";
      return false;
    }
    return true;
  }

  // Calculate Overtime Hours & Extra Due Amount automatically from elapsed time
  function getOvertimeDetails(vehicle) {
    const bookedHours = Math.max(1, Number(vehicle.hours) || 1);
    const parkedAt = Number(vehicle.parkedAt) || Date.now();
    const bookedMs = bookedHours * 3600 * 1000;
    const elapsedMs = Math.max(0, Date.now() - parkedAt);
    const rate = RATES[vehicle.type] || 20;

    if (elapsedMs <= bookedMs) {
      const remainingMs = bookedMs - elapsedMs;
      const hrs = Math.floor(remainingMs / 3600000);
      const mins = Math.floor((remainingMs % 3600000) / 60000);
      const secs = Math.floor((remainingMs % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, "0");
      return {
        isOvertime: false,
        extraHours: 0,
        extraFee: 0,
        timerText: `⏳ ${pad(hrs)}:${pad(mins)}:${pad(secs)} left`,
      };
    } else {
      const overtimeMs = elapsedMs - bookedMs;
      // Even 1 minute over booked hours charges 1 full extra hour (ceil)
      const extraHours = Math.ceil(overtimeMs / 3600000);
      const extraFee = extraHours * rate;
      return {
        isOvertime: true,
        extraHours,
        extraFee,
        timerText: `⚠️ +${extraHours} hr Overtime (+₹${extraFee} Due)`,
      };
    }
  }

  // 1. Sync Auth UI
  function syncAuthUI() {
    const currentUser = getCurrentUser();
    const guestNav = document.getElementById("guestNav");
    const userNav = document.getElementById("userNav");
    const guestButtons = document.getElementById("guestButtons");
    const userProfileChip = document.getElementById("userProfileChip");
    const welcomeEl = document.getElementById("welcomeHeading");

    if (currentUser && currentUser.name) {
      if (guestNav) guestNav.classList.add("hidden");
      if (userNav) userNav.classList.remove("hidden");
      if (guestButtons) guestButtons.classList.add("hidden");
      if (userProfileChip) userProfileChip.classList.remove("hidden");

      const displayEl = document.getElementById("userDisplayName");
      const initialsEl = document.getElementById("userInitials");

      if (displayEl) displayEl.textContent = currentUser.name;
      if (welcomeEl) welcomeEl.innerHTML = `Welcome back,<br><span>${currentUser.name}!</span>`;
      if (initialsEl) {
        const initials = currentUser.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
        initialsEl.textContent = initials || "U";
      }
    } else {
      if (guestNav) guestNav.classList.remove("hidden");
      if (userNav) userNav.classList.add("hidden");
      if (guestButtons) guestButtons.classList.remove("hidden");
      if (userProfileChip) userProfileChip.classList.add("hidden");

      if (welcomeEl) welcomeEl.innerHTML = `Welcome to<br><span>PARKVEX!</span>`;
    }
  }

  // Logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("parkvex_currentUser");
      const parkForm = document.getElementById("parkVehicleForm");
      if (parkForm) parkForm.reset();
      updateLiveFeePreview();
      syncAuthUI();
      renderDashboard();
    });
  }

  // 2. Storage Helpers
  function getVehicles() {
    return JSON.parse(localStorage.getItem("parkvex_vehicles")) || [];
  }

  function getHistoryTrend() {
    return JSON.parse(localStorage.getItem("parkvex_trend")) || [0, 0, 0, 0, 0, 0, 0];
  }

  function updateTrend(currentOccupiedCount) {
    let trend = getHistoryTrend();
    trend.shift();
    trend.push(currentOccupiedCount);
    localStorage.setItem("parkvex_trend", JSON.stringify(trend));
  }

  // Live Amount Calculator (Rate × Hours)
  const vehicleTypeEl = document.getElementById("vehicleType");
  const parkHoursEl = document.getElementById("parkHours");
  const liveFeePreview = document.getElementById("liveFeePreview");
  const proceedPayBtn = document.getElementById("proceedPayBtn");

  function updateLiveFeePreview() {
    if (!liveFeePreview || !vehicleTypeEl) return;
    const type = vehicleTypeEl.value;
    const hours = Number(parkHoursEl ? parkHoursEl.value : 0);
    const rate = RATES[type] || 0;

    if (rate > 0 && hours > 0) {
      const total = rate * hours;
      liveFeePreview.textContent = `Total Pay: ₹${total.toFixed(2)} (${hours} hr × ₹${rate})`;
      if (proceedPayBtn) proceedPayBtn.textContent = `💳 Pay ₹${total.toFixed(2)}`;
    } else if (rate > 0) {
      liveFeePreview.textContent = `Rate: ₹${rate}/hr`;
      if (proceedPayBtn) proceedPayBtn.textContent = `💳 Pay ₹0.00`;
    } else {
      liveFeePreview.textContent = "Total Pay: ₹0.00";
      if (proceedPayBtn) proceedPayBtn.textContent = "💳 Pay ₹0.00";
    }
  }

  if (vehicleTypeEl) vehicleTypeEl.addEventListener("change", updateLiveFeePreview);
  if (parkHoursEl) parkHoursEl.addEventListener("input", updateLiveFeePreview);

  // 3. Render Dashboard
  function renderDashboard(filterText = "") {
    const allVehicles = getVehicles();
    const currentUser = getCurrentUser();
    const currentUserKey = getUserKey(currentUser);

    const myVehicles = currentUser
      ? allVehicles.filter((v) => v.userKey === currentUserKey)
      : [];

    const otherVehicles = currentUser
      ? allVehicles.filter((v) => v.userKey !== currentUserKey)
      : [];

    const occTwo = allVehicles.filter((v) => v.type === "two").length;
    const occFour = allVehicles.filter((v) => v.type === "four").length;
    const occEv = allVehicles.filter((v) => v.type === "ev").length;

    const totalOccupied = allVehicles.length;
    const totalAvailable = TOTAL_CAPACITY - totalOccupied;

    const freeTwo = CAP_PER_TYPE - occTwo;
    const freeFour = CAP_PER_TYPE - occFour;
    const freeEv = CAP_PER_TYPE - occEv;

    const occupancyPercent = ((totalOccupied / TOTAL_CAPACITY) * 100).toFixed(1);
    const availablePercent = ((totalAvailable / TOTAL_CAPACITY) * 100).toFixed(1);

    const myRevenue = myVehicles.reduce((sum, v) => sum + Number(v.fee || 0), 0);

    document.getElementById("metricOccupied").textContent = totalOccupied.toLocaleString();
    document.getElementById("metricOccupiedSub").textContent = `${totalOccupied.toLocaleString()} / 3,000 Occupied`;

    document.getElementById("metricAvailable").textContent = totalAvailable.toLocaleString();
    document.getElementById("metricPercentSub").textContent = `${availablePercent}% Free`;

    document.getElementById("metricRevenue").textContent = `₹${myRevenue.toFixed(2)}`;

    document.getElementById("metricEvCount").textContent = occEv.toLocaleString();
    document.getElementById("metricEvFree").textContent = `${freeEv.toLocaleString()} / 1,000 Free`;

    document.getElementById("parkStatusText").textContent =
      !currentUser || myVehicles.length === 0
        ? "Not parked yet"
        : `${myVehicles.length} Vehicle(s) Parked`;

    const circumference = 301.59;
    const offset = circumference - (Number(occupancyPercent) / 100) * circumference;
    document.getElementById("donutProgress").style.strokeDashoffset = offset;
    document.getElementById("donutPercent").textContent = `${Math.round(occupancyPercent)}%`;

    document.getElementById("statTotalFree").textContent = totalAvailable.toLocaleString();
    document.getElementById("statTwoWheel").textContent = `${freeTwo.toLocaleString()} Free`;
    document.getElementById("statFourWheel").textContent = `${freeFour.toLocaleString()} Free`;
    document.getElementById("statEv").textContent = `${freeEv.toLocaleString()} Free`;

    document.getElementById("badgeTwo").textContent = `${freeTwo} / 1000`;
    document.getElementById("occTwo").textContent = `${occTwo} Occupied`;

    document.getElementById("badgeFour").textContent = `${freeFour} / 1000`;
    document.getElementById("occFour").textContent = `${occFour} Occupied`;

    document.getElementById("badgeEv").textContent = `${freeEv} / 1000`;
    document.getElementById("occEv").textContent = `${occEv} Occupied`;

    // Auto-Scaling Line Graph
    const trend = getHistoryTrend();
    const maxVal = Math.max(...trend, 10);
    const xCoords = [35, 80, 125, 170, 215, 260, 305];
    const pointsStr = trend
      .map((val, idx) => {
        const y = 100 - (val / maxVal) * 78;
        return `${xCoords[idx]},${y.toFixed(1)}`;
      })
      .join(" ");
    document.getElementById("chartPolyline").setAttribute("points", pointsStr);

    // Render Table with Live Auto-Timer & Overtime Payment Lock
    const tbody = document.getElementById("vehicleTableBody");

    if (!currentUser) {
      document.getElementById("tableCountLabel").textContent = "0 Active Vehicles";
      tbody.innerHTML = `<tr><td colspan="7" class="empty-row">No vehicles parked yet. Sign in to park and manage vehicles!</td></tr>`;
      return;
    }

    const filteredMy = myVehicles.filter(
      (v) =>
        v.vehicleNumber.toLowerCase().includes(filterText.toLowerCase()) ||
        v.ownerName.toLowerCase().includes(filterText.toLowerCase())
    );

    document.getElementById("tableCountLabel").textContent = `${filteredMy.length} My Active Vehicles`;

    if (filteredMy.length === 0 && otherVehicles.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-row">You have not parked any vehicles yet. Add a vehicle above!</td></tr>`;
    } else {
      const myRows = filteredMy
        .map((v) => {
          const ot = getOvertimeDetails(v);
          const statusHtml = ot.isOvertime
            ? `<span style="color:#dc2626;font-weight:700;font-size:11.5px;">${ot.timerText}</span>`
            : `<span style="color:#059669;font-weight:600;font-size:11.5px;">${ot.timerText}</span>`;

          const actionHtml = ot.isOvertime
            ? `<button class="btn-exit" style="background:#dc2626;color:#fff;" onclick="exitVehicle('${v.ticketId}')">💳 Pay ₹${ot.extraFee} & Exit</button>`
            : `<button class="btn-exit" onclick="exitVehicle('${v.ticketId}')">Exit / Free</button>`;

          return `
            <tr>
              <td><strong>#${v.ticketId}</strong></td>
              <td>${v.ownerName}<br><small style="color:#64748b">${v.vehicleNumber}</small></td>
              <td>
                ${LABELS[v.type]} (${v.hours || 1} hr)
                <button type="button" onclick="simulateAddHour('${v.ticketId}')" title="Fast-forward +1 hour to test overtime" style="margin-left:4px;font-size:10px;padding:2px 6px;border-radius:5px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;">⏩ +1h</button>
              </td>
              <td><span class="badge-green">${v.slotCode}</span></td>
              <td><strong>₹${v.fee}</strong>${ot.isOvertime ? `<br><small style="color:#dc2626;font-weight:700;">+₹${ot.extraFee} due</small>` : ""}</td>
              <td>${statusHtml}</td>
              <td>${actionHtml}</td>
            </tr>
          `;
        })
        .join("");

      const otherRows = otherVehicles
        .map(
          (v) => `
          <tr style="background:#f8fafc;">
            <td><span style="color:#94a3b8;">#PRIVATE</span></td>
            <td><em style="color:#64748b;">Other Customer Slot</em></td>
            <td>${LABELS[v.type]}</td>
            <td><span class="badge-green">${v.slotCode}</span></td>
            <td>—</td>
            <td><span style="color:#d97706;font-weight:600">● Occupied</span></td>
            <td><button class="btn-exit" onclick="exitVehicle('${v.ticketId}')">Exit / Free</button></td>
          </tr>
        `
        )
        .join("");

      tbody.innerHTML = myRows + otherRows;
    }
  }

  // Test Helper: Simulate +1 Hour passing so you can immediately test Overtime Fee Lock
  window.simulateAddHour = function (ticketId) {
    let vehicles = getVehicles();
    const idx = vehicles.findIndex((v) => v.ticketId === ticketId);
    if (idx !== -1) {
      vehicles[idx].parkedAt = (Number(vehicles[idx].parkedAt) || Date.now()) - 3600 * 1000;
      localStorage.setItem("parkvex_vehicles", JSON.stringify(vehicles));
      renderDashboard(searchInput ? searchInput.value : "");
    }
  };

  // Helper: Open Payment Modal for either New Booking OR Overtime Exit Fee
  const qrPaymentModal = document.getElementById("qrPaymentModal");
  const closeQrModal = document.getElementById("closeQrModal");
  const qrSummaryText = document.getElementById("qrSummaryText");
  const qrAmountDisplay = document.getElementById("qrAmountDisplay");
  const paymentStatusMsg = document.getElementById("paymentStatusMsg");

  const payPhonePeLink = document.getElementById("payPhonePeLink");
  const payGPayLink = document.getElementById("payGPayLink");
  const payPaytmLink = document.getElementById("payPaytmLink");
  const payAnyUpiLink = document.getElementById("payAnyUpiLink");

  function openPaymentGateway(amount, summaryText, noteText) {
    const upiParams = `pa=${encodeURIComponent(MERCHANT_UPI)}&pn=${encodeURIComponent("PARKVEX Smart Parking")}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(noteText)}`;

    if (payPhonePeLink) payPhonePeLink.href = `phonepe://pay?${upiParams}`;
    if (payGPayLink) payGPayLink.href = `tez://upi/pay?${upiParams}`;
    if (payPaytmLink) payPaytmLink.href = `paytmmp://pay?${upiParams}`;
    if (payAnyUpiLink) payAnyUpiLink.href = `upi://pay?${upiParams}`;

    qrSummaryText.textContent = summaryText;
    qrAmountDisplay.textContent = `₹${amount.toFixed(2)}`;
    paymentStatusMsg.textContent = "";
    qrPaymentModal.classList.remove("hidden");
  }

  // Complete either New Booking OR Overtime Exit once Payment is done
  function handlePaymentCompleted(paymentApp) {
    if (pendingBooking) {
      pendingBooking.paidVia = paymentApp;
      pendingBooking.parkedAt = Date.now();

      const vehicles = getVehicles();
      vehicles.unshift(pendingBooking);
      localStorage.setItem("parkvex_vehicles", JSON.stringify(vehicles));
      updateTrend(vehicles.length);

      pendingBooking = null;
      if (qrPaymentModal) qrPaymentModal.classList.add("hidden");
      if (parkForm) parkForm.reset();
      updateLiveFeePreview();
      renderDashboard();
    } else if (pendingOvertimeExit) {
      // Release vehicle after overtime dues are paid
      let vehicles = getVehicles();
      vehicles = vehicles.filter((v) => v.ticketId !== pendingOvertimeExit.ticketId);
      localStorage.setItem("parkvex_vehicles", JSON.stringify(vehicles));
      updateTrend(vehicles.length);

      pendingOvertimeExit = null;
      if (qrPaymentModal) qrPaymentModal.classList.add("hidden");
      renderDashboard();
    }
  }

  // 4. Form Submit -> Opens UPI Payment App Selector Modal
  const parkForm = document.getElementById("parkVehicleForm");

  if (parkForm) {
    parkForm.querySelectorAll("input, select, button").forEach((el) => {
      el.addEventListener("mousedown", (e) => requireLogin(e), true);
      el.addEventListener("focus", (e) => requireLogin(e), true);
      el.addEventListener("click", (e) => requireLogin(e), true);
    });

    parkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!requireLogin(e)) return;

      const currentUser = getCurrentUser();
      const ownerName = document.getElementById("ownerName").value.trim();
      const vehicleNumber = document.getElementById("vehicleNumber").value.trim().toUpperCase();
      const type = document.getElementById("vehicleType").value;
      const slotCode = document.getElementById("slotCode").value.trim().toUpperCase();
      const hours = Math.max(1, Number(parkHoursEl ? parkHoursEl.value : 1) || 1);

      if (!ownerName || !vehicleNumber || !type || !slotCode || hours < 1) return;

      const vehicles = getVehicles();
      const typeCount = vehicles.filter((v) => v.type === type).length;
      if (typeCount >= CAP_PER_TYPE) {
        alert("All 1,000 spaces in this category are currently full!");
        return;
      }

      const totalFee = RATES[type] * hours;
      const ticketId = "PVX" + Math.floor(10000 + Math.random() * 90000);

      pendingOvertimeExit = null;
      pendingBooking = {
        ticketId,
        userKey: getUserKey(currentUser),
        ownerName,
        vehicleNumber,
        type,
        slotCode,
        hours,
        fee: totalFee,
        parkedAt: Date.now(),
        time: new Date().toLocaleTimeString(),
      };

      openPaymentGateway(
        totalFee,
        `${vehicleNumber} • ${LABELS[type]} • Slot ${slotCode} (${hours} hr × ₹${RATES[type]})`,
        `Parking ${vehicleNumber} (${hours}hr)`
      );
    });
  }

  // Clicking PhonePe / Google Pay / Paytm / BHIM redirects & completes action
  [
    { el: payPhonePeLink, name: "PhonePe" },
    { el: payGPayLink, name: "Google Pay" },
    { el: payPaytmLink, name: "Paytm" },
    { el: payAnyUpiLink, name: "BHIM UPI" },
  ].forEach((item) => {
    if (item.el) {
      item.el.addEventListener("click", () => {
        paymentStatusMsg.textContent = `Redirecting to ${item.name}... Payment Successful! Updating...`;
        setTimeout(() => {
          handlePaymentCompleted(item.name);
        }, 1000);
      });
    }
  });

  if (closeQrModal) {
    closeQrModal.addEventListener("click", () => {
      pendingBooking = null;
      pendingOvertimeExit = null;
      qrPaymentModal.classList.add("hidden");
    });
  }

  // Protect "+ Park Vehicle Now ->" and "Reset 0" buttons
  document.querySelectorAll("button").forEach((btn) => {
    const label = btn.textContent.trim();
    if (label.includes("Park Vehicle Now") || label.includes("Reset")) {
      btn.addEventListener("click", (e) => {
        if (!requireLogin(e)) return;

        if (label.includes("Park Vehicle Now")) {
          const ownerField = document.getElementById("ownerName");
          if (ownerField) {
            ownerField.scrollIntoView({ behavior: "smooth", block: "center" });
            ownerField.focus();
          }
        } else if (label.includes("Reset")) {
          localStorage.removeItem("parkvex_vehicles");
          localStorage.setItem("parkvex_trend", JSON.stringify([0, 0, 0, 0, 0, 0, 0]));
          renderDashboard();
        }
      });
    }
  });

  // 5. Exit Vehicle (Blocks Exit if Overtime hours exist until Extra Fee is paid!)
  window.exitVehicle = function (ticketId) {
    if (!requireLogin()) return;
    let vehicles = getVehicles();
    const target = vehicles.find((v) => v.ticketId === ticketId);
    if (!target) return;
        // Save exited vehicle into permanent statement history
    const history = JSON.parse(localStorage.getItem("parkvex_history")) || [];
    history.unshift({ ...target, exitedAt: new Date().toLocaleString() });
    localStorage.setItem("parkvex_history", JSON.stringify(history));

    vehicles = vehicles.filter((v) => v.ticketId !== ticketId);
    localStorage.setItem("parkvex_vehicles", JSON.stringify(vehicles));
    updateTrend(vehicles.length);
    renderDashboard();


    const currentUserKey = getUserKey(getCurrentUser());
    if (target.userKey === currentUserKey) {
      const ot = getOvertimeDetails(target);
      if (ot.isOvertime && ot.extraFee > 0) {
        // Lock exit and force payment of remaining extra hours
        pendingBooking = null;
        pendingOvertimeExit = {
          ticketId: target.ticketId,
          extraHours: ot.extraHours,
          extraFee: ot.extraFee,
        };

        openPaymentGateway(
          ot.extraFee,
          `Overtime Charge: ${target.vehicleNumber} exceeded ${target.hours} hr by +${ot.extraHours} hr (₹${RATES[target.type]}/hr)`,
          `Overtime ${target.vehicleNumber} (+${ot.extraHours}hr)`
        );
        return;
      }
    }

    // No overtime due -> Exit immediately
    vehicles = vehicles.filter((v) => v.ticketId !== ticketId);
    localStorage.setItem("parkvex_vehicles", JSON.stringify(vehicles));
    updateTrend(vehicles.length);
    renderDashboard();
  };

  // 6. Search Filter
  const searchInput = document.getElementById("searchInput") || document.querySelector("header input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      renderDashboard(e.target.value);
    });
  }

  // 7. 3-Line Menu Toggle
  const sidebarEl = document.querySelector("aside, .sidebar");
  const headerEl = document.querySelector("header, .topbar");

  if (sidebarEl && headerEl) {
    const toggleTarget =
      document.getElementById("sidebarToggle") ||
      document.getElementById("menuToggle") ||
      headerEl.querySelector("button") ||
      headerEl.querySelector("svg");

    if (toggleTarget) {
      const clickBox = toggleTarget.closest("button") || toggleTarget;
      clickBox.style.cursor = "pointer";
      clickBox.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        sidebarEl.classList.toggle("sidebar-collapsed");
      });
    }
  }

  // 8. Real-time sync across tabs + Live 1-second timer update
  window.addEventListener("storage", (e) => {
    if (e.key === "parkvex_vehicles" || e.key === "parkvex_trend") {
      renderDashboard();
    } else if (e.key === "parkvex_currentUser") {
      syncAuthUI();
      renderDashboard();
    }
  });

  setInterval(() => {
    if (isUserLoggedIn() && getVehicles().length > 0) {
      renderDashboard(searchInput ? searchInput.value : "");
    }
  }, 1000);

  // Initial Load
  syncAuthUI();
  updateLiveFeePreview();
  renderDashboard();
});
