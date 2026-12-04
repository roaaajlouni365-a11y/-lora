document.addEventListener("DOMContentLoaded", () => {
  const host = document.getElementById("coordinatorProfile");
  if (!host || !window.EventBoxMarketplace || !window.EventBoxAuth) return;

  const params = new URLSearchParams(location.search);
  const coordinatorId = params.get("id");
  const person = EventBoxMarketplace.coordinators().find(
    coordinator => String(coordinator.id) === String(coordinatorId)
  );

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const mediaUrl = value => {
    if (!value) return "";
    try {
      const url = new URL(value, location.href);
      if (["http:", "https:"].includes(url.protocol)) return url.href;
      if (url.protocol === "data:" && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) return url.href;
    } catch (_) {}
    return "";
  };

  const localDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  };

  if (!person) {
    host.innerHTML = `
      <section class="panel coordinator-unavailable">
        <div class="empty">
          <i class="fa-solid fa-user-slash" aria-hidden="true"></i>
          <p>This approved coordinator profile is not available.</p>
          <a class="btn" href="customer-coordinators.html">Browse coordinators</a>
        </div>
      </section>`;
    return;
  }

  const services = EventBoxMarketplace.services(true).filter(
    service => String(service.coordinatorId) === String(person.canonicalOwnerId)
  );
  const portfolio = Array.isArray(person.portfolio) ? person.portfolio : [];
  const businessName = escapeHtml(person.businessName);
  const portrait = mediaUrl(person.image);

  const portfolioMarkup = portfolio.length
    ? portfolio.map((item, index) => item.kind === "video"
      ? `<video class="portfolio-video" data-media-kind="video" controls preload="metadata" src="${escapeHtml(item.src)}" aria-label="Portfolio video ${index + 1}"></video>`
      : `<button type="button" class="portfolio-photo" data-media-kind="photo" data-photo="${mediaUrl(item.src)}" aria-label="Open portfolio photo ${index + 1}"><img loading="lazy" src="${mediaUrl(item.src)}" alt="${escapeHtml(item.name || "Coordinator portfolio photo")}"></button>`
    ).join("")
    : `<p class="muted portfolio-empty">No portfolio media has been shared yet.</p>`;

  const servicesMarkup = services.length
    ? services.map(service => `
      <article class="public-service">
        <img src="${mediaUrl(service.image)}" alt="${escapeHtml(service.name)}" loading="lazy">
        <div class="public-service-body">
          <span class="eyebrow">${escapeHtml(service.category || "EVENT PLANNING")}</span>
          <h3>${escapeHtml(service.name)}</h3>
          <p>${escapeHtml(service.description || "Discuss your requirements with the coordinator.")}</p>
          <footer>
            <strong>${Number(service.price)>0?Number(service.price).toFixed(2)+" JD":"Request a Quote"}</strong>
            <button class="btn small" type="button" data-select-service="${escapeHtml(service.id)}">Request this service</button>
          </footer>
        </div>
      </article>`).join("")
    : `<div class="panel service-empty"><p class="muted">This coordinator has not published services yet. Send a message to discuss your event.</p></div>`;

  const serviceOptions = services.map(service => `
    <option value="${escapeHtml(service.id)}">${escapeHtml(service.name)}</option>`
  ).join("");

  host.innerHTML = `
    <section class="coordinator-public-hero" aria-labelledby="coordinatorName">
      ${person.coverImage?`<img class="coordinator-cover" src="${escapeHtml(mediaUrl(person.coverImage))}" alt="">`:""}
      <div class="coordinator-hero-content">
        <img class="coordinator-avatar" src="${portrait}" alt="${businessName}">
        <div class="coordinator-hero-copy">
          <span class="eyebrow">APPROVED EVENT COORDINATOR · ${escapeHtml(person.city)}</span>
          <h1 id="coordinatorName">${businessName}</h1>
          <p>${escapeHtml(person.description || "Event planning tailored to your celebration.")}</p>
          ${person.phone ? `<a class="coordinator-phone" href="tel:${escapeHtml(person.phone)}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${escapeHtml(person.phone)}</a>` : ""}
        </div>
        <div class="coordinator-hero-actions">
          <button type="button" class="btn secondary coordinator-message-btn" data-open-dialog="contactDialog"><i class="fa-regular fa-comment-dots" aria-hidden="true"></i> Message Coordinator</button>
          <button type="button" class="btn coordinator-availability-btn" data-open-dialog="bookingDialog" aria-label="Check Availability" title="Check Availability"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i> Check Availability</button>
        </div>
      </div>
    </section>

    <nav class="coordinator-profile-tabs" aria-label="Coordinator profile sections">
      <a href="#services">Services &amp; Packages</a>
      <a href="#portfolio">Portfolio</a>
      <a href="#overview">About</a>
    </nav>

    <section id="overview" class="panel coordinator-about">
      <div>
        <span class="eyebrow">GET TO KNOW THE COORDINATOR</span>
        <h2>About</h2>
        <p>${escapeHtml(person.description || "Tell us about your event and the coordinator will help you plan the next steps.")}</p>
      </div>
      <div class="coordinator-about-meta">
        <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(person.city || "Location not provided")}</span>
        ${person.specialization?`<span>${escapeHtml(person.specialization)}</span>`:""}
        ${person.experience?`<span>${escapeHtml(person.experience)}</span>`:""}
        ${person.ownerName ? `<span><i class="fa-regular fa-user" aria-hidden="true"></i> ${escapeHtml(person.ownerName)}</span>` : ""}
        ${person.phone ? `<span><i class="fa-solid fa-phone" aria-hidden="true"></i> ${escapeHtml(person.phone)}</span>` : ""}
      </div>
    </section>

    <section id="portfolio" class="panel coordinator-portfolio">
      <div class="section-heading">
        <div>
          <span class="eyebrow">REAL WORK</span>
          <h2>Portfolio</h2>
          <p class="muted">${portfolio.length ? `${portfolio.length} ${portfolio.length === 1 ? "item" : "items"} from previous events shared by this coordinator.` : "Photos and videos shared by this coordinator."}</p>
        </div>
        <div class="portfolio-filters" role="group" aria-label="Filter portfolio media">
          <button type="button" data-portfolio-filter="all" aria-pressed="true">All</button>
          <button type="button" data-portfolio-filter="photo" aria-pressed="false">Photos</button>
          <button type="button" data-portfolio-filter="video" aria-pressed="false">Videos</button>
        </div>
      </div>
      <div class="portfolio-grid">${portfolioMarkup}</div>
    </section>

    <section id="services" class="coordinator-services-section">
      <div class="section-heading services-heading">
        <div><span class="eyebrow">SERVICES &amp; PACKAGES</span><h2>Services &amp; Packages</h2></div>
      </div>
      <div class="public-services">${servicesMarkup}</div>
    </section>

    <dialog class="coordinator-dialog" id="contactDialog" aria-labelledby="contactDialogTitle">
      <div class="coordinator-dialog-head"><div><span class="eyebrow">START A CONVERSATION</span><h2 id="contactDialogTitle">Contact the Coordinator</h2></div><button type="button" class="dialog-close" data-close-dialog aria-label="Close contact form">&times;</button></div>
      <p class="muted">Share the occasion and ask any questions before you book.</p>
      <form id="contactForm">
        <div class="field"><label for="contactMessage">Your message <span aria-hidden="true">*</span></label><textarea id="contactMessage" name="body" maxlength="2000" required placeholder="We are planning a birthday for about 30 guests…"></textarea></div>
        <p id="contactError" class="form-error" role="alert"></p>
        <div class="dialog-actions"><a class="btn secondary" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(person.canonicalOwnerId)}">My conversations</a><button class="btn" type="submit">Send message</button></div>
      </form>
    </dialog>

    <dialog class="coordinator-dialog" id="bookingDialog" aria-labelledby="bookingDialogTitle">
      <div class="coordinator-dialog-head"><div><span class="eyebrow">BOOKING INQUIRY</span><h2 id="bookingDialogTitle">Request a Date</h2></div><button type="button" class="dialog-close" data-close-dialog aria-label="Close booking form">&times;</button></div>
      <p class="muted">Choose a service to see this coordinator’s available dates and times. Your request is confirmed only after the coordinator responds.</p>
      <form id="bookingForm">
        <div class="field"><label for="serviceId">Service <span aria-hidden="true">*</span></label><select name="serviceId" id="serviceId" required><option value="">Choose a service</option>${serviceOptions}</select></div>
        <section class="booking-availability" aria-label="Choose an available booking date and time">
          <div class="booking-calendar-head">
            <div><h3 id="bookingMonthLabel">Choose a date</h3><p id="bookingAvailabilityHint" class="muted" aria-live="polite">Select a service to view the schedule.</p></div>
            <div class="booking-calendar-nav"><button type="button" id="bookingPrevMonth" aria-label="Previous month"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" id="bookingNextMonth" aria-label="Next month"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>
          </div>
          <div class="booking-calendar-legend" aria-label="Calendar key"><span><i class="available-dot"></i> Available</span><span><i class="limited-dot"></i> Few spots</span><span><i class="unavailable-dot"></i> Booked</span><span><i class="closed-dot"></i> Closed</span></div>
          <div class="booking-calendar-weekdays" aria-hidden="true"><span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span></div>
          <div id="bookingCalendarDays" class="booking-calendar-days" role="group" aria-label="Available dates"></div>
          <input id="bookingDate" name="bookingDate" type="hidden">
          <div class="booking-time-section"><div class="booking-time-heading"><strong id="bookingTimeLabel">Available times</strong><span id="bookingSelectedDate" class="muted"></span></div><div id="bookingTimeSlots" class="booking-time-slots" role="group" aria-label="Available start times"><p class="muted">Choose an available date first.</p></div></div>
          <input id="bookingTime" name="bookingTime" type="hidden">
        </section>
        <div class="field"><label for="bookingLocation">Location or venue</label><input id="bookingLocation" name="location" maxlength="300" placeholder="City or venue"></div>
        <div class="field"><label for="bookingNotes">Event details <span aria-hidden="true">*</span></label><textarea id="bookingNotes" name="notes" maxlength="2000" required placeholder="Occasion, guest count, style, and anything else the coordinator should know."></textarea></div>
        <p id="bookingError" class="form-error" role="alert"></p>
        <div class="dialog-actions"><button class="btn" type="submit"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i> Send booking request</button></div>
      </form>
    </dialog>`;

  const openDialog = dialogId => {
    const dialog = host.querySelector(`#${dialogId}`);
    if (dialogId === "bookingDialog") refreshBookingAvailability();
    if (dialog && !dialog.open) dialog.showModal();
  };

  const bookingForm = host.querySelector("#bookingForm");
  const serviceSelect = host.querySelector("#serviceId");
  if (services.length === 1) serviceSelect.value = String(services[0].id);
  const dateInput = host.querySelector("#bookingDate");
  const timeInput = host.querySelector("#bookingTime");
  const calendarDays = host.querySelector("#bookingCalendarDays");
  const timeSlots = host.querySelector("#bookingTimeSlots");
  const bookingDialog = host.querySelector("#bookingDialog");
  const availabilityHint = host.querySelector("#bookingAvailabilityHint");
  const monthLabel = host.querySelector("#bookingMonthLabel");
  const selectedDateLabel = host.querySelector("#bookingSelectedDate");
  let visibleMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const parseClock = value => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
  };
  const serviceDuration = service => {
    if (Number(service?.durationMinutes) > 0) return Number(service.durationMinutes);
    const value = parseFloat(service?.duration);
    const unit = service?.durationUnit || service?.duration || "";
    return Number.isFinite(value) && value > 0 ? value * (/day/i.test(unit) ? 1440 : /hour/i.test(unit) ? 60 : 1) : 60;
  };
  const activeService = () => services.find(service => String(service.id) === String(serviceSelect.value));
  const belongsToCoordinator = record => {
    const directId = record.coordinatorId ?? record.eventCoordinatorId;
    return directId != null && String(directId).trim() !== ""
      ? String(directId) === String(person.canonicalOwnerId)
      : String(EventBoxMarketplace.ownerFor(record)?.id) === String(person.canonicalOwnerId);
  };
  const coordinatorSettings = () => {
    const records = EventBoxAuth.read("eventCoordinatorAvailability", []).filter(belongsToCoordinator);
    return { records, settings: records[0] || null };
  };
  const coordinatorBookings = () => EventBoxAuth.read("eb.bookings", []).filter(booking =>
    ["pending", "confirmed"].includes(String(booking.status || "").toLowerCase()) &&
    belongsToCoordinator(booking)
  );
  const slotOptionsForDate = (service, settings, date, ignoreBookings = false) => {
    const dayName = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][date.getDay()];
    const schedule = settings?.weeklySchedule?.find(item => String(item.day).toLowerCase() === dayName);
    if (!schedule || schedule.enabled === false || settings.acceptBookings === false) return [];
    const startMinute = parseClock(schedule.start), endMinute = parseClock(schedule.end), duration = serviceDuration(service);
    if (!Number.isFinite(startMinute) || !Number.isFinite(endMinute) || duration <= 0 || endMinute <= startMinute) return [];
    const key = dateKey(date);
    if ((settings.blockedDates || []).some(item => String(item.date || item) === key)) return [];

    const bookings = ignoreBookings ? [] : coordinatorBookings();
    const capacity = Math.max(1, Number(service.maxBookings) || 1);
    const now = Date.now();
    const firstSlot = Math.ceil(startMinute / 30) * 30;
    const slots = [];
    for (let minute = firstSlot; minute + duration <= endMinute; minute += 30) {
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minute / 60), minute % 60);
      const end = new Date(start.getTime() + duration * 60000);
      if (start.getTime() <= now || end.getDate() !== start.getDate()) continue;
      const manuallyBlocked = (settings.blockedSlots || []).some(block => block.date === key && minute < parseClock(block.end) && minute + duration > parseClock(block.start));
      const overlaps = bookings.filter(booking => {
        const otherStart = Date.parse(booking.startAt || (booking.bookingDate && booking.bookingTime && `${booking.bookingDate}T${booking.bookingTime}`));
        const otherEnd = Date.parse(booking.endAt) || otherStart + (Number(booking.durationMinutes) || 60) * 60000;
        return Number.isFinite(otherStart) && start.getTime() < otherEnd && end.getTime() > otherStart;
      });
      const conflict = overlaps.some(booking => String(booking.serviceId) !== String(service.id));
      const booked = manuallyBlocked || conflict || overlaps.length >= capacity;
      slots.push({
        value: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        booked,
        busy: manuallyBlocked,
        limited: !booked && overlaps.length > 0
      });
    }
    return slots;
  };
  const slotsForDate = (service, settings, date) => slotOptionsForDate(service, settings, date).filter(slot => !slot.booked);
  const emptySlots = message => { timeSlots.innerHTML = `<p class="muted">${escapeHtml(message)}</p>`; };
  const renderTimeSlots = () => {
    const service = activeService();
    const date = dateInput.value ? new Date(`${dateInput.value}T12:00:00`) : null;
    if (!service || !date) { selectedDateLabel.textContent = ""; emptySlots("Choose an available date first."); return; }
    selectedDateLabel.textContent = date.toLocaleDateString(localStorage.getItem("eb-lang")==="ar"?"ar-JO":"en-US", { weekday: "short", month: "short", day: "numeric" });
    const { records, settings } = coordinatorSettings();
    if (records.length !== 1) { emptySlots(records.length ? "Availability needs to be reviewed by the coordinator." : "The coordinator has not published availability yet."); return; }
    const slots = slotOptionsForDate(service, settings, date);
    if (!slots.length) { emptySlots("No remaining times on this date. Choose another day."); return; }
    const hasSelection = slots.some(slot => slot.value === timeInput.value && !slot.booked);
    if (timeInput.value && !hasSelection) {
      timeInput.value = "";
      host.querySelector("#bookingError").textContent = "That time was just booked. Please choose another available time.";
    }
    timeSlots.innerHTML = slots.map(slot => {
      const label = new Date(`2000-01-01T${slot.value}`).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      const status = slot.busy ? " · Busy" : slot.booked ? " · Booked" : slot.limited ? " · Few spots" : "";
      return `<button type="button" class="booking-time-slot${slot.booked ? " is-booked" : slot.limited ? " is-limited" : ""}" data-time-slot="${slot.value}" ${slot.booked ? "disabled aria-label=\"" + escapeHtml(`${label}, ${slot.busy ? 'busy' : 'booked'}`) + `\" title=\"${slot.busy ? 'Busy' : 'Booked'}\"` : `aria-pressed="${timeInput.value === slot.value}"`}>${label}${status}</button>`;
    }).join("");
  };
  const refreshBookingAvailability = () => {
    const service = activeService();
    const { records, settings } = coordinatorSettings();
    const now = new Date();
    if (visibleMonth < new Date(now.getFullYear(), now.getMonth(), 1)) visibleMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    monthLabel.textContent = visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    host.querySelector("#bookingPrevMonth").disabled = visibleMonth.getFullYear() === now.getFullYear() && visibleMonth.getMonth() === now.getMonth();
    if (!service) {
      availabilityHint.textContent = "Choose a service above first. Its available dates will appear here.";
    } else if (records.length > 1) {
      availabilityHint.textContent = "The coordinator’s availability needs review. Booking times are temporarily unavailable.";
    } else if (!settings || settings.acceptBookings === false || !Array.isArray(settings.weeklySchedule) || !settings.weeklySchedule.some(day => day.enabled)) {
      availabilityHint.textContent = "The coordinator has not published available times yet.";
    } else if (!settings.weeklySchedule.some(day => day.enabled && parseClock(day.end) - parseClock(day.start) >= serviceDuration(service))) {
      availabilityHint.textContent = "This service takes longer than the coordinator’s working hours on any day. Message the coordinator to arrange a time.";
    } else {
      availabilityHint.textContent = "Choose a day to see its open times. Booked times are marked and cannot be selected.";
    }

    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const gridStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - firstDay.getDay());
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const inMonth = date.getMonth() === visibleMonth.getMonth();
      const isPast = dateKey(date) < dateKey(now);
      const canReadSchedule = service && settings && records.length === 1;
      const slots = canReadSchedule && !isPast ? slotsForDate(service, settings, date) : [];
      const scheduledSlots = canReadSchedule && !isPast ? slotOptionsForDate(service, settings, date, true) : [];
      const timeOptions = canReadSchedule && !isPast ? slotOptionsForDate(service, settings, date) : [];
      const bookedSlots = timeOptions.filter(slot => slot.booked).length;
      const busySlots = timeOptions.filter(slot => slot.busy).length;
      const schedule = settings?.weeklySchedule?.find(item => String(item.day).toLowerCase() === ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][date.getDay()]);
      const isBlocked = (settings?.blockedDates || []).some(item => String(item.date || item) === dateKey(date));
      const isClosed = !schedule || schedule.enabled === false || settings?.acceptBookings === false || isBlocked;
      const isBooked = !isPast && !isClosed && scheduledSlots.length > 0 && slots.length === 0 && bookedSlots > 0;
      const disabled = !inMonth || isPast || isClosed || !scheduledSlots.length;
      const selected = dateKey(date) === dateInput.value;
      const limited = slots.length > 0 && slots.every(slot => slot.limited);
      const state = slots.length ? (bookedSlots ? `${bookedSlots} times unavailable, ${slots.length} available` : limited ? "Few spots left" : "Available") : isPast ? "Past date" : isBlocked ? "Unavailable" : isBooked ? busySlots ? "Busy" : "Fully booked" : isClosed ? "Closed" : canReadSchedule ? "No remaining times" : "Select a service";
      const stateClass = slots.length ? "is-available" : isBooked ? "is-booked" : isBlocked ? "is-blocked" : isPast ? "is-past" : "is-closed";
      cells.push(`<button type="button" class="booking-day${inMonth ? "" : " is-outside"} ${stateClass}${limited ? " is-limited" : ""}${bookedSlots && slots.length ? " is-part-booked" : ""}${selected ? " is-selected" : ""}${dateKey(date) === dateKey(now) ? " is-today" : ""}" data-booking-day="${dateKey(date)}" ${disabled ? "disabled" : ""} aria-pressed="${selected}" aria-label="${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}: ${state}${slots.length ? `, ${slots.length} available times` : ""}" title="${state}"><span>${date.getDate()}</span><i aria-hidden="true"></i></button>`);
    }
    calendarDays.innerHTML = cells.join("");
    renderTimeSlots();
  };

  serviceSelect.addEventListener("change", () => {
    dateInput.value = "";
    timeInput.value = "";
    host.querySelector("#bookingError").textContent = "";
    refreshBookingAvailability();
  });
  host.querySelector("#bookingPrevMonth").addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    refreshBookingAvailability();
  });
  host.querySelector("#bookingNextMonth").addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    refreshBookingAvailability();
  });
  bookingForm.addEventListener("change", event => {
    if (event.target.matches("#bookingDate, #bookingTime")) refreshBookingAvailability();
  });

  const refreshOpenBookingDialog = key => {
    if (!bookingDialog?.open) return;
    if (!key || ["eb.bookings", "eventCoordinatorAvailability", "shopAvailability"].includes(key)) refreshBookingAvailability();
  };
  window.addEventListener("eventbox:data-changed", event => refreshOpenBookingDialog(event.detail));
  window.addEventListener("storage", event => refreshOpenBookingDialog(event.key));

  host.addEventListener("click", event => {
    const dayButton = event.target.closest("[data-booking-day]");
    if (dayButton && !dayButton.disabled) {
      dateInput.value = dayButton.dataset.bookingDay;
      timeInput.value = "";
      host.querySelector("#bookingError").textContent = "";
      refreshBookingAvailability();
      return;
    }

    const slotButton = event.target.closest("[data-time-slot]");
    if (slotButton && !slotButton.disabled) {
      timeInput.value = slotButton.dataset.timeSlot;
      host.querySelectorAll("[data-time-slot]").forEach(button => button.setAttribute("aria-pressed", String(button === slotButton)));
      host.querySelector("#bookingError").textContent = "";
      return;
    }

    const openButton = event.target.closest("[data-open-dialog]");
    if (openButton) {
      openDialog(openButton.dataset.openDialog);
      return;
    }

    const closeButton = event.target.closest("[data-close-dialog]");
    if (closeButton) {
      closeButton.closest("dialog")?.close();
      return;
    }

    const filterButton = event.target.closest("[data-portfolio-filter]");
    if (filterButton) {
      const filter = filterButton.dataset.portfolioFilter;
      host.querySelectorAll("[data-media-kind]").forEach(media => {
        media.hidden = filter !== "all" && media.dataset.mediaKind !== filter;
      });
      host.querySelectorAll("[data-portfolio-filter]").forEach(button => {
        button.setAttribute("aria-pressed", String(button === filterButton));
      });
      return;
    }

    const serviceButton = event.target.closest("[data-select-service]");
    if (serviceButton) {
      host.querySelector("#serviceId").value = serviceButton.dataset.selectService;
      openDialog("bookingDialog");
      return;
    }

    const photoButton = event.target.closest("[data-photo]");
    if (photoButton) {
      const dialog = document.createElement("dialog");
      dialog.className = "portfolio-lightbox";
      const photos = [...host.querySelectorAll(".portfolio-grid [data-photo]")].filter(el => !el.hidden && el.offsetParent !== null).map(el => el.dataset.photo);
      let index = Math.max(0, photos.indexOf(photoButton.dataset.photo));
      dialog.innerHTML = `<button type="button" class="lb-close" aria-label="Close photo">&times;</button><button type="button" class="lb-prev" aria-label="Previous photo">&#8249;</button><img alt="Coordinator portfolio photo"><button type="button" class="lb-next" aria-label="Next photo">&#8250;</button><span class="lb-count"></span>`;
      const show = () => { dialog.querySelector("img").src = photos[index]; dialog.querySelector(".lb-count").textContent = `${index + 1} / ${photos.length}`; };
      const step = d => { index = (index + d + photos.length) % photos.length; show(); };
      document.body.append(dialog);
      show();
      dialog.showModal();
      if (photos.length < 2) dialog.querySelectorAll(".lb-prev,.lb-next").forEach(b => { b.hidden = true; });
      dialog.querySelector(".lb-prev").addEventListener("click", () => step(-1));
      dialog.querySelector(".lb-next").addEventListener("click", () => step(1));
      dialog.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
      dialog.querySelector(".lb-close").addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      return;
    }

    if (event.target.matches("dialog.coordinator-dialog")) event.target.close();
  });

  function sendMessage(body) {
    if (!EventBoxAuth.requireCustomer(location.pathname.split("/").pop() + location.search)) return false;
    const text = String(body || "").trim();
    if (!text) {
      host.querySelector("#contactError").textContent = "Write a message before sending.";
      return false;
    }

    const user = EventBoxAuth.current();
    const rows = EventBoxAuth.read("eb.coordinatorMessages", []);
    rows.push({
      id: EventBoxAuth.id("msg"),
      coordinatorId: person.canonicalOwnerId,
      customerId: user.id,
      customerName: user.name,
      senderId: user.id,
      body: text,
      createdAt: EventBoxAuth.now(),
      readByCoordinator: false,
      readByCustomer: true
    });
    if (!EventBoxAuth.write("eb.coordinatorMessages", rows)) return false;
    EventBoxAuth.broadcast?.("eb.coordinatorMessages");
    EventBoxAuth.notify(person.canonicalOwnerId, "EventCoordinator", "NEW_MESSAGE", "New customer inquiry", `${user.name} sent you an event-planning inquiry.`, rows[rows.length - 1].id);
    return true;
  }

  host.querySelector("#contactForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!sendMessage(new FormData(event.currentTarget).get("body"))) return;
    alert("Your message was sent. You can continue the conversation from My conversations.");
    location.href = `customer-coordinator-messages.html?coordinator=${encodeURIComponent(person.canonicalOwnerId)}`;
  });

  host.querySelector("#bookingForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!EventBoxAuth.requireCustomer(location.pathname.split("/").pop() + location.search)) return;

    const data = Object.fromEntries(new FormData(event.currentTarget));
    const service = services.find(item => String(item.id) === String(data.serviceId));
    const error = host.querySelector("#bookingError");
    if (!service) {
      error.textContent = "Choose one of this coordinator’s available services.";
      return;
    }

    const start = new Date(`${data.bookingDate}T${data.bookingTime}`);
    if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) {
      error.textContent = "Choose a future date and time.";
      return;
    }

    const { records, settings } = coordinatorSettings();
    const currentSlots = records.length === 1 && settings ? slotsForDate(service, settings, start) : [];
    if (!currentSlots.some(slot => slot.value === data.bookingTime)) {
      error.textContent = "That time is no longer available. Please choose another date or time.";
      dateInput.value = "";
      timeInput.value = "";
      refreshBookingAvailability();
      return;
    }

    const result = EventBoxAuth.createBooking({
      providerId: person.id,
      serviceId: service.id,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
      startAt: start.toISOString(),
      notes: data.notes,
      location: data.location
    });
    if (!result.ok) {
      error.textContent = result.message;
      return;
    }

    alert(result.alreadySaved
      ? "You already have this request recorded."
      : "Request sent. It will show as pending until the coordinator confirms it.");
    location.href = "customer-bookings.html";
  });
});

