/* Élora - AI gift recommendation results.
   Everything shown comes from the server: the saved run plus the current product rows (price, stock, image, shop). */
document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    if (!window.EventBoxGiftAI) return;

    if (!window.EventBoxAuth || !EventBoxAuth.customerLoggedIn()) {
        try { EventBoxAuth.write("eb.pendingShopping", { kind: "page", returnUrl: ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) + location.search }); } catch (_) {}
        location.href = "customer-login.html";
        return;
    }
    const customer = EventBoxAuth.current();
    let current = null;
    let generating=false;

    const locale=localStorage.getItem("eb-lang")==="ar"?"ar-JO":"en-JO"; const tr=(en,ar)=>locale==="ar-JO"?ar:en; const money = n => new Intl.NumberFormat(locale,{style:"currency",currency:"JOD",maximumFractionDigits:2}).format(Number(n));
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const FALLBACK_IMG = { Gifts: "gifts", Flowers: "flowers", Cakes: "cakes" };
    /* Display names only: canonical values (sent back to the server) stay English. Custom values are shown as typed. */
    const AR = {"Birthday":"عيد الميلاد","Graduation":"التخرج","Wedding":"الزفاف","Anniversary":"الذكرى السنوية","Engagement":"الخطوبة","Mother's Day":"عيد الأم","Congratulations":"التهنئة","Thank You":"الشكر","Just Because":"بدون مناسبة",
        "Friend":"صديق","Mother":"الأم","Father":"الأب","Sister":"الأخت","Brother":"الأخ","Partner":"الشريك","Colleague":"زميل","Not Sure":"غير متأكد",
        "Under 12":"أقل من ١٢","12–17":"١٢–١٧","18–25":"١٨–٢٥","26–35":"٢٦–٣٥","36–50":"٣٦–٥٠","51+":"٥١ فأكثر",
        "Flowers":"الزهور","Chocolate":"الشوكولاتة","Sweets & cakes":"الحلويات والكيك","Reading":"القراءة","Coffee":"القهوة","Fashion":"الأزياء","Beauty & self-care":"الجمال والعناية","Home decor":"ديكور المنزل","Art":"الفن","Music":"الموسيقى","Sports":"الرياضة","Travel":"السفر","Cooking":"الطبخ","Gaming":"الألعاب الإلكترونية","Technology":"التكنولوجيا","Plants":"النباتات","Jewelry":"المجوهرات","Kids & toys":"ألعاب الأطفال",
        "Cakes":"الكيك","Gifts":"الهدايا","Within budget":"ضمن الميزانية"};
    const EN = Object.fromEntries(Object.entries(AR).map(([k, v]) => [v, k])); EN["الورد"] = EN["الزهور"]; EN["المكسرات"] = "Nuts"; EN["الألبان"] = "Dairy"; EN["الغلوتين"] = "Gluten"; EN["بوكس هدايا"] = "Gift box";
    const name = v => v == null ? "" : tr(EN[v] || String(v), AR[v] || String(v));
    const joinNames = (values, sep) => (values || []).map(name).join(sep || tr(", ", "، "));
    const num = n => new Intl.NumberFormat(locale).format(Number(n));

    function showState(which, message) {
        $("resultsLoading").hidden = which !== "loading";
        $("resultsError").hidden = which !== "error";
        $("resultsContent").hidden = which !== "content";
        if (which === "error") $("resultsErrorText").textContent = message || "";
    }

    function inWishlist(id) { return EventBoxAuth.getWishlist(customer.id).some(x => String(x.id) === String(id)); }

    function cartItem(r) {
        return { giftRunId:current.id, id: r.productId, productSourceKey: "shopProducts", name: r.name, category: r.category, price: Number(r.price),
                 image: r.imageUrl || "", quantity: 1, variantId: null, options: {}, providerName: r.shopName };
    }

    function card(r) {
        const art = el("article", "gift-card" + (r.bestMatch ? " best" : "") + (r.available ? "" : " unavailable"));
        art.dataset.productId = r.productId;

        const media = el("a", "gift-media");
        media.href = "customer-product-details.html?id=" + encodeURIComponent(r.productId)+"&giftRun="+encodeURIComponent(current.id);
        media.setAttribute("aria-label", tr("View details of ", "عرض تفاصيل ") + r.name);
        const img = el("img");
        img.alt = r.name;
        img.loading = "lazy";
        img.src = r.imageUrl || `../../Share/${FALLBACK_IMG[r.category] || "gifts"}.png`;
        img.onerror = () => { img.onerror = null; img.src = `../../Share/${FALLBACK_IMG[r.category] || "gifts"}.png`; };
        media.appendChild(img);
        if (r.bestMatch) media.appendChild(el("span", "best-badge", tr("Best Match", "أفضل تطابق")));
        if (r.matchLabel) {
            const score = el("span", "score-badge");
            score.innerHTML = `<strong></strong>`;
            score.querySelector("strong").textContent = r.matchLabel;
            media.appendChild(score);
        }
        art.appendChild(media);

        const body = el("div", "gift-body");
        const meta = el("p", "gift-meta");
        meta.append(el("span", null, name(r.category)), el("span", "sep", "·"), el("span", null, r.shopName));
        body.appendChild(meta);
        body.appendChild(el("h3", null, r.name));

        const priceRow = el("div", "gift-price");
        priceRow.appendChild(el("strong", null, money(r.price)));
        if (r.originalPrice) priceRow.appendChild(el("s", null, money(r.originalPrice)));
        const avail = el("span", "avail " + (r.available ? (r.stockLeft <= 5 ? "low" : "ok") : "out"),
            !r.available ? tr("Out of Stock", "غير متوفر") : r.stockLeft <= 5 ? tr(`Only ${r.stockLeft} left`, `متبقٍ ${num(r.stockLeft)} فقط`) : tr("In Stock", "متوفر"));
        priceRow.appendChild(avail);
        body.appendChild(priceRow);

        const why = el("div", "gift-why");
        why.appendChild(el("h4", null, tr("Why we picked this for you", "سبب اختيار المنتج")));
        why.appendChild(el("p", null, r.reason));
        if ((r.matchedPreferences || []).length) {
            const tags = el("ul", "match-tags");
            r.matchedPreferences.forEach(t => tags.appendChild(el("li", null, name(t))));
            why.appendChild(tags);
        }
        body.appendChild(why);
        if (!r.withinBudget && r.available) body.appendChild(el("p", "price-note", tr("The price changed and is now above your budget.", "تغيّر السعر وأصبح أعلى من ميزانيتك.")));

        const actions = el("div", "gift-card-actions");
        const view = el("a", "gift-btn ghost small", tr("View Details", "عرض التفاصيل"));
        view.href = media.href;
        const add = el("button", "gift-btn primary small");
        add.type = "button";
        add.innerHTML = '<i class="fa-solid fa-cart-plus" aria-hidden="true"></i> <span></span>';
        add.querySelector("span").textContent = r.available ? (r.requiresVariant ? tr("Choose options", "اختيار الخيارات") : tr("Add to Cart", "إضافة إلى السلة")) : tr("Out of Stock", "غير متوفر");
        add.disabled = !r.available || !r.withinBudget;
        const heart = el("button", "gift-heart");
        heart.type = "button";
        const paintHeart = () => {
            const saved = inWishlist(r.productId);
            heart.innerHTML = saved ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
            heart.setAttribute("aria-pressed", String(saved));
            heart.setAttribute("aria-label", saved ? tr("Remove from wishlist", "إزالة من المفضلة") : tr("Add to wishlist", "إضافة إلى المفضلة"));
            heart.classList.toggle("on", saved);
        };
        paintHeart();
        const feedback = el("p", "card-feedback");
        feedback.setAttribute("role", "status");

        add.addEventListener("click", async () => {
            if (!EventBoxAuth.customerLoggedIn()) { location.href = "customer-login.html"; return; }
            if(r.requiresVariant){location.href=view.href;return;}
            if(add.disabled)return;
            add.disabled = true;
            let result;
            try {if(window.EloraCommerce){await window.EloraCommerce.add(cartItem(r),{confirm:false});result={ok:true};}else result={ok:false,message:tr("Your cart is unavailable. Please open product details.","السلة غير متاحة. يرجى فتح تفاصيل المنتج.")};}
            catch(error){result={ok:false,message:error.message};}
            finally{add.disabled=false;}
            feedback.textContent = result.ok ? tr("Added to your cart.", "تمت الإضافة إلى السلة.") : (result.message || tr("This gift could not be added to your cart.", "تعذرت إضافة هذه الهدية إلى السلة."));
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
        try{sessionStorage.setItem(EventBoxGiftAI.PREFS_KEY+"."+customer.id,JSON.stringify(p));}catch(_){}
        document.querySelectorAll('a[href*="?edit=1"]').forEach(a=>a.href="customer-budget-preferences.html?edit=1&run="+encodeURIComponent(result.id));
        const ai = result.source === "AI";
        $("sourceLabel").innerHTML = ai
            ? '<i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> ' + tr("AI Gift Recommendations", "اقتراحات الهدايا بالذكاء الاصطناعي")
            : '<i class="fa-solid fa-filter" aria-hidden="true"></i> ' + tr("Catalogue matches (not AI)", "مطابقات الكتالوج (ليست ذكاء اصطناعي)");
        $("sourceLabel").classList.toggle("non-ai", !ai);
        const heading = $("headOccasion").parentElement;
        heading.textContent = "";
        if (locale === "ar-JO") heading.append("هدايا مختارة لمناسبة ", Object.assign(el("span", null, name(p.occasion)), { id: "headOccasion" }));
        else heading.append("Gifts picked for your ", Object.assign(el("span", null, AR[p.occasion] ? p.occasion.toLowerCase() : p.occasion), { id: "headOccasion" }));
        $("resultSummary").textContent = result.summary;
        $("resultNotice").hidden = !result.notice;
        $("resultNotice").textContent = result.notice || "";
        $("factOccasion").textContent = name(p.occasion);
        $("factBudget").textContent = tr("Up to ", "حتى ") + money(p.budget);
        const age = p.recipientAge != null ? tr(`${p.recipientAge} years`, `${num(p.recipientAge)} سنة`) : name(p.ageGroup || "Not Sure");
        $("factFor").textContent = `${name(p.relationship)} · ${age}`;
        $("factCount").textContent = num(result.recommendations.length);
        $("factInterests").textContent = tr("Interests: ", "الاهتمامات: ") + joinNames(p.interests) + (p.categories.length ? tr(" · Categories: ", " · الفئات: ") + joinNames(p.categories) : "")
            + ((p.exclusions || []).length ? tr(" · Excluded: ", " · مستثنى: ") + joinNames(p.exclusions) : "");

        const grid = $("giftResults");
        grid.innerHTML = "";
        const list = result.recommendations;
        list.forEach(r => grid.appendChild(card(r)));
        $("resultsEmpty").hidden = list.length > 0;
        if (!list.length) $("resultsEmptyText").textContent = result.summary || tr("Try a higher budget, other categories or fewer interests.", "جرّب ميزانية أعلى أو فئات أخرى أو اهتمامات أقل.");
        document.title = tr("Élora | Gift Recommendations", "إيلورا | اقتراحات الهدايا");
        showState("content");
    }

    /* ---------- loading overlay for "Generate New Recommendations" ---------- */
    let timer = null;
    function setLoading(on) {
        const overlay = $("giftLoading"), text = $("loadingText"), steps = overlay.querySelectorAll("[data-step]");
        overlay.hidden = !on;
        clearInterval(timer);
        if (!on) return;
        text.textContent=tr("Preparing your recommendations…","جارٍ تحضير اقتراحاتك…");steps.forEach(s=>s.hidden=true);
    }

    $("regenerateBtn").addEventListener("click", async () => {
        if (!current || generating) return;
        generating=true;$("regenerateBtn").disabled=true;
        const p = current.preferences;
        setLoading(true);
        const OCC = ["Birthday", "Graduation", "Wedding", "Anniversary", "Engagement", "Mother's Day", "Congratulations", "Thank You", "Just Because"];
        const REL = ["Friend", "Mother", "Father", "Sister", "Brother", "Partner", "Colleague"];
        let res;
        try {res = await EventBoxGiftAI.recommend({
            occasion: OCC.includes(p.occasion) ? p.occasion : "Other", occasionOther: p.occasion,
            budget: p.budget, recipientAge: p.recipientAge, ageGroup:p.ageGroup, exclusions:p.exclusions, restrictCategories:p.restrictCategories, previousRunId:current.id,
            relationship: REL.includes(p.relationship) ? p.relationship : "Other", relationshipOther: p.relationship,
            interests: p.interests, categories: p.categories, notes: p.notes, language:localStorage.getItem("eb-lang")==="ar"?"ar":"en" });}
        catch(_){res={ok:false,message:tr("We could not reach Élora. Please try again.","تعذر الوصول إلى إيلورا. يرجى المحاولة مرة أخرى.")};}
        finally{generating=false;$("regenerateBtn").disabled=false;}
        setLoading(false);
        if (res.ok && res.result) { history.replaceState(null, "", "?id=" + encodeURIComponent(res.result.id)); render(res.result); window.scrollTo({ top: 0, behavior: "smooth" }); }
        else if (res.status === 401) location.href = "customer-login.html";
        else {$("resultNotice").hidden=false;$("resultNotice").textContent=res.message || tr("We could not generate recommendations. Please try again.","تعذر إنشاء الاقتراحات. يرجى المحاولة مرة أخرى.");}
    });
    $("resultsBackBtn").addEventListener("click", () => { location.href = "customer-budget-preferences.html?edit=1"; });

    (async function load() {
        showState("loading");
        const id = new URLSearchParams(location.search).get("id");
        const res = await EventBoxGiftAI.latest(id);
        if (res.ok && res.result) { render(res.result); return; }
        if (res.status === 401) { location.href = "customer-login.html"; return; }
        if (res.status === 404) {
            $("resultsErrorTitle").textContent = tr("No recommendations yet", "لا توجد اقتراحات بعد");
            showState("error", tr("Tell us about the occasion and the person, and we'll pick gifts for you.", "أخبرنا عن المناسبة والشخص، وسنختار لك الهدايا."));
            return;
        }
        $("resultsErrorTitle").textContent = tr("We couldn't load your recommendations", "تعذر تحميل اقتراحاتك");
        showState("error", res.message);
    })();
});
