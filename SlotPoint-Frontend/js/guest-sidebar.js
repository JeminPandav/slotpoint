document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.replace(/\\/g, "/");
  const isSubfolder = path.includes("/public-pages/") || path.includes("/admin/") || path.includes("/user/");
  const prefix = isSubfolder ? "../" : "";
  const currentFile = path.split("/").pop() || "index.html";

  // Same Static SlotPoint Logo as User Dashboard
  const staticSlotPointLogo = `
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

  // Lock exact identical sidebar dimensions & larger dashboard-style font across all guest/auth pages
  if (!document.getElementById("pvx-guest-sidebar-locked-css")) {
    const style = document.createElement("style");
    style.id = "pvx-guest-sidebar-locked-css";
    style.textContent = `
      html, body {
        margin: 0 !important;
        padding: 0 !important;
      }
      .sidebar#sidebar, .sidebar {
        width: 248px !important;
        min-width: 248px !important;
        max-width: 248px !important;
        height: 100vh !important;
        min-height: 100vh !important;
        max-height: 100vh !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        bottom: 0 !important;
        background: #06373a !important;
        color: #ffffff !important;
        padding: 16px 14px 14px !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        flex-shrink: 0 !important;
        box-sizing: border-box !important;
        overflow-y: auto !important;
        z-index: 1000 !important;
        border-right: 1px solid rgba(255, 255, 255, 0.08) !important;
        font-family: 'Inter', system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
      }
      .main-area, .main-content {
        margin-left: 248px !important;
      }
      .sidebar#sidebar.sidebar-collapsed, .sidebar.sidebar-collapsed {
        transform: translateX(-248px) !important;
      }
      .sidebar#sidebar .brand, .sidebar .brand {
        display: flex !important;
        align-items: center !important;
        padding: 2px 2px 10px !important;
        margin-bottom: 12px !important;
        background: transparent !important;
        box-shadow: none !important;
      }
      .sidebar#sidebar .nav-list, .sidebar .nav-list {
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
      }
      .sidebar#sidebar .nav-list.hidden, .sidebar .nav-list.hidden {
        display: none !important;
      }
      .sidebar#sidebar .nav-link, .sidebar .nav-link {
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
        height: 44px !important;
        padding: 0 14px !important;
        border-radius: 11px !important;
        color: #cbd5e1 !important;
        text-decoration: none !important;
        font-size: 15px !important;
        font-weight: 600 !important;
        line-height: 1 !important;
        white-space: nowrap !important;
        transition: background 0.2s, color 0.2s !important;
      }
      .sidebar#sidebar .nav-link span:first-child, .sidebar .nav-link span:first-child {
        font-size: 17px !important;
        width: 22px !important;
        text-align: center !important;
        display: inline-block !important;
      }
      .sidebar#sidebar .nav-link:hover, .sidebar .nav-link:hover {
        background: rgba(255, 255, 255, 0.09) !important;
        color: #ffffff !important;
      }
      .sidebar#sidebar .nav-link.active, .sidebar .nav-link.active {
        background: #10b981 !important;
        color: #ffffff !important;
        font-weight: 700 !important;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28) !important;
      }
      .sidebar#sidebar .sidebar-footer, .sidebar .sidebar-footer {
        background: rgba(255, 255, 255, 0.06) !important;
        border: 1px solid rgba(52, 211, 153, 0.28) !important;
        border-radius: 14px !important;
        padding: 13px !important;
      }
      .sidebar#sidebar .sidebar-footer small, .sidebar .sidebar-footer small {
        display: block !important;
        font-size: 11.5px !important;
        color: #34d399 !important;
        font-weight: 700 !important;
        margin-bottom: 4px !important;
      }
      .sidebar#sidebar .sidebar-footer h4, .sidebar .sidebar-footer h4 {
        font-size: 14.5px !important;
        font-weight: 800 !important;
        line-height: 1.35 !important;
        color: #ffffff !important;
        margin: 0 !important;
      }
      @media (max-width: 860px) {
        .sidebar#sidebar, .sidebar { transform: translateX(-248px) !important; }
        .main-area, .main-content { margin-left: 0 !important; }
      }
    `;
    document.head.appendChild(style);
  }

    // Always open the new user-dashboard.html when Dashboard is clicked
  if (currentFile === "index.html") {
    window.location.replace("user/user-dashboard.html");
    return;
  }


  // Render exact same locked sidebar on login.html, register.html, forgot-password.html, and admin-login.html
  const sidebar = document.querySelector("aside");
  if (!sidebar) return;

  sidebar.className = "sidebar";
  sidebar.id = "sidebar";
  sidebar.innerHTML = `
    <div>
      <div class="brand">${staticSlotPointLogo}</div>

      <nav class="nav-list" id="guestNav">
                <a href="${prefix}user/user-dashboard.html" class="nav-link">
          <span>🏠</span>
          <span>Dashboard</span>
        </a>

        <a href="${prefix}public-pages/login.html" class="nav-link ${currentFile === "login.html" ? "active" : ""}">
          <span>➡️</span>
          <span>Login</span>
        </a>
        <a href="${prefix}public-pages/register.html" class="nav-link ${currentFile === "register.html" ? "active" : ""}">
          <span>👤+</span>
          <span>Register</span>
        </a>
      </nav>
    </div>

    <div>
      <a href="${prefix}admin/admin-login.html" class="nav-link ${currentFile === "admin-login.html" ? "active" : ""}" style="margin-bottom: 10px;">
        <span>🛡️</span>
        <span>Admin Login</span>
      </a>

      <div class="sidebar-footer">
        <small>⚡ EV Smart</small>
        <h4>Go Green Charge Smart</h4>
        <a href="${prefix}public-pages/login.html" style="display:inline-block;margin-top:8px;font-size:12.5px;color:#34d399;text-decoration:none;font-weight:700;">Explore EV Stations →</a>
      </div>
      <p style="font-size:11px;color:#94a3b8;text-align:center;margin-top:10px;margin-bottom:0;">© 2026 SlotPoint. All rights reserved.</p>
    </div>
  `;
});
