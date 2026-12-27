/* Élora AI Assistant — one panel for shopping and customer support (Customer pages).
   Talks only to POST /Customer/api/ai/assistant/chat. Everything shown comes from the server's verified answer; cart and
   wishlist buttons reuse the existing EloraCommerce / EventBoxAuth logic and act only when the customer clicks them. */
(function () {
    "use strict";
    if (window.EloraAssistant) return;

    const ENDPOINT = "/Customer/api/ai/assistant/chat";
    const STORE = "elora-ai-chat";
    const RETURN = "elora-ai-return"; // the page and scroll position to come back to after opening a product from the chat
    const MAX_KEEP = 24;           // messages kept for this browser tab (bounded history)
    const TIMEOUT_MS = 30000;

    const ar = () => localStorage.getItem("eb-lang") === "ar";
    const t = (en, a) => (ar() ? a : en);
    const loggedIn = () => !!(window.EventBoxAuth && EventBoxAuth.customerLoggedIn && EventBoxAuth.customerLoggedIn());
    const customer = () => (window.EventBoxAuth && EventBoxAuth.current ? EventBoxAuth.current() : null);
    function token() { const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-Customer=")); return c ? decodeURIComponent(c.split("=")[1]) : ""; }
    function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function currentProductId() {
        if (!/customer-product-details\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))) return null;
        const id = new URLSearchParams(location.search).get("id");
        return id && /^prd_[A-Za-z0-9-]{3,64}$/.test(id) ? id : null;
    }

    let state = { owner: null, messages: [], context: null };
    // The conversation belongs to one customer: it is dropped when someone else (or nobody) is signed in.
    const ownerId = () => { const u = loggedIn() ? customer() : null; return u ? String(u.id) : null; };
    function load() {
        let s = null;
        try { s = JSON.parse(sessionStorage.getItem(STORE) || "null"); } catch (_) { }
        const me = ownerId();
        if (s && me && s.owner === me && Array.isArray(s.messages)) state = s;
        else { state = { owner: me, messages: [], context: null }; try { sessionStorage.removeItem(STORE); } catch (_) { } }
    }
    function save() {
        state.messages = state.messages.slice(-MAX_KEEP);
        try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch (_) { }
    }

    let panel, log, input, send, launcher, busy = false, controller = null;

    function build() {
        panel = el("section", "elora-ai-panel notranslate");
        panel.id = "eloraAssistant";
        panel.hidden = true;
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-modal", "false");
        panel.setAttribute("aria-labelledby", "eloraAssistantTitle");

        const head = el("header", "elora-ai-head");
        const avatar = el("span", "elora-ai-avatar", "✦"); avatar.setAttribute("aria-hidden", "true");
        const title = el("div", "elora-ai-title");
        const strong = el("strong", null, t("Élora Assistant", "مساعد إيلورا")); strong.id = "eloraAssistantTitle";
        title.append(strong, el("span", null, t("Shopping & support · verified answers", "تسوّق ودعم · إجابات موثّقة")));
        const clear = el("button", "elora-ai-icon-btn", "↺"); clear.type = "button";
        clear.setAttribute("aria-label", t("New conversation", "محادثة جديدة")); clear.title = clear.getAttribute("aria-label");
        clear.addEventListener("click", () => { state = { owner: ownerId(), messages: [], context: null }; save(); render(); });
        const close = el("button", "elora-ai-icon-btn", "✕"); close.type = "button";
        close.setAttribute("aria-label", t("Close assistant", "إغلاق المساعد")); close.title = close.getAttribute("aria-label");
        close.addEventListener("click", () => toggle(false));
        head.append(avatar, title, clear, close);

        log = el("div", "elora-ai-log");
        log.setAttribute("aria-live", "polite");
        log.setAttribute("aria-relevant", "additions");

        const form = el("form", "elora-ai-compose");
        input = el("textarea", "elora-ai-input");
        input.rows = 1; input.maxLength = 500;
        input.placeholder = t("Ask about gifts, products, orders…", "اسأل عن الهدايا والمنتجات والطلبات…");
        input.setAttribute("aria-label", t("Message the assistant", "رسالة إلى المساعد"));
        send = el("button", "elora-ai-send", "➤"); send.type = "submit";
        send.setAttribute("aria-label", t("Send", "إرسال"));
        form.append(input, send);
        form.addEventListener("submit", e => { e.preventDefault(); ask(input.value); });
        input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input.value); } });

        const foot = el("div", "elora-ai-foot", t("I can look things up but never buy, pay, cancel or change anything for you.",
            "أستطيع البحث والاطلاع فقط، ولا أشتري أو أدفع أو ألغي أو أغيّر أي شيء نيابة عنك."));
        panel.append(head, log, form, foot);
        panel.addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
        // Opening a suggestion must not lose the chat: it opens again, at the same place, when the customer comes back to this page.
        panel.addEventListener("click", e => {
            if (!e.target.closest("a[href]")) return;
            try { sessionStorage.setItem(RETURN, JSON.stringify({ page: location.pathname + location.search, top: log.scrollTop })); } catch (_) { }
        });
        document.body.appendChild(panel);
    }

    function comeBack() {
        let from = null;
        try { from = JSON.parse(sessionStorage.getItem(RETURN) || "null"); sessionStorage.removeItem(RETURN); } catch (_) { }
        toggle(true);
        if (from) log.scrollTop = from.top || 0;
    }

    function toggle(open) {
        if (!panel) build();
        open = open == null ? panel.hidden : open;
        panel.hidden = !open;
        panel.dir = ar() ? "rtl" : "ltr";
        panel.lang = ar() ? "ar" : "en";
        if (launcher) launcher.setAttribute("aria-expanded", String(open));
        if (open) { if (!busy) load(); render(); setTimeout(() => input.focus(), 30); }
        else { if (controller) controller.abort(); if (launcher) { launcher.focus(); if (document.activeElement !== launcher) document.querySelector(".el-fab")?.focus(); } }
    }

    // ---------- rendering ----------

    function render() {
        log.textContent = "";
        if (!loggedIn()) {
            const m = el("div", "elora-ai-msg is-ai");
            m.append(el("div", null, t("Sign in to your customer account to search products, track orders and get support.",
                "سجّل الدخول إلى حساب العميل للبحث عن المنتجات ومتابعة الطلبات والحصول على الدعم.")));
            const actions = el("div", "elora-ai-actions");
            const login = el("a", "elora-ai-btn is-primary", t("Sign in", "تسجيل الدخول")); login.href = "customer-login.html";
            const gifts = el("a", "elora-ai-btn", t("Smart Gift Finder", "مساعد الهدايا الذكي")); gifts.href = "customer-ai-recommendation.html";
            actions.append(login, gifts); m.append(actions); log.append(m);
            input.disabled = true; send.disabled = true;
            return;
        }
        input.disabled = false; send.disabled = busy;
        if (state.messages.length === 0) {
            const hello = el("div", "elora-ai-msg is-ai", t("Hi! I can help you find gifts, products and event services, and check your orders and bookings.",
                "أهلًا! أستطيع مساعدتك في إيجاد الهدايا والمنتجات وخدمات المناسبات، ومتابعة طلباتك وحجوزاتك."));
            log.append(hello, chips(starters()));
        }
        state.messages.forEach(m => log.append(m.role === "user" ? el("div", "elora-ai-msg is-user", m.text) : answer(m.result)));
        // Start a long answer at its first line (after the question), not at its end.
        const last = log.lastElementChild;
        log.scrollTop = state.messages.length && last ? Math.max(0, last.offsetTop - log.offsetTop - 60) : 0;
    }

    function starters() {
        return ar()
            ? [["ابحث لي عن هدية", "بدي هدية حلوة"], ["ساعدني أختار منتج", "ساعدني أختار هدية تحت 30 دينار"], ["قارن المنتجات", "قارن بينهم"],
               ["بدي مصوّر", "بدي مصور"], ["وين طلبي؟", "وين صار طلبي؟"], ["حالة حجزي", "شو وضع حجزي؟"], ["كيف أستخدم إيلورا؟", "شو بتقدر تعمل؟"]].map(([label, prompt]) => ({ label, prompt }))
            : [["Find me a gift", "Find me a gift"], ["Help me choose a product", "Help me choose a gift under 30 JOD"], ["Compare products", "Compare them"],
               ["Find a photographer", "I need a photographer"], ["Track my order", "Where is my order?"], ["Check my booking", "What's the status of my booking?"], ["Help me use Élora", "What can you do?"]].map(([label, prompt]) => ({ label, prompt }));
    }

    function chips(list) {
        const box = el("div", "elora-ai-chips");
        (list || []).forEach(c => {
            const b = el("button", "elora-ai-chip", c.label); b.type = "button";
            b.addEventListener("click", () => ask(c.prompt));
            box.append(b);
        });
        return box;
    }

    function answer(r) {
        const wrap = el("div", "elora-ai-msg is-ai" + (r.kind === "clarify" ? " is-clarify" : "") + (r.error ? " is-error" : ""));
        wrap.dir = "auto";
        const body = el("div", null, r.reply); body.dir = "auto"; wrap.append(body);
        if ((r.cards && r.cards.length) || r.kind === "compare") wrap.classList.add("is-wide");
        if (r.kind === "compare" && r.data && Array.isArray(r.data.products)) wrap.append(compare(r.data.products));
        if (Array.isArray(r.cards) && r.cards.length && r.kind !== "compare") {
            const cards = el("div", "elora-ai-cards");
            r.cards.forEach(c => cards.append(card(c)));
            wrap.append(cards);
        }
        if (Array.isArray(r.links) && r.links.length) {
            const box = el("div", "elora-ai-actions");
            r.links.forEach(l => {
                const a = el(l.supportChat ? "button" : "a", "elora-ai-btn", l.label);
                if (l.supportChat) { a.type = "button"; a.dataset.supportChat = l.supportChat; } else a.href = l.href;
                box.append(a);
            });
            wrap.append(box);
        }
        const meta = el("div", "elora-ai-meta");
        if (r.verified) meta.append(el("span", "elora-ai-badge is-verified", t("Verified from Élora", "موثّق من إيلورا")));
        if (r.notice) meta.append(el("span", "elora-ai-badge is-fallback", r.notice));
        if (meta.childNodes.length) wrap.append(meta);
        if (Array.isArray(r.chips) && r.chips.length) wrap.append(chips(r.chips));
        return wrap;
    }

    function money(v) { return Number(v).toFixed(2) + (ar() ? " د.أ" : " JOD"); }

    function compare(rows) {
        const table = el("table", "elora-ai-compare");
        const head = el("tr"); head.append(el("th", null, ""));
        rows.forEach(p => head.append(el("th", null, p.name)));
        table.append(head);
        [[t("Price", "السعر"), p => p.price != null ? money(p.price) : "—"],
         [t("Category", "الفئة"), p => p.category || "—"],
         [t("Shop", "المتجر"), p => p.shop || "—"],
         [t("Availability", "التوفر"), p => p.stock || "—"],
         [t("Options", "الخيارات"), p => (p.hasOptions ? t("Yes", "نعم") : t("No", "لا"))]].forEach(([label, f]) => {
            const tr = el("tr"); tr.append(el("th", null, label)); rows.forEach(p => tr.append(el("td", null, f(p)))); table.append(tr);
        });
        return table;
    }

    function cartItem(c) {
        return { id: c.productId, productSourceKey: "shopProducts", name: c.name, category: c.category, price: Number(c.price),
                 image: c.imageUrl || "", quantity: 1, variantId: null, options: {}, providerName: c.shop || "" };
    }
    function inWishlist(id) { const u = customer(); return !!u && EventBoxAuth.getWishlist(u.id).some(x => String(x.id) === String(id)); }

    function card(c) {
        const service = c.type === "service";   // a service opens its own page; it is requested there, not added to the cart
        const box = el("article", "elora-ai-card");
        const img = el("img"); img.alt = ""; img.loading = "lazy";
        const blank = service ? "../../Share/events.png" : "../../Share/gifts.png";
        img.src = c.imageUrl || blank;
        img.onerror = () => { img.onerror = null; img.src = blank; };
        const body = el("div");
        const details = service && /^customer-coordinator-details\.html\?/.test(c.href || "") ? c.href : "customer-product-details.html?id=" + encodeURIComponent(c.productId);
        const name = el("h4"); const link = el("a", null, c.name); link.href = details; name.append(link);
        const row = el("div", "elora-ai-card-row");
        row.append(el("span", "elora-ai-price", !service ? money(c.price) : c.price > 0 ? t("From ", "يبدأ من ") + money(c.price) : t("Price on request", "السعر عند الطلب")), el("span", "elora-ai-badge" + (c.available && !service ? " is-verified" : ""), c.stock));
        body.append(name, row);
        if (c.why) body.append(el("p", "elora-ai-why", c.why));
        const actions = el("div", "elora-ai-actions");
        const view = el("a", "elora-ai-btn", t("View Details", "عرض التفاصيل")); view.href = details;
        if (service) {
            view.textContent = t("View Service", "عرض الخدمة"); view.classList.add("is-primary");
            actions.append(view); body.append(actions); box.append(img, body);
            return box;
        }
        const heart = el("button", "elora-ai-btn"); heart.type = "button";
        const paint = () => { const on = inWishlist(c.productId); heart.textContent = on ? "♥" : "♡"; heart.setAttribute("aria-pressed", String(on));
            heart.setAttribute("aria-label", on ? t("Remove from wishlist", "إزالة من المفضلة") : t("Add to wishlist", "إضافة إلى المفضلة")); };
        paint();
        heart.addEventListener("click", () => {
            const u = customer(); if (!u) { location.href = "customer-login.html"; return; }
            let list = EventBoxAuth.getWishlist(u.id);
            list = list.some(x => String(x.id) === String(c.productId)) ? list.filter(x => String(x.id) !== String(c.productId)) : list.concat([cartItem(c)]);
            EventBoxAuth.saveWishlist(u.id, list); paint();
        });
        const add = el("button", "elora-ai-btn is-primary"); add.type = "button";
        add.textContent = !c.available ? t("Unavailable", "غير متوفر") : c.hasOptions ? t("Select Options", "اختيار الخيارات") : t("Add to Cart", "إضافة إلى السلة");
        add.disabled = !c.available;
        const status = el("span", "elora-ai-sr"); status.setAttribute("role", "status");
        add.addEventListener("click", async () => {
            if (c.hasOptions) { location.href = details; return; }   // options are chosen on the product page
            if (!window.EloraCommerce) { location.href = details; return; }
            add.disabled = true;
            try { await window.EloraCommerce.add(cartItem(c), { confirm: false }); add.textContent = t("Added ✓", "أُضيف ✓"); status.textContent = t("Added to your cart.", "تمت الإضافة إلى السلة."); }
            catch (e) { add.textContent = t("Try again", "حاول مجددًا"); status.textContent = (e && e.message) || t("Couldn't add to cart.", "تعذرت الإضافة إلى السلة."); }
            finally { setTimeout(() => { add.disabled = false; }, 1200); }
        });
        actions.append(view, heart, add, status);
        body.append(actions);
        box.append(img, body);
        return box;
    }

    // ---------- conversation ----------

    async function ask(text) {
        text = String(text || "").trim();
        if (!text || busy || !loggedIn()) return;
        if (text.length > 500) text = text.slice(0, 500);
        busy = true; send.disabled = true; input.value = "";
        state.messages.push({ role: "user", text }); save(); render();
        const typing = el("div", "elora-ai-msg is-ai");
        const dots = el("span", "elora-ai-dots"); dots.append(el("span"), el("span"), el("span"));
        typing.append(dots, el("span", "elora-ai-sr", t("The assistant is answering…", "المساعد يجيب…")));
        log.append(typing); log.scrollTop = log.scrollHeight;

        controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        let result;
        try {
            const r = await fetch(ENDPOINT, {
                method: "POST", credentials: "same-origin", signal: controller.signal,
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() },
                body: JSON.stringify({ text, language: ar() ? "ar" : "en", productId: currentProductId(), context: state.context })
            });
            const data = await r.json().catch(() => null);
            if (r.ok && data && data.ok) { result = data.result; state.context = result.context || null; }
            else result = { error: true, reply: (data && data.message) || (r.status === 401 ? t("Please sign in again.", "يرجى تسجيل الدخول مجددًا.") : t("Something went wrong. Please try again.", "حدث خطأ. حاول مرة أخرى.")) };
        } catch (e) {
            result = { error: true, reply: e && e.name === "AbortError" ? t("The answer took too long or was cancelled. Please try again.", "استغرقت الإجابة وقتًا طويلًا أو أُلغيت. حاول مرة أخرى.")
                : t("You seem to be offline. Please try again.", "يبدو أنك غير متصل. حاول مرة أخرى.") };
        } finally { clearTimeout(timer); controller = null; busy = false; }
        state.messages.push({ role: "ai", result }); save();
        if (!panel.hidden) { render(); input.focus(); }
    }

    window.EloraAssistant = { open: () => toggle(true), close: () => toggle(false), toggle: () => toggle(), comeBack, attach(button) { launcher = button; } };
})();
