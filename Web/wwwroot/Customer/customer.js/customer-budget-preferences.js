/* Lamma - AI gift recommendation form.
   Preferences are validated here for quick feedback and again on the server, which is the only place that talks to Ollama. */
document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    const form = $("giftPreferencesForm");
    if (!form || !window.EventBoxGiftAI) return;

    if (!window.EventBoxAuth || !EventBoxAuth.customerLoggedIn()) {
        try { EventBoxAuth.write("eb.pendingShopping", { kind: "page", returnUrl: location.pathname + location.search }); } catch (_) {}
        location.href = "customer-login.html";
        return;
    }
    const customer = EventBoxAuth.current();
    const draftKey = EventBoxGiftAI.PREFS_KEY + "." + customer.id;

    const SUGGESTED_INTERESTS = ["Flowers", "Chocolate", "Sweets & cakes", "Reading", "Coffee", "Fashion", "Beauty & self-care",
        "Home decor", "Art", "Music", "Sports", "Travel", "Cooking", "Gaming", "Technology", "Plants", "Jewelry", "Kids & toys"];

    const state = { occasion: "", interests: new Set(), categories: new Set() };

    function chip(group, label, pressed, onToggle, radio) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = label;
        b.dataset.value = label;
        b.setAttribute(radio ? "aria-checked" : "aria-pressed", String(!!pressed));
        if (radio) b.setAttribute("role", "radio");
        b.addEventListener("click", () => onToggle(b));
        group.appendChild(b);
        return b;
    }

    function setOccasion(value) {
        state.occasion = value;
        $("occasionChips").querySelectorAll(".chip").forEach(c => c.setAttribute("aria-checked", String(c.dataset.value === value)));
        $("occasionOther").hidden = value !== "Other";
        clearError("occasion");
        saveDraft();
    }

    function toggleIn(set, button) {
        const v = button.dataset.value;
        if (set.has(v)) set.delete(v); else set.add(v);
        button.setAttribute("aria-pressed", String(set.has(v)));
        clearError("interests");
        saveDraft();
    }

    function renderInterests() {
        const group = $("interestChips");
        group.innerHTML = "";
        const all = [...new Set([...SUGGESTED_INTERESTS, ...state.interests])];
        all.forEach(i => chip(group, i, state.interests.has(i), b => toggleIn(state.interests, b)));
    }

    function addCustomInterest() {
        const input = $("customInterest");
        const value = input.value.replace(/[<>{}]/g, "").trim().slice(0, 40);
        if (!value) return;
        if (state.interests.size >= 12) { showError("interests", "You can choose up to 12 interests."); return; }
        const existing = [...state.interests, ...SUGGESTED_INTERESTS].find(i => i.toLowerCase() === value.toLowerCase());
        state.interests.add(existing || value);
        input.value = "";
        renderInterests();
        clearError("interests");
        saveDraft();
    }

    function showError(field, message) {
        const el = form.querySelector(`.field-error[data-for="${field}"]`);
        if (el) el.textContent = message;
    }
    function clearError(field) { showError(field, ""); }

    function collect() {
        return {
            occasion: state.occasion,
            occasionOther: $("occasionOther").value.trim(),
            budget: $("budget").value === "" ? null : Number($("budget").value),
            recipientAge: $("recipientAge").value === "" ? null : Number($("recipientAge").value),
            relationship: $("relationship").value,
            relationshipOther: $("relationshipOther").value.trim(),
            interests: [...state.interests],
            categories: [...state.categories],
            notes: $("notes").value.trim()
        };
    }

    function validate(p) {
        let first = null;
        const fail = (field, msg, el) => { showError(field, msg); first = first || el; };
        ["occasion", "budget", "recipientAge", "relationship", "interests"].forEach(clearError);
        if (!p.occasion) fail("occasion", "Choose the occasion.", $("occasionChips"));
        else if (p.occasion === "Other" && p.occasionOther.length < 2) fail("occasion", "Describe the occasion.", $("occasionOther"));
        if (!Number.isFinite(p.budget) || p.budget < 1 || p.budget > 5000) fail("budget", "Enter a budget between 1 and 5000 JD.", $("budget"));
        if (!Number.isInteger(p.recipientAge) || p.recipientAge < 1 || p.recipientAge > 110) fail("recipientAge", "Enter an age from 1 to 110.", $("recipientAge"));
        if (!p.relationship) fail("relationship", "Choose your relationship.", $("relationship"));
        else if (p.relationship === "Other" && p.relationshipOther.length < 2) fail("relationship", "Describe your relationship.", $("relationshipOther"));
        if (p.interests.length === 0) fail("interests", "Pick at least one interest or hobby.", $("interestChips"));
        if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); if (first.focus) first.focus({ preventScroll: true }); }
        return !first;
    }

    function saveDraft() { try { sessionStorage.setItem(draftKey, JSON.stringify(collect())); } catch (_) {} }

    function applyPrefs(p) {
        if (!p) return;
        const occasions = [...$("occasionChips").querySelectorAll(".chip")].map(c => c.dataset.value);
        if (p.occasion && occasions.includes(p.occasion)) { setOccasion(p.occasion); $("occasionOther").value = p.occasionOther || ""; }
        else if (p.occasion) { setOccasion("Other"); $("occasionOther").value = p.occasionOther || p.occasion; }
        if (p.budget != null) $("budget").value = p.budget;
        if (p.recipientAge != null) $("recipientAge").value = p.recipientAge;
        const rels = [...$("relationship").options].map(o => o.value);
        if (p.relationship && rels.includes(p.relationship)) { $("relationship").value = p.relationship; $("relationshipOther").value = p.relationshipOther || ""; }
        else if (p.relationship) { $("relationship").value = "Other"; $("relationshipOther").value = p.relationshipOther || p.relationship; }
        $("relationshipOther").hidden = $("relationship").value !== "Other";
        state.interests = new Set(p.interests || []);
        renderInterests();
        state.categories = new Set(p.categories || []);
        $("categoryChips").querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(state.categories.has(c.dataset.value))));
        $("notes").value = p.notes || "";
        $("notesCount").textContent = $("notes").value.length;
    }

    /* ---------- loading overlay ---------- */
    let loadingTimer = null;
    function setLoading(on) {
        const overlay = $("giftLoading"), text = $("loadingText"), steps = overlay.querySelectorAll("[data-step]");
        overlay.hidden = !on;
        $("findGiftBtn").disabled = on;
        clearInterval(loadingTimer);
        if (!on) return;
        const messages = ["Understanding your preferences…", "Finding gifts within your budget…", "Selecting the best matches for you…"];
        let i = 0;
        const show = () => { text.textContent = messages[i]; steps.forEach(s => s.classList.toggle("done", Number(s.dataset.step) < i)); steps.forEach(s => s.classList.toggle("active", Number(s.dataset.step) === i)); };
        show();
        loadingTimer = setInterval(() => { if (i < messages.length - 1) { i++; show(); } }, 4500);
    }

    /* ---------- events ---------- */
    $("addInterestBtn").addEventListener("click", addCustomInterest);
    $("customInterest").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addCustomInterest(); } });
    $("relationship").addEventListener("change", () => { $("relationshipOther").hidden = $("relationship").value !== "Other"; clearError("relationship"); saveDraft(); });
    ["budget", "recipientAge", "occasionOther", "relationshipOther", "notes"].forEach(id => $(id).addEventListener("input", () => { clearError(id); saveDraft(); }));
    $("notes").addEventListener("input", () => { $("notesCount").textContent = $("notes").value.length; });
    $("backBtn").addEventListener("click", () => { location.href = "customer-ai-recommendation.html"; });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        $("formError").hidden = true;
        const prefs = collect();
        if (!validate(prefs)) return;
        saveDraft();
        setLoading(true);
        const res = await EventBoxGiftAI.recommend(prefs);
        if (res.ok && res.result) {
            location.href = "customer-ai-suggestions.html?id=" + encodeURIComponent(res.result.id);
            return;
        }
        setLoading(false);
        if (res.status === 401) { location.href = "customer-login.html"; return; }
        $("formError").textContent = res.message || "We couldn't get recommendations right now. Please try again.";
        $("formError").hidden = false;
    });

    /* ---------- start ---------- */
    (async function init() {
        const opts = await EventBoxGiftAI.options();
        const occasions = opts.occasions || ["Birthday", "Graduation", "Wedding", "Anniversary", "Engagement", "Mother's Day", "Congratulations", "Thank You", "Other"];
        const relationships = opts.relationships || ["Friend", "Mother", "Father", "Sister", "Brother", "Partner", "Colleague", "Other"];
        occasions.forEach(o => chip($("occasionChips"), o, false, b => setOccasion(b.dataset.value), true));
        relationships.forEach(r => { const o = document.createElement("option"); o.value = r; o.textContent = r; $("relationship").appendChild(o); });
        (opts.categories || []).forEach(c => chip($("categoryChips"), c, false, b => { toggleIn(state.categories, b); }));
        if (!(opts.categories || []).length) $("categoryChips").closest(".gift-step").hidden = true;
        renderInterests();

        const status = $("aiStatus");
        if (opts.ok === false && !opts.ai) { status.classList.add("warn"); $("aiStatusText").textContent = "We couldn't check the AI assistant. You can still try."; }
        else if (opts.ai && opts.ai.ok) { status.classList.add("ok"); $("aiStatusText").textContent = "AI assistant ready"; }
        else { status.classList.add("warn"); $("aiStatusText").textContent = "The AI assistant is offline right now. You'll get catalogue matches (not AI) instead."; }

        let draft = null;
        try { draft = JSON.parse(sessionStorage.getItem(draftKey)); } catch (_) {}
        if (!draft && new URLSearchParams(location.search).has("edit")) {
            const last = await EventBoxGiftAI.latest();
            if (last.ok && last.result) draft = last.result.preferences;
        }
        const params=new URLSearchParams(location.search);if(params.get('source')==='recipient'||params.get('source')==='reminder'){try{const reminderContext=JSON.parse(localStorage.getItem('giftReminderContext')||'null');const recipientContext=JSON.parse(localStorage.getItem('giftRecipientContext')||'null');const context=params.get('source')==='reminder'?reminderContext:recipientContext;const records=EventBoxAuth.read('customerRecipients',[])||[];const recipient=records.find(r=>EventBoxCustomerRecords.owns(r,customer)&&String(r.id)===String(params.get('recipientId')||context?.recipientId));if(recipient){let age=recipient.age;if(recipient.birthday){const birth=new Date(recipient.birthday+'T00:00:00'),now=new Date();age=now.getFullYear()-birth.getFullYear();if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--}draft={...(draft||{}),recipientAge:age,relationship:recipient.relationship,interests:Array.isArray(recipient.interests)?recipient.interests:String(recipient.interests||'').split(',').map(x=>x.trim()).filter(Boolean),notes:recipient.notes||''};if(params.get('source')==='reminder'&&context){draft.occasion=context.occasion;draft.budget=context.budget;draft.notes=[draft.notes,context.occasionDate?'Occasion date: '+context.occasionDate:''].filter(Boolean).join(' · ')}}}catch(_){} }
        applyPrefs(draft);
    })();
});
