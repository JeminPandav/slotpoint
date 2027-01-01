(function () {
  const API_URL = 'http://localhost:5000/api';
  const HOURLY_RATES = {
    two: 20,
    'Two-Wheeler': 20,
    four: 50,
    'Four-Wheeler': 50,
    ev: 80,
    'EV Charging': 80
  };

  let allBookingsCache = [];

  window.logoutUser = function () {
    localStorage.removeItem('parkvex_currentUser');
    localStorage.removeItem('slotpoint_current_user');
    localStorage.removeItem('sp_user');
    localStorage.removeItem('currentUser');
    window.location.href = '../public-pages/login.html';
  };

  function getLoggedUser() {
    try {
      return JSON.parse(
        localStorage.getItem('slotpoint_current_user') ||
        localStorage.getItem('parkvex_currentUser') ||
        '{"name":"Pandav Jemin","email":"user@slotpoint.com","role":"user"}'
      );
    } catch (e) {
      return { name: 'Pandav Jemin', email: 'user@slotpoint.com', role: 'user' };
    }
  }

  function getCategoryRate(item) {
    const raw = (item.type || item.category || '').toLowerCase();
    if (raw.includes('ev')) return HOURLY_RATES.ev;
    if (raw.includes('four')) return HOURLY_RATES.four;
    return HOURLY_RATES.two;
  }

  function updateLiveDateClock() {
    const el = document.getElementById('liveDateDisplay');
    if (!el) return;
    const now = new Date();
    const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
    const day = String(now.getDate()).padStart(2, '0');
    const month = now.toLocaleDateString('en-US', { month: 'short' });
    const year = now.getFullYear();
    el.textContent = `${weekday}, ${day} ${month} ${year}`;
  }

  function getLocalBookings() {
    const keys = ['parkvex_vehicles', 'slotpoint_bookings', 'parkvex_bookings', 'vehicles'];
    for (const k of keys) {
      try {
        const arr = JSON.parse(localStorage.getItem(k) || 'null');
        if (Array.isArray(arr) && arr.length > 0) {
          let updated = false;
          const now = Date.now();
          const normalized = arr.map(v => {
            if (!v.endTime) {
              updated = true;
              const hrs = Number(v.hours || v.duration || 1);
              const startMs = v.startTime || v.timestamp || now;
              const rate = getCategoryRate(v);
              return {
                ...v,
                startTime: startMs,
                endTime: startMs + hrs * 3600 * 1000,
                fee: Number(v.fee || v.amount || rate * hrs)
              };
            }
            return v;
          });
          if (updated) localStorage.setItem(k, JSON.stringify(normalized));
          return { key: k, list: normalized };
        }
      } catch (e) {}
    }
    return { key: 'parkvex_vehicles', list: [] };
  }

  async function syncBookingsFromBackend() {
    try {
      const res = await fetch(`${API_URL}/bookings`);
      if (res.ok) {
        const data = await res.json();
        const rows = Array.isArray(data) ? data : (data.bookings || []);
        if (rows.length > 0) {
          const mapped = rows.map(r => {
            const hrs = Number(r.duration || r.hours || 1);
            const startMs = r.start_time ? new Date(r.start_time).getTime() : Date.now();
            const endMs = r.end_time ? new Date(r.end_time).getTime() : startMs + hrs * 3600 * 1000;
            const rate = getCategoryRate(r);
            return {
              ticketId: r.booking_code || r.bookingId || `SP-${r.id}`,
              ownerName: r.user_name || r.ownerName || 'Pandav Jemin',
              userEmail: r.user_email || '',
              vehicleNumber: r.vehicle_number || r.vehicleNo || 'GJ01AB1234',
              type: r.vehicle_type || r.category || 'four',
              slotCode: r.slot_number || r.slotCode || 'A1',
              hours: hrs,
              fee: Number(r.total_amount || r.fee || rate * hrs),
              startTime: startMs,
              endTime: endMs,
              status: r.status || 'Active'
            };
          });
          localStorage.setItem('parkvex_vehicles', JSON.stringify(mapped));
        }
      }
    } catch (e) {
      // Offline fallback to localStorage
    }
    allBookingsCache = getLocalBookings().list;
    renderDashboard();
  }

  function calculateCountdownAndFine(item) {
    const diff = Number(item.endTime) - Date.now();
    if (diff > 0) {
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      return {
        isLate: false,
        fine: 0,
        label: `⏱️ ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
      };
    }
    const lateMins = Math.max(1, Math.floor(Math.abs(diff) / 60000));
    const fine = Math.ceil(lateMins / 30) * getCategoryRate(item);
    return {
      isLate: true,
      fine,
      label: `⚠️ LATE (${lateMins}m) • Fine: ₹${fine}`
    };
  }

  // Custom In-App Popup Modal (No Browser Alert/Confirm)
  function showSlotPointModal({ title, message, confirmText, confirmColor, onConfirm }) {
    const old = document.getElementById('spCustomModalOverlay');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'spCustomModalOverlay';
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(3px); display: flex; align-items: center;
      justify-content: center; z-index: 9999;
    `;

    overlay.innerHTML = `
      <div style="background:#fff; width:92%; max-width:390px; border-radius:16px; padding:22px; box-shadow:0 20px 40px rgba(0,0,0,0.2); border:1px solid #e2e8f0; text-align:center; font-family:Inter, sans-serif;">
        <div style="width:48px; height:48px; margin:0 auto 12px; border-radius:50%; background:${confirmColor === '#dc2626' ? '#fee2e2' : '#dcfce7'}; color:${confirmColor}; display:flex; align-items:center; justify-content:center; font-size:22px;">
          ${confirmColor === '#dc2626' ? '⚠️' : '🚘'}
        </div>
        <h3 style="font-size:18px; font-weight:800; color:#0f172a; margin-bottom:8px;">${title}</h3>
        <p style="font-size:13.5px; color:#475569; line-height:1.5; margin-bottom:20px;">${message}</p>
        <div style="display:flex; gap:10px; justify-content:center;">
          <button id="spModalCancelBtn" style="flex:1; padding:10px; border-radius:10px; border:1px solid #cbd5e1; background:#f8fafc; color:#334155; font-weight:700; font-size:13px; cursor:pointer;">
            Cancel
          </button>
          <button id="spModalConfirmBtn" style="flex:1; padding:10px; border-radius:10px; border:none; background:${confirmColor}; color:#fff; font-weight:700; font-size:13px; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.15);">
            ${confirmText}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('spModalCancelBtn').onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    document.getElementById('spModalConfirmBtn').onclick = () => {
      overlay.remove();
      onConfirm();
    };
  }

  function showSlotPointToast(msg) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed; bottom: 22px; right: 22px; background: #06373a; color: #fff;
      padding: 12px 18px; border-radius: 12px; font-size: 13px; font-weight: 600;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2); border-left: 4px solid #10b981; z-index: 10000;
    `;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  window.handleSlotExit = function (ticketId, fineAmount) {
    const isLate = fineAmount > 0;

    showSlotPointModal({
      title: isLate ? 'Late Parking Fine Payable' : 'Confirm Vehicle Exit',
      message: isLate
        ? `Your parking duration has expired.<br>Late Fine Payable: <strong style="color:#dc2626; font-size:15px;">₹${fineAmount}</strong><br>Pay fine to release your slot.`
        : `Are you sure you want to exit and release this parking slot?`,
      confirmText: isLate ? `Pay ₹${fineAmount} & Exit` : 'Confirm Exit',
      confirmColor: isLate ? '#dc2626' : '#10b981',
      onConfirm: () => {
        const { key, list } = getLocalBookings();
        const updated = list.map(v => {
          const id = v.ticketId || v.bookingId || String(v.id);
          if (id === String(ticketId)) {
            return {
              ...v,
              status: 'Completed',
              finePaid: fineAmount,
              fee: Number(v.fee || v.amount || 0) + fineAmount
            };
          }
          return v;
        });

        localStorage.setItem(key, JSON.stringify(updated));
        allBookingsCache = updated;
        renderDashboard();

        showSlotPointToast(
          isLate
            ? `✅ ₹${fineAmount} Fine Paid! Slot released successfully.`
            : `✅ Vehicle exited! Slot is now available.`
        );
      }
    });
  };

  function renderDashboard(searchFilter = '') {
    const user = getLoggedUser();
    const fullName = user.name || 'Pandav Jemin';
    const initials = fullName
      .trim()
      .split(/\s+/)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const headerNameEl = document.getElementById('headerUserName');
    const welcomeNameEl = document.getElementById('welcomeUserName');
    const avatarEl = document.getElementById('headerAvatar');

    if (headerNameEl) headerNameEl.textContent = fullName;
    if (welcomeNameEl) welcomeNameEl.textContent = `${fullName}!`;
    if (avatarEl) avatarEl.textContent = initials || 'PJ';

    const uLower = fullName.toLowerCase();
    const myAll = allBookingsCache.filter(v =>
      !uLower || (v.ownerName || v.owner || '').toLowerCase().includes(uLower)
    );
    const myActive = myAll.filter(v =>
      ['active', 'booked', 'reserved'].includes((v.status || 'Active').toLowerCase())
    );
    const myEv = myActive.filter(v =>
      (v.type || v.category || '').toLowerCase().includes('ev') || v.type === 'ev'
    );
    const totalSpent = myAll.reduce((sum, v) => sum + Number(v.fee || v.amount || 0), 0);

    // 1. Update Top 4 KPI Cards & Notification Badges
    const kpiActive = document.getElementById('kpiActiveCount');
    const kpiSpent = document.getElementById('kpiTotalSpent');
    const kpiEv = document.getElementById('kpiEvSessions');
    const sideNotif = document.getElementById('sideNotifCount');
    const topNotif = document.getElementById('topNotifCount');

    if (kpiActive) kpiActive.textContent = myActive.length;
    if (kpiSpent) kpiSpent.textContent = `₹${totalSpent.toFixed(2)}`;
    if (kpiEv) kpiEv.textContent = myEv.length;
    if (sideNotif) sideNotif.textContent = myActive.length;
    if (topNotif) topNotif.textContent = myActive.length;

        // 2. Update Parking Overview (Accurate Reserved, Occupied, EV & Multi-Color Ring)
    const allActiveGlobal = allBookingsCache.filter(v =>
      ['active', 'booked', 'reserved'].includes((v.status || 'Active').toLowerCase())
    );
    const nowMs = Date.now();
    const totalEv = allActiveGlobal.filter(v =>
      (v.type || v.category || '').toLowerCase().includes('ev') || v.type === 'ev'
    ).length;
    const totalRes = allActiveGlobal.filter(v =>
      (v.status || '').toLowerCase() === 'reserved' || Number(v.startTime) > nowMs
    ).length;
    const totalOcc = Math.max(0, allActiveGlobal.length - totalRes);
    const totalUsed = allActiveGlobal.length;
    const totalAvail = Math.max(0, 3000 - totalUsed);

    // Show decimal % when under 1% so active bookings never display as 0%
    const rawPct = (totalUsed / 3000) * 100;
    const pctText = totalUsed === 0 ? '0%' : (rawPct < 1 ? `${rawPct.toFixed(1)}%` : `${Math.round(rawPct)}%`);

    const ovPct = document.getElementById('ovOccupancyPct');
    const ovAvail = document.getElementById('ovAvail');
    const ovOcc = document.getElementById('ovOcc');
    const ovRes = document.getElementById('ovRes');
    const ovEv = document.getElementById('ovEv');

    if (ovPct) ovPct.textContent = pctText;
    if (ovAvail) ovAvail.textContent = totalAvail.toLocaleString();
    if (ovOcc) ovOcc.textContent = totalOcc;
    if (ovRes) ovRes.textContent = totalRes;
    if (ovEv) ovEv.textContent = totalEv;

    // Multi-color Donut Ring Segments (Green = Available, Red = Occupied, Yellow = Reserved, Blue = EV)
    const C = 301.6;
    const arcGreen = document.getElementById('ovDonutArc');
    const arcRed = document.getElementById('ovDonutRed');
    const arcBlue = document.getElementById('ovDonutBlue');
    const arcYellow = document.getElementById('ovDonutYellow');

    if (arcGreen && arcBlue && arcYellow) {
      const minVis = (n) => (n > 0 ? Math.max((n / 3000) * C, 10) : 0);
      const redLen = minVis(Math.max(0, totalOcc - totalEv));
      const yellowLen = minVis(totalRes);
      const blueLen = minVis(totalEv);
      const greenLen = Math.max(0, C - (redLen + yellowLen + blueLen));

      arcGreen.setAttribute('stroke-dasharray', `${greenLen} ${C}`);
      arcGreen.setAttribute('stroke-dashoffset', `0`);

      if (arcRed) {
        arcRed.setAttribute('stroke-dasharray', `${redLen} ${C}`);
        arcRed.setAttribute('stroke-dashoffset', `-${greenLen}`);
      }

      arcYellow.setAttribute('stroke-dasharray', `${yellowLen} ${C}`);
      arcYellow.setAttribute('stroke-dashoffset', `-${greenLen + redLen}`);

      arcBlue.setAttribute('stroke-dasharray', `${blueLen} ${C}`);
      arcBlue.setAttribute('stroke-dashoffset', `-${greenLen + redLen + yellowLen}`);
    }


    // Full-Width Smooth Wave Graph with Green Dots
    const waveLine = document.getElementById('ovWaveLine');
    const waveArea = document.getElementById('ovWaveArea');
    const dotsEl = document.getElementById('ovWaveDots');

    if (waveLine && waveArea) {
      let hist = JSON.parse(localStorage.getItem('sp_ov_wave') || '[0, 0, 0, 0, 0, 0, 0]');
      if (hist[hist.length - 1] !== totalOcc) {
        hist.push(totalOcc);
        if (hist.length > 7) hist.shift();
        localStorage.setItem('sp_ov_wave', JSON.stringify(hist));
      }
      const xs = new Array(48, 113, 178, 243, 308, 373, 438);
      const scale = Math.max(10, ...hist);
      const pts = hist.map((val, i) => ({
        x: xs[i],
        y: Math.round(106 - (val / scale) * 84)
      }));

      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        d += ` C ${midX} ${pts[i].y}, ${midX} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
      }
      waveLine.setAttribute('d', d);
      waveArea.setAttribute('d', `${d} L 438 110 L 48 110 Z`);

      if (dotsEl) {
        dotsEl.innerHTML = pts
          .map(p => `<circle cx="${p.x}" cy="${p.y}" r="3.8" fill="#10b981" stroke="#ffffff" stroke-width="1.2" />`)
          .join('');
      }
    }

    // 3. Update Parking Slot Status (Real Booked Slots Only)
    const slotGrid = document.getElementById('liveSlotCardsGrid');
    if (slotGrid) {
      if (!myActive.length) {
        slotGrid.innerHTML = `<div class="empty-slot-box">Not Booked Yet — Click "Find Parking" to book a slot!</div>`;
      } else {
        slotGrid.innerHTML = myActive.slice(0, 4).map(v => {
          const code = v.slotCode || v.slot || 'A1';
          const isEv = (v.type || v.category || '').toLowerCase().includes('ev') || v.type === 'ev';
          const isTwo = (v.type || v.category || '').toLowerCase().includes('two') || v.type === 'two';
          const vehText = isTwo ? 'Bike' : 'Car';

          let tileClass = 'tile-occ';
          let bgClass = 'bg-occ';
          let statusLabel = 'Occupied';

          if (isEv) {
            tileClass = 'tile-ev';
            bgClass = 'bg-ev';
            statusLabel = 'Charging';
          } else if ((v.status || '').toLowerCase() === 'reserved') {
            tileClass = 'tile-res';
            bgClass = 'bg-res';
            statusLabel = 'Reserved';
          }

          return `
            <div class="slot-status-tile ${tileClass}">
              <div style="font-size:22px;">${isTwo ? '🏍️' : '🚘'}</div>
              <div class="tile-code">${code}</div>
              <span class="tile-badge ${bgClass}">${statusLabel}</span>
              <div style="font-size:11.5px; font-weight:600;">${vehText}</div>
              <div style="font-size:10.5px; opacity:0.85;">${isEv ? '⚡ EV' : '🅿️ Std'}</div>
            </div>
          `;
        }).join('');
      }
    }

    // 4. Update Recent Bookings Table
        // 4. Update Recent Bookings Table (Active Only, Max 4 Rows — Completed Goes to View All)
        // 4. Update Recent Bookings Table
    // Rule: Show Active (max 4) if parked; if 0 Active, show Completed (max 4); if completely empty, show empty message
    const tbody = document.getElementById('recentBookingsBody');
    if (!tbody) return;

    const myCompleted = myAll.filter(v => (v.status || '').toLowerCase() === 'completed');
    let displayList = myActive.length > 0 ? myActive : myCompleted;

    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      displayList = myAll.filter(v =>
        (v.ticketId || v.bookingId || '').toLowerCase().includes(q) ||
        (v.vehicleNumber || v.vehicleNo || '').toLowerCase().includes(q) ||
        (v.slotCode || v.slot || '').toLowerCase().includes(q)
      );
    }

    if (!displayList.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; color:#64748b; padding:18px;">
            Not booked yet. Book a parking slot to see live tracking!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = displayList.slice(0, 4).map(v => {
      const id = v.ticketId || v.bookingId || String(v.id);
      const vehNo = v.vehicleNumber || v.vehicleNo || '';
      const slot = v.slotCode || v.slot || 'A1';
      const isDone = (v.status || '').toLowerCase() === 'completed';

      if (isDone) {
        return `
          <tr>
            <td><strong>#${id}</strong></td>
            <td>SlotPoint Hub (${vehNo})</td>
            <td><strong>${slot}</strong></td>
            <td><span style="color:#64748b;font-weight:600;">Completed</span></td>
            <td><span style="color:#eab308;font-weight:700;">● Completed</span></td>
            <td><a href="my-bookings.html" class="view-link">View</a></td>
          </tr>
        `;
      }

      const { isLate, fine, label } = calculateCountdownAndFine(v);
      const timerHtml = isLate
        ? `<span style="background:#fee2e2;color:#dc2626;padding:3px 8px;border-radius:6px;font-weight:800;font-size:11.5px;">${label}</span>`
        : `<span style="background:#e0f2fe;color:#0369a1;padding:3px 8px;border-radius:6px;font-weight:700;font-size:11.5px;">${label}</span>`;

      const actionHtml = isLate
        ? `<button class="btn-fine-sm" onclick="handleSlotExit('${id}', ${fine})">Pay ₹${fine} & Exit</button>`
        : `<button class="btn-exit-sm" onclick="handleSlotExit('${id}', 0)">Exit</button>`;

      return `
        <tr>
          <td><strong>#${id}</strong></td>
          <td>SlotPoint Hub (${vehNo})</td>
          <td><strong>${slot}</strong></td>
          <td>${timerHtml}</td>
          <td><span style="color:#10b981;font-weight:700;">● Active</span></td>
          <td>${actionHtml}</td>
        </tr>
      `;
    }).join('');


  }

  document.addEventListener('DOMContentLoaded', () => {
    updateLiveDateClock();
    setInterval(updateLiveDateClock, 1000);

    allBookingsCache = getLocalBookings().list;
    renderDashboard();

    syncBookingsFromBackend();
    setInterval(syncBookingsFromBackend, 10000);

    setInterval(() => {
      const q = document.getElementById('liveSearchInput')?.value || '';
      renderDashboard(q);
    }, 1000);
        // 3-Line Sidebar Toggle (Hide / Show Sidebar)
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    if (localStorage.getItem('sp_sidebar_collapsed') === 'true') {
      document.body.classList.add('sidebar-collapsed');
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('sidebar-collapsed');
        const isClosed = document.body.classList.contains('sidebar-collapsed');
        localStorage.setItem('sp_sidebar_collapsed', isClosed);
      });
    }

    const searchEl = document.getElementById('liveSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', e => renderDashboard(e.target.value));
    }
  });

  window.addEventListener('storage', () => {
    allBookingsCache = getLocalBookings().list;
    renderDashboard();
  });
})();
