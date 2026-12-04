/* Lamma - AI gift recommendation results.
   Everything shown comes from the server: the saved run plus the current product rows (price, stock, image, shop). */
document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    if (!window.EventBoxGiftAI) return;

    if (!window.EventBoxAuth || !EventBoxAuth.customerLoggedIn()) {
        try { EventBoxAuth.write("eb.pendingShopping", { kind: "page", returnUrl: location.pathname + location.search }); } catch (_) {}
        location.href = "customer-login.html";
        return;
    }
    const customer = EventBoxAuth.current();
    let current = null;

    const money = n => Number(n).toFixed(Number(n) % 1 ? 2 : 0) + " JD";
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const FALLBACK_IMG = { Gifts: "gifts", Flowers: "flowers", Cakes: "cakes" };

    function showState(which, message) {
        $("resultsLoading").hidden = which !== "loading";
        $("resultsError").hidden = which !== "error";
        $("resultsContent").hidden = which !== "content";
        if (which === "error") $("resultsErrorText").textContent = message || "";
    }

    function inWishlist(id) { return EventBoxAuth.getWishlist(customer.id).some(x => String(x.id) === String(id)); }

    function cartItem(r) {
        return { id: r.productId, productSourceKey: "shopProducts", name: r.name, category: r.category, price: Number(r.price),
                 image: r.imageUrl || "", quantity: 1, variantId: null, options: {}, providerName: r.shopName };
    }

    function card(r) {
        const art = el("article", "gift-card" + (r.bestMatch ? " best" : "") + (r.available ? "" : " unavailable"));
        art.dataset.productId = r.productId;

        const media = el("a", "gift-media");
        media.href = "customer-product-details.html?id=" + encodeURIComponent(r.productId);
        media.setAttribute("aria-label", "View details of " + r.name);
        const img = el("img");
        img.alt = r.name;
        img.loading = "lazy";
        img.src = r.imageUrl || `../../Share/${FALLBACK_IMG[r.category] || "gifts"}.png`;
        img.onerror = () => { img.onerror = null; img.src = `../../Share/${FALLBACK_IMG[r.category] || "gifts"}.png`; };
        media.appendChild(img);
        if (r.bestMatch) media.appendChild(el("span", "best-badge", "Best Match"));
        if (r.matchScore != null) {
            const score = el("span", "score-badge");
            score.innerHTML = `<strong></strong><small>AI match</small>`;
            score.querySelector("strong").textContent = r.matchScore + "%";
            media.appendChild(score);
        }
        art.appendChild(media);

        const body = el("div", "gift-body");
        const meta = el("p", "gift-meta");
        meta.append(el("span", null, r.category), el("span", "sep", "·"), el("span", null, r.shopName));
        body.appendChild(meta);
        body.appendChild(el("h3", null, r.name));

        const priceRow = el("div", "gift-price");
        priceRow.appendChild(el("strong", null, money(r.price)));
        if (r.originalPrice) priceRow.appendChild(el("s", null, money(r.originalPrice)));
        const avail = el("span", "avail " + (r.available ? (r.stockLeft <= 5 ? "low" : "ok") : "out"), r.availability);
        priceRow.appendChild(avail);
        body.appendChild(priceRow);

        const why = el("div", "gift-why");
        why.appendChild(el("h4", null, "Why we picked this for you"));
        why.appendChild(el("p", null, r.reason));
        if ((r.matchedPreferences || []).length) {
            const tags = el("ul", "match-tags");
            r.matchedPreferences.forEach(t => tags.appendChild(el("li", null, t)));
            why.appendChild(tags);
        }
        body.appendChild(why);
        if (!r.withinBudget && r.available) body.appendChild(el("p", "price-note", "The price changed and is now above your budget."));

        const actions = el("div", "gift-card-actions");
        const view = el("a", "gift-btn ghost small", "View Details");
        view.href = "customer-product-details.html?id=" + encodeURIComponent(r.productId);
        const add = el("button", "gift-btn primary small");
        add.type = "button";
        add.innerHTML = '<i class="fa-solid fa-cart-plus" aria-hidden="true"></i> <span></span>';
        add.querySelector("span").textContent = r.available ? "Add to Cart" : "Out of Stock";
        add.disabled = !r.available;
        const heart = el("button", "gift-heart");
        heart.type = "button";
        const paintHeart = () => {
            const saved = inWishlist(r.productId);
            heart.innerHTML = saved ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
            heart.setAttribute("aria-pressed", String(saved));
            heart.setAttribute("aria-label", saved ? "Remove from wishlist" : "Add to wishlist");
            heart.classList.toggle("on", saved);
        };
        paintHeart();
        const feedback = el("p", "card-feedback");
        feedback.setAttribute("role", "status");

        add.addEventListener("click", () => {
            if (!EventBoxAuth.customerLoggedIn()) { location.href = "customer-login.html"; return; }
            add.disabled = true;
            const result = window.EventBoxTransactions ? EventBoxTransactions.addToCart(cartItem(r)) : { ok: false };
            add.disabled = false;
            feedback.textContent = result.ok ? "Added to your cart." : (result.message || "This gift could not be added to your cart.");
            feedback.className = "card-feedback " + (result.ok ? "ok" : "err");
        });
        heart.addEventListener("click", () => {
            let list = EventBoxAuth.getWishlist(customer.id);
            if (list.some(x => String(x.id) === String(r.productId))) list = list.filter(x => String(x.id) !== String(r.productId));
            else list.push(cartItem(r));
            EventBoxAuth.saveWishlist(customer.id, list);
            paintHeart();
        });

        actions.append(view, add, heart);
        body.append(actions, feedback);
        art.appendChild(body);
        return art;
    }

    function render(result) {
        current = result;
        const p = result.preferences;
        const ai = result.source === "AI";
        $("sourceLabel").innerHTML = ai
            ? '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> AI Gift Recommendations'
            : '<i class="fa-solid fa-filter" aria-hidden="true"></i> Catalogue matches (not AI)';
        $("sourceLabel").classList.toggle("non-ai", !ai);
        $("headOccasion").textContent = p.occasion.toLowerCase();
        $("resultSummary").textContent = result.summary;
        $("resultNotice").hidden = !result.notice;
        $("resultNotice").textContent = result.notice || "";
        $("factOccasion").textContent = p.occasion;
        $("factBudget").textContent = "Up to " + money(p.budget);
        $("factFor").textContent = `${p.relationship}, ${p.recipientAge}`;
        $("factCount").textContent = String(result.recommendations.length);
        $("factInterests").textContent = "Interests: " + p.interests.join(", ") + (p.categories.length ? " · Categories: " + p.categories.join(", ") : "");

        const grid = $("giftResults");
        grid.innerHTML = "";
        const list = [...result.recommendations].sort((a, b) => (b.bestMatch - a.bestMatch) || ((b.matchScore ?? -1) - (a.matchScore ?? -1)));
        list.forEach(r => grid.appendChild(card(r)));
        $("resultsEmpty").hidden = list.length > 0;
        if (!list.length) $("resultsEmptyText").textContent = result.summary || "Try a higher budget, other categories or fewer interests.";
        document.title = "Lamma | AI Gift Recommendations";
        showState("content");
    }

    /* ---------- loading overlay for "Generate New Recommendations" ---------- */
    let timer = null;
    function setLoading(on) {
        const overlay = $("giftLoading"), text = $("loadingText"), steps = overlay.querySelectorAll("[data-step]");
        overlay.hidden = !on;
        clearInterval(timer);
        if (!on) return;
        const messages = ["Understanding your preferences…", "Finding gifts within your budget…", "Selecting the best matches for you…"];
        let i = 0;
        const show = () => { text.textContent = messages[i]; steps.forEach(s => { s.classList.toggle("done", Number(s.dataset.step) < i); s.classList.toggle("active", Number(s.dataset.step) === i); }); };
        show();
        timer = setInterval(() => { if (i < 2) { i++; show(); } }, 4500);
    }

    $("regenerateBtn").addEventListener("click", async () => {
        if (!current) return;
        const p = current.preferences;
        setLoading(true);
        const OCC = ["Birthday", "Graduation", "Wedding", "Anniversary", "Engagement", "Mother's Day", "Congratulations", "Thank You"];
        const REL = ["Friend", "Mother", "Father", "Sister", "Brother", "Partner", "Colleague"];
        const res = await EventBoxGiftAI.recommend({
            occasion: OCC.includes(p.occasion) ? p.occasion : "Other", occasionOther: p.occasion,
            budget: p.budget, recipientAge: p.recipientAge,
            relationship: REL.includes(p.relationship) ? p.relationship : "Other", relationshipOther: p.relationship,
            interests: p.interests, categories: p.categories, notes: p.notes });
        setLoading(false);
        if (res.ok && res.result) { history.replaceState(null, "", "?id=" + encodeURIComponent(res.result.id)); render(res.result); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else if (res.status === 401) location.href = "customer-login.html";
        else alert(res.message || "We couldn't generate new recommendations. Please try again.");
    });
    $("resultsBackBtn").addEventListener("click", () => { location.href = "customer-budget-preferences.html?edit=1"; });

    (async function load() {
        showState("loading");
        const id = new URLSearchParams(location.search).get("id");
        const res = await EventBoxGiftAI.latest(id);
        if (res.ok && res.result) { render(res.result); return; }
        if (res.status === 401) { location.href = "customer-login.html"; return; }
        if (res.status === 404) {
            $("resultsErrorTitle").textContent = "No recommendations yet";
            showState("error", "Tell us about the occasion and the person, and we'll pick gifts for you.");
            return;
        }
        showState("error", res.message);
    })();
});
