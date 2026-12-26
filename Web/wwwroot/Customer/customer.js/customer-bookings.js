// My Bookings: the signed-in Customer's bookings of Event Coordinator services.
// Product purchases (cakes, gifts, flowers...) are orders and live on My Orders only.
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const auth = window.EventBoxAuth;
    const customer = auth && auth.customerLoggedIn && auth.customerLoggedIn() ? auth.current() : null;
    if (!customer) {
        // Only a signed-out visitor is sent to sign in; the session is never cleared here.
        window.location.href = "customer-login.html";
        return;
    }

    const $ = id => document.getElementById(id);
    const list = $("bookingsList"), loading = $("bookingsLoading"), errorBox = $("bookingsError");
    const emptyState = $("emptyState"), noMatch = $("noMatchState"), summary = $("bookingsSummary");
    const search = $("bookingSearch");
    const upcoming=document.createElement('button');upcoming.type='button';upcoming.className='bookings-tab';upcoming.dataset.status='upcoming';upcoming.setAttribute('aria-pressed','false');upcoming.textContent='Upcoming';document.querySelector('.bookings-tabs').children[0].after(upcoming);
    const tabs = Array.from(document.querySelectorAll(".bookings-tab[data-status]"));
    let selectedStatus = "all";

    const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const key = status => String(status || "Pending").trim().toLowerCase().replace(/\s+/g, "-");
    const safeImage = src => typeof src === "string" && /^(data:image\/(png|jpe?g|webp|gif);|https?:\/\/|\.\.?\/|\/)/i.test(src) ? src : "";

    function services() {
        try { return window.EventBoxMarketplace?.services?.(true) || []; } catch (_) { return []; }
    }
    function users() {
        try { return auth.users ? auth.users() : []; } catch (_) { return []; }
    }

    // Bookings of coordinator services only. Records from a shop (products) are not bookings.
    function isServiceBooking(b) {
        if (b.productId || b.shopOwnerId || String(b.providerRole || "") === "ShopOwner") return false;
        return String(b.providerRole || "") === "EventCoordinator" || b.coordinatorId != null;
    }

    function load() {
        const allServices = services(), allUsers = users();
        return window.EventBoxCustomerRecords.bookings().filter(isServiceBooking).map(b => {
            const service = allServices.find(s => String(s.id) === String(b.serviceId)) || null;
            const coordinator = allUsers.find(u => u.role === "EventCoordinator" &&
                [u.id, u.providerId].some(id => id != null && String(id) === String(b.coordinatorId ?? b.providerId))) || null;
            const start = new Date(b.startAt || ((b.bookingDate || "") + "T" + (b.bookingTime || "00:00")));
            const minutes = Number(b.durationMinutes) || (b.endAt ? Math.round((Date.parse(b.endAt) - start.getTime()) / 60000) : Number(service?.durationMinutes) || 0);
            const end = b.endAt ? new Date(b.endAt) : (minutes > 0 ? new Date(start.getTime() + minutes * 60000) : null);
            return {
                raw: b,
                id: String(b.id),
                reference: b.bookingNumber || b.id,
                status: String(b.status || "Pending"),
                serviceId: b.serviceId,
                serviceName: b.serviceName || service?.name || "Event service",
                category: service?.category || b.category || "Event service",
                image: safeImage(service?.image || service?.imageUrl || (Array.isArray(service?.images) ? service.images[0] : "") || b.serviceImage),
                coordinatorId: coordinator?.id ?? b.coordinatorId ?? b.providerId,
                coordinatorName: coordinator?.name || "",
                businessName: coordinator?.businessName || b.providerName || window.EventBoxMarketplace.providerText("Event coordinator", coordinator),
                text: value => window.EventBoxMarketplace.providerText(value, coordinator),
                start, end, minutes,
                location: b.location || "",
                price: b.price != null && b.price !== "" && Number(b.price) > 0 ? Number(b.price) : null,
                // Same condition as the details page, where the customer accepts or declines the offer.
                offer: b.quote?.status === "Offered" && b.status === "Pending" ? Number(b.quote.price) : null,
                createdAt: Date.parse(b.createdAt) || 0
            };
        });
    }

    const validDate = d => d instanceof Date && !Number.isNaN(d.getTime());
    const fmtDate = d => validDate(d) ? d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }) : "Date not set";
    const fmtTime = d => validDate(d) ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
    function fmtDuration(minutes) {
        if (!(minutes > 0)) return "";
        const h = Math.floor(minutes / 60), m = minutes % 60;
        return [h ? h + (h === 1 ? " hour" : " hours") : "", m ? m + " min" : ""].filter(Boolean).join(" ");
    }
    function reviewed(booking) {
        try {
            return (auth.read("reviews", []) || []).some(r => String(r.customerId) === String(customer.id) && String(r.bookingId || "") === booking.id && !r.isDemo);
        } catch (_) { return false; }
    }

    const statusIcon = { pending: "fa-hourglass-half", confirmed: "fa-circle-check", "in-progress": "fa-spinner", completed: "fa-flag-checkered", rejected: "fa-circle-xmark", cancelled: "fa-ban" };

    function card(b) {
        const s = key(b.status);
        const canCancel = s === "pending" || s === "confirmed";
        const canReview = s === "completed" && !reviewed(b);
        const coordinatorLine = b.coordinatorName && b.coordinatorName !== b.businessName
            ? `${esc(b.coordinatorName)} · ${esc(b.businessName)}` : esc(b.businessName);
        const time = validDate(b.start) ? fmtTime(b.start) + (validDate(b.end) ? " – " + fmtTime(b.end) : "") : "Time not set";
        const duration = fmtDuration(b.minutes);
        const messageUrl = "customer-coordinator-messages.html?coordinator=" + encodeURIComponent(b.coordinatorId || "") + "&booking=" + encodeURIComponent(b.id);
        const reviewUrl = "customer-reviews.html?providerId=" + encodeURIComponent(b.coordinatorId || "") + "&bookingId=" + encodeURIComponent(b.id) + "&serviceId=" + encodeURIComponent(b.serviceId || "");
        return `<article class="booking-card" data-id="${esc(b.id)}">
            <div class="booking-media">${b.image ? `<img src="${esc(b.image)}" alt="" loading="lazy">` : `<i class="fa-solid fa-calendar-day" aria-hidden="true"></i>`}</div>
            <div class="booking-info">
                <span class="booking-category">${esc(b.category)}</span>
                <h3>${esc(b.serviceName)}</h3>
                <p class="booking-ref">Booking ${esc(b.reference)}</p>
                <ul class="booking-meta">
                    <li><i class="fa-solid fa-user-tie" aria-hidden="true"></i>${coordinatorLine}</li>
                    <li><i class="fa-regular fa-calendar" aria-hidden="true"></i>${esc(fmtDate(b.start))}</li>
                    <li><i class="fa-regular fa-clock" aria-hidden="true"></i>${esc(time)}${duration ? ` <span class="muted">(${esc(duration)})</span>` : ""}</li>
                    ${b.location ? `<li><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${esc(b.location)}</li>` : ""}
                </ul>
            </div>
            <div class="booking-side">
                <span class="booking-status status-${esc(s)}"><i class="fa-solid ${statusIcon[s] || "fa-circle"}" aria-hidden="true"></i> ${esc(b.status)}</span>
                ${b.offer != null ? `<span class="booking-status status-in-progress"><i class="fa-solid fa-tag" aria-hidden="true"></i> ${localStorage.getItem("eb-lang") === "ar" ? "وصلك عرض سعر" : "Price offer received"}</span>` : ""}
                <strong class="booking-price${(b.offer ?? b.price) == null ? " tba" : ""}">${(b.offer ?? b.price) == null ? b.text("Price to be agreed with coordinator") : (b.offer ?? b.price).toFixed(2) + " JOD"}</strong>
            </div>
            <div class="booking-actions">
                    <a class="action-primary" href="customer-booking-details.html?id=${encodeURIComponent(b.id)}"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> View Details</a>
                    ${b.coordinatorId ? `<a class="action-secondary" href="${messageUrl}"><i class="fa-regular fa-comments" aria-hidden="true"></i> ${b.text("Message Coordinator")}</a>` : ""}
                    ${canReview ? `<a class="action-secondary" href="${reviewUrl}"><i class="fa-regular fa-star" aria-hidden="true"></i> Leave a Review</a>` : ""}
                    ${canCancel ? `<button type="button" class="action-danger" data-cancel="${esc(b.id)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Cancel Booking</button>` : ""}
            </div>
        </article>`;
    }

    let lastSignature = null;
    function render(force) {
        let bookings;
        try {
            bookings = load();
        } catch (error) {
            loading.hidden = true; list.hidden = true; emptyState.hidden = true; noMatch.hidden = true;
            errorBox.textContent = "Your bookings could not be loaded. Please refresh the page and try again.";
            errorBox.hidden = false;
            return;
        }
        const query = search.value.trim().toLowerCase();
        const signature = JSON.stringify([bookings.map(b => [b.id, b.status, b.price, b.offer, b.raw.updatedAt]), query, selectedStatus]);
        if (!force && signature === lastSignature) return;
        lastSignature = signature;
        loading.hidden = true; errorBox.hidden = true;

        const counts = { all: bookings.length };
        bookings.forEach(b => { const k = key(b.status); counts[k] = (counts[k] || 0) + 1; });
        tabs.forEach(tab => {
            const active = tab.dataset.status === selectedStatus;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-pressed", String(active));
            const count = tab.querySelector("[data-count]");
            if (count) count.textContent = "(" + (counts[tab.dataset.status] || 0) + ")";
        });

        const filtered = bookings.filter(b => {
            if(selectedStatus==='upcoming'){if(!['pending','confirmed','in-progress'].includes(key(b.status))||!validDate(b.start)||b.start<new Date())return false;}
            else if (selectedStatus !== "all" && key(b.status) !== selectedStatus) return false;
            if (!query) return true;
            return [b.id, b.reference, b.serviceName, b.coordinatorName, b.businessName].some(v => String(v || "").toLowerCase().includes(query));
        }).sort((a, b) => (b.start.getTime() || b.createdAt) - (a.start.getTime() || a.createdAt));

        summary.textContent = bookings.length ? `Showing ${filtered.length} of ${bookings.length} booking${bookings.length === 1 ? "" : "s"}` : "";
        emptyState.hidden = bookings.length !== 0;
        noMatch.hidden = !(bookings.length && !filtered.length);
        list.hidden = !filtered.length;
        list.innerHTML = filtered.map(card).join("");
    }

    tabs.forEach(tab => tab.addEventListener("click", () => { selectedStatus = tab.dataset.status; render(true); }));
    search.addEventListener("input", () => render(true));
    $("clearBookingFilters").addEventListener("click", () => { search.value = ""; selectedStatus = "all"; render(true); });

    list.addEventListener("click", event => {
        const button = event.target.closest("[data-cancel]");
        if (!button) return;
        const booking = window.EventBoxCustomerRecords.bookings().find(b => String(b.id) === button.dataset.cancel);
        const reason = window.prompt(window.EventBoxMarketplace.providerText("Why are you cancelling this booking? The coordinator will see your reason.", booking?.coordinatorId ?? booking?.providerId));
        if (reason == null) return;
        if (!reason.trim()) { window.alert("Please enter a reason to cancel the booking."); return; }
        button.disabled = true;
        const result = window.EventBoxTransactions.updateBooking(button.dataset.cancel, "Cancelled", reason.trim());
        if (!result.ok) { window.alert(result.message || "This booking could not be cancelled."); button.disabled = false; }
        render(true);
    });

    for (const name of ["storage", "eventbox:data-changed", "eventbox:account-activated", "focus"]) window.addEventListener(name, () => render(false));
    render(true);
});
