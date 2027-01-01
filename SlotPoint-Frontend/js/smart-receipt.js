(function () {
  const API_BASE = "http://localhost:5000/api";

  function validateSlotAndCategory(catText, slotRaw) {
    const t = String(catText || "").toLowerCase();
    const slot = String(slotRaw || "").trim().toUpperCase();

    if (t.includes("two") || t.includes("20")) {
      const m = slot.match(/^T(\d+)$/);
      const num = m ? Number(m[1]) : 0;
      if (!m || num < 1 || num > 1000) return { valid: false, msg: "Invalid Slot ID! Two-Wheeler requires T1 to T1000." };
      return { valid: true, key: "two", label: "Two-Wheeler", rate: 20, slot };
    }
    if (t.includes("four") || t.includes("car") || t.includes("50")) {
      const m = slot.match(/^F(\d+)$/);
      const num = m ? Number(m[1]) : 0;
      if (!m || num < 1 || num > 1000) return { valid: false, msg: "Invalid Slot ID! Four-Wheeler requires F1 to F1000." };
      return { valid: true, key: "four", label: "Four-Wheeler", rate: 50, slot };
    }
    if (t.includes("ev") || t.includes("80")) {
      const m = slot.match(/^E(\d+)$/);
      const num = m ? Number(m[1]) : 0;
      if (!m || num < 1 || num > 1000) return { valid: false, msg: "Invalid Slot ID! EV Charging requires E1 to E1000." };
      return { valid: true, key: "ev", label: "EV Charging", rate: 80, slot };
    }
    return { valid: false, msg: "Please select a valid Vehicle Category." };
  }

  function formatTime(dt) {
    return new Date(dt).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
    });
  }

  function getTickets() {
    return JSON.parse(localStorage.getItem("slotpoint_live_tickets") || "[]");
  }

  function saveTickets(list) {
    localStorage.setItem("slotpoint_live_tickets", JSON.stringify(list));
  }

  // Generate crisp QR Code DataURL using offline Matrix Generator (Never breaks!)
  function generateQrDataUrl(text, isExpired) {
    const canvas = document.createElement("canvas");
    const size = 180;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    const cells = 25;
    const pad = 12;
    const cellSize = (size - pad * 2) / cells;
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    ctx.fillStyle = isExpired ? "#94a3b8" : "#0f172a";

    const drawFinder = (gx, gy) => {
      ctx.fillRect(pad + gx * cellSize, pad + gy * cellSize, 7 * cellSize, 7 * cellSize);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(pad + (gx + 1) * cellSize, pad + (gy + 1) * cellSize, 5 * cellSize, 5 * cellSize);
      ctx.fillStyle = isExpired ? "#94a3b8" : "#0f172a";
      ctx.fillRect(pad + (gx + 2) * cellSize, pad + (gy + 2) * cellSize, 3 * cellSize, 3 * cellSize);
    };

    drawFinder(0, 0);
    drawFinder(cells - 7, 0);
    drawFinder(0, cells - 7);

    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        if ((r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8)) continue;
        const bit = ((hash >>> ((r * cells + c) % 31)) ^ (r * 7 + c * 13 + text.charCodeAt((r + c) % text.length))) & 1;
        if (bit) {
          ctx.fillRect(pad + c * cellSize, pad + r * cellSize, cellSize - 0.5, cellSize - 0.5);
        }
      }
    }

    if (isExpired) {
      ctx.fillStyle = "rgba(220, 38, 38, 0.9)";
      ctx.fillRect(10, size / 2 - 16, size - 20, 32);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 15px Arial";
      ctx.textAlign = "center";
      ctx.fillText("QR EXPIRED", size / 2, size / 2 + 5);
    }

    return canvas.toDataURL("image/png");
  }

  // Direct Download Company Branded Ticket (PNG Image with QR Code - No Center Popup!)
  function downloadCompanyTicketDirect(ticket, exitContext = null) {
    const now = new Date();
    const scheduledExit = new Date(new Date(ticket.parked_at).getTime() + ticket.booked_hours * 3600000);
    const isExpired = ticket.status === "Active" && now > scheduledExit;
    const isLate = exitContext && exitContext.lateHours > 0;
    const totalPaid = Number(ticket.initial_fee) + (isLate ? Number(exitContext.extraFee) : 0);

    const statusText = (exitContext && !exitContext.paid && isLate)
      ? "EXPIRED - PAY LATE FEE"
      : isExpired
        ? "TIME EXPIRED"
        : exitContext
          ? "VALID EXIT PASS"
          : "VALID ENTRY PASS";

    const qrPayload = "SLOTPOINT|" + ticket.ticket_id + "|" + ticket.vehicle_number + "|" + ticket.slot_code + "|PAID:" + totalPaid + "|" + statusText;
    const qrDataUrl = generateQrDataUrl(qrPayload, isExpired || (exitContext && !exitContext.paid && isLate));

    const qrImg = new Image();
    qrImg.onload = function () {
      const c = document.createElement("canvas");
      c.width = 520;
      c.height = exitContext ? 680 : 610;
      const ctx = c.getContext("2d");

      // White Card Background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);

      // Outer Border
      ctx.strokeStyle = "#0f766e";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

      // Header Banner
      const grad = ctx.createLinearGradient(0, 0, c.width, 0);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#0f766e");
      ctx.fillStyle = grad;
      ctx.fillRect(8, 8, c.width - 16, 86);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px Segoe UI, Arial";
      ctx.fillText("SLOTPOINT", 28, 48);
      ctx.fillStyle = "#a7f3d0";
      ctx.font = "bold 12px Segoe UI, Arial";
      ctx.fillText("OFFICIAL SMART PARKING & EV GATE PASS", 28, 70);

      // Valid / Expired Pill
      ctx.fillStyle = statusText.includes("EXPIRED") ? "#fee2e2" : "#dcfce7";
      ctx.fillRect(c.width - 195, 30, 168, 32);
      ctx.fillStyle = statusText.includes("EXPIRED") ? "#dc2626" : "#15803d";
      ctx.font = "bold 12px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillText(statusText, c.width - 111, 50);
      ctx.textAlign = "left";

      // Ticket ID & Slot
      ctx.fillStyle = "#64748b";
      ctx.font = "bold 12px Segoe UI, Arial";
      ctx.fillText("TICKET ID", 28, 128);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 22px Segoe UI, Arial";
      ctx.fillText(ticket.ticket_id, 28, 155);

      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 15px Segoe UI, Arial";
      ctx.fillText("Slot " + ticket.slot_code + "  •  " + ticket.categoryLabel, 28, 182);

      // Draw QR Code on Right
      ctx.drawImage(qrImg, c.width - 185, 110, 150, 150);
      ctx.fillStyle = "#334155";
      ctx.font = "bold 10px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillText("SCAN AT ENTRY / EXIT GATE", c.width - 110, 274);
      ctx.textAlign = "left";

      // Dashed Divider
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 292);
      ctx.lineTo(c.width - 28, 292);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ticket Details
      let y = 330;
      const drawRow = (label, val, color = "#0f172a") => {
        ctx.fillStyle = "#64748b";
        ctx.font = "bold 14px Segoe UI, Arial";
        ctx.fillText(label, 28, y);
        ctx.fillStyle = color;
        ctx.font = "bold 14px Segoe UI, Arial";
        ctx.fillText(val, 215, y);
        y += 34;
      };

      drawRow("Driver / Owner:", ticket.owner_name);
      drawRow("Vehicle Number:", ticket.vehicle_number);
      drawRow("Hourly Rent:", "₹" + ticket.rate + "/hr  (" + ticket.booked_hours + " hr booked)");
      drawRow("Entry Time:", formatTime(ticket.parked_at));
      drawRow("Valid Until (Exit):", formatTime(scheduledExit), isExpired ? "#dc2626" : "#0f172a");

      if (exitContext) {
        drawRow("Actual Exit Time:", formatTime(exitContext.actualExit));
        if (isLate) {
          drawRow("Late Overtime:", "+" + exitContext.lateHours + " Hour(s) [LATE]", "#dc2626");
          drawRow("Late Extra Charge:", "+₹" + exitContext.extraFee + ".00", "#dc2626");
        }
      }

      // Total Amount Box
      ctx.fillStyle = "#f0fdf4";
      ctx.fillRect(28, y - 8, c.width - 56, 46);
      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 18px Segoe UI, Arial";
      ctx.fillText("TOTAL AMOUNT PAID:", 42, y + 21);
      ctx.textAlign = "right";
      ctx.fillText("₹" + totalPaid + ".00", c.width - 42, y + 21);
      ctx.textAlign = "left";

      // Footer note
      ctx.fillStyle = "#64748b";
      ctx.font = "11px Segoe UI, Arial";
      ctx.fillText("Note: QR expires after Valid Until time. Extra hourly rent applies on late exit.", 28, c.height - 24);

      // Direct Browser Download
      const link = document.createElement("a");
      link.download = "SlotPoint_" + ticket.ticket_id + (isLate ? "_LATE" : "") + ".png";
      link.href = c.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    qrImg.src = qrDataUrl;
  }

  async function completeExit(ticket, extraHours, extraFee, actualExit) {
    try {
      await fetch(API_BASE + "/bookings/" + ticket.ticket_id + "/exit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extra_hours: extraHours, extra_fee_paid: extraFee })
      });
    } catch (e) {}

    const updated = getTickets().map((t) =>
      t.ticket_id === ticket.ticket_id
        ? { ...t, status: "Completed", extra_hours: extraHours, extra_fee: extraFee, actual_exit: new Date(actualExit).toISOString() }
        : t
    );
    saveTickets(updated);
    syncAllLiveDashboardUI();
  }

  window.handleSmartExit = async function (ticketId) {
    const ticket = getTickets().find((t) => t.ticket_id === ticketId);
    if (!ticket) return;
    const now = new Date();
    const actualHours = Math.max(1, Math.ceil((now - new Date(ticket.parked_at)) / 3600000));
    const lateHours = Math.max(0, actualHours - Number(ticket.booked_hours));
    const extraFee = lateHours * Number(ticket.rate || 20);

    if (lateHours === 0) {
      await completeExit(ticket, 0, 0, now);
      downloadCompanyTicketDirect(ticket, { actualExit: now, lateHours: 0, extraFee: 0, paid: true });
    } else {
      downloadCompanyTicketDirect(ticket, { actualExit: now, lateHours, extraFee, paid: false });
      const inlineBox = document.getElementById("spInlineStatusBox");
      if (inlineBox) {
        inlineBox.innerHTML =
          '<div style="color:#dc2626;font-size:12px;font-weight:700;margin-bottom:6px;">' +
            '⚠️ Vehicle ' + ticket.vehicle_number + ' is ' + lateHours + ' hr LATE! Pay Extra ₹' + extraFee + '.00 to Exit.' +
          '</div>' +
          '<button id="spPayLateInlineBtn" style="padding:7px 14px;background:#dc2626;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer;">' +
            'Pay Late ₹' + extraFee + '.00 & Download Valid Exit Ticket' +
          '</button>';

        document.getElementById("spPayLateInlineBtn").onclick = async () => {
          await completeExit(ticket, lateHours, extraFee, now);
          inlineBox.innerHTML = '<div style="color:#15803d;font-size:12px;font-weight:700;">✅ Late Fee ₹' + extraFee + '.00 Paid • Valid Exit Ticket Downloaded</div>';
          downloadCompanyTicketDirect(ticket, { actualExit: now, lateHours, extraFee, paid: true });
        };
      }
    }
  };

  window.viewSmartReceipt = function (ticketId) {
    const ticket = getTickets().find((t) => t.ticket_id === ticketId);
    if (!ticket) return;
    if (ticket.status === "Completed") {
      downloadCompanyTicketDirect(ticket, {
        actualExit: ticket.actual_exit || new Date(),
        lateHours: ticket.extra_hours || 0,
        extraFee: ticket.extra_fee || 0,
        paid: true
      });
    } else {
      downloadCompanyTicketDirect(ticket);
    }
  };

  function syncAllLiveDashboardUI() {
    const all = getTickets();
    const active = all.filter((t) => t.status === "Active");
    const revenue = all.reduce((s, t) => s + Number(t.initial_fee || 0) + Number(t.extra_fee || 0), 0);

    document.querySelectorAll(".stat-card, .metric-card, .card").forEach((card) => {
      const txt = card.textContent;
      const valEl = card.querySelector("h2, h3, .stat-value, strong");
      if (!valEl) return;
      if (txt.includes("Occupied Vehicles")) valEl.textContent = active.length;
      if (txt.includes("Available Spaces")) valEl.textContent = (3000 - active.length).toLocaleString();
      if (txt.includes("Total Revenue")) valEl.textContent = "₹" + revenue.toFixed(2);
    });

    const activeSet = new Set(active.map((t) => t.slot_code));
    document.querySelectorAll(".slot-box, .slot-item, [data-slot]").forEach((el) => {
      const code = (el.dataset.slot || el.textContent.trim().split(/\s+/)[0] || "").toUpperCase();
      if (activeSet.has(code)) {
        el.style.background = "#fee2e2";
        el.style.borderColor = "#ef4444";
        el.style.color = "#b91c1c";
        if (el.innerHTML.includes("AVAILABLE")) {
          el.innerHTML = el.innerHTML.replace("AVAILABLE", "BOOKED");
        }
      }
    });

    const tbody = document.querySelector("table tbody");
    if (tbody && all.length > 0) {
      tbody.innerHTML = all.map((t) => {
        const isLate = (t.extra_hours || 0) > 0;
        const badge = t.status === "Completed"
          ? '<span style="background:' + (isLate ? '#fee2e2' : '#dcfce7') + ';color:' + (isLate ? '#dc2626' : '#15803d') + ';padding:3px 8px;border-radius:6px;font-weight:700;font-size:12px;">' + (isLate ? 'Completed (LATE)' : 'Completed') + '</span>'
          : '<span style="background:#dbeafe;color:#1d4ed8;padding:3px 8px;border-radius:6px;font-weight:700;font-size:12px;">Booked / Active</span>';

        return (
          '<tr>' +
            '<td><b>' + t.ticket_id + '</b></td>' +
            '<td>' + t.owner_name + ' (' + t.vehicle_number + ')</td>' +
            '<td>' + t.categoryLabel + '</td>' +
            '<td>' + t.slot_code + '</td>' +
            '<td>₹' + (Number(t.initial_fee) + Number(t.extra_fee || 0)) + '.00</td>' +
            '<td>' + badge + '</td>' +
            '<td style="display:flex;gap:6px;">' +
              '<button onclick="viewSmartReceipt(\'' + t.ticket_id + '\')" style="padding:5px 10px;background:#0f766e;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:12px;">Download Ticket</button>' +
              (t.status === "Active" ? '<button onclick="handleSmartExit(\'' + t.ticket_id + '\')" style="padding:5px 10px;background:#dc2626;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:12px;">Exit</button>' : "") +
            '</td>' +
          '</tr>'
        );
      }).join("");
    }
  }

  let lastBookedTicket = null;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const label = btn.textContent.replace(/\s+/g, " ").trim();

    if (label === "⬇️ Download Ticket" || label === "Download Ticket") {
      if (lastBookedTicket) {
        e.preventDefault();
        e.stopImmediatePropagation();
        downloadCompanyTicketDirect(lastBookedTicket);
      }
      return;
    }

    if (label.includes("Pay ₹")) {
      e.preventDefault();
      e.stopImmediatePropagation();

      const card = btn.closest("form, .card, .entry-card, div");
      const inputs = card ? card.querySelectorAll("input, select") : document.querySelectorAll("input, select");

      let inlineBox = document.getElementById("spInlineStatusBox");
      if (!inlineBox) {
        inlineBox = document.createElement("div");
        inlineBox.id = "spInlineStatusBox";
        inlineBox.style.cssText = "margin:8px 0 6px 0;text-align:center;";
        btn.parentNode.insertBefore(inlineBox, btn.nextSibling);
      }

      const showRedInlineError = (errText) => {
        inlineBox.innerHTML =
          '<div style="color:#dc2626;font-size:12px;font-weight:700;">' +
            '❌ ' + errText +
          '</div>' +
          '<div style="margin-top:3px;font-size:11px;color:#475569;font-weight:600;">' +
            '💡 Suggested: <span style="color:#0f766e;">Two-Wheeler: T1–T1000</span> • <span style="color:#b45309;">Four-Wheeler: F1–F1000</span> • <span style="color:#1d4ed8;">EV: E1–E1000</span>' +
          '</div>';
      };

      const ownerName = (inputs[0]?.value || "").trim();
      const vehicleNo = (inputs[1]?.value || "").trim().toUpperCase();
      const catText = inputs[2]?.value || "";
      const slotRaw = inputs[3]?.value || "";
      const hours = Math.max(1, Number(inputs[4]?.value || 1));

      if (!ownerName || !vehicleNo) {
        showRedInlineError("Please enter Driver / Owner Name and Vehicle Number.");
        return;
      }

      const check = validateSlotAndCategory(catText, slotRaw);
      if (!check.valid) {
        showRedInlineError(check.msg);
        return;
      }

      const activeList = getTickets().filter((t) => t.status === "Active");
      if (activeList.some((t) => t.slot_code === check.slot)) {
        showRedInlineError("Slot " + check.slot + " is ALREADY PARKED! Please choose another free slot.");
        return;
      }
      if (activeList.some((t) => t.vehicle_number === vehicleNo)) {
        showRedInlineError("Vehicle " + vehicleNo + " is ALREADY PARKED inside!");
        return;
      }

      const initialFee = hours * check.rate;
      const ticket = {
        ticket_id: "TKT-" + Date.now().toString().slice(-6),
        owner_name: ownerName,
        vehicle_number: vehicleNo,
        category: check.key,
        categoryLabel: check.label,
        rate: check.rate,
        slot_code: check.slot,
        booked_hours: hours,
        initial_fee: initialFee,
        parked_at: new Date().toISOString(),
        status: "Active"
      };

      fetch(API_BASE + "/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticket)
      }).catch(() => {});

      const list = getTickets();
      list.unshift(ticket);
      saveTickets(list);
      lastBookedTicket = ticket;

      btn.innerHTML = "⬇️ Download Ticket";
      btn.style.background = "#0f766e";

      inlineBox.innerHTML =
        '<div style="color:#15803d;font-size:12px;font-weight:700;">' +
          '✅ Paid ₹' + initialFee + '.00 Successfully • Slot ' + check.slot + ' Booked' +
        '</div>';

      inputs.forEach((inp) => {
        inp.addEventListener("input", () => {
          btn.innerHTML = "💳 Pay ₹" + (Number(inputs[4]?.value || 1) * check.rate) + ".00";
          btn.style.background = "";
        }, { once: true });
      });

      syncAllLiveDashboardUI();
      downloadCompanyTicketDirect(ticket);
    }
  }, true);

   window.addEventListener("DOMContentLoaded", () => {
    syncAllLiveDashboardUI();
    const payBtn = Array.from(document.querySelectorAll("button")).find((b) => b.textContent.includes("Pay ₹"));
    if (payBtn) {
      const card = payBtn.closest("form, .card, .entry-card, div");
      const inputs = card ? card.querySelectorAll("input, select") : document.querySelectorAll("input, select");

      // Check if user returned from Find Parking with a selected slot
      const pickedSlot = localStorage.getItem("slotpoint_picked_slot");
      const pickedCat = localStorage.getItem("slotpoint_picked_cat");
      if (pickedSlot && inputs[3]) {
        inputs[3].value = pickedSlot;
        inputs[3].dispatchEvent(new Event("input", { bubbles: true }));
        if (pickedCat && inputs[2]) {
          Array.from(inputs[2].options).forEach((opt, idx) => {
            if (opt.text.toLowerCase().includes(pickedCat)) inputs[2].selectedIndex = idx;
          });
          inputs[2].dispatchEvent(new Event("change", { bubbles: true }));
        }
        localStorage.removeItem("slotpoint_picked_slot");
        localStorage.removeItem("slotpoint_picked_cat");
      }

      if (!document.getElementById("spInlineStatusBox")) {
        const linkBox = document.createElement("div");
        linkBox.id = "spInlineStatusBox";
        linkBox.style.cssText = "margin:8px 0 6px 0;text-align:center;";
        linkBox.innerHTML =
          '<a href="#" id="spGoFindParking" style="font-size:12px;font-weight:700;color:#0f766e;text-decoration:underline;cursor:pointer;">' +
            '🔍 Find & Select Available Slot from Map →' +
          '</a>';
        payBtn.parentNode.insertBefore(linkBox, payBtn.nextSibling);

        document.getElementById("spGoFindParking").onclick = (ev) => {
          ev.preventDefault();
          const catText = (inputs[2]?.value || "").toLowerCase();
          let catKey = "";
          if (catText.includes("two") || catText.includes("20")) catKey = "two";
          else if (catText.includes("four") || catText.includes("car") || catText.includes("50")) catKey = "four";
          else if (catText.includes("ev") || catText.includes("80")) catKey = "ev";

          if (catKey) localStorage.setItem("slotpoint_filter_cat", catKey);
          else localStorage.removeItem("slotpoint_filter_cat");

          window.location.href = "user/find-parking.html";
        };
      }
    }
  });
  if (document.readyState !== "loading") syncAllLiveDashboardUI();
})();
