(function () {
  function initAdminLogin() {
    const form = document.getElementById("adminLoginForm");
    if (!form || form.dataset.bound === "true") return;
    form.dataset.bound = "true";
    const toggle = document.getElementById("togglePassword");
    const password = document.getElementById("password");
    if (toggle && password) toggle.addEventListener("click", function () { password.type = password.type === "password" ? "text" : "password"; toggle.textContent = password.type === "password" ? "Show" : "Hide"; });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const email = (document.getElementById("email") || {}).value || "";
      const pass = (document.getElementById("password") || {}).value || "";
      if (!email.trim() || !pass) { alert("Enter the Admin email and password."); return; }
      if (!window.EventBoxAuth || typeof window.EventBoxAuth.login !== "function") { alert("Authentication is still loading. Refresh the page and try again."); return; }
      const result = window.EventBoxAuth.login(email, pass, "Admin");
      if (!result.ok) { alert(result.message); return; }
      window.location.assign("admin-dashboard.html");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAdminLogin); else initAdminLogin();
})();
