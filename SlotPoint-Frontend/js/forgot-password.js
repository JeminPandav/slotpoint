document.addEventListener("DOMContentLoaded", () => {
  const resetLinkForm = document.getElementById("resetLinkForm");
  const resetEmail = document.getElementById("resetEmail");
  const errResetEmail = document.getElementById("errResetEmail");
  const successResetMsg = document.getElementById("successResetMsg");

  resetEmail.addEventListener("input", () => {
    resetEmail.classList.remove("input-invalid");
    errResetEmail.textContent = "";
    successResetMsg.textContent = "";
  });

  resetLinkForm.addEventListener("submit", (e) => {
    e.preventDefault();

    resetEmail.classList.remove("input-invalid");
    errResetEmail.textContent = "";
    successResetMsg.textContent = "";

    const emailVal = resetEmail.value.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      resetEmail.classList.add("input-invalid");
      errResetEmail.textContent = "Please enter a valid email address.";
      return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem("parkvex_users")) || [];
    const currentUser = JSON.parse(localStorage.getItem("parkvex_currentUser"));

    const isRegistered = registeredUsers.some((u) => u.email && u.email.toLowerCase() === emailVal);
    const isLoggedInUser = currentUser && currentUser.email && currentUser.email.toLowerCase() === emailVal;

    if (!isRegistered && !isLoggedInUser) {
      resetEmail.classList.add("input-invalid");
      errResetEmail.textContent = "Account not found with this email address.";
      return;
    }

    successResetMsg.textContent = `Successfully sent! Reset link has been sent to ${emailVal}`;
  });
});
