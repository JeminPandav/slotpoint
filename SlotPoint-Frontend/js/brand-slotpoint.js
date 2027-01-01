(function applySlotPointBranding() {
  const SLOTPOINT_SIDEBAR_SVG = `
    <svg width="36" height="36" viewBox="0 0 110 110" fill="none" xmlns="http://w3.org" style="flex-shrink:0;">
      <defs>
        <linearGradient id="spArcGrad" x1="10" y1="80" x2="95" y2="15" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="100%" stop-color="#10b981"/>
        </linearGradient>
        <linearGradient id="spPinGrad" x1="25" y1="18" x2="65" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      </defs>
      <circle cx="55" cy="55" r="52" fill="#ffffff"/>
      <path d="M22 76C8 56 16 26 42 16C64 8 88 18 96 36" stroke="url(#spArcGrad)" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M46 18C32 18 22 28 22 41C22 55 46 72 46 72C46 72 70 55 70 41C70 28 60 18 46 18Z" fill="url(#spPinGrad)"/>
      <text x="46" y="49" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="25" font-weight="900">P</text>
      <rect x="73" y="42" width="15" height="34" rx="3" fill="#07303f"/>
      <path d="M80 49L76 58H81L79 67L85 57H80L80 49Z" fill="#34d399"/>
      <path d="M88 48C95 48 96 66 88 68" stroke="#07303f" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M24 72L31 60H61L68 72H24Z" fill="#07303f"/>
      <rect x="19" y="70" width="54" height="12" rx="5" fill="#07303f"/>
      <circle cx="28" cy="76" r="2.8" fill="#38bdf8"/>
      <circle cx="64" cy="76" r="2.8" fill="#38bdf8"/>
      <path d="M14 88C38 80 72 80 96 88" stroke="#07303f" stroke-width="4.5" stroke-linecap="round"/>
    </svg>
  `;

  const SLOTPOINT_FULL_LOGO_SVG = `
    <svg width="215" height="62" viewBox="0 0 360 105" fill="none" xmlns="http://w3.org">
      <defs>
        <linearGradient id="spFullArc" x1="12" y1="78" x2="92" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0284c7"/>
          <stop offset="100%" stop-color="#10b981"/>
        </linearGradient>
        <linearGradient id="spFullPin" x1="25" y1="16" x2="68" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      </defs>
      <path d="M22 74C8 54 16 24 42 15C64 7 86 16 94 34" stroke="url(#spFullArc)" stroke-width="6" stroke-linecap="round"/>
      <path d="M46 17C32 17 22 27 22 40C22 54 46 70 46 70C46 70 70 54 70 40C70 27 60 17 46 17Z" fill="url(#spFullPin)"/>
      <text x="46" y="48" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="25" font-weight="900">P</text>
      <rect x="73" y="41" width="14" height="33" rx="3" fill="#07303f"/>
      <path d="M80 48L76 57H81L79 65L84 56H80L80 48Z" fill="#34d399"/>
      <path d="M87 47C94 47 95 65 87 67" stroke="#07303f" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M24 70L31 59H61L68 70H24Z" fill="#07303f"/>
      <rect x="19" y="68" width="54" height="12" rx="5" fill="#07303f"/>
      <circle cx="28" cy="74" r="2.6" fill="#38bdf8"/>
      <circle cx="64" cy="74" r="2.6" fill="#38bdf8"/>
      <path d="M12 86C38 78 72 78 96 86" stroke="#07303f" stroke-width="4" stroke-linecap="round"/>
      <text x="108" y="65" font-family="system-ui,-apple-system,sans-serif" font-size="40" font-weight="900" letter-spacing="-0.5">
        <tspan fill="#07303f">Slot</tspan><tspan fill="#10b981">Point</tspan>
      </text>
      <path d="M112 78C155 72 200 72 242 76" stroke="#10b981" stroke-width="3.5" stroke-linecap="round"/>
    </svg>
  `;

  function updateDomBranding() {
    // 1. Update page title
    if (document.title.includes("PARKVEX")) {
      document.title = document.title.replace(/PARKVEX/g, "SlotPoint");
    }

    // 2. Replace Sidebar Logo Box & Brand Text across User, Guest, and Admin sidebars
        document.querySelectorAll(".brand-logo, .ad-logo, .pvx-logo-box, .pvx-brand-icon").forEach((el) => {
      el.outerHTML = SLOTPOINT_SIDEBAR_SVG;
    });


    document.querySelectorAll(".brand-text, .ad-brand-text, .pvx-brand-name").forEach((el) => {
      el.innerHTML = `<span style="color:#ffffff;">Slot</span><span style="color:#34d399;">Point</span>`;
    });

    // 3. Replace Login / Admin Login Center Card Logo with Full SlotPoint SVG
        // 3. Replace Center Card Logo ONLY on login.html, register.html & admin-login.html
    const pageName = window.location.pathname.split("/").pop();
    if (pageName === "login.html" || pageName === "register.html" || pageName === "admin-login.html") {
      document.querySelectorAll(".admin-brand, .auth-logo, .auth-badge, .login-logo").forEach((el) => {
        el.outerHTML = `<div style="display:flex;justify-content:center;margin-bottom:14px;">${SLOTPOINT_FULL_LOGO_SVG}</div>`;
      });

      document.querySelectorAll("div").forEach((el) => {
        if (
          el.children.length === 0 &&
          el.textContent.trim() === "P" &&
          el.offsetWidth >= 32 &&
          el.offsetWidth <= 65 &&
          !el.closest("aside")
        ) {
          el.outerHTML = `<div style="display:flex;justify-content:center;margin-bottom:14px;">${SLOTPOINT_FULL_LOGO_SVG}</div>`;
        }
        
      });
    }


    // 4. Replace remaining visible PARKVEX text in headings, footers & banners
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes("PARKVEX")) {
        node.nodeValue = node.nodeValue.replace(/PARKVEX/g, "SlotPoint");
      }
    }
    
  }


  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateDomBranding);
  } else {
    updateDomBranding();
  }
  window.addEventListener("load", updateDomBranding);
})();
