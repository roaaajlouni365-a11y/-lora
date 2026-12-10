/* Dynamic homepage showcases: approved event coordinators and published reviews. */
(function () {
    "use strict";

    const demoCoordinators = [
        { id: "demo-sofia", name: "Sofia Bennett", city: "Amman", specialty: "Weddings & celebrations", panel: 0, rating: "4.9" },
        { id: "demo-maya", name: "Maya Turner", city: "Amman", specialty: "Corporate & social events", panel: 1, rating: "4.8" },
        { id: "demo-ethan", name: "Ethan Cole", city: "Amman", specialty: "Parties & milestones", panel: 2, rating: "4.7" },
        { id: "demo-layla", name: "Layla Haddad", city: "Amman", specialty: "Weddings & family events", panel: 3, rating: "4.9" },
        { id: "demo-omar", name: "Omar Saleh", city: "Irbid", specialty: "Parties & celebrations", panel: 4, rating: "4.8" }
    ];

    const demoReviews = [
        { customerName: "Lina", type: "Birthday surprise", rating: 5, comment: "The flowers arrived beautifully wrapped, and the little details made the surprise feel personal.", isDemo: true },
        { customerName: "Rami", type: "Graduation gift", rating: 5, comment: "I found a thoughtful gift in one place and the ordering process was simple from start to finish.", isDemo: true },
        { customerName: "Dina", type: "Anniversary", rating: 5, comment: "Everything looked lovely when it arrived. It made our anniversary feel extra special.", isDemo: true },
        { customerName: "Noor", type: "Family celebration", rating: 5, comment: "So many sweet options to choose from, and the gift was ready right on time.", isDemo: true },
        { customerName: "Sami", type: "A just-because gift", rating: 5, comment: "The presentation was beautiful and made it easy to send someone a little happiness.", isDemo: true }
    ];
    let coordinatorMotionSync = () => {};

    const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (_) {
            return [];
        }
    }

    function safeImage(value) {
        try {
            const url = new URL(value, location.href);
            return ["http:", "https:"].includes(url.protocol) || (url.protocol === "data:" && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) ? url.href : "../../Share/events.png";
        } catch (_) {
            return "../../Share/events.png";
        }
    }

    function renderCoordinators() {
        const host = document.getElementById("homeCoordinatorCards");
        if (!host) return;

        const marketplace = window.EventBoxMarketplace;
        let coordinators = [];
        let services = [];
        try {
            coordinators = marketplace?.coordinators?.() || [];
            services = marketplace?.services?.(true) || [];
        } catch (_) {
            coordinators = [];
            services = [];
        }
        const featured = coordinators;
        const section = host.closest('section');
        if (section) section.hidden = !featured.length;
        if (!featured.length) { host.replaceChildren(); return; }
        const pauseButton = document.getElementById("homeCoordinatorPauseBtn");
        const reviews = readArray("reviews").filter((review) => review && !review.isDemo && ["Published", "Approved"].includes(String(review.status || "Published")));
        if (coordinators.length) {
            featured.forEach((person) => {
                const personIds = [person.id, person.canonicalOwnerId].filter(Boolean).map(String);
                const ratings = reviews.filter((review) => personIds.includes(String(review.providerId || review.coordinatorId || ""))).map((review) => Number(review.rating)).filter((rating) => rating >= 1 && rating <= 5);
                person.homeRating = ratings.length ? (ratings.reduce((total, rating) => total + rating, 0) / ratings.length).toFixed(1) : "";
            });
            featured.sort((a, b) => Number(b.homeRating || 0) - Number(a.homeRating || 0) || String(a.businessName || a.name).localeCompare(String(b.businessName || b.name)));
        }

        const cards = featured.map((person, index) => {
            if (person.isDemo) {
                return `
                    <article class="coordinator-feature-card coordinator-demo-card">
                        <div class="coordinator-photo coordinator-demo-photo" aria-label="Sample portrait for ${escapeHTML(person.name)}">
                            <img class="demo-strip demo-panel-${person.panel}" src="../../Share/coordinator-demo-strip.png" alt="Sample portrait for ${escapeHTML(person.name)}" loading="lazy">
                            <span class="coordinator-approved demo-badge"><i class="fa-solid fa-flask" aria-hidden="true"></i> Demo</span>
                            <span class="coordinator-rating"><i class="fa-solid fa-star" aria-hidden="true"></i> ${escapeHTML(person.rating)}</span>
                        </div>
                        <div class="coordinator-feature-copy">
                            <h3>${escapeHTML(person.name)}</h3>
                            <p class="coordinator-meta"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHTML(person.city)} <span>·</span> ${escapeHTML(person.specialty)}</p>
                            <button type="button" class="coordinator-meet-link" data-demo-action="profile" data-demo-id="${escapeHTML(person.id)}">Meet them <span aria-hidden="true">→</span></button>
                        </div>
                    </article>`;
            }
            const personServices = services.filter((service) =>
                String(service.coordinatorId || service.providerId || "") === String(person.canonicalOwnerId || person.id)
            );
            const serviceTypes = [...new Map(personServices.map((service) => {
                const type = `${service.category || ""} ${service.name || ""}`;
                const category = /photo|photograph/i.test(type) ? "Photography" : /venue|hall|event space/i.test(type) ? "Venues" : "Events";
                return [category, category];
            })).values()].slice(0, 2);
            const specialties = serviceTypes.length
                ? serviceTypes.map((category) => `<a href="customer-category-products.html?category=${encodeURIComponent(category)}">${escapeHTML(category)}</a>`).join(" · ")
                : "Personal event planning";
            const description = String(person.description || "Thoughtful planning for your special moments.").trim();
            const image = safeImage(person.image);
            const rating = person.homeRating ? `<span class="coordinator-rating"><i class="fa-solid fa-star" aria-hidden="true"></i> ${escapeHTML(person.homeRating)}</span>` : "";
            return `
                <article class="coordinator-feature-card coordinator-feature-card-${index + 1}">
                    <a class="coordinator-photo" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}" aria-label="View ${escapeHTML(person.businessName || person.name)}'s coordinator profile">
                        <img src="${escapeHTML(image)}" alt="${escapeHTML(person.businessName || person.name)}" loading="lazy" onerror="this.onerror=null;this.src='../../Share/events.png'">
                        <span class="coordinator-approved"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Verified</span>
                        ${rating}
                    </a>
                    <div class="coordinator-feature-copy">
                        <h3>${escapeHTML(person.businessName || person.name || "Event Coordinator")}</h3>
                        <p class="coordinator-meta"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHTML(person.city || "Jordan")} <span>·</span> ${specialties}</p>
                        <a class="coordinator-meet-link" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}">Meet them <span aria-hidden="true">→</span></a>
                    </div>
                </article>`;
        }).join("");
        const duration = Math.max(30, featured.length * 8);
        host.innerHTML = `
            <div class="coordinator-marquee-track${featured.length > 1 ? " is-moving" : ""}" style="--coordinator-duration:${duration}s">
                <div class="coordinator-marquee-group">${cards}</div>
                ${featured.length > 1 ? `<div class="coordinator-marquee-group coordinator-marquee-copy" aria-hidden="true">${cards}</div>` : ""}
            </div>`;
        if (pauseButton) pauseButton.hidden = featured.length < 2;
    }

    function setupCoordinatorCarousel() {
        const host = document.getElementById("homeCoordinatorCards");
        const button = document.getElementById("homeCoordinatorPauseBtn");
        const dialog = document.getElementById("coordinatorDemoDialog");
        if (!host) return;

        let paused = false;
        const canMove = () => Boolean(host.querySelector(".coordinator-marquee-track.is-moving"));
        coordinatorMotionSync = () => {
            const marquee = host.querySelector(".coordinator-marquee-track");
            if (marquee) marquee.classList.toggle("is-paused", paused || document.hidden);
            if (button) {
                button.hidden = !canMove();
                button.textContent = paused ? "▶ Resume coordinators" : "Ⅱ Pause coordinators";
                button.setAttribute("aria-pressed", String(paused));
            }
        };
        button?.addEventListener("click", () => { paused = !paused; coordinatorMotionSync(); });
        document.addEventListener("visibilitychange", coordinatorMotionSync);
        coordinatorMotionSync();

        host.addEventListener("click", (event) => {
            const button = event.target.closest("[data-demo-action]");
            if (!button || !dialog) return;
            const person = demoCoordinators.find((item) => item.id === button.dataset.demoId);
            if (!person) return;
            document.getElementById("coordinatorDemoTitle").textContent = button.dataset.demoAction === "inquire" ? `Inquire about ${person.name}` : `${person.name} · Demo Profile`;
            document.getElementById("coordinatorDemoMessage").textContent = button.dataset.demoAction === "inquire"
                ? "This is a sample profile for the homepage preview. Real messaging and bookings are available for coordinators after Admin approval."
                : `${person.name} is a sample EventBox profile for ${person.specialty.toLowerCase()} in ${person.city}. Real coordinator profiles appear here after Admin approval.`;
            if (typeof dialog.showModal === "function") dialog.showModal();
            else dialog.setAttribute("open", "");
        });
        ["closeCoordinatorDemo", "confirmCoordinatorDemo"].forEach((id) => document.getElementById(id)?.addEventListener("click", () => dialog?.close?.()));
        dialog?.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

    }

    // Photo for a review card: the reviewed product or service image (real data only).
    function reviewPhoto(review) {
        const ok = (value) => typeof value === "string" && /^(data:image\/(?:png|jpeg|webp|gif);base64,|https?:\/\/|\.\.\/|\/)/i.test(value) ? value : "";
        if (ok(review.image)) return review.image;
        try {
            const market = window.EventBoxMarketplace;
            const product = review.productId && (market?.products?.(true) || market?.products?.() || []).find((p) => String(p.id) === String(review.productId));
            const productImage = product && ok(product.image || (Array.isArray(product.images) ? product.images[0] : ""));
            if (productImage) return productImage;
            const service = review.serviceId && (market?.services?.(true) || []).find((s) => String(s.id) === String(review.serviceId));
            return (service && ok(service.image || (Array.isArray(service.images) ? service.images[0] : ""))) || "";
        } catch (_) { return ""; }
    }

    // "Gifts for every occasion" slider: arrows, drag/scroll and a progress bar.
    function initOccasions() {
        const track = document.getElementById("occasionsTrack");
        if (!track) return;
        const prev = document.getElementById("occasionsPrev"), next = document.getElementById("occasionsNext"), bar = document.getElementById("occasionsProgressBar");
        const step = () => { const card = track.querySelector(".occasion-card"); return card ? card.getBoundingClientRect().width + 18 : 260; };
        const update = () => {
            const max = track.scrollWidth - track.clientWidth;
            const visible = track.clientWidth / Math.max(track.scrollWidth, 1);
            if (bar) { bar.style.width = Math.max(12, visible * 100) + "%"; bar.style.transform = `translateX(${max > 0 ? (track.scrollLeft / max) * ((1 / Math.max(visible, .01)) - 1) * 100 : 0}%)`; }
            if (prev) prev.disabled = track.scrollLeft <= 2;
            if (next) next.disabled = track.scrollLeft >= max - 2;
        };
        prev?.addEventListener("click", () => track.scrollBy({ left: -step() * 2, behavior: "smooth" }));
        next?.addEventListener("click", () => track.scrollBy({ left: step() * 2, behavior: "smooth" }));
        track.addEventListener("keydown", (event) => {
            if (event.key === "ArrowRight") { event.preventDefault(); track.scrollBy({ left: step(), behavior: "smooth" }); }
            if (event.key === "ArrowLeft") { event.preventDefault(); track.scrollBy({ left: -step(), behavior: "smooth" }); }
        });
        // Click or drag the progress bar to move the slider with the pointer.
        const rail = bar?.parentElement;
        if (rail) {
            rail.setAttribute("role", "slider");
            rail.setAttribute("aria-label", "Scroll occasions");
            rail.setAttribute("aria-valuemin", "0");
            rail.setAttribute("aria-valuemax", "100");
            rail.tabIndex = 0;
            rail.removeAttribute("aria-hidden");
            let dragging = false;
            const seek = (clientX) => {
                const box = rail.getBoundingClientRect(), thumb = bar.getBoundingClientRect().width;
                const ratio = Math.min(1, Math.max(0, (clientX - box.left - thumb / 2) / Math.max(box.width - thumb, 1)));
                track.style.scrollBehavior = "auto";
                track.scrollLeft = ratio * (track.scrollWidth - track.clientWidth);
            };
            rail.addEventListener("pointerdown", (event) => { dragging = true; rail.setPointerCapture(event.pointerId); rail.classList.add("is-dragging"); seek(event.clientX); });
            rail.addEventListener("pointermove", (event) => { if (dragging) seek(event.clientX); });
            const stop = () => { dragging = false; rail.classList.remove("is-dragging"); track.style.scrollBehavior = ""; };
            rail.addEventListener("pointerup", stop);
            rail.addEventListener("pointercancel", stop);
            rail.addEventListener("keydown", (event) => {
                if (event.key === "ArrowRight") { event.preventDefault(); track.scrollBy({ left: step(), behavior: "smooth" }); }
                if (event.key === "ArrowLeft") { event.preventDefault(); track.scrollBy({ left: -step(), behavior: "smooth" }); }
            });
            track.addEventListener("scroll", () => {
                const max = track.scrollWidth - track.clientWidth;
                rail.setAttribute("aria-valuenow", String(Math.round(max > 0 ? (track.scrollLeft / max) * 100 : 0)));
            }, { passive: true });
        }
        track.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", initOccasions) : initOccasions();

    /* Customer feedback: circle photo, name, quote, stars and the reviewed product; arrows loop endlessly. */
    let feedbackSignature = null, feedbackIndex = 0, feedbackSync = () => {};

    function feedbackItems() {
        const marketplace = window.EventBoxMarketplace;
        let products = [];
        try { products = (marketplace?.products?.() || []).filter(p => !marketplace.catalogueVisible || marketplace.catalogueVisible(p)); } catch (_) { products = []; }
        return readArray('reviews')
            .filter(r => r && !r.isDemo && ['Published', 'Approved'].includes(String(r.status || '')) && String(r.comment || '').trim() && Number(r.rating) >= 1 && Number(r.rating) <= 5)
            .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)).slice(0, 12)
            .map(r => ({ r, p: r.productId ? products.find(p => String(p.id) === String(r.productId)) : null }));
    }

    function feedbackCard({ r, p }) {
        const rating = Math.max(1, Math.min(5, Math.floor(Number(r.rating))));
        const name = String(r.customerName || 'Customer');
        const image = p && (p.imageUrl || p.image || p.mainImage || (Array.isArray(p.images) && (p.images[0]?.url || p.images[0])));
        const src = image ? escapeHTML(safeImage(image)) : '';
        return '<article class="fb-card"><div class="fb-photo">' + (src ? '<img src="' + src + '" alt="" loading="lazy" draggable="false">' : '<span aria-hidden="true">' + escapeHTML(name.trim().charAt(0).toUpperCase()) + '</span>') + '</div>'
            + '<h3 class="fb-name notranslate" dir="auto">' + escapeHTML(name) + '</h3><span class="fb-handle">Élora customer</span>'
            + '<p class="fb-quote notranslate" dir="auto">“' + escapeHTML(String(r.comment).trim()) + '”</p>'
            + '<div class="fb-stars" role="img" aria-label="Rated ' + rating + ' out of 5">' + '★'.repeat(rating) + '<i>' + '★'.repeat(5 - rating) + '</i></div>'
            + (p ? '<a class="fb-product" draggable="false" href="customer-product-details.html?id=' + encodeURIComponent(p.id) + '">' + (src ? '<img src="' + src + '" alt="" loading="lazy" draggable="false">' : '<span></span>') + '<strong class="notranslate" dir="auto">' + escapeHTML(p.name) + '</strong><em class="notranslate" dir="ltr">' + Number(p.price).toFixed(2).replace(/\.00$/, '') + ' JD</em></a>' : '')
            + '</article>';
    }

    function renderFeedback() {
        const host = document.getElementById('homeFeedbackCards');
        if (!host) return;
        if (!document.getElementById('feedbackPrev') || !document.getElementById('feedbackNext')) return;
        const items = feedbackItems();
        const section = host.closest('section');
        if (section) section.hidden = !items.length;
        const signature = JSON.stringify(items.map(({ r, p }) => [r.id, r.comment, r.rating, r.customerName, p && [p.id, p.name, p.price, p.imageUrl || p.image]]));
        if (signature === feedbackSignature) return; // unchanged: don't restart the carousel mid-slide
        feedbackSignature = signature;
        feedbackIndex = 0;
        host.innerHTML = '<div class="fb-track"></div>';
        const track = host.firstChild, count = items.length;
        const prev = document.getElementById('feedbackPrev'), next = document.getElementById('feedbackNext');
        // One copy before and enough after, so a slide never shows an empty edge.
        const copies = 2 + Math.ceil(4 / Math.max(count, 1));
        let loops = null;
        feedbackSync = () => {
            const visible = innerWidth <= 640 ? 1 : innerWidth <= 980 ? 2 : 3;
            const loop = count > visible;
            if (loop !== loops) {
                loops = loop; feedbackIndex = 0;
                track.innerHTML = Array.from({ length: loop ? copies : 1 }, () => items.map(feedbackCard).join('')).join('');
                if (loop) [...track.children].forEach((card, i) => { if (i < count || i >= count * 2) card.setAttribute('aria-hidden', 'true'), card.querySelectorAll('a').forEach(a => { a.tabIndex = -1; }); });
                host.classList.toggle('is-static', !loop);
                prev.hidden = next.hidden = !loop;
            }
            place(0);
        };
        const place = (drag, animate) => {
            const step = track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width : 0;
            track.style.transition = animate ? '' : 'none';
            track.style.transform = loops ? 'translate3d(' + (-(count + feedbackIndex) * step + drag) + 'px,0,0)' : 'none';
        };
        const settle = () => { if (!loops) return; const wrapped = ((feedbackIndex % count) + count) % count; if (wrapped !== feedbackIndex) { feedbackIndex = wrapped; place(0); } };
        const slide = delta => {
            if (!loops) return;
            settle(); void track.offsetWidth;
            feedbackIndex += delta;
            place(0, !matchMedia('(prefers-reduced-motion: reduce)').matches);
        };
        track.addEventListener('transitionend', event => { if (event.target === track) settle(); });
        prev.onclick = () => slide(-1);
        next.onclick = () => slide(1);
        host.tabIndex = 0;
        host.onkeydown = event => { if (event.key === 'ArrowLeft') slide(-1); else if (event.key === 'ArrowRight') slide(1); };
        let start = null, moved = 0;
        host.onpointerdown = event => { if (loops && event.button === 0) { start = event.clientX; moved = 0; settle(); } };
        host.onpointermove = event => { if (start === null) return; moved = event.clientX - start; if (Math.abs(moved) > 6) { if (!host.hasPointerCapture(event.pointerId)) host.setPointerCapture(event.pointerId); place(moved); } };
        host.onpointerup = host.onpointercancel = () => { if (start === null) return; start = null; if (Math.abs(moved) > 50) slide(moved < 0 ? 1 : -1); else place(0, true); };
        host.addEventListener('click', event => { if (Math.abs(moved) > 6) { event.preventDefault(); moved = 0; } });
        feedbackSync();
    }
    window.addEventListener('resize', () => feedbackSync());

    function refresh() {
        renderCoordinators();
        renderFeedback();
        coordinatorMotionSync();
    }

    document.addEventListener("DOMContentLoaded", () => { refresh(); setupCoordinatorCarousel(); });
    window.addEventListener("storage", (event) => {
        if (!event.key || ["reviews", "eb.users.v1", "eb.users", "eventCoordinatorServices", "adminServices", "shopServices", "shopOwnerServices"].includes(event.key)) refresh();
    });
    window.addEventListener("eventbox:data-changed", refresh);
})();

