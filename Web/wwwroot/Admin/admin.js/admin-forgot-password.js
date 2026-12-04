/* Élora Admin - request a password reset email (the link opens the shared reset page). */
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("forgotPasswordForm");
    const emailInput = document.getElementById("email");
    const emailError = document.getElementById("emailError");
    const resetBtn = document.getElementById("resetBtn");
    const successBox = document.getElementById("successBox");
    const successMessage = document.getElementById("successMessage");
    if (!form || !emailInput) return;

    function token() { const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-Admin=")); return c ? decodeURIComponent(c.split("=").slice(1).join("=")) : ""; }
    function showError(message) { emailError.textContent = message; emailInput.classList.add("error"); }
    function clearError() { emailError.textContent = ""; emailInput.classList.remove("error"); }
    emailInput.addEventListener("input", clearError);

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearError();
        successBox.classList.remove("show");
        const email = emailInput.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError("Please enter a valid email address."); return; }
        resetBtn.disabled = true;
        let data = null;
        try {
            const r = await fetch("/Admin/api/account/forgot-password", { method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() }, body: JSON.stringify({ email }) });
            data = r.status === 429 ? { ok: false, message: "Too many attempts. Please wait a minute and try again." } : await r.json().catch(() => null);
        } catch (_) { data = null; }
        resetBtn.disabled = false;
        if (!data || !data.ok) { showError((data && data.message) || "We couldn't reach the server. Please try again."); return; }
        successMessage.textContent = data.message;
        successBox.classList.add("show");
        form.reset();
    });
});
