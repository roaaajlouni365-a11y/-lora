/* Élora - AI gift recommendation form.
   Preferences are validated here for quick feedback and again on the server, which is the only place that talks to Ollama. */
document.addEventListener("DOMContentLoaded", function () {
    const $ = id => document.getElementById(id);
    const form = $("giftPreferencesForm");
    if (!form || !window.EventBoxGiftAI) return;

    if (!window.EventBoxAuth || !EventBoxAuth.customerLoggedIn()) {
        try { EventBoxAuth.write("eb.pendingShopping", { kind: "page", returnUrl: ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) + location.search }); } catch (_) {}
        location.href = "customer-login.html";
        return;
    }
    const customer = EventBoxAuth.current();
    const draftKey = EventBoxGiftAI.PREFS_KEY + "." + customer.id;

    const SUGGESTED_INTERESTS = ["Flowers", "Chocolate", "Sweets & cakes", "Reading", "Coffee", "Fashion", "Beauty & self-care",
        "Home decor", "Art", "Music", "Sports", "Travel", "Cooking", "Gaming", "Technology", "Plants", "Jewelry", "Kids & toys", "Not Sure"];

    const state = { occasion: "", interests: new Set(), categories: new Set() };
    const isAr = () => localStorage.getItem("eb-lang") === "ar";
    const t = (en, ar) => isAr() ? ar : en;

    function chip(group, label, pressed, onToggle, radio) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = label;
        b.dataset.value = label;
        b.setAttribute(radio ? "aria-checked" : "aria-pressed", String(!!pressed));
        if (radio) b.setAttribute("role", "radio");
        b.addEventListener("keydown",e=>{if(!["ArrowRight","ArrowLeft","ArrowDown","ArrowUp"].includes(e.key))return;e.preventDefault();const buttons=[...group.querySelectorAll("button")];const next=buttons[(buttons.indexOf(b)+(["ArrowRight","ArrowDown"].includes(e.key)?1:buttons.length-1))%buttons.length];next.focus();if(radio)next.click();});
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
        if(set===state.categories)$("categoryChips").querySelector('[data-value="Surprise Me"]')?.setAttribute("aria-pressed","false");
        if (set.has(v)) set.delete(v); else {if(set===state.interests&&set.size>=12){showError("interests",t("You can choose up to 12 interests.","يمكنك اختيار ١٢ اهتمامًا كحد أقصى."));return;}set.add(v);}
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
        if (state.interests.size >= 12) { showError("interests", t("You can choose up to 12 interests.", "يمكنك اختيار ١٢ اهتمامًا كحد أقصى.")); return; }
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
            ageGroup: $("ageGroup").value,
            occasionOther: $("occasionOther").value.trim(),
            budget: $("budget").value === "" ? null : Number($("budget").value),
            recipientAge: $("recipientAge").value === "" ? null : Number($("recipientAge").value),
            relationship: $("relationship").value,
            relationshipOther: $("relationshipOther").value.trim(),
            interests: [...state.interests],
            categories: [...state.categories].filter(x=>x!=="Surprise Me"),
            notes: $("notes").value.trim(), exclusions:$("exclusions").value.split(/[,،]/).map(x=>x.trim()).filter(Boolean), restrictCategories:$("restrictCategories").checked
        };
    }

    function validate(p, only = null) {
        let first = null;
        const fail = (field, msg, el) => { if(only && !only.includes(field))return; showError(field, msg); first = first || el; };
        ["occasion", "budget", "recipientAge", "relationship", "interests"].forEach(clearError);
        if (!p.occasion) fail("occasion", "Choose the occasion.", $("occasionChips"));
        else if (p.occasion === "Other" && p.occasionOther.length < 2) fail("occasion", "Describe the occasion.", $("occasionOther"));
        if (!Number.isFinite(p.budget) || p.budget < 1 || p.budget > 5000) fail("budget", "Enter a budget between 1 and 5000 JOD.", $("budget"));
        if (p.recipientAge !== null && (!Number.isInteger(p.recipientAge) || p.recipientAge < 1 || p.recipientAge > 110)) fail("recipientAge", t("Enter an age from 1 to 110.", "أدخل عمرًا من ١ إلى ١١٠."), $("recipientAge"));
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
        $("ageGroup").value = p.ageGroup || "Not Sure";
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
        $("notes").value = p.notes || ""; $("exclusions").value=(p.exclusions||[]).join(", ");$("restrictCategories").checked=!!p.restrictCategories;
        $("notesCount").textContent = $("notes").value.length;
    }

    /* ---------- loading overlay ---------- */
    let loadingTimer = null;
    let submitting = false;
    function setLoading(on) {
        const overlay = $("giftLoading"), text = $("loadingText"), steps = overlay.querySelectorAll("[data-step]");
        overlay.hidden = !on;
        $("findGiftBtn").disabled = on;
        clearInterval(loadingTimer);
        if (!on) return;
        text.textContent = "Preparing your recommendations…"; steps.forEach(s=>s.hidden=true);
    }

    /* Four real form steps; hidden fields retain their values. */
    let step=0;
    const fields=[...form.querySelectorAll('fieldset')];
    const budgetField=$('budget').closest('label');
    const budgetStep=document.createElement('fieldset');budgetStep.className='gift-step';budgetStep.innerHTML='<legend><span>3</span> Budget</legend><div id="quickBudgets" class="chip-group"></div>';
    fields[1].after(budgetStep);budgetStep.append(budgetField);
    fields[1].querySelector('legend').textContent='2 Recipient';
    const preferences=fields[2];preferences.querySelector('legend').textContent='4 Preferences';preferences.append(fields[3],fields[4]);
    const panels=[fields[0],fields[1],budgetStep,preferences];
    [10,20,30,50,100].forEach(n=>chip($('quickBudgets'),n+' JOD',false,()=>{$('budget').value=n;saveDraft();}));
    function paintStep(){panels.forEach((p,i)=>p.hidden=i!==step);document.querySelectorAll('.gift-progress span').forEach((p,i)=>{if(i===step)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current');});panels[step].setAttribute('tabindex','-1');panels[step].focus({preventScroll:true});$('continueGiftBtn').hidden=step===3;$('findGiftBtn').hidden=step!==3;}
    function validStep(){const p=collect();const keys=step===0?['occasion']:step===1?['relationship','recipientAge']:step===2?['budget']:['interests'];validate(p,keys);return !keys.some(k=>form.querySelector('.field-error[data-for="'+k+'"]').textContent);}
    $('continueGiftBtn').addEventListener('click',()=>{if(validStep()){step++;paintStep();}});paintStep();

    /* ---------- "describe it in your own words" (Arabic, Jordanian dialect, English or mixed) ----------
       The server reads the text (rules + AI) and returns suggested values. Only empty fields are filled; a value the
       customer already chose is kept and the difference is shown. Exclusions are only ever added, never removed. */
    const ask = document.createElement("div");
    ask.className = "gift-describe";
    ask.innerHTML = '<label class="gift-field" for="giftRequestText"><span></span></label>' +
        '<textarea id="giftRequestText" class="gift-input" rows="2" maxlength="500" dir="auto"></textarea>' +
        '<div class="gift-describe-actions"><button type="button" id="interpretBtn" class="gift-btn ghost"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> <span></span></button>' +
        '<small class="counter"><span id="requestCount">0</span>/500</small></div>' +
        '<div id="interpretResult" class="gift-describe-result" role="status" aria-live="polite" hidden></div>';
    fields[0].querySelector("legend").after(ask);
    ask.querySelector("label span").textContent = t("Describe the gift in your own words (optional)", "صف الهدية بكلماتك (اختياري)");
    $("giftRequestText").placeholder = t("e.g. A birthday gift for my sister, around 30 JOD, no chocolate", "مثال: بدي هدية لأختي بعيد ميلادها بحدود 30 دينار وبدون شوكولاتة");
    $("interpretBtn").querySelector("span").textContent = t("Fill the form for me", "عبّئ النموذج من وصفي");
    $("giftRequestText").addEventListener("input", () => { $("requestCount").textContent = $("giftRequestText").value.length; });
    $("giftRequestText").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("interpretBtn").click(); } });

    const OCC_AR = {"Birthday":"عيد الميلاد","Graduation":"التخرج","Wedding":"الزفاف","Anniversary":"الذكرى السنوية","Engagement":"الخطوبة","Mother's Day":"عيد الأم","Congratulations":"تهنئة","Thank You":"شكر","Just Because":"بدون مناسبة","Other":"أخرى","Mother":"الأم","Father":"الأب","Sister":"الأخت","Brother":"الأخ","Friend":"صديق","Partner":"الشريك","Colleague":"زميل"};
    const show = v => isAr() ? (OCC_AR[v] || v) : v;
    function applyInterpretation(x) {
        const filled = [], kept = [];
        const keep = (label, mine, theirs) => kept.push(t(`${label}: kept your choice "${show(mine)}" (your text suggests "${show(theirs)}")`, `${label}: أبقينا اختيارك «${show(mine)}» (وصفك يشير إلى «${show(theirs)}»)`));
        if (x.occasion) {
            const theirs = x.occasion === "Other" ? (x.occasionOther || "") : x.occasion;
            const mine = state.occasion === "Other" ? $("occasionOther").value.trim() : state.occasion;
            if (!state.occasion) { setOccasion(x.occasion); if (x.occasion === "Other") $("occasionOther").value = x.occasionOther || ""; filled.push(t("occasion", "المناسبة")); }
            else if (mine.toLowerCase() !== theirs.toLowerCase()) keep(t("Occasion", "المناسبة"), mine, theirs);
        }
        if (x.relationship) {
            const mine = $("relationship").value;
            if (!mine) { $("relationship").value = x.relationship; $("relationshipOther").value = x.relationshipOther || ""; $("relationshipOther").hidden = x.relationship !== "Other"; filled.push(t("relationship", "العلاقة")); }
            else if (mine !== x.relationship) keep(t("Relationship", "العلاقة"), mine, x.relationship);
        }
        if (x.budget != null) {
            const mine = $("budget").value;
            if (mine === "") { $("budget").value = x.budget; filled.push(t("budget", "الميزانية")); }
            else if (Number(mine) !== Number(x.budget)) keep(t("Budget", "الميزانية"), mine + " JOD", x.budget + " JOD");
        }
        if (x.recipientAge != null) {
            const mine = $("recipientAge").value;
            if (mine === "") { $("recipientAge").value = x.recipientAge; filled.push(t("age", "العمر")); }
            else if (Number(mine) !== Number(x.recipientAge)) keep(t("Age", "العمر"), mine, String(x.recipientAge));
        }
        if (x.ageGroup && $("ageGroup").value === "Not Sure") $("ageGroup").value = x.ageGroup;
        const excluded = (x.exclusions || []);
        if (excluded.length) {
            const current = $("exclusions").value.split(/[,،]/).map(v => v.trim()).filter(Boolean);
            const added = excluded.filter(e => !current.some(c => c.toLowerCase() === e.toLowerCase()));
            if (added.length) { $("exclusions").value = [...current, ...added].join(isAr() ? "، " : ", "); filled.push(t("exclusions", "الاستثناءات")); }
        }
        const wanted = (x.interests || []).filter(i => !(i === "Not Sure" && state.interests.size));
        let addedInterest = false;
        for (const i of wanted) if (!state.interests.has(i) && state.interests.size < 12) { state.interests.add(i); addedInterest = true; }
        if (addedInterest) { if (state.interests.size > 1) state.interests.delete("Not Sure"); renderInterests(); filled.push(t("interests", "الاهتمامات")); }
        const catChips = [...$("categoryChips").querySelectorAll(".chip")];
        if (!state.categories.size && (x.categories || []).length) {
            x.categories.forEach(c => { if (catChips.some(b => b.dataset.value === c)) state.categories.add(c); });
            catChips.forEach(b => b.setAttribute("aria-pressed", String(state.categories.has(b.dataset.value))));
            if (state.categories.size) filled.push(t("categories", "الفئات"));
        } else if (!state.categories.size && x.surprise) { $("categoryChips").querySelector('[data-value="Surprise Me"]')?.click(); }
        if (!$("notes").value.trim() && x.notes) { $("notes").value = x.notes.slice(0, 500); $("notesCount").textContent = $("notes").value.length; }
        // A wish in the form that the text excludes is reported, never silently removed.
        const clashes = [...state.interests, ...state.categories].filter(v => excluded.some(e => e.toLowerCase() === v.toLowerCase() || (OCC_AR[v] || "") === e));
        saveDraft();
        return { filled, kept, clashes };
    }

    $("interpretBtn").addEventListener("click", async () => {
        const text = $("giftRequestText").value.trim(), box = $("interpretResult"), btn = $("interpretBtn");
        box.hidden = false; box.className = "gift-describe-result";
        if (text.length < 3) { box.textContent = t("Describe the gift you're looking for in a few words.", "اكتب وصفًا قصيرًا للهدية التي تبحث عنها."); box.classList.add("warn"); return; }
        btn.disabled = true; box.textContent = t("Reading your request…", "جارٍ قراءة طلبك…");
        let res;
        try { res = await EventBoxGiftAI.interpret(text, isAr() ? "ar" : "en"); } catch (_) { res = { ok: false }; }
        btn.disabled = false;
        if (res.status === 401) { location.href = "customer-login.html"; return; }
        if (!res.ok || !res.interpretation) { box.textContent = res.message || t("We couldn't read your request. Please fill in the form.", "تعذرت قراءة طلبك. يرجى تعبئة النموذج."); box.classList.add("warn"); return; }
        const x = res.interpretation, r = applyInterpretation(x);
        box.innerHTML = "";
        const line = (text, cls) => { const p = document.createElement("p"); p.textContent = text; if (cls) p.className = cls; box.appendChild(p); };
        line(x.source === "AI" ? t("Read by the AI assistant. Please check the answers before continuing.", "قرأ المساعد الذكي طلبك. يرجى مراجعة الإجابات قبل المتابعة.") : (x.notice || t("Read with basic language rules, not AI. Please check the answers.", "قُرئ طلبك بقواعد لغوية بسيطة وليس بالذكاء الاصطناعي. يرجى مراجعة الإجابات.")), "source");
        line(r.filled.length ? t("Filled in: ", "تمت تعبئة: ") + r.filled.join(isAr() ? "، " : ", ") : t("Nothing new to fill in.", "لا توجد حقول جديدة لتعبئتها."));
        r.kept.forEach(k => line(k, "warn"));
        r.clashes.forEach(c => line(t(`"${c}" is selected but your text excludes it. Please review.`, `«${show(c)}» محدد لكن وصفك يستثنيه. يرجى المراجعة.`), "warn"));
        const names = { occasion: t("occasion", "المناسبة"), relationship: t("relationship", "العلاقة"), budget: t("budget", "الميزانية"), interests: t("interests", "الاهتمامات") };
        const missing = (x.missing || []).filter(m => m === "occasion" ? !state.occasion : m === "relationship" ? !$("relationship").value : m === "budget" ? $("budget").value === "" : !state.interests.size);
        if (x.unsupportedCurrency) line(t(`Budgets are in Jordanian dinars (JOD). The amount in ${x.unsupportedCurrency} was not converted or used. Please enter your budget in JOD.`, `الميزانية بالدينار الأردني. لم نحوّل المبلغ المكتوب بعملة ${x.unsupportedCurrency} ولم نستخدمه. يرجى إدخال الميزانية بالدينار.`), "warn");
        if (missing.length) line(t("Still needed: ", "ما زال مطلوبًا: ") + missing.map(m => names[m] || m).join(isAr() ? "، " : ", "));
        if (x.allergy) line(t("Allergies are not certified by this catalogue. We cannot guarantee allergen safety.", "الكتالوج لا يوثق سلامة الحساسية. لا يمكن ضمان خلو المنتجات من مسببات الحساسية."), "warn");
    });
    /* ---------- events ---------- */
    $("addInterestBtn").addEventListener("click", addCustomInterest);
    $("customInterest").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); addCustomInterest(); } });
    $("relationship").addEventListener("change", () => { $("relationshipOther").hidden = $("relationship").value !== "Other"; clearError("relationship"); saveDraft(); });
    ["ageGroup", "budget", "recipientAge", "occasionOther", "relationshipOther", "notes", "exclusions", "restrictCategories"].forEach(id => $(id).addEventListener("input", () => { clearError(id); saveDraft(); }));
    $("notes").addEventListener("input", () => { $("notesCount").textContent = $("notes").value.length; });
    $("backBtn").addEventListener("click", () => { if(step>0){step--;paintStep();}else location.href="customer-ai-recommendation.html"; });

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        if(submitting)return;
        if(step<3){$("continueGiftBtn").click();return;}
        $("formError").hidden = true;
        const prefs = collect();
        if (!validate(prefs)) return;
        saveDraft();
        submitting=true;
        setLoading(true);
        let res;
        try {res=await EventBoxGiftAI.recommend({...prefs,language:localStorage.getItem("eb-lang")==="ar"?"ar":"en"});}
        catch(_){res={ok:false,message:t("We could not reach Élora. Please try again.","تعذر الوصول إلى إيلورا. يرجى المحاولة مرة أخرى.")};}
        finally{submitting=false;setLoading(false);}
        if (res.ok && res.result) {
            location.href = "customer-ai-suggestions.html?id=" + encodeURIComponent(res.result.id);
            return;
        }
        setLoading(false);
        if (res.status === 401) { location.href = "customer-login.html"; return; }
        $("formError").textContent = res.message || t("We couldn't get recommendations right now. Please try again.", "تعذر الحصول على الاقتراحات الآن. يرجى المحاولة مرة أخرى.");
        $("formError").hidden = false;
    });

    /* ---------- start ---------- */
    (async function init() {
        const opts = await EventBoxGiftAI.options();
        const occasions = opts.occasions || ["Birthday", "Graduation", "Wedding", "Anniversary", "Engagement", "Mother's Day", "Congratulations", "Thank You", "Just Because", "Other"];
        const relationships = opts.relationships || ["Friend", "Mother", "Father", "Sister", "Brother", "Partner", "Colleague", "Other"];
        occasions.forEach(o => chip($("occasionChips"), o, false, b => setOccasion(b.dataset.value), true));
        relationships.forEach(r => { const o = document.createElement("option"); o.value = r; o.textContent = r; $("relationship").appendChild(o); });
        (opts.categories || []).forEach(c => chip($("categoryChips"), c, false, b => { toggleIn(state.categories, b); }));
        chip($("categoryChips"), "Surprise Me", false, () => {state.categories.clear();$("restrictCategories").checked=false;$("categoryChips").querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.value==="Surprise Me")));saveDraft();});
        renderInterests();

        const status = $("aiStatus");
        if (opts.ok === false && !opts.ai) { status.classList.add("warn"); $("aiStatusText").textContent = t("We couldn't check the AI assistant. You can still try.", "تعذر فحص المساعد الذكي. يمكنك المحاولة على أي حال."); }
        else if (opts.ai && opts.ai.ok) { status.classList.add("ok"); $("aiStatusText").textContent = "AI assistant ready"; }
        else { status.classList.add("warn"); $("aiStatusText").textContent = t("The AI assistant is offline right now. You'll get catalogue matches (not AI) instead.", "المساعد الذكي غير متصل الآن. ستحصل على مطابقات من الكتالوج (وليس من الذكاء الاصطناعي)."); }

        let draft = null;
        try { draft = JSON.parse(sessionStorage.getItem(draftKey)); } catch (_) {}
        if (new URLSearchParams(location.search).has("edit")) {
            const last = await EventBoxGiftAI.latest(new URLSearchParams(location.search).get("run"));
            if (last.ok && last.result) draft = last.result.preferences;
        }
        const params=new URLSearchParams(location.search);if(params.get('source')==='recipient'||params.get('source')==='reminder'){try{const reminderContext=JSON.parse(localStorage.getItem('giftReminderContext')||'null');const recipientContext=JSON.parse(localStorage.getItem('giftRecipientContext')||'null');const context=params.get('source')==='reminder'?reminderContext:recipientContext;const records=EventBoxAuth.read('customerRecipients',[])||[];const recipient=records.find(r=>EventBoxCustomerRecords.owns(r,customer)&&String(r.id)===String(params.get('recipientId')||context?.recipientId));if(recipient){let age=recipient.age;if(recipient.birthday){const birth=new Date(recipient.birthday+'T00:00:00'),now=new Date();age=now.getFullYear()-birth.getFullYear();if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--}draft={...(draft||{}),recipientAge:age,relationship:recipient.relationship,interests:Array.isArray(recipient.interests)?recipient.interests:String(recipient.interests||'').split(',').map(x=>x.trim()).filter(Boolean),notes:recipient.notes||''};if(params.get('source')==='reminder'&&context){draft.occasion=context.occasion;draft.budget=context.budget;draft.notes=[draft.notes,context.occasionDate?'Occasion date: '+context.occasionDate:''].filter(Boolean).join(' · ')}}}catch(_){} }
        applyPrefs(draft);
    })();
});