// "Everything in One Place": draw a dashed curve that links the cards one after another.
(function () {
    function draw() {
        const wrap = document.querySelector(".why-path-wrap");
        const path = document.getElementById("whyPathLine");
        if (!wrap || !path) return;
        const svg = path.ownerSVGElement;
        const box = wrap.getBoundingClientRect();
        svg.setAttribute("width", box.width);
        svg.setAttribute("height", box.height);
        svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
        const cards = Array.from(wrap.querySelectorAll(".why-card"));
        const vertical = cards.length > 1 && Math.abs(cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left) < 10;
        if (!cards.length || vertical) { path.setAttribute("d", ""); return; }
        const pts = cards.map((card) => {
            const r = card.getBoundingClientRect();
            return { l: r.left - box.left, r: r.right - box.left, y: r.top - box.top + r.height * .42 };
        });
        let d = `M ${-40} ${pts[0].y - 70} C ${pts[0].l * .4} ${pts[0].y - 40}, ${pts[0].l - 30} ${pts[0].y}, ${pts[0].l} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1], mid = (a.r + b.l) / 2;
            d += ` M ${a.r} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.l} ${b.y}`;
        }
        const last = pts[pts.length - 1];
        d += ` M ${last.r} ${last.y} C ${last.r + 50} ${last.y}, ${box.width - 60} ${last.y - 30}, ${box.width + 40} ${last.y - 140}`;
        path.setAttribute("d", d);
    }
    const run = () => requestAnimationFrame(draw);
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", run) : run();
    window.addEventListener("load", run);
    window.addEventListener("resize", run);
    if (document.fonts?.ready) document.fonts.ready.then(run);
})();
// Opening intro: a gift box sits on a plain background with "For you" under it, opens,
// and a fountain of flowers bursts out until it covers the screen, then the welcome appears.
(function () {
    const intro = document.getElementById("lammaIntro");
    if (!intro) return;
    const field = document.getElementById("introFlowers");
    const tones = [
        ["#FFD1DC", "#F48FB1", "#C2185B"], ["#FFE082", "#FFB300", "#8D4A00"], ["#E1BEE7", "#AB47BC", "#4A148C"],
        ["#FFCCBC", "#FF7043", "#BF360C"], ["#FFFFFF", "#F8BBD0", "#F9A825"], ["#F8BBD0", "#EC407A", "#FFEB3B"],
        ["#E5D5CE", "#948580", "#700B12"], ["#FFCDD2", "#E53935", "#FFF59D"], ["#D1C4E9", "#7E57C2", "#FFE082"],
        ["#FFF9C4", "#FDD835", "#6D4C41"], ["#FCE4EC", "#F06292", "#880E4F"], ["#C8E6C9", "#81C784", "#F9A825"]
    ];
    let uid = 0;
    const grad = (a, b) => { const id = "g" + (uid++); return [id, `<radialGradient id="${id}" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient>`]; };
    const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n)).join("");

    // Daisy: many slim petals and a round centre
    function daisy([a, b, c]) {
        const [id, g] = grad(a, b);
        return `<svg viewBox="-50 -50 100 100"><defs>${g}</defs>${ring(16, (r) => `<ellipse cx="0" cy="-28" rx="7" ry="22" fill="url(#${id})" transform="rotate(${r})"/>`)}<circle r="13" fill="${c}"/><circle r="7" fill="${b}" opacity=".6"/></svg>`;
    }
    // Dahlia: three layers of pointed petals
    function dahlia([a, b, c]) {
        const [id, g] = grad(a, b);
        const petal = (len, w) => `M0 0 C ${w} ${-len * .35} ${w * .6} ${-len * .85} 0 ${-len} C ${-w * .6} ${-len * .85} ${-w} ${-len * .35} 0 0Z`;
        return `<svg viewBox="-50 -50 100 100"><defs>${g}</defs>${ring(14, (r) => `<path d="${petal(48, 11)}" fill="url(#${id})" stroke="${b}" stroke-width=".6" transform="rotate(${r})"/>`)}${ring(11, (r) => `<path d="${petal(34, 9)}" fill="${a}" stroke="${b}" stroke-width=".6" transform="rotate(${r + 12})"/>`)}${ring(8, (r) => `<path d="${petal(20, 7)}" fill="${b}" transform="rotate(${r + 20})"/>`)}<circle r="6" fill="${c}"/></svg>`;
    }
    // Pompom: rings of small rounded florets
    function pompom([a, b]) {
        const [id, g] = grad(a, b);
        return `<svg viewBox="-50 -50 100 100"><defs>${g}</defs><circle r="44" fill="url(#${id})"/>${[38, 29, 20, 11].map((rad, k) => ring(10 + k * -2 + 8, (r) => `<circle cx="0" cy="${-rad}" r="${8 - k}" fill="${k % 2 ? a : b}" opacity=".75" transform="rotate(${r + k * 9})"/>`)).join("")}</svg>`;
    }
    // Rose: overlapping curved petals spiralling in
    function rose([a, b, c]) {
        const [id, g] = grad(a, b);
        let out = `<circle r="44" fill="url(#${id})"/>`;
        for (let k = 0; k < 5; k++) {
            const rad = 40 - k * 8;
            out += ring(5, (r) => `<path d="M0 ${-rad} A ${rad} ${rad} 0 0 1 ${rad * .95} ${-rad * .3}" fill="none" stroke="${k % 2 ? b : c}" stroke-width="${3.2 - k * .4}" stroke-linecap="round" opacity=".7" transform="rotate(${r + k * 37})"/>`);
        }
        return `<svg viewBox="-50 -50 100 100"><defs>${g}</defs>${out}<circle r="5" fill="${b}"/></svg>`;
    }
    const kinds = [dahlia, daisy, pompom, rose, dahlia, daisy];

    // Fill the whole screen: one flower per jittered grid cell so nothing is left empty.
    const hero = intro.closest(".hero"); const area = (hero || document.body).getBoundingClientRect(); const W = area.width, H = Math.max(area.height, 420), small = W < 640;
    const cell = small ? 62 : 92;
    const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const giftX = W / 2, giftY = H * 0.5;
    const frag = document.createDocumentFragment();
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    // flowers near the top go first, so the fountain fills from the top down like the video
    cells.sort((p, q) => (p[1] - q[1]) + (Math.random() - .5) * 3);
    cells.forEach(([c, r], i) => {
        const el = document.createElement("span");
        el.className = "fl-item";
        el.innerHTML = kinds[(c * 7 + r * 3) % kinds.length](tones[(c * 5 + r * 11) % tones.length]);
        const size = cell * (1.35 + Math.random() * 0.9);
        const tx = c * cell + (Math.random() - .5) * cell * .8;
        const ty = r * cell + (Math.random() - .5) * cell * .8;
        el.style.setProperty("--s", size + "px");
        el.style.setProperty("--x", (tx - giftX) + "px");
        el.style.setProperty("--y", (ty - giftY) + "px");
        el.style.setProperty("--peak", (Math.min(ty, giftY) - giftY - 60 - Math.random() * 80) + "px");
        el.style.setProperty("--r", (Math.random() * 300 - 150) + "deg");
        el.style.setProperty("--d", (i / cells.length * 1.5 + Math.random() * .15).toFixed(2) + "s");
        el.style.zIndex = String(i);
        frag.appendChild(el);
    });
    field.appendChild(frag);

    let done = false;
    // End: flowers stay as a soft hero background and the hero text appears on top.
    function finish() {
        if (done) return;
        done = true;
        intro.classList.add("is-bloom", "is-settled");
        hero?.classList.remove("intro-playing");
        hero?.classList.add("intro-done");
    }
    document.getElementById("introSkip").addEventListener("click", finish);
    document.addEventListener("keydown", function onKey(e) { if (e.key === "Escape") { finish(); document.removeEventListener("keydown", onKey); } });

    setTimeout(() => intro.classList.add("is-in"), 30);        // box and caption fade in
    setTimeout(() => intro.classList.add("is-open"), 1500);    // lid pops, box shakes
    setTimeout(() => intro.classList.add("is-bloom"), 1750);   // flower fountain
    setTimeout(finish, 4200);
})();

// Hero slideshow: full-width photos that change on their own, with the headline and button for each slide.
(function () {
    const root = document.getElementById("lmSlides");
    if (!root) return;
    const slides = [...root.querySelectorAll(".lm-slide")];
    const copy = root.querySelector(".lm-slides-copy");
    const title = document.getElementById("lmSlideTitle"), text = document.getElementById("lmSlideText"), cta = document.getElementById("lmSlideCta");
    const bars = document.getElementById("lmBars"), pauseBtn = document.getElementById("lmPause");
    const DURATION = 6000;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0, timer = null, textTimer = null, paused = reduce, startedAt = 0, remaining = DURATION;
    root.style.setProperty("--lm-dur", DURATION + "ms");

    const barButtons = slides.map((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Show slide " + (i + 1) + ": " + s.dataset.title);
        b.appendChild(document.createElement("span"));
        b.addEventListener("click", () => go(i, true));
        bars.appendChild(b);
        return b;
    });

    function paintBars() {
        barButtons.forEach((b, i) => {
            b.classList.remove("is-active");
            b.classList.toggle("is-done", i < index);
            b.setAttribute("aria-current", String(i === index));
        });
        const active = barButtons[index];
        void active.offsetWidth; // restart the progress animation
        active.classList.add("is-active");
    }

    function schedule(ms) {
        clearTimeout(timer);
        if (paused) return;
        startedAt = Date.now(); remaining = ms;
        timer = setTimeout(() => go(index + 1), ms);
    }

    function go(i, user) {
        index = (i + slides.length) % slides.length;
        const s = slides[index];
        slides.forEach(x => { x.classList.toggle("is-active", x === s); x.setAttribute("aria-hidden", String(x !== s)); });
        const lazy = slides[(index + 1) % slides.length].querySelector("img");
        if (lazy) lazy.loading = "eager";
        copy.classList.add("is-changing");
        clearTimeout(textTimer);
        textTimer = setTimeout(() => {
            const s = slides[index]; // always the slide shown now
            title.textContent = s.dataset.title;
            text.textContent = s.dataset.text;
            cta.textContent = s.dataset.cta;
            cta.href = s.dataset.href;
            copy.classList.remove("is-changing");
        }, user ? 150 : 400);
        paintBars();
        schedule(DURATION);
    }

    function setPaused(on) {
        paused = on;
        root.classList.toggle("is-paused", on);
        pauseBtn.innerHTML = on ? '<i class="fa-solid fa-play" aria-hidden="true"></i>' : '<i class="fa-solid fa-pause" aria-hidden="true"></i>';
        pauseBtn.setAttribute("aria-label", on ? "Play slideshow" : "Pause slideshow");
        if (on) { clearTimeout(timer); remaining = Math.max(400, remaining - (Date.now() - startedAt)); }
        else schedule(remaining);
    }

    document.getElementById("lmPrev").addEventListener("click", () => go(index - 1, true));
    document.getElementById("lmNext").addEventListener("click", () => go(index + 1, true));
    pauseBtn.addEventListener("click", () => setPaused(!paused));
    root.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(index - 1, true); if (e.key === "ArrowRight") go(index + 1, true); });

    // Swipe on touch screens.
    let x0 = null;
    root.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true); x0 = null; });

    // Pause while the tab is hidden so slides don't race when the visitor comes back.
    document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else if (!paused) schedule(DURATION); });

    paintBars();
    if (reduce) setPaused(true); else schedule(DURATION);
})();

// Hero background preview: muted playback with reduced-motion support.
(function () {
  const video = document.getElementById('elStoryVideo');
  if (!video) return;
  video.controls = false;
  video.removeAttribute('controls');
  video.muted = true;
  video.defaultMuted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.loop = true;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion() {
    if (motion.matches) video.pause();
    else video.play().catch(function () { /* Native play controls remain available. */ });
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
})();

// Keep the hero exactly within the visible screen beneath the navigation.
(function () {
  const hero = document.querySelector('.el-story');
  const header = document.querySelector('header');
  if (!hero || !header) return;
  const fit = function () {
    hero.style.setProperty('--el-header-height', Math.ceil(header.getBoundingClientRect().height) + 'px');
  };
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(header);
  window.addEventListener('resize', fit, { passive: true });
})();

// Tell the collection journey in three connected chapters.
(function () {
  const section = document.querySelector('.el-collections');
  if (!section) return;
  section.classList.add('el-collections-story');
  const heading = section.querySelector('h2');
  if (heading) heading.innerHTML = 'A little world of <em>happiness.</em>';
  const eyebrow = section.querySelector('.el-collections-eyebrow');
  if (eyebrow) eyebrow.textContent = 'FIND THEIR LITTLE HAPPY THING';
  const chapters = [
    ['01', 'THE THOUGHT', 'Gifts', 'A little thought. A lot of love.'],
    ['02', 'THE FEELING', 'Flowers', 'Let their day bloom.'],
    ['03', 'THE MOMENT', 'Cakes', 'Sweetness worth sharing.']
  ];
  section.querySelectorAll('.el-collection').forEach(function (card, index) {
    const chapter = chapters[index];
    if (!chapter) return;
    const title = card.querySelector('h3');
    const note = card.querySelector('.el-collection-info p');
    const number = card.querySelector('.el-collection-number');
    if (title) title.textContent = chapter[2];
    if (note) note.textContent = chapter[3];
    if (number) number.textContent = chapter[0];
    if (!card.querySelector('.el-chapter-label')) {
      const label = document.createElement('span');
      label.className = 'el-chapter-label';
      label.textContent = chapter[1];
      card.querySelector('.el-collection-info > div')?.prepend(label);
    }
    const category = ['Shop gifts', 'Explore flowers', 'Discover cakes'][index];
    card.setAttribute('aria-label', chapter[2] + ' — ' + category);
  });
})();
