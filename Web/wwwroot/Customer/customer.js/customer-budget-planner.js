/* Élora Budget Planner — a section of the Ready Packages page. All sums come from the server
   (POST /Customer/api/ai/budget/plan). Nothing is added to the cart unless the customer clicks it. */
(function () {
    "use strict";
    const host = document.getElementById("budgetPlanner");
    if (!host) return;
    const ar = () => localStorage.getItem("eb-lang") === "ar";
    const t = (en, a) => (ar() ? a : en);
    const LABEL = { Flowers: "ورد", Cakes: "كيك", Chocolate: "شوكولاتة", Gifts: "هدايا" };
    const label = c => (ar() && LABEL[c]) || c;
    const money = v => Number(v).toFixed(2) + (ar() ? " د.أ" : " JOD");
    function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function token() { const c = document.cookie.split("; ").find(x => x.startsWith("XSRF-TOKEN-Customer=")); return c ? decodeURIComponent(c.split("=")[1]) : ""; }

    let variation = 0, busy = false, quantities = {};
    host.classList.add("notranslate");
    host.dir = ar() ? "rtl" : "ltr";

    const head = el("div", "elora-ai-budget-head");
    const h = el("div"); h.append(el("h3", null, t("Plan my budget", "خطّط ميزانيتي")),
        el("p", "elora-ai-line-sub", t("Tell us your budget and we'll split it over real products that are in stock.", "أدخل ميزانيتك ونوزّعها على منتجات حقيقية متوفرة.")));
    head.append(h);

    const form = el("form", "elora-ai-budget-form");
    form.noValidate = true;
    function field(id, text, input) { const l = el("label", "elora-ai-field"); l.htmlFor = id; input.id = id; input.classList.add("elora-ai-input"); l.append(el("span", null, text), input); form.append(l); return input; }
    function num(min, max, ph) { const i = el("input"); i.type = "number"; i.min = min; i.max = max; i.placeholder = ph; i.inputMode = "decimal"; return i; }
    const budget = field("bpBudget", t("Budget (JOD)", "الميزانية (دينار)"), num(5, 20000, "100"));
    const guests = field("bpGuests", t("Guests (optional)", "عدد الضيوف (اختياري)"), num(1, 2000, "20"));
    const occasion = field("bpOccasion", t("Occasion (optional)", "المناسبة (اختياري)"), Object.assign(el("input"), { type: "text", maxLength: 100, placeholder: t("e.g. birthday, pink theme", "مثلًا: عيد ميلاد") }));
    const city = field("bpCity", t("City (optional)", "المدينة (اختياري)"), Object.assign(el("input"), { type: "text", maxLength: 60 }));

    const cats = el("fieldset", "elora-ai-cats"); cats.append(el("legend", null, t("What do you need? Star what matters most.", "شو بتحتاج؟ وحط نجمة على الأهم.")));
    const picks = {};
    const available = (() => { try { const M = window.EventBoxMarketplace; return [...new Set(M.products().filter(p => M.catalogueVisible(p) && Number(p.stockQuantity ?? p.stock ?? 0) > 0).map(p => p.category))]; } catch (_) { return []; } })();
    (available.length ? available.sort() : ["Cakes", "Chocolate", "Flowers"]).forEach(c => {
        picks[c] = { on: true, star: false };
        const box = el("span", "elora-ai-cat-pick");
        const on = el("button", "elora-ai-chip", label(c)); on.type = "button"; on.setAttribute("aria-pressed", "true");
        const star = el("button", "elora-ai-chip is-star", "☆"); star.type = "button"; star.setAttribute("aria-pressed", "false");
        star.setAttribute("aria-label", t("Prioritise ", "أولوية لـ ") + label(c));
        on.addEventListener("click", () => { picks[c].on = !picks[c].on; on.setAttribute("aria-pressed", String(picks[c].on)); star.disabled = !picks[c].on; });
        star.addEventListener("click", () => { picks[c].star = !picks[c].star; star.textContent = picks[c].star ? "★" : "☆"; star.setAttribute("aria-pressed", String(picks[c].star)); });
        box.append(on, star); cats.append(box);
    });
    const svc = el("label", "elora-ai-check"); const svcBox = el("input"); svcBox.type = "checkbox"; svc.append(svcBox, el("span", null, t("Also show event services", "اعرض خدمات المناسبات أيضًا"))); cats.append(svc);
    form.append(cats);
    const go = el("button", "elora-ai-btn is-primary is-large", t("Plan my budget", "خطّط ميزانيتي")); go.type = "submit"; form.append(go);
    const out = el("div", "elora-ai-budget-out"); out.setAttribute("aria-live", "polite");
    host.append(head, form, out);

    form.addEventListener("submit", e => { e.preventDefault(); variation = 0; quantities = {}; plan(); });

    async function plan() {
        if (busy) return;
        if (!(window.EventBoxAuth && EventBoxAuth.customerLoggedIn())) { message(t("Please sign in to plan your budget.", "يرجى تسجيل الدخول لتخطيط ميزانيتك."), "customer-login.html"); return; }
        const value = Number(budget.value);
        if (!budget.value || !Number.isFinite(value) || value < 5 || value > 20000) { budget.setAttribute("aria-invalid", "true"); message(t("Enter a budget between 5 and 20000 JOD.", "أدخل ميزانية بين 5 و20000 دينار.")); budget.focus(); return; }
        budget.removeAttribute("aria-invalid");
        const g = guests.value ? Number(guests.value) : null;
        if (g !== null && (!Number.isInteger(g) || g < 1 || g > 2000)) { message(t("Enter between 1 and 2000 guests.", "أدخل عدد ضيوف بين 1 و2000.")); guests.focus(); return; }
        const chosen = Object.keys(picks).filter(c => picks[c].on);
        if (!chosen.length) { message(t("Choose at least one category.", "اختر فئة واحدة على الأقل.")); return; }
        busy = true; go.disabled = true;
        out.textContent = ""; const dots = el("span", "elora-ai-dots"); dots.append(el("span"), el("span"), el("span")); dots.append(el("span", "elora-ai-sr", t("Planning…", "جارٍ التخطيط…"))); out.append(dots);
        try {
            const r = await fetch("/Customer/api/ai/budget/plan", { method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-XSRF-TOKEN": token() },
                body: JSON.stringify({ budget: value, guests: g, categories: chosen, priorities: chosen.filter(c => picks[c].star), occasion: occasion.value.trim() || null,
                    city: city.value.trim() || null, includeServices: svcBox.checked, variation, language: ar() ? "ar" : "en", quantities }) });
            const data = await r.json().catch(() => null);
            if (r.ok && data && data.ok) show(data.plan); else message((data && data.message) || t("Something went wrong. Please try again.", "حدث خطأ. حاول مرة أخرى."));
        } catch (_) { message(t("You seem to be offline. Please try again.", "يبدو أنك غير متصل. حاول مرة أخرى.")); }
        finally { busy = false; go.disabled = false; }
    }

    function message(text, href) { out.textContent = ""; const m = el("div", "elora-ai-empty", text); m.setAttribute("role", "alert"); if (href) { const a = el("a", "elora-ai-btn is-primary", t("Sign in", "تسجيل الدخول")); a.href = href; m.append(document.createElement("br"), a); } out.append(m); }
    function total(text, value, cls) { const d = el("div", "elora-ai-total" + (cls ? " " + cls : "")); d.append(el("span", null, text), el("strong", null, value)); return d; }
    const details = id => "customer-product-details.html?id=" + encodeURIComponent(id);

    function product(i, category) {
        const row = el("div", "elora-ai-line");
        const img = el("img"); img.alt = ""; img.loading = "lazy"; img.src = i.imageUrl || "../../Share/gifts.png"; img.onerror = () => { img.onerror = null; img.src = "../../Share/gifts.png"; };
        const mid = el("div"); const a = el("a", "elora-ai-line-name", i.name); a.href = details(i.productId);
        mid.append(a, el("div", "elora-ai-line-sub", `${money(i.unitPrice)} × ${i.quantity}${i.shop ? " · " + i.shop : ""}`));
        const acts = el("div", "elora-ai-actions");
        const minus = el("button", "elora-ai-btn", "−"), plus = el("button", "elora-ai-btn", "+");
        minus.type = plus.type = "button"; minus.disabled = i.quantity <= 1;
        minus.setAttribute("aria-label", t("Less ", "أقل ") + i.name); plus.setAttribute("aria-label", t("More ", "أكثر ") + i.name);
        minus.addEventListener("click", () => { quantities[category] = i.quantity - 1; plan(); });
        plus.addEventListener("click", () => { quantities[category] = i.quantity + 1; plan(); });
        const add = el("button", "elora-ai-btn is-primary", i.hasOptions ? t("Select Options", "اختيار الخيارات") : t("Add to Cart", "إضافة إلى السلة")); add.type = "button";
        add.addEventListener("click", async () => {
            if (i.hasOptions || !window.EloraCommerce) { location.href = details(i.productId); return; }
            add.disabled = true;
            try {
                await window.EloraCommerce.add({ id: i.productId, productSourceKey: "shopProducts", name: i.name, category, price: i.unitPrice, image: i.imageUrl || "", quantity: i.quantity, variantId: null, options: {}, providerName: i.shop || "" }, { confirm: false });
                add.textContent = t("Added ✓", "أُضيف ✓");
            } catch (e) { add.disabled = false; add.textContent = t("Try again", "حاول مجددًا"); add.title = (e && e.message) || ""; }
        });
        acts.append(minus, plus, add); mid.append(acts);
        row.append(img, mid, el("div", "elora-ai-line-cost", money(i.lineTotal)));
        return row;
    }

    function show(p) {
        out.textContent = "";
        const totals = el("div", "elora-ai-totals");
        totals.append(total(t("Budget", "الميزانية"), money(p.budget)), total(t("Items total", "مجموع المنتجات"), money(p.total)), total(t("Remaining", "المتبقي"), money(p.remaining), "is-ok"));
        if (p.perGuest != null) totals.append(total(t("Per guest", "لكل ضيف"), money(p.perGuest)));
        out.append(totals);
        p.lines.forEach(l => {
            const c = el("div", "elora-ai-cat"); c.append(el("strong", null, (l.priority ? "★ " : "") + label(l.category)), el("span", null, `${t("Share", "الحصة")} ${money(l.allocation)} (${l.percent}%)`));
            const bar = el("div", "elora-ai-bar"); const fill = el("i"); fill.style.width = Math.min(100, l.item ? l.item.lineTotal / l.allocation * 100 : 0) + "%"; bar.append(fill); bar.setAttribute("aria-hidden", "true");
            out.append(c, bar);
            if (l.item) out.append(product(l.item, l.category));
            if (l.note) out.append(el("p", "elora-ai-note", l.note));
            if (l.lowerCost && l.lowerCost.length) {
                const low = el("p", "elora-ai-line-sub"); low.append(t("Lower-cost: ", "أوفر: "));
                l.lowerCost.forEach((x, n) => { if (n) low.append(" · "); const a = el("a", null, `${x.name} (${money(x.lineTotal)})`); a.href = details(x.productId); low.append(a); });
                out.append(low);
            }
        });
        if (svcBox.checked) {
            const c = el("div", "elora-ai-cat"); c.append(el("strong", null, t("Event services (not in the total)", "خدمات المناسبات (خارج المجموع)"))); out.append(c);
            if (!p.services.length) out.append(el("div", "elora-ai-empty", t("No event services are available right now.", "لا توجد خدمات متاحة حاليًا.")));
            p.services.forEach(s => {
                const row = el("div", "elora-ai-record"); row.append(el("strong", null, s.name), el("div", "elora-ai-line-sub", s.provider));
                const b = el("div", "elora-ai-actions"); b.append(el("span", "elora-ai-badge is-estimate", s.listedPrice != null ? t("Estimate ", "سعر تقديري ") + money(s.listedPrice) : t("Price on request", "السعر عند الطلب")));
                const a = el("a", "elora-ai-btn", t("View coordinators", "عرض المنسقين")); a.href = "customer-coordinators.html"; b.append(a); row.append(b); out.append(row);
            });
        }
        const again = el("button", "elora-ai-btn", t("↺ Other suggestions", "↺ اقتراحات ثانية")); again.type = "button"; again.addEventListener("click", () => { variation++; plan(); });
        const foot = el("div", "elora-ai-actions"); foot.append(again); out.append(el("p", "elora-ai-line-sub", p.note), foot);
    }
})();
