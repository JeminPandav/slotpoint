document.addEventListener("DOMContentLoaded", () => {
  const currentUser = JSON.parse(
    localStorage.getItem("slotpoint_current_user") ||
    localStorage.getItem("parkvex_currentUser") ||
    '{"name":"Guest User","email":"guest@slotpoint.com"}'
  );

  // Remove old stylesheets that shift margins or alter sidebar
  document.querySelectorAll('link[href*="theme.css"], link[href*="dashboard-live.css"]').forEach((el) => el.remove());

  // Inject strict locked CSS for Static Fixed Sidebar & Unified Layout
  const style = document.createElement("style");
  style.id = "sp-locked-shell";
  style.textContent = `
    * { box-sizing: border-box !important; }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #f1f5f9 !important;
      color: #0f172a !important;
      font-family: 'Inter', system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
      min-height: 100vh !important;
    }

    /* 100% STATIC FIXED SIDEBAR (Never scrolls or stretches with page height) */
    .pvx-fixed-sidebar {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      bottom: 0 !important;
      width: 248px !important;
      height: 100vh !important;
      max-height: 100vh !important;
      background: #06373a !important;
      color: #ffffff !important;
      padding: 16px 14px !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: flex-start !important;
      gap: 10px !important;
      overflow-y: auto !important;
      z-index: 1000 !important;
      border-right: 1px solid rgba(255, 255, 255, 0.08) !important;
      transition: transform 0.25s ease !important;
    }

    .pvx-fixed-sidebar::-webkit-scrollbar {
      width: 4px;
    }
    .pvx-fixed-sidebar::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.16);
      border-radius: 4px;
    }

    .pvx-fixed-sidebar.collapsed {
      transform: translateX(-248px) !important;
    }

    .pvx-brand-row {
      display: flex !important;
      align-items: center !important;
      padding: 2px 4px 8px !important;
      margin: 0 !important;
    }

    /* Bigger, Crisp, Identical Navigation Links Across All Pages */
    .pvx-nav-stack {
      display: flex !important;
      flex-direction: column !important;
      gap: 4px !important;
    }

    .pvx-nav-btn {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      height: 42px !important;
      padding: 0 13px !important;
      border-radius: 11px !important;
      color: #cbd5e1 !important;
      text-decoration: none !important;
      font-size: 14.5px !important;
      font-weight: 600 !important;
      line-height: 1 !important;
      white-space: nowrap !important;
      transition: background 0.2s, color 0.2s !important;
    }

    .pvx-nav-btn:hover {
      background: rgba(255, 255, 255, 0.09) !important;
      color: #ffffff !important;
    }

    .pvx-nav-btn.active {
      background: #10b981 !important;
      color: #ffffff !important;
      font-weight: 700 !important;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28) !important;
    }

    .pvx-nav-left {
      display: flex !important;
      align-items: center !important;
      gap: 11px !important;
    }

    .pvx-nav-ico {
      width: 22px !important;
      text-align: center !important;
      font-size: 16.5px !important;
      flex-shrink: 0 !important;
    }

    .sp-notif-badge {
      background: #ef4444 !important;
      color: #ffffff !important;
      font-size: 11px !important;
      font-weight: 800 !important;
      padding: 2px 7px !important;
      border-radius: 999px !important;
    }

        /* Bottom EV Station Card (Anchored neatly near bottom of sidebar) */
    .sp-ev-card {
      background: rgba(255, 255, 255, 0.06) !important;
      border: 1px solid rgba(52, 211, 153, 0.28) !important;
      border-radius: 14px !important;
      padding: 10px !important;
      margin-top: auto !important;
      margin-bottom: 4px !important;
    }


    .sp-ev-card img {
      width: 100% !important;
      height: 76px !important;
      object-fit: cover !important;
      border-radius: 9px !important;
      display: block !important;
      margin-bottom: 8px !important;
    }

    .sp-ev-card h4 {
      font-size: 14px !important;
      font-weight: 800 !important;
      color: #ffffff !important;
      margin: 0 !important;
    }

    .sp-ev-card p {
      font-size: 12px !important;
      color: #a7f3d0 !important;
      margin: 2px 0 8px !important;
    }

    .sp-ev-btn {
      display: block !important;
      text-align: center !important;
      background: #10b981 !important;
      color: #ffffff !important;
      text-decoration: none !important;
      font-size: 12.5px !important;
      font-weight: 700 !important;
      padding: 7px 10px !important;
      border-radius: 8px !important;
    }

    .sp-ev-btn:hover {
      background: #059669 !important;
    }

    /* Right Workspace Area (Scrolls independently from fixed sidebar) */
    .pvx-right-area {
      margin-left: 248px !important;
      display: flex !important;
      flex-direction: column !important;
      min-width: 0 !important;
      min-height: 100vh !important;
      transition: margin-left 0.25s ease !important;
    }

    .pvx-right-area.expanded {
      margin-left: 0 !important;
    }

    .pvx-top-header {
      height: 64px !important;
      background: #ffffff !important;
      border-bottom: 1px solid #e2e8f0 !important;
      padding: 0 24px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 16px !important;
      position: sticky !important;
      top: 0 !important;
      z-index: 900 !important;
    }

    .pvx-header-left {
      display: flex !important;
      align-items: center !important;
      gap: 14px !important;
      flex: 1 !important;
    }

    .pvx-hamburger {
      background: none !important;
      border: none !important;
      font-size: 20px !important;
      color: #0f172a !important;
      cursor: pointer !important;
      padding: 6px 8px !important;
      border-radius: 8px !important;
    }

    .pvx-hamburger:hover {
      background: #f1f5f9 !important;
    }

    .pvx-search-wrap {
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      background: #f8fafc !important;
      border: 1px solid #e2e8f0 !important;
      border-radius: 10px !important;
      padding: 8px 14px !important;
      width: 100% !important;
      max-width: 340px !important;
    }

    .pvx-search-wrap input {
      border: none !important;
      background: transparent !important;
      outline: none !important;
      font-size: 13px !important;
      width: 100% !important;
      color: #0f172a !important;
    }

    .pvx-profile-pill {
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      background: #f0fdf4 !important;
      border: 1px solid #bbf7d0 !important;
      padding: 5px 12px 5px 6px !important;
      border-radius: 999px !important;
    }

    .pvx-avatar-badge {
      width: 28px !important;
      height: 28px !important;
      border-radius: 50% !important;
      background: #06373a !important;
      color: #34d399 !important;
      font-size: 11.5px !important;
      font-weight: 700 !important;
      display: grid !important;
      place-items: center !important;
    }

    .pvx-logout-btn {
      padding: 5px 11px !important;
      border-radius: 8px !important;
      border: 1px solid #fecaca !important;
      background: #fef2f2 !important;
      color: #dc2626 !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
    }

    .pvx-page-content {
      padding: 20px 24px !important;
      width: 100% !important;
      margin: 0 !important;
    }

    @media (max-width: 860px) {
      .pvx-fixed-sidebar { transform: translateX(-248px) !important; }
      .pvx-fixed-sidebar.mobile-open { transform: translateX(0) !important; }
      .pvx-right-area { margin-left: 0 !important; }
    }
  `;
  document.head.appendChild(style);

  const currentFile = (window.location.pathname.split("/").pop() || "user-dashboard.html").toLowerCase();
  const words = (currentUser.name || "User").trim().split(/\s+/);
  const initials = words.length > 1
    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
    : (currentUser.name || "U").slice(0, 2).toUpperCase();

  let unreadCount = 0;
  try {
    const uKey = (currentUser.email || currentUser.name || "guest").trim().toLowerCase();
    const notifs = JSON.parse(localStorage.getItem(`slotpoint_notifs_${uKey}`) || "[]");
    unreadCount = notifs.filter((n) => n.unread).length;
  } catch (e) {}

  const items = [
    { href: "user-dashboard.html", icon: "🏠", label: "Dashboard", file: "user-dashboard.html" },
    { href: "find-parking.html", icon: "🔍", label: "Find Parking", file: "find-parking.html" },
    { href: "my-bookings.html", icon: "📅", label: "My Bookings", file: "my-bookings.html" },
    { href: "my-vehicles.html", icon: "🚗", label: "My Vehicles", file: "my-vehicles.html" },
    { href: "ev-charging-stations.html", icon: "⚡", label: "EV Charging", file: "ev-charging-stations.html" },
    { href: "notifications.html", icon: "🔔", label: "Notifications", file: "notifications.html", badge: unreadCount },
    { href: "user-profile.html", icon: "👤", label: "My Profile", file: "user-profile.html" },
    { href: "user-settings.html", icon: "⚙️", label: "Settings", file: "user-settings.html" },
  ];

  // Static SlotPoint Logo (Same across all pages, zero animation)


  const staticLogoSvg = `
    <svg width="208" height="52" viewBox="0 0 285 74" fill="none" xmlns="http://w3.org">
      <path d="M14 44 C10 22, 32 8, 56 18" stroke="#10b981" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <circle cx="36" cy="28" r="15" fill="#0284c7"/>
      <text x="36" y="34" fill="#ffffff" font-size="18" font-weight="800" font-family="Inter, sans-serif" text-anchor="middle">P</text>
      <path d="M21 47 L24 40 H48 L51 47 Z" fill="#042628" stroke="#38bdf8" stroke-width="0.9"/>
      <rect x="17" y="46" width="38" height="9" rx="3.5" fill="#042628" stroke="#10b981" stroke-width="1"/>
      <circle cx="23" cy="50.5" r="2.2" fill="#10b981"/>
      <circle cx="49" cy="50.5" r="2.2" fill="#10b981"/>
      <rect x="29" y="49" width="14" height="3" rx="1" fill="#38bdf8"/>
      <rect x="59" y="32" width="11" height="22" rx="2.5" fill="#042628" stroke="#10b981" stroke-width="1.1"/>
      <path d="M64.5 36 L62 43 H66 L63.5 49" stroke="#10b981" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M70 38 C76 38, 76 50, 70 50" stroke="#10b981" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M12 61 Q 44 54 76 61" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" fill="none"/>
      <text x="86" y="47" font-size="31" font-weight="800" font-family="Inter, sans-serif" letter-spacing="-0.5">
        <tspan fill="#ffffff">Slot</tspan><tspan fill="#10b981">Point</tspan>
      </text>
      <path d="M88 55 Q 168 50 250 55" stroke="#10b981" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    </svg>
  `;

  // Preserve inner page main node cleanly
  const mainNode = document.querySelector("main") || document.createElement("div");
  if (!document.querySelector("main")) {
    while (document.body.firstChild) {
      mainNode.appendChild(document.body.firstChild);
    }
  }
  document.querySelectorAll("aside, .user-sidebar, .sidebar, footer").forEach((el) => el.remove());

  const sidebar = document.createElement("aside");
  sidebar.className = "pvx-fixed-sidebar";
  sidebar.id = "pvxFixedSidebar";
  sidebar.innerHTML = `
    <div class="pvx-brand-row">${staticLogoSvg}</div>
    <nav class="pvx-nav-stack">
      ${items
        .map(
          (m) => `
        <a href="${m.href}" class="pvx-nav-btn ${currentFile === m.file ? "active" : ""}">
          <span class="pvx-nav-left">
            <span class="pvx-nav-ico">${m.icon}</span>
            <span>${m.label}</span>
          </span>
          ${m.badge > 0 ? `<span class="sp-notif-badge">${m.badge}</span>` : ""}
        </a>
      `
        )
        .join("")}
    </nav>
    <div class="sp-ev-card">
      <img src="../assets/ev.jpg" alt="EV Station" onerror="this.style.display='none'" />
      <h4>Go Green</h4>
      <p>With SlotPoint</p>
      <a href="ev-charging-stations.html" class="sp-ev-btn">Explore EV Stations →</a>
    </div>
  `;

  const rightArea = document.createElement("div");
  rightArea.className = "pvx-right-area";
  rightArea.id = "pvxRightArea";
  rightArea.innerHTML = `
    <header class="pvx-top-header">
      <div class="pvx-header-left">
        <button type="button" id="pvxHamburgerBtn" class="pvx-hamburger" title="Toggle Menu">☰</button>
        <div class="pvx-search-wrap">
          <span>🔍</span>
          <input type="text" id="pvxGlobalSearch" placeholder="Search parking locations, slots, or bookings..." />
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:12px;">
        <a href="notifications.html" style="text-decoration:none; position:relative; font-size:18px; padding:4px 6px;">
          🔔
          ${unreadCount > 0 ? `<span style="position:absolute;top:0;right:0;background:#ef4444;color:#fff;font-size:10px;font-weight:800;padding:1px 5px;border-radius:999px;">${unreadCount}</span>` : ""}
        </a>
        <div class="pvx-profile-pill">
          <div class="pvx-avatar-badge" id="pvxHeaderAvatar">${initials}</div>
          <strong id="pvxHeaderName" style="font-size:13px;">${currentUser.name}</strong>
          <button type="button" id="pvxLogoutBtn" class="pvx-logout-btn">Logout</button>
        </div>
      </div>
    </header>
    <div class="pvx-page-content" id="pvxContentMount"></div>
  `;

  document.body.innerHTML = "";
  document.body.appendChild(sidebar);
  document.body.appendChild(rightArea);

  mainNode.removeAttribute("class");
  mainNode.style.cssText = "margin:0 !important; padding:0 !important; width:100% !important;";
  document.getElementById("pvxContentMount").appendChild(mainNode);

  document.getElementById("pvxHamburgerBtn").addEventListener("click", () => {
    if (window.innerWidth <= 860) {
      sidebar.classList.toggle("mobile-open");
    } else {
      sidebar.classList.toggle("collapsed");
      rightArea.classList.toggle("expanded");
    }
  });

  document.getElementById("pvxLogoutBtn").addEventListener("click", () => {
    localStorage.removeItem("parkvex_currentUser");
    localStorage.removeItem("slotpoint_current_user");
    localStorage.removeItem("sp_user");
    localStorage.removeItem("currentUser");
    window.location.href = "../public-pages/login.html";
  });
});
