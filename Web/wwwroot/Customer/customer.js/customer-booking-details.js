// Booking details for the signed-in Customer (a coordinator service booking).
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const auth = window.EventBoxAuth;
    const customer = auth && auth.customerLoggedIn && auth.customerLoggedIn() ? auth.current() : null;
    if (!customer) { window.location.href = "customer-login.html"; return; }

    const $ = id => document.getElementById(id);
    const content = $("detailsContent"), loading = $("detailsLoading"), notFound = $("detailsNotFound");
    const bookingId = new URLSearchParams(window.location.search).get("id") || "";

    const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const key = status => String(status || "Pending").trim().toLowerCase().replace(/\s+/g, "-");
    const safeImage = src => typeof src === "string" && /^(data:image\/(png|jpe?g|webp|gif);|https?:\/\/|\.\.?\/|\/)/i.test(src) ? src : "";
    const validDate = d => d instanceof Date && !Number.isNaN(d.getTime());
    const fmtDate = d => validDate(d) ? d.toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }) : "Date not set";
    const fmtTime = d => validDate(d) ? d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
    const fmtStamp = v => { const d = new Date(v); return validDate(d) ? d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) : ""; };
    function fmtDuration(minutes) {
        if (!(minutes > 0)) return "Not set";
        const h = Math.floor(minutes / 60), m = minutes % 60;
        return [h ? h + (h === 1 ? " hour" : " hours") : "", m ? m + " min" : ""].filter(Boolean).join(" ");
    }
    const statusIcon = { pending: "fa-hourglass-half", confirmed: "fa-circle-check", "in-progress": "fa-spinner", completed: "fa-flag-checkered", rejected: "fa-circle-xmark", cancelled: "fa-ban" };

    function find() {
        const b = window.EventBoxCustomerRecords.bookings().find(x => String(x.id) === bookingId);
        if (!b || b.productId || b.shopOwnerId || String(b.providerRole || "") === "ShopOwner") return null;
        return b;
    }

    function render() {
        let b;
        try { b = find(); } catch (_) { b = null; }
        loading.hidden = true;
        if (!b) { content.hidden = true; notFound.hidden = false; return; }
        notFound.hidden = true;

        const service = (window.EventBoxMarketplace?.services?.(true) || []).find(s => String(s.id) === String(b.serviceId)) || null;
        const coordinator = (auth.users ? auth.users() : []).find(u => u.role === "EventCoordinator" &&
            [u.id, u.providerId].some(id => id != null && String(id) === String(b.coordinatorId ?? b.providerId))) || null;
        const coordinatorId = coordinator?.id ?? b.coordinatorId ?? b.providerId;
        const start = new Date(b.startAt || ((b.bookingDate || "") + "T" + (b.bookingTime || "00:00")));
        const end = b.endAt ? new Date(b.endAt) : null;
        const minutes = validDate(start) && validDate(end) ? Math.round((end - start) / 60000) : Number(b.durationMinutes) || 0;
        const s = key(b.status);
        const price = b.price != null && b.price !== "" && Number(b.price) > 0 ? Number(b.price).toFixed(2) + " JD" : "Price to be agreed with coordinator";
        const image = safeImage(service?.image || service?.imageUrl || (Array.isArray(service?.images) ? service.images[0] : ""));
        const reviewed = (auth.read("reviews", []) || []).some(r => String(r.customerId) === String(customer.id) && String(r.bookingId || "") === String(b.id) && !r.isDemo);
        const history = Array.isArray(b.statusHistory) ? b.statusHistory : [];
        const row = (label, value, icon) => `<div class="detail-row"><span class="detail-icon"><i class="${icon}" aria-hidden="true"></i></span><div><span class="detail-label">${label}</span><strong>${value}</strong></div></div>`;

        content.innerHTML = `
            <div class="details-top">
                <div class="details-media">${image ? `<img src="${esc(image)}" alt="">` : `<i class="fa-solid fa-calendar-day" aria-hidden="true"></i>`}</div>
                <div class="details-title">
                    <span class="booking-category">${esc(service?.category || "Event service")}</span>
                    <h1>${esc(b.serviceName || service?.name || "Event service")}</h1>
                    <p class="booking-ref">Booking ${esc(b.bookingNumber || b.id)}</p>
                </div>
                <span class="booking-status status-${esc(s)}"><i class="fa-solid ${statusIcon[s] || "fa-circle"}" aria-hidden="true"></i> ${esc(b.status || "Pending")}</span>
            </div>
            <div class="details-grid">
                ${row("Event coordinator", esc(coordinator?.name && coordinator.name !== coordinator.businessName ? coordinator.name + " · " + (coordinator.businessName || "") : (coordinator?.businessName || b.providerName || "Event coordinator")), "fa-solid fa-user-tie")}
                ${row("Event date", esc(fmtDate(start)), "fa-regular fa-calendar")}
                ${row("Time", esc(validDate(start) ? fmtTime(start) + (validDate(end) ? " – " + fmtTime(end) : "") : "Not set"), "fa-regular fa-clock")}
                ${row("Duration", esc(fmtDuration(minutes)), "fa-solid fa-hourglass-half")}
                ${row("Location", esc(b.location || "Not provided"), "fa-solid fa-location-dot")}
                ${row("Price", esc(price), "fa-solid fa-tag")}
            </div>
            ${b.notes ? `<div class="details-notes"><span class="detail-label">Your event details</span><p>${esc(b.notes)}</p></div>` : ""}
            ${history.length ? `<div class="details-history"><span class="detail-label">Status history</span><ol>${history.map(h => `<li><strong>${esc(h.status)}</strong><span>${esc(fmtStamp(h.timestamp))}</span>${h.reason ? `<em>${esc(h.reason)}</em>` : ""}</li>`).join("")}</ol></div>` : ""}
            <div class="booking-actions details-actions">
                ${coordinatorId ? `<a class="action-secondary" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(coordinatorId)}&booking=${encodeURIComponent(b.id)}"><i class="fa-regular fa-comments" aria-hidden="true"></i> Message Coordinator</a>` : ""}
                ${s === "completed" && !reviewed ? `<a class="action-secondary" href="customer-reviews.html?providerId=${encodeURIComponent(coordinatorId || "")}&bookingId=${encodeURIComponent(b.id)}&serviceId=${encodeURIComponent(b.serviceId || "")}"><i class="fa-regular fa-star" aria-hidden="true"></i> Leave a Review</a>` : ""}
                ${s === "pending" || s === "confirmed" ? `<button type="button" class="action-danger" id="cancelThisBooking"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Cancel Booking</button>` : ""}
            </div>`;
        content.hidden = false;

        const cancel = $("cancelThisBooking");
        if (cancel) cancel.addEventListener("click", () => {
            const reason = window.prompt("Why are you cancelling this booking? The coordinator will see your reason.");
            if (reason == null) return;
            if (!reason.trim()) { window.alert("Please enter a reason to cancel the booking."); return; }
            cancel.disabled = true;
            const result = window.EventBoxTransactions.updateBooking(b.id, "Cancelled", reason.trim());
            if (!result.ok) { window.alert(result.message || "This booking could not be cancelled."); cancel.disabled = false; }
            render();
        });
    }

    for (const name of ["storage", "eventbox:data-changed", "focus"]) window.addEventListener(name, render);
    render();
});
