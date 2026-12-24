/* Élora - forgot password (server-side, emailed single-use link).
   Step 1: ask for the email -> the server emails a reset link (same answer whether or not the account exists).
   Step 2: opened from the link (?uid=...&code=...) -> choose a new password -> the server checks the token. */
document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    const emailStep = $("emailStep"), passwordStep = $("passwordStep"), successStep = $("successStep");
    const emailForm = $("emailForm"), passwordForm = $("passwordForm");
    const email = $("email"), emailError = $("emailError");
    const newPassword = $("newPassword"), confirmPassword = $("confirmPassword");
    const newPasswordError = $("newPasswordError"), confirmPasswordError = $("confirmPasswordError");
    const rules = { length: $("lengthRule"), upper: $("uppercaseRule"), number: $("numberRule") };
    if (!emailForm || !passwordForm) return;

    const base = ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes("/admin/") ? "/Admin/api/account/" : "/Customer/api/account/";
    const area = base.includes("/Admin/") ? "Admin" : "Customer";
    function token() { const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-" + area + "=")); return c ? decodeURIComponent(c.split("=").slice(1).join("=")) : ""; }
    async function post(path, body) {
        try {
            const r = await fetch(base + path, { method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() }, body: JSON.stringify(body) });
            if (r.status === 429) return { ok: false, message: "Too many attempts. Please wait a minute and try again." };
            const data = await r.json().catch(() => null);
            return data || { ok: false, message: "Something went wrong. Please try again." };
        } catch (_) { return { ok: false, message: "We couldn't reach the server. Check your connection and try again." }; }
    }
    function show(step) { [emailStep, passwordStep, successStep].forEach(s => s && s.classList.toggle("hidden", s !== step)); }
    function setError(el, input, msg) { if (el) el.textContent = msg || ""; if (input) input.classList.toggle("input-error", !!msg); }

    document.querySelectorAll(".password-toggle").forEach(btn => btn.addEventListener("click", () => {
        const input = $(btn.dataset.target); if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
        btn.textContent = input.type === "password" ? "Show" : "Hide";
    }));

    const params = new URLSearchParams(location.search);
    const uid = params.get("uid"), code = params.get("code");
    if (uid && code) show(passwordStep); else show(emailStep);

    /* ---------- step 1: request the email ---------- */
    emailForm.addEventListener("submit", async e => {
        e.preventDefault();
        const value = email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { setError(emailError, email, "Please enter a valid email address."); return; }
        setError(emailError, email, "");
        const btn = emailForm.querySelector("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending...";
        const res = await post("forgot-password", { email: value });
        btn.disabled = false; btn.textContent = "Continue";
        if (!res.ok) { setError(emailError, email, res.message); return; }
        emailForm.hidden = true;
        const note = document.createElement("p");
        note.className = "description reset-sent";
        note.setAttribute("role", "status");
        note.textContent = res.message;
        emailForm.after(note);
    });

    /* ---------- step 2: new password ---------- */
    function checkRules() {
        const v = newPassword.value;
        const ok = { length: v.length >= 8, upper: /[A-Z]/.test(v), number: /\d/.test(v) };
        for (const k in rules) if (rules[k]) rules[k].classList.toggle("valid", ok[k]);
        return ok.length && ok.upper && ok.number;
    }
    newPassword.addEventListener("input", () => { checkRules(); setError(newPasswordError, newPassword, ""); });
    confirmPassword.addEventListener("input", () => setError(confirmPasswordError, confirmPassword, ""));

    passwordForm.addEventListener("submit", async e => {
        e.preventDefault();
        let bad = false;
        if (!checkRules()) { setError(newPasswordError, newPassword, "Password must be at least 8 characters and include an uppercase letter and a number."); bad = true; }
        if (!confirmPassword.value) { setError(confirmPasswordError, confirmPassword, "Please confirm your password."); bad = true; }
        else if (confirmPassword.value !== newPassword.value) { setError(confirmPasswordError, confirmPassword, "Passwords do not match."); bad = true; }
        if (bad) return;
        const btn = passwordForm.querySelector("button[type=submit]"); btn.disabled = true;
        const res = await post("reset-password", { userId: uid, code, password: newPassword.value });
        btn.disabled = false;
        if (!res.ok) { setError(newPasswordError, newPassword, res.message); return; }
        history.replaceState(null, "", ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)); // the link can't be reused anyway
        show(successStep);
    });
});
