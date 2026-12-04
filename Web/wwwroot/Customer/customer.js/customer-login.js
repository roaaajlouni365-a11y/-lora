/* Shared login for Customers, Shop Owners and Event Coordinators (Admins keep their own page).
   The server checks the password once and signs the account in to its own area. */
(function () {
    function token() {
        const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-Customer="));
        return c ? decodeURIComponent(c.split("=").slice(1).join("=")) : "";
    }

    function customerContinue(user) {
        const pending = EventBoxAuth.read("eb.pendingShopping", null);
        if (pending) {
            if (pending.kind === "cart") {
                const added = EventBoxTransactions.addToCart(pending.item);
                if (!added.ok) { alert(added.message); location.assign(pending.returnUrl || "customer-cart.html"); return; }
            } else if (pending.kind === "wishlist" || (pending.kind !== "page" && pending.item)) {
                const list = EventBoxAuth.getWishlist(user.id);
                if (!list.some(item => String(item.id) === String(pending.item.id))) list.push(pending.item);
                if (!EventBoxAuth.saveWishlist(user.id, list)) return;
            }
            EventBoxAuth.storageFor("eb.pendingShopping").removeItem("eb.pendingShopping");
            location.assign(pending.returnUrl || "customer-home.html");
            return;
        }
        const back = EventBoxAuth.read("eb.pendingCustomerAction", null);
        EventBoxAuth.storageFor("eb.pendingCustomerAction").removeItem("eb.pendingCustomerAction");
        location.assign(back?.returnUrl || "customer-home.html");
    }

    /** Full paper reveal after a successful login (never longer than ~3.5 s, never blocks on errors). */
    async function celebrate() {
        const page = document.querySelector(".lr-page");
        if (!page) return;
        page.classList.add("is-success");
        try { await (window.LammaReveal ? window.LammaReveal.finish() : Promise.resolve()); } catch (_) {}
        page.classList.add("is-leaving");
        await new Promise(r => setTimeout(r, 650));
    }

    /* ---------- Fingerprint / Face ID (WebAuthn passkeys) ---------- */
    const AREA = { Customer: "Customer", ShopOwner: "shopOwner", EventCoordinator: "EventCoordinator" };
    const b64 = {
        toBuf: s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer; },
        fromBuf: b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
    };
    function creationOptions(o) {
        o = o.publicKey || o;
        if (PublicKeyCredential.parseCreationOptionsFromJSON) return PublicKeyCredential.parseCreationOptionsFromJSON(o);
        return { ...o, challenge: b64.toBuf(o.challenge), user: { ...o.user, id: b64.toBuf(o.user.id) },
            excludeCredentials: (o.excludeCredentials || []).map(c => ({ ...c, id: b64.toBuf(c.id) })) };
    }
    function requestOptions(o) {
        o = o.publicKey || o;
        if (PublicKeyCredential.parseRequestOptionsFromJSON) return PublicKeyCredential.parseRequestOptionsFromJSON(o);
        return { ...o, challenge: b64.toBuf(o.challenge), allowCredentials: (o.allowCredentials || []).map(c => ({ ...c, id: b64.toBuf(c.id) })) };
    }
    function credentialJson(c) {
        if (c.toJSON) return JSON.stringify(c.toJSON());
        const r = c.response, out = { id: c.id, rawId: b64.fromBuf(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(), authenticatorAttachment: c.authenticatorAttachment, response: { clientDataJSON: b64.fromBuf(r.clientDataJSON) } };
        if (r.attestationObject) { out.response.attestationObject = b64.fromBuf(r.attestationObject); out.response.transports = r.getTransports ? r.getTransports() : []; }
        else { out.response.authenticatorData = b64.fromBuf(r.authenticatorData); out.response.signature = b64.fromBuf(r.signature); if (r.userHandle) out.response.userHandle = b64.fromBuf(r.userHandle); }
        return JSON.stringify(out);
    }
    async function post(url, body) {
        const r = await fetch(url, { method: "POST", credentials: "same-origin",
            headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() }, body: JSON.stringify(body || {}) });
        if (r.status === 429) return { ok: false, message: "Too many attempts. Please wait a minute and try again." };
        return r.json().catch(() => ({ ok: false }));
    }
    const passkeySupported = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
    async function deviceHasBiometrics() {
        try { return passkeySupported() && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (_) { return false; }
    }
    function askedBefore(email) { try { return (JSON.parse(localStorage.getItem("eb-passkey-asked") || "[]")).includes(email.toLowerCase()); } catch (_) { return true; } }
    function rememberAsked(email) { try { const l = JSON.parse(localStorage.getItem("eb-passkey-asked") || "[]"); l.push(email.toLowerCase()); localStorage.setItem("eb-passkey-asked", JSON.stringify(l.slice(-20))); } catch (_) {} }

    /** After a password login on a device with fingerprint / Face ID: offer once to turn it on. */
    async function offerPasskey(email, role) {
        if (!email || askedBefore(email) || !await deviceHasBiometrics()) return;
        rememberAsked(email);
        if (!confirm("Use your fingerprint or Face ID to sign in next time on this device?")) return;
        const area = AREA[role] || "Customer";
        try {
            const start = await post(`/${area}/api/passkey/register-options`);
            if (!start.ok) return;
            const cred = await navigator.credentials.create({ publicKey: creationOptions(start.options) });
            const done = await post(`/${area}/api/passkey/register`, { credential: credentialJson(cred), state: start.state });
            if (done.message) alert(done.message);
        } catch (_) { /* cancelled on the device: keep the password login */ }
    }

    function init() {
        const form = document.getElementById("customerLoginForm");
        if (!form || form.dataset.bound) return;
        form.dataset.bound = "1";
        const toggle = document.getElementById("togglePassword"), pass = document.getElementById("password");
        const errorBox = document.getElementById("loginError"), button = form.querySelector(".login-btn");
        const showError = msg => { if (errorBox) { errorBox.textContent = msg; errorBox.hidden = false; } else alert(msg); };
        if (toggle && pass) toggle.addEventListener("click", function () {
            pass.type = pass.type === "password" ? "text" : "password";
            toggle.textContent = pass.type === "password" ? "Show" : "Hide";
        });

        form.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (errorBox) errorBox.hidden = true;
            const email = (document.getElementById("email") || {}).value || "", password = (pass || {}).value || "";
            if (!email.trim() || !password) { showError("Enter your email and password."); return; }
            if (!window.EventBoxAuth) { showError("The page is still loading. Refresh and try again."); return; }
            button.disabled = true;
            let data = null;
            try {
                const r = await fetch("/Customer/api/account/login-any", {
                    method: "POST", credentials: "same-origin",
                    headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() },
                    body: JSON.stringify({ email: email.trim(), password })
                });
                data = await r.json().catch(() => null);
                if (r.status === 429) data = { ok: false, message: "Too many attempts. Please wait a minute and try again." };
            } catch (_) { data = null; }
            if (!data) { button.disabled = false; showError("We couldn't reach Event Box. Check your connection and try again."); return; }
            if (!data.ok) { button.disabled = false; showError(data.message || "Invalid email or password."); return; }
            await offerPasskey(email.trim(), data.role || "Customer");
            await finishLogin(data);
        });

        // Signed in: the session already exists on the server. Play the final reveal, then leave.
        async function finishLogin(data) {
            const customerReady = !data.redirect && EventBoxAuth.restoreServerSession && EventBoxAuth.restoreServerSession();
            await celebrate();
            if (data.redirect) { location.assign(data.redirect); return; }  // Shop Owner or Coordinator
            if (!customerReady) { location.assign("customer-home.html"); return; }
            customerContinue(EventBoxAuth.current());
        }

        const passBtn = document.getElementById("passkeyLogin");
        if (passBtn && passkeySupported()) {
            passBtn.hidden = false;
            passBtn.addEventListener("click", async function () {
                if (errorBox) errorBox.hidden = true;
                passBtn.disabled = button.disabled = true;
                try {
                    const start = await post("/Customer/api/passkey/login-options");
                    if (!start.ok) throw new Error(start.message || "");
                    const cred = await navigator.credentials.get({ publicKey: requestOptions(start.options) });
                    const data = await post("/Customer/api/passkey/login", { credential: credentialJson(cred), state: start.state });
                    if (!data.ok) throw new Error(data.message || "");
                    await finishLogin(data);
                } catch (err) {
                    passBtn.disabled = button.disabled = false;
                    const cancelled = err && (err.name === "NotAllowedError" || err.name === "AbortError");
                    showError(cancelled ? "Fingerprint / Face ID was cancelled. Try again or use your password."
                        : (err && err.message) || "Fingerprint / Face ID isn't set up for this device yet. Log in with your password first.");
                }
            });
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