;document.addEventListener('DOMContentLoaded',()=>{const host=document.getElementById('coordinatorProfile');if(!host?.querySelector('.coordinator-public-hero'))return;document.body.classList.add('coordinator-refined');const services=host.querySelector('#services');host.querySelector('.coordinator-profile-tabs').after(services);const back=document.createElement('a');back.href='customer-coordinators.html';back.className='coordinator-back';back.textContent=localStorage.getItem('eb-lang')==='ar'?'العودة إلى المنسقين':'← Back to Coordinators';host.prepend(back);host.querySelectorAll('img').forEach(img=>{if(!img.getAttribute('src')){img.hidden=true;if(img.classList.contains('coordinator-avatar')){const initials=document.createElement('span');initials.className='coordinator-avatar coordinator-initials';initials.textContent=host.querySelector('h1').textContent.trim().split(/\s+/).slice(0,2).map(p=>p[0]).join('');img.after(initials)}}else img.onerror=()=>{img.hidden=true}});const links=[...host.querySelectorAll('.coordinator-profile-tabs a')];const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){links.forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+entry.target.id))}},{rootMargin:'-110px 0px -50% 0px'});for(const id of ['services','portfolio','overview']){const section=host.querySelector('#'+id);if(section)observer.observe(section)}document.documentElement.dir=localStorage.getItem('eb-lang')==='ar'?'rtl':'ltr';});
