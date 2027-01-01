document.addEventListener("DOMContentLoaded", () => {
  // 1. Protect all Admin Pages (Only Admin can access)
  const adminSession = JSON.parse(localStorage.getItem("parkvex_adminSession"));
  if (!adminSession || adminSession.role !== "admin") {
    window.location.href = "admin-login.html";
    return;
  }
  const spAdminScript = document.createElement("script");
spAdminScript.src = "../js/brand-slotpoint.js";
document.body.appendChild(spAdminScript);


  // Remove old conflicting stylesheets
  document.querySelectorAll('link[href*="theme.css"]').forEach((el) => el.remove());

  // 2. Inject Master Admin Dashboard CSS (Larger Font + Smooth 3-Line Toggle)
  if (!document.getElementById("pvx-admin-master-css")) {
    const style = document.createElement("style");
    style.id = "pvx-admin-master-css";
    style.textContent = `
      * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
      html, body { background: #f1f5f9; color: #0f172a; min-height: 100vh; }
      .ad-shell { display: flex; min-height: 100vh; width: 100%; }

      /* LOCKED DARK TEAL SIDEBAR (MATCHING USER DASHBOARD FONT & SIZE) */
      .ad-sidebar {
        width: 260px; min-width: 260px; max-width: 260px;
        height: 100vh; position: sticky; top: 0;
        background: #07303f; color: #ffffff;
        padding: 20px 14px; display: flex; flex-direction: column; justify-content: space-between;
        flex-shrink: 0; overflow-y: auto; overflow-x: hidden;
        transition: width 0.25s ease, min-width 0.25s ease, max-width 0.25s ease, padding 0.25s ease;
      }
      .ad-sidebar.collapsed {
        width: 0 !important;
        min-width: 0 !important;
        max-width: 0 !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        overflow: hidden !important;
      }
      .ad-brand { display: flex; align-items: center; gap: 11px; padding: 0 8px; margin-bottom: 22px; }
      .ad-logo {
        width: 36px; height: 36px; background: #10b981; border-radius: 10px;
        display: grid; place-items: center; font-weight: 800; font-size: 19px; color: #fff; flex-shrink: 0;
      }
      .ad-brand-text { font-size: 21px; font-weight: 800; letter-spacing: 0.5px; color: #fff; white-space: nowrap; }
      .ad-sec-label {
        font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px;
        color: #94a3b8; padding: 14px 12px 6px; white-space: nowrap;
      }
      .ad-nav { display: flex; flex-direction: column; gap: 6px; }
      .ad-nav-link {
        display: flex; align-items: center; gap: 13px;
        height: 46px; padding: 0 14px; border-radius: 11px;
        color: #e2e8f0; text-decoration: none;
        font-size: 15.5px; font-weight: 500;
        white-space: nowrap; transition: background 0.2s, color 0.2s;
      }
      .ad-nav-link:hover { background: #0d4559; color: #ffffff; }
      .ad-nav-link.active { background: #10b981; color: #ffffff; font-weight: 600; }
      .ad-nav-ico { font-size: 18px; width: 22px; text-align: center; flex-shrink: 0; }

      /* TOPBAR & MAIN AREA */
      .ad-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .ad-topbar {
        height: 66px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 24px;
        display: flex; align-items: center; justify-content: space-between; gap: 14px; position: sticky; top: 0; z-index: 50;
      }
      .ad-top-left { display: flex; align-items: center; gap: 12px; }
      .ad-menu-btn {
        background: none; border: none; font-size: 22px; color: #0f172a; cursor: pointer;
        padding: 6px 10px; border-radius: 8px; line-height: 1;
      }
      .ad-menu-btn:hover { background: #f1f5f9; }
      .ad-admin-chip {
        display: flex; align-items: center; gap: 10px; background: #f0fdf4; border: 1px solid #bbf7d0;
        padding: 5px 12px 5px 6px; border-radius: 999px;
      }
      .ad-avatar {
        width: 30px; height: 30px; border-radius: 50%; background: #07303f; color: #34d399;
        font-size: 12px; font-weight: 800; display: grid; place-items: center;
      }
      .ad-logout-btn {
        padding: 5px 11px; border-radius: 8px; border: 1px solid #fecaca; background: #fef2f2;
        color: #dc2626; font-size: 12px; font-weight: 700; cursor: pointer;
      }
      .ad-body { padding: 22px 24px; display: flex; flex-direction: column; gap: 20px; }

      /* REUSABLE DASHBOARD CARDS & TABLES */
      .ad-hero {
        background: linear-gradient(135deg, #07303f 0%, #0d4559 100%); color: #ffffff;
        border-radius: 18px; padding: 22px 26px; display: flex; justify-content: space-between;
        align-items: center; flex-wrap: wrap; gap: 14px; box-shadow: 0 10px 24px rgba(7, 48, 63, 0.14);
      }
      .ad-hero h2 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
      .ad-hero h2 span { color: #34d399; }
      .ad-hero p { font-size: 13px; color: #cbd5e1; }
      .ad-panel {
        background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; padding: 20px;
        box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
      }
      .ad-panel-head {
        display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;
        padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; flex-wrap: wrap; gap: 10px;
      }
      .ad-panel-head h3 { font-size: 16px; font-weight: 700; color: #0f172a; }
      .ad-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
      .ad-table th { text-align: left; padding: 10px 12px; background: #f8fafc; color: #475569; font-weight: 700; border-bottom: 1px solid #e2e8f0; }
      .ad-table td { padding: 11px 12px; border-bottom: 1px solid #f1f5f9; color: #0f172a; }
      .ad-btn-green {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #fff; border: none;
        border-radius: 10px; padding: 9px 16px; font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-block;
      }
      .ad-btn-red {
        background: #ef4444; color: #fff; border: none; border-radius: 8px;
        padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  const currentFile = window.location.pathname.split("/").pop();

  const navGroups = [
    {
      label: "Core Control",
      links: [
        { href: "admin-dashboard.html", icon: "📊", text: "Admin Dashboard" },
        { href: "admin-parking-slot-management.html", icon: "🅿️", text: "Slot Management" },
        { href: "parking-location-management.html", icon: "📍", text: "Locations" },
        { href: "ev-station-management.html", icon: "⚡", text: "EV Stations" },
      ],
    },
    {
      label: "Users & Operations",
      links: [
        { href: "user-management.html", icon: "👥", text: "User Management" },
        { href: "operator-management.html", icon: "👷", text: "Operators" },
        { href: "admin-violation-management.html", icon: "⚠️", text: "Violations" },
      ],
    },
    {
      label: "Finance & Analytics",
      links: [
        { href: "pricing-management.html", icon: "🏷️", text: "Pricing & Rates" },
        { href: "revenue-analytics.html", icon: "💰", text: "Revenue & Charts" },
        { href: "occupancy-analytics.html", icon: "📈", text: "Occupancy Analytics" },
        { href: "invoice-management.html", icon: "🧾", text: "Invoices & Bills" },
        { href: "reports-management.html", icon: "📑", text: "Reports" },
        { href: "system-settings.html", icon: "⚙️", text: "System Settings" },
      ],
    },
  ];

  const mainNode = document.querySelector("main") || document.createElement("div");
  if (!document.querySelector("main")) {
    while (document.body.firstChild) mainNode.appendChild(document.body.firstChild);
  }
  document.querySelectorAll("aside, header, footer").forEach((el) => el.remove());

  const shell = document.createElement("div");
  shell.className = "ad-shell";
  shell.innerHTML = `
    <aside class="ad-sidebar" id="adSidebar">
      <div>
        <div class="ad-brand">
          <div class="ad-logo">P</div>
          <span class="ad-brand-text">PARKVEX</span>
        </div>

        ${navGroups
          .map(
            (g) => `
          <div class="ad-sec-label">${g.label}</div>
          <nav class="ad-nav">
            ${g.links
              .map(
                (l) => `
              <a href="${l.href}" class="ad-nav-link ${currentFile === l.href ? "active" : ""}">
                <span class="ad-nav-ico">${l.icon}</span>
                <span>${l.text}</span>
              </a>
            `
              )
              .join("")}
          </nav>
        `
          )
          .join("")}
      </div>

      <div style="margin-top:18px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.1);">
        <a href="../index.html" class="ad-nav-link">
          <span class="ad-nav-ico">🏠</span>
          <span>Public Dashboard</span>
        </a>
      </div>
    </aside>

    <div class="ad-main">
      <header class="ad-topbar">
        <div class="ad-top-left">
          <button type="button" id="adToggleBtn" class="ad-menu-btn" title="Toggle Sidebar">☰</button>
          <strong style="font-size:15px;color:#07303f;">🛡️ PARKVEX Administrator Control Center</strong>
        </div>

        <div class="ad-admin-chip">
          <div class="ad-avatar">SA</div>
          <strong style="font-size:13px;">${adminSession.name || "Super Admin"}</strong>
          <button type="button" id="adLogoutBtn" class="ad-logout-btn">Logout</button>
        </div>
      </header>

      <div class="ad-body" id="adContentMount"></div>
    </div>
  `;

  document.body.appendChild(shell);
  mainNode.removeAttribute("class");
  mainNode.style.cssText = "margin:0;padding:0;width:100%;";
  document.getElementById("adContentMount").appendChild(mainNode);

  // 3-Line Sidebar Toggle (Event delegation so it works 100% reliably)
  document.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest("#adToggleBtn");
    if (toggleBtn) {
      e.preventDefault();
      e.stopPropagation();
      const sb = document.getElementById("adSidebar");
      if (sb) sb.classList.toggle("collapsed");
      return;
    }

    const logoutBtn = e.target.closest("#adLogoutBtn");
    if (logoutBtn) {
      localStorage.removeItem("parkvex_adminSession");
      window.location.href = "admin-login.html";
    }
  });
});
