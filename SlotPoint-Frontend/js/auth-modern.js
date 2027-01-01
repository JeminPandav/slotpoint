document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "http://localhost:5000/api";
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const googleLoginBtn = document.getElementById("googleLoginBtn");

  // Helper: Show & Clear Inline Red Error under input box
  function showFieldError(inputEl, errorEl, message) {
    if (inputEl) inputEl.classList.add("input-invalid");
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(inputEl, errorEl) {
    if (inputEl) inputEl.classList.remove("input-invalid");
    if (errorEl) errorEl.textContent = "";
  }

  // Helper: Redirect user based on PostgreSQL role
    function redirectByRole(user) {
    const u = { id: user.id, name: user.full_name || user.name, email: user.email, phone: user.phone || "", role: user.role || "user" };
    localStorage.setItem("parkvex_currentUser", JSON.stringify(u));
    localStorage.setItem("slotpoint_current_user", JSON.stringify(u));
    localStorage.setItem("sp_user", JSON.stringify(u));
    localStorage.setItem("currentUser", JSON.stringify(u));

        if (u.role === "admin") {
      window.location.href = "../admin/admin-dashboard.html";
    } else if (u.role === "operator") {
      window.location.href = "../operator/operator-dashboard.html";
    } else {
      window.location.href = "../user/user-dashboard.html";
    }

  }


  // 1. Password Toggle on Login Page
  const togglePass = document.getElementById("togglePass");
  const passwordInput = document.getElementById("loginPassword");
  if (togglePass && passwordInput) {
    togglePass.addEventListener("click", () => {
      passwordInput.type = passwordInput.type === "password" ? "text" : "password";
    });
  }

  // 2. Password Toggle on Register Page
  const toggleRegPass = document.getElementById("toggleRegPass");
  const regPassword = document.getElementById("regPassword");
  if (toggleRegPass && regPassword) {
    toggleRegPass.addEventListener("click", () => {
      regPassword.type = regPassword.type === "password" ? "text" : "password";
    });
  }

  // 3. Google Account Chooser Modal Logic (Synced with PostgreSQL)
  const googleModalOverlay = document.getElementById("googleModalOverlay");
  const closeGoogleModal = document.getElementById("closeGoogleModal");
  const googleAccountsList = document.getElementById("googleAccountsList");
  const useAnotherBox = document.getElementById("useAnotherBox");
  const customGoogleForm = document.getElementById("customGoogleForm");
  const cancelCustomGoogle = document.getElementById("cancelCustomGoogle");

  async function completeGoogleSignIn(account) {
    try {
      // First try login if user already exists in PostgreSQL
      let res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: account.email, password: "GOOGLE_OAUTH_USER" })
      });
      let data = await res.json();

      // If not registered yet, create in PostgreSQL
      if (!data.success) {
        res = await fetch(`${API_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: account.name,
            email: account.email,
            phone: "",
            password: "GOOGLE_OAUTH_USER",
            role: "user"
          })
        });
        data = await res.json();
      }

      if (data.success && data.user) {
        redirectByRole(data.user);
      } else {
        redirectByRole(account);
      }
    } catch (err) {
      console.error("Google DB Sync Error:", err);
      alert("Backend server is not running on port 5000.");
    }
  }

  async function renderGoogleProfiles() {
    let dbUsers = [];
    try {
      const res = await fetch(`${API_URL}/users`);
      if (res.ok) dbUsers = await res.json();
    } catch (e) {}

    const defaultProfiles = [
      { name: "Pandav Jemin", email: "pandavjemin4@gmail.com", color: "#0f766e" },
      { name: "Jemin Developer", email: "jemin.parkvex@gmail.com", color: "#1d4ed8" }
    ];

    const allProfiles = [...defaultProfiles];
    dbUsers.forEach((u) => {
      const uName = u.full_name || u.name;
      if (!allProfiles.some((p) => p.email === u.email)) {
        allProfiles.push({ name: uName, email: u.email, color: "#7c3aed" });
      }
    });

    googleAccountsList.innerHTML = allProfiles
      .map((acc, index) => {
        const initials = acc.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

        return `
          <div class="g-account-item" data-index="${index}">
            <div class="g-avatar" style="background:${acc.color}">${initials}</div>
            <div class="g-info">
              <strong>${acc.name}</strong>
              <span>${acc.email}</span>
            </div>
          </div>
        `;
      })
      .join("");

    document.querySelectorAll(".g-account-item").forEach((item) => {
      item.addEventListener("click", () => {
        const selected = allProfiles[item.getAttribute("data-index")];
        completeGoogleSignIn({
          name: selected.name,
          email: selected.email,
          provider: "google",
          role: "user"
        });
      });
    });
  }

  if (googleLoginBtn && googleModalOverlay) {
    googleLoginBtn.addEventListener("click", () => {
      renderGoogleProfiles();
      customGoogleForm.classList.add("hidden");
      useAnotherBox.classList.remove("hidden");
      googleModalOverlay.classList.remove("hidden");
    });

    closeGoogleModal.addEventListener("click", () => {
      googleModalOverlay.classList.add("hidden");
    });

    googleModalOverlay.addEventListener("click", (e) => {
      if (e.target === googleModalOverlay) {
        googleModalOverlay.classList.add("hidden");
      }
    });

    useAnotherBox.addEventListener("click", () => {
      useAnotherBox.classList.add("hidden");
      customGoogleForm.classList.remove("hidden");
    });

    cancelCustomGoogle.addEventListener("click", () => {
      customGoogleForm.classList.add("hidden");
      useAnotherBox.classList.remove("hidden");
    });

    customGoogleForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("gCustomName").value.trim();
      const email = document.getElementById("gCustomEmail").value.trim();
      if (!name || !email) return;

      completeGoogleSignIn({
        name,
        email,
        provider: "google",
        role: "user"
      });
    });
  }

  // 4. Register Form -> Direct PostgreSQL INSERT
  if (registerForm) {
    const regNameInput = document.getElementById("regName");
    const regPhoneInput = document.getElementById("regPhone");
    const regEmailInput = document.getElementById("regEmail");
    const regPassInput = document.getElementById("regPassword");
    const regConfirmInput = document.getElementById("regConfirmPassword");
    const agreeTermsCheckbox = document.getElementById("agreeTerms");
    const registerSubmitBtn = document.getElementById("registerSubmitBtn");

    const errName = document.getElementById("errName");
    const errPhone = document.getElementById("errPhone");
    const errEmail = document.getElementById("errEmail");
    const errPassword = document.getElementById("errPassword");
    const errConfirm = document.getElementById("errConfirm");

    function updateRegisterButtonState() {
      const isFilled =
        regNameInput.value.trim().length > 0 &&
        regPhoneInput.value.trim().length > 0 &&
        regEmailInput.value.trim().length > 0 &&
        regPassInput.value.length > 0 &&
        regConfirmInput.value.length > 0 &&
        agreeTermsCheckbox.checked;

      registerSubmitBtn.disabled = !isFilled;
    }

    regNameInput.addEventListener("input", () => {
      clearFieldError(regNameInput, errName);
      updateRegisterButtonState();
    });
    regPhoneInput.addEventListener("input", () => {
      clearFieldError(regPhoneInput, errPhone);
      updateRegisterButtonState();
    });
    regEmailInput.addEventListener("input", () => {
      clearFieldError(regEmailInput, errEmail);
      updateRegisterButtonState();
    });
    regPassInput.addEventListener("input", () => {
      clearFieldError(regPassInput, errPassword);
      updateRegisterButtonState();
    });
    regConfirmInput.addEventListener("input", () => {
      clearFieldError(regConfirmInput, errConfirm);
      updateRegisterButtonState();
    });

    agreeTermsCheckbox.addEventListener("change", updateRegisterButtonState);
    updateRegisterButtonState();

    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      clearFieldError(regNameInput, errName);
      clearFieldError(regPhoneInput, errPhone);
      clearFieldError(regEmailInput, errEmail);
      clearFieldError(regPassInput, errPassword);
      clearFieldError(regConfirmInput, errConfirm);

      const name = regNameInput.value.trim();
      const phone = regPhoneInput.value.trim();
      const email = regEmailInput.value.trim().toLowerCase();
      const password = regPassInput.value;
      const confirmPassword = regConfirmInput.value;
      let hasError = false;

      if (name.length < 2) {
        showFieldError(regNameInput, errName, "Please enter a valid full name.");
        hasError = true;
      }

      if (!/^\d{10}$/.test(phone)) {
        showFieldError(regPhoneInput, errPhone, "Phone number must be 10 digits.");
        hasError = true;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError(regEmailInput, errEmail, "Please enter a valid email address.");
        hasError = true;
      }

      if (password.length < 8 || password.length > 16) {
        showFieldError(regPassInput, errPassword, "Password must be 8 to 16 characters.");
        hasError = true;
      }

      if (password !== confirmPassword) {
        showFieldError(regConfirmInput, errConfirm, "Passwords do not match.");
        hasError = true;
      }

      if (hasError) return;

      registerSubmitBtn.disabled = true;
      registerSubmitBtn.textContent = "Creating Account...";

      try {
        const response = await fetch(API_URL + "/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: name,
            phone: phone,
            email: email,
            password: password,
            role: "user"
          })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          showFieldError(regEmailInput, errEmail, data.message || "This email is already registered.");
          registerSubmitBtn.disabled = false;
          registerSubmitBtn.textContent = "Create Account";
          return;
        }

        redirectByRole(data.user);
      } catch (err) {
        showFieldError(regEmailInput, errEmail, "Cannot connect to server (Port 5000).");
        registerSubmitBtn.disabled = false;
        registerSubmitBtn.textContent = "Create Account";
      }
    });
  }

  // 5. Login Form Submit -> Direct PostgreSQL Verification
  if (loginForm) {
    const loginEmailInput = document.getElementById("loginEmail");
    const loginPassInput = document.getElementById("loginPassword");

    [loginEmailInput, loginPassInput].forEach((input) => {
      input.addEventListener("input", () => {
        loginEmailInput.classList.remove("input-invalid");
        loginPassInput.classList.remove("input-invalid");
        const errBox = document.getElementById("loginInlineError");
        if (errBox) errBox.textContent = "";
      });
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = loginEmailInput.value.trim().toLowerCase();
      const password = loginPassInput.value;

      try {
        const response = await fetch(API_URL + "/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email, password: password })
        });

        const data = await response.json();

        if (response.ok && data.success && data.user) {
          redirectByRole(data.user);
        } else {
          loginEmailInput.classList.add("input-invalid");
          loginPassInput.classList.add("input-invalid");
          let errBox = document.getElementById("loginInlineError");
          if (!errBox) {
            errBox = document.createElement("span");
            errBox.id = "loginInlineError";
            errBox.className = "field-error";
            errBox.style.marginBottom = "12px";
            loginForm.insertBefore(errBox, loginForm.querySelector(".submit-btn"));
          }
          errBox.textContent = data.message || "Invalid email address or password.";
        }
      } catch (err) {
        alert("Backend server is not running. Please run 'node server.js' in SlotPoint-Backend.");
      }
    });
  }
});
