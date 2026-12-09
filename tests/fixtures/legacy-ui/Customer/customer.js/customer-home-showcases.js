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
    let feedbackMotionSync = () => {};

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
        const featured = coordinators.length ? coordinators : demoCoordinators.map((person) => ({ ...person, isDemo: true }));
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

    function renderFeedback() {
        const host = document.getElementById("homeFeedbackCards");
        if (!host) return;

        const publishedReviews = readArray("reviews")
            .filter((review) => !review?.isDemo)
            .filter((review) => review && ["Published", "Approved"].includes(String(review.status || "Published")))
            .filter((review) => String(review.comment || "").trim() && Number(review.rating) >= 1 && Number(review.rating) <= 5)
            .sort((a, b) => Date.parse(b.createdAt || 0) - Date.parse(a.createdAt || 0));
        const reviews = publishedReviews.length ? publishedReviews.slice(0, 12) : demoReviews;

        if (!reviews.length) {
            host.innerHTML = `
                <article class="showcase-empty feedback-empty">
                    <span class="showcase-empty-icon" aria-hidden="true"><i class="fa-regular fa-heart"></i></span>
                    <div><h3>Be the first to share a little love</h3><p>Tell us how EventBox helped with your gift or celebration.</p></div>
                    <a class="showcase-card-link" href="customer-feedback.html">Leave feedback <span aria-hidden="true">→</span></a>
                </article>`;
            return;
        }

        const cards = reviews.map((review) => {
            const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
            const customer = review.customerName || "EventBox Customer";
            const occasion = review.type || review.targetName || "EventBox experience";
            return `
                <article class="feedback-quote-card">
                    <div class="feedback-card-top"><span class="feedback-love-label">LOVE NOTE FROM</span><span class="feedback-avatar" aria-hidden="true">${escapeHTML(customer.trim().charAt(0).toUpperCase() || "E")}</span></div>
                    <strong class="feedback-customer">${escapeHTML(customer)}</strong>
                    <div class="feedback-stars" role="img" aria-label="Rated ${rating} out of 5">${"★".repeat(rating)}<span>${"★".repeat(5 - rating)}</span></div>
                    ${review.isDemo ? `<span class="feedback-demo-badge">Demo review</span>` : ""}
                    <p class="feedback-quote">${escapeHTML(review.comment)}</p>
                    <div class="feedback-author"><span>Celebrated with</span> <strong>${escapeHTML(occasion)}</strong> <span aria-hidden="true">→</span></div>
                </article>`;
        }).join("");
        const duration = Math.max(30, reviews.length * 8);
        host.innerHTML = `
            <div class="feedback-marquee-track${reviews.length > 1 ? " is-moving" : ""}" style="--feedback-duration:${duration}s">
                <div class="feedback-marquee-group">${cards}</div>
                ${reviews.length > 1 ? `<div class="feedback-marquee-group" aria-hidden="true">${cards}</div>` : ""}
            </div>`;
    }

    function setupFeedbackCarousel() {
        const track = document.getElementById("homeFeedbackCards");
        const button = document.getElementById("feedbackPauseBtn");
        if (!track || !button) return;

        let paused = false;
        feedbackMotionSync = () => {
            const marquee = track.querySelector(".feedback-marquee-track");
            const isMoving = Boolean(marquee?.classList.contains("is-moving"));
            if (marquee) marquee.classList.toggle("is-paused", paused || document.hidden);
            button.hidden = !isMoving;
            button.textContent = paused ? "▶ Resume reviews" : "Ⅱ Pause reviews";
            button.setAttribute("aria-pressed", String(paused));
        };

        button.addEventListener("click", () => {
            paused = !paused;
            feedbackMotionSync();
        });
        document.addEventListener("visibilitychange", feedbackMotionSync);
        feedbackMotionSync();
    }

    function refresh() {
        renderCoordinators();
        renderFeedback();
        coordinatorMotionSync();
        feedbackMotionSync();
    }

    document.addEventListener("DOMContentLoaded", () => { refresh(); setupCoordinatorCarousel(); setupFeedbackCarousel(); });
    window.addEventListener("storage", (event) => {
        if (!event.key || ["reviews", "eb.users.v1", "eb.users", "eventCoordinatorServices", "adminServices", "shopServices", "shopOwnerServices"].includes(event.key)) refresh();
    });
    window.addEventListener("eventbox:data-changed", refresh);
})();
