/* Unified login: each selected role uses its existing server authentication boundary. */
(function () {
    function selectedRole(){return window.EloraUnifiedLogin?.role()||'Customer'}
    function selectedArea(){return selectedRole()==='Admin'?'Admin':'Customer'}
    function token(role='Customer') {
        const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-"+role+"="));
        return c ? decodeURIComponent(c.split("=").slice(1).join("=")) : "";
    }

    // A private page opened while signed out arrives here as returnUrl. Only customer pages of this site are accepted.
    function rememberReturnUrl() {
        const value = new URLSearchParams(location.search).get("returnUrl");
        if (!value || !window.EventBoxAuth) return;
        try {
            const target = new URL(value, location.origin);
            if (target.origin !== location.origin || !target.pathname.startsWith("/Customer/") || /customer-(login|register|forgot-password|reset-password)/.test(target.pathname)) return;
            EventBoxAuth.write("eb.pendingCustomerAction", { returnUrl: target.pathname + target.search });
        } catch (_) {}
    }

    async function customerContinue(user) {
        try{await window.EloraCommerce?.merge();}catch(e){alert(e.message);location.assign('customer-cart.html');return;}
        const pending = EventBoxAuth.read("eb.pendingShopping", null);
        // Only a deferred shopping action needs catalogue/wishlist state on the sign-in page.
        if (pending && pending.kind !== "page") await EventBoxAuth.restoreServerSessionAsync?.();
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
        const target=new URL(back?.returnUrl||'customer-home.html',location.href);location.assign(target.origin===location.origin&&target.pathname.startsWith('/Customer/')?target.href:'customer-home.html');
    }

    /* ---------- Fingerprint / Face ID (WebAuthn passkeys) ---------- */
    const AREA = { Customer: "Customer", ShopOwner: "shopOwner", EventCoordinator: "EventCoordinator", Admin: "Admin" };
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
        const area = url.split('/')[1];
        const role = Object.keys(AREA).find(key => AREA[key] === area) || selectedRole();
        await fetch('/'+area+'/api/account/csrf', { credentials: 'same-origin', cache: 'no-store' });
        const r = await fetch(url, { method: "POST", credentials: "same-origin",
            headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token(role) }, body: JSON.stringify(body || {}) });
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
        rememberReturnUrl();
        const toggle = document.getElementById("togglePassword"), pass = document.getElementById("password");
        const errorBox = document.getElementById("loginError"), button = form.querySelector(".login-btn");
        const setBusy = busy => {
            button.disabled = busy;
            form.setAttribute('aria-busy', String(busy));
            document.querySelectorAll('[name="accountRole"], #language, #passkeyLogin').forEach(el => el.disabled = busy);
        };
        const showError = msg => { const paused = msg === "Invalid email or password."; if(window.EloraUnifiedLogin?.language()==='ar'){const messages={"Enter your email and password.":"أدخل البريد الإلكتروني وكلمة المرور.","Invalid email or password.":"البريد الإلكتروني أو كلمة المرور غير صحيحة.","This account cannot sign in here. Use the sign-in page for its role.":"اختر نوع الحساب الصحيح من الخيارات أدناه.","Too many attempts. Please wait a minute and try again.":"محاولات كثيرة. انتظر دقيقة وحاول مجددًا.","We couldn't reach Élora. Check your connection and try again.":"تعذر الاتصال بإيلورا. تحقق من اتصالك وحاول مجددًا."};msg=messages[msg]||msg;} if (paused) msg += window.EloraUnifiedLogin?.language() === "ar" ? " بعد 5 محاولات خاطئة، انتظر 10 دقائق." : " After 5 wrong attempts, wait 10 minutes."; if (errorBox) { errorBox.textContent = msg; errorBox.hidden = false; } else alert(msg); };
        if (!window.EloraUnifiedLogin && toggle && pass) toggle.addEventListener("click", function () {
            pass.type = pass.type === "password" ? "text" : "password";
            toggle.textContent = pass.type === "password" ? "Show" : "Hide";
        });

        form.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (errorBox) errorBox.hidden = true;
            const email = (document.getElementById("email") || {}).value || "", password = (pass || {}).value || "";
            if (!email.trim() || !password) { showError("Enter your email and password."); return; }
            if (!window.EventBoxAuth) { showError("The page is still loading. Refresh and try again."); return; }
            if(button.disabled)return;
            setBusy(true);
            let data = null;
            try {
                await fetch('/'+selectedArea()+'/api/account/csrf',{credentials:'same-origin',cache:'no-store'});
                const r = await fetch('/'+selectedArea()+'/api/account/'+(selectedRole()==='Admin'?'login':'login-any'), {
                    method: "POST", credentials: "same-origin",
                    headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token(selectedRole()==='Admin'?'Admin':'Customer') },
                    body: JSON.stringify({ email: email.trim(), password,role:selectedRole(),rememberMe:!!document.getElementById("rememberMe")?.checked,includeKeys:false })
                });
                data = await r.json().catch(() => null);
                if(data?.ok&&selectedRole()==='Admin'){const next=data.nextPage||'admin-dashboard.html';if(!/^[a-z0-9-]+\.html$/i.test(next))throw Error('Invalid sign-in destination');data.redirect='/Admin/admin.html/'+next;data.role='Admin'}
                if (r.status === 429) data = { ok: false, message: "Too many attempts. Please wait a minute and try again." };
            } catch (_) { data = null; }
            if (!data) { setBusy(false); showError("We couldn't reach Élora. Check your connection and try again."); return; }
            if (!data.ok) { setBusy(false); showError(data.message || "Invalid email or password."); return; }
            await finishLogin(data);
        });

        // The server has already authenticated the user. Keep the page and video unchanged.
        async function finishLogin(data) {
            if (data.redirect) { location.assign(data.redirect); return; }
            await window.catalogueStateReady;
            const customerReady = EventBoxAuth.acceptServerLogin?.(data) ||
                await EventBoxAuth.restoreServerSessionAsync?.();
            if (!customerReady) { location.assign("customer-home.html"); return; }
            await customerContinue(EventBoxAuth.current());
        }

        const passBtn = document.getElementById("passkeyLogin");
        if (passBtn && passkeySupported()) {
            passBtn.hidden = false;
            passBtn.addEventListener("click", async function () {
                if (errorBox) errorBox.hidden = true;
                if (button.disabled) return;
                setBusy(true);
                try {
                    const start = await post('/'+selectedArea()+'/api/passkey/login-options');
                    if (!start.ok) throw new Error(start.message || "");
                    const cred = await navigator.credentials.get({ publicKey: requestOptions(start.options) });
                    const data = await post('/'+selectedArea()+'/api/passkey/login', { credential: credentialJson(cred), state: start.state, role:selectedRole()==='Admin'?'Admin':null });
                    if (!data.ok) throw new Error(data.message || "");
                    await finishLogin(data);
                } catch (err) {
                    setBusy(false);
                    const cancelled = err && (err.name === "NotAllowedError" || err.name === "AbortError");
                    showError(cancelled ? "Fingerprint / Face ID was cancelled. Try again or use your password."
                        : (err && err.message) || "Fingerprint / Face ID isn't set up for this device yet. Log in with your password first.");
                }
            });
        }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
