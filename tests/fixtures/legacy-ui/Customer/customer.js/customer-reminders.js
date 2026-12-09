document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }

        const pageParams = new URLSearchParams(window.location.search);


        const remindersGrid =
            document.getElementById(
                "remindersGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const reminderSearch =
            document.getElementById(
                "reminderSearch"
            );

        const reminderFilter =
            document.getElementById(
                "reminderFilter"
            );

        const reminderModal =
            document.getElementById(
                "reminderModal"
            );

        const deleteModal =
            document.getElementById(
                "deleteModal"
            );

        const reminderForm =
            document.getElementById(
                "reminderForm"
            );

        const recipientSelect =
            document.getElementById(
                "recipientSelect"
            );

        const occasionType =
            document.getElementById(
                "occasionType"
            );

        const customOccasion =
            document.getElementById(
                "customOccasion"
            );

        const customOccasionGroup =
            document.getElementById(
                "customOccasionGroup"
            );

        const occasionDate =
            document.getElementById(
                "occasionDate"
            );

        const reminderBudget =
            document.getElementById(
                "reminderBudget"
            );

        const repeatYearly =
            document.getElementById(
                "repeatYearly"
            );

        const reminderNotes =
            document.getElementById(
                "reminderNotes"
            );

        const giftPlanEnabled = document.getElementById("giftPlanEnabled");
        const giftPlanFields = document.getElementById("giftPlanFields");
        const giftProductSelect = document.getElementById("giftProductSelect");
        const giftVariantGroup = document.getElementById("giftVariantGroup");
        const giftVariantSelect = document.getElementById("giftVariantSelect");
        const giftDeliveryMode = document.getElementById("giftDeliveryMode");
        const automaticGiftFields = document.getElementById("automaticGiftFields");
        const giftDeliveryAddress = document.getElementById("giftDeliveryAddress");
        const giftDeliveryTiming = document.getElementById("giftDeliveryTiming");
        const giftPaymentMethod = document.getElementById("giftPaymentMethod");
        const automaticGiftConsent = document.getElementById("automaticGiftConsent");
        let availableGiftProducts = [];


        let submittingReminder = false;
        let editingId = null;
        let deletingId = null;


        // =========================
        // STORAGE
        // =========================

        function readArray(key) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function getReminders() {

            return readArray(
                "customerReminders"
            );

        }


        function saveReminders(reminders) {

            localStorage.setItem(
                "customerReminders",
                JSON.stringify(
                    reminders
                )
            );

        }


        function belongsToCustomer(record) { return EventBoxCustomerRecords.owns(record, currentCustomer); }

        function loadGiftProducts() {
            const marketplace = window.EventBoxMarketplace;
            availableGiftProducts = (marketplace?.products?.() || []).filter(product => {
                const owner = marketplace.ownerFor(product);
                return marketplace.catalogueVisible(product) && product.availability !== false && Number(product.stock) > 0 &&
                    owner?.role === "ShopOwner" && owner.accountApprovalStatus === "Approved" &&
                    owner.accountAccessStatus === "Active" && !owner.deletedAt &&
                    (!Array.isArray(product.variants) || product.variants.some(variant => variant.available !== false && Number(variant.stockQuantity ?? variant.stock) > 0));
            });
            giftProductSelect.innerHTML = '<option value="">Choose an available product</option>';
            availableGiftProducts.forEach((product, index) => {
                const option = document.createElement("option");
                option.value = String(index);
                option.textContent = `${product.name} — ${Number(product.price).toFixed(2)} JD`;
                giftProductSelect.appendChild(option);
            });
            updateGiftVariants();
        }

        function selectedGiftProduct() {
            return availableGiftProducts[Number(giftProductSelect.value)] || null;
        }

        function updateGiftVariants(selectedId = "") {
            const product = selectedGiftProduct();
            const variants = Array.isArray(product?.variants) ? product.variants : [];
            giftVariantSelect.innerHTML = '<option value="">Choose an option</option>';
            variants.filter(variant => variant.available !== false && Number(variant.stockQuantity ?? variant.stock) > 0).forEach(variant => {
                const option = document.createElement("option");
                option.value = String(variant.id);
                option.textContent = `${variant.name || variant.label || variant.value || "Option"} — ${Number(variant.price ?? product.price).toFixed(2)} JD`;
                giftVariantSelect.appendChild(option);
            });
            giftVariantGroup.hidden = !giftPlanEnabled.checked || !variants.length;
            giftVariantSelect.required = giftPlanEnabled.checked && variants.length > 0;
            if (selectedId) giftVariantSelect.value = String(selectedId);
        }

        function loadGiftPaymentMethods(selectedId = "") {
            const previousSelection = selectedId || giftPaymentMethod.value;
            const methods = readArray("paymentMethods").filter(belongsToCustomer);
            giftPaymentMethod.innerHTML = '<option value="">Choose a saved payment method</option>';
            methods.forEach(method => {
                const option = document.createElement("option");
                option.value = String(method.id);
                option.textContent = `${method.brand || "Card"} ending in ${method.last4 || "••••"}${method.isDefault ? " · Default" : ""}`;
                giftPaymentMethod.appendChild(option);
            });
            if (!methods.length) {
                giftPaymentMethod.options[0].textContent = "No saved payment methods found";
            }
            if (previousSelection) giftPaymentMethod.value = String(previousSelection);
            if (!giftPaymentMethod.value && methods.length) {
                giftPaymentMethod.value = String((methods.find(method => method.isDefault) || methods[0]).id);
            }
        }

        function syncGiftDeliveryMode() {
            const automatic = giftPlanEnabled.checked && giftDeliveryMode.value === "Automatic";
            automaticGiftFields.hidden = !automatic;
            giftDeliveryAddress.required = automatic;
            giftDeliveryTiming.required = automatic;
            giftPaymentMethod.required = automatic;
            automaticGiftConsent.required = automatic;
            if (automatic) {
                repeatYearly.checked = true;
                loadGiftPaymentMethods();
            }
        }

        function syncGiftPlan() {
            giftPlanFields.hidden = !giftPlanEnabled.checked;
            giftProductSelect.required = giftPlanEnabled.checked;
            if (giftPlanEnabled.checked) loadGiftProducts();
            else updateGiftVariants();
            if (giftPlanEnabled.checked) repeatYearly.checked = true;
            syncGiftDeliveryMode();
        }

        function reminderGiftSnapshot() {
            if (!giftPlanEnabled.checked) return { giftPlanEnabled: false, giftProductId: "", giftProductSourceKey: "", giftProductName: "", giftVariantId: "", giftVariantName: "", giftDeliveryMode: "Reminder", giftDeliveryAddress: "", giftDeliveryTiming: "occasion", giftPaymentMethodId: "", automaticGiftConsent: false };
            const product = selectedGiftProduct();
            const variant = product?.variants?.find(item => String(item.id) === String(giftVariantSelect.value));
            return {
                giftPlanEnabled: true,
                giftProductId: product?.id || "",
                giftProductSourceKey: product?.__source || "",
                giftProductName: product?.name || "",
                giftVariantId: variant?.id || "",
                giftVariantName: variant ? (variant.name || variant.label || variant.value || "Option") : "",
                giftDeliveryMode: giftDeliveryMode.value === "Automatic" ? "Automatic" : "Reminder",
                giftDeliveryAddress: giftDeliveryMode.value === "Automatic" ? giftDeliveryAddress.value.trim() : "",
                giftDeliveryTiming: giftDeliveryMode.value === "Automatic" ? giftDeliveryTiming.value : "occasion",
                giftPaymentMethodId: giftDeliveryMode.value === "Automatic" ? giftPaymentMethod.value : "",
                automaticGiftConsent: giftDeliveryMode.value === "Automatic" && automaticGiftConsent.checked
            };
        }

        function escapeHTML(value) {
            return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
        }


        // =========================
        // RECIPIENTS
        // =========================

        function loadRecipients() {

            const recipients =
                readArray(
                    "customerRecipients"
                ).filter(
                    belongsToCustomer
                );


            recipientSelect.innerHTML =
                `
                <option value="">
                    Select recipient
                </option>
                `;


            recipients.forEach(
                function (recipient) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        recipient.id;


                    option.textContent =
                        recipient.name ||
                        recipient.fullName ||
                        "Recipient";


                    recipientSelect.appendChild(
                        option
                    );

                }
            );

        }


        // =========================
        // DATE HELPERS
        // =========================

        function nextOccurrence(
            dateValue,
            yearly
        ) {

            const source =
                new Date(
                    dateValue +
                    "T00:00:00"
                );


            if (
                Number.isNaN(
                    source.getTime()
                )
            ) {

                return null;

            }


            if (!yearly) {

                return source;

            }


            const today =
                new Date();


            today.setHours(
                0,
                0,
                0,
                0
            );


            let next =
                new Date(
                    today.getFullYear(),
                    source.getMonth(),
                    source.getDate()
                );


            if (
                next <
                today
            ) {

                next =
                    new Date(
                        today.getFullYear() + 1,
                        source.getMonth(),
                        source.getDate()
                    );

            }


            return next;

        }


        function daysUntil(
            dateValue,
            yearly
        ) {

            const next =
                nextOccurrence(
                    dateValue,
                    yearly
                );


            if (!next) {
                return null;
            }


            const today =
                new Date();


            today.setHours(
                0,
                0,
                0,
                0
            );


            return Math.ceil(
                (
                    next -
                    today
                ) /
                86400000
            );

        }


        function formatDate(
            dateValue,
            yearly
        ) {

            const date =
                nextOccurrence(
                    dateValue,
                    yearly
                );


            if (!date) {
                return "—";
            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            );

        }


        function daysLabel(days) {

            if (days === null) {
                return "";
            }


            if (days === 0) {
                return "Today";
            }


            if (days === 1) {
                return "Tomorrow";
            }


            if (days < 0) {
                return "Passed";
            }


            return (
                days +
                " days left"
            );

        }


        // =========================
        // RENDER
        // =========================

        function renderReminders() {

            const allReminders =
                getReminders()
                    .filter(
                        belongsToCustomer
                    );


            const query =
                reminderSearch.value
                    .trim()
                    .toLowerCase();


            const filter =
                reminderFilter.value;


            const filtered =
                allReminders.filter(
                    function (reminder) {

                        const recipient =
                            String(
                                reminder.recipientName ||
                                ""
                            ).toLowerCase();


                        const occasion =
                            String(
                                reminder.occasion ||
                                ""
                            ).toLowerCase();


                        const days =
                            daysUntil(
                                reminder.date,
                                reminder.repeatYearly
                            );


                        const matchesSearch =
                            !query ||
                            recipient.includes(
                                query
                            ) ||
                            occasion.includes(
                                query
                            );


                        let matchesFilter =
                            true;


                        if (
                            filter ===
                            "active"
                        ) {

                            matchesFilter =
                                reminder.status ===
                                "Active";

                        }


                        if (
                            filter ===
                            "paused"
                        ) {

                            matchesFilter =
                                reminder.status ===
                                "Paused";

                        }


                        if (
                            filter ===
                            "upcoming"
                        ) {

                            matchesFilter =
                                days !== null &&
                                days >= 0 &&
                                days <= 30;

                        }


                        return (
                            matchesSearch &&
                            matchesFilter
                        );

                    }
                );


            remindersGrid.innerHTML =
                "";


            document.getElementById(
                "reminderSummary"
            ).textContent =
                allReminders.length === 1
                    ? "1 reminder"
                    : allReminders.length +
                      " reminders";


            updateStats(
                allReminders
            );


            if (
                filtered.length === 0
            ) {

                remindersGrid.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                return;

            }


            remindersGrid.style.display =
                "grid";

            emptyState.style.display =
                "none";


            filtered
                .sort(
                    function (a, b) {

                        return (
                            daysUntil(
                                a.date,
                                a.repeatYearly
                            ) -
                            daysUntil(
                                b.date,
                                b.repeatYearly
                            )
                        );

                    }
                )
                .forEach(
                    function (reminder) {

                        const days =
                            daysUntil(
                                reminder.date,
                                reminder.repeatYearly
                            );


                        const budget =
                            Number(
                                reminder.budget
                            );


                        const card =
                            document.createElement(
                                "article"
                            );


                        card.className =
                            "reminder-card";


                        card.innerHTML = `
                            <div class="reminder-top">

                                <div>

                                    <h3>
                                        ${reminder.occasion}
                                    </h3>

                                    <span class="recipient-name">
                                        For ${reminder.recipientName}
                                    </span>

                                </div>

                                <span class="status-badge ${
                                    reminder.status === "Paused"
                                        ? "status-paused"
                                        : "status-active"
                                }">
                                    ${reminder.status}
                                </span>

                            </div>


                            <div class="date-box">

                                <strong>
                                    ${formatDate(
                                        reminder.date,
                                        reminder.repeatYearly
                                    )}
                                </strong>

                                <span class="days-left">
                                    ${daysLabel(days)}
                                </span>

                            </div>


                            <div class="reminder-meta">

                                <div>

                                    <span>
                                        Reminder Schedule
                                    </span>

                                    <strong>
                                        ${reminder.reminderDays
                                            .map(day => day + "d")
                                            .join(", ")}
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Gift Budget
                                    </span>

                                    <strong>
                                        ${
                                            budget > 0
                                                ? budget.toFixed(2) + " JD"
                                                : "Not set"
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Repeats
                                    </span>

                                    <strong>
                                        ${
                                            reminder.repeatYearly
                                                ? "Every year"
                                                : "One time"
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Next Reminder
                                    </span>

                                    <strong>
                                        ${getNextReminderText(
                                            reminder
                                        )}
                                    </strong>

                                </div>

                            </div>

                            ${reminder.giftPlanEnabled && reminder.giftProductId ? `
                                <div class="saved-gift">
                                    <strong>Annual gift:</strong> ${escapeHTML(reminder.giftProductName)}${reminder.giftVariantName ? ` · ${escapeHTML(reminder.giftVariantName)}` : ""}
                                    <span class="gift-plan-mode">${reminder.giftDeliveryMode === "Automatic" ? "Automatic sending selected · preview only" : "Reminder, then you confirm the order"}</span>
                                </div>
                            ` : ""}


                            <div class="reminder-actions">

                                <button
                                    type="button"
                                    class="card-btn ai-btn"
                                    data-ai="${reminder.id}"
                                >
                                    AI Gift Suggestions
                                </button>

                                ${reminder.giftPlanEnabled && reminder.giftDeliveryMode !== "Automatic" && reminder.giftProductId && reminder.repeatYearly && days >= 0 && days <= Math.max(...(reminder.reminderDays || [30])) ? `
                                    <button type="button" class="card-btn gift-order-btn" data-gift-order="${escapeHTML(reminder.id)}">
                                        Prepare this year's gift
                                    </button>
                                ` : ""}

                                <button
                                    type="button"
                                    class="card-btn"
                                    data-toggle="${reminder.id}"
                                >
                                    ${
                                        reminder.status === "Active"
                                            ? "Pause"
                                            : "Activate"
                                    }
                                </button>

                                <button
                                    type="button"
                                    class="card-btn"
                                    data-edit="${reminder.id}"
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    class="card-btn delete-btn"
                                    data-delete="${reminder.id}"
                                >
                                    Delete
                                </button>

                            </div>
                        `;


                        remindersGrid.appendChild(
                            card
                        );

                    }
                );

        }


        // =========================
        // STATS
        // =========================

        function updateStats(reminders) {

            const active =
                reminders.filter(
                    reminder =>
                        reminder.status ===
                        "Active"
                );


            const upcoming =
                reminders.filter(
                    function (reminder) {

                        const days =
                            daysUntil(
                                reminder.date,
                                reminder.repeatYearly
                            );


                        return (
                            days !== null &&
                            days >= 0 &&
                            days <= 30
                        );

                    }
                );


            const now =
                new Date();


            const month =
                reminders.filter(
                    function (reminder) {

                        const next =
                            nextOccurrence(
                                reminder.date,
                                reminder.repeatYearly
                            );


                        return (
                            next &&
                            next.getMonth() ===
                            now.getMonth() &&
                            next.getFullYear() ===
                            now.getFullYear()
                        );

                    }
                );


            document.getElementById(
                "totalReminders"
            ).textContent =
                reminders.length;


            document.getElementById(
                "activeReminders"
            ).textContent =
                active.length;


            document.getElementById(
                "upcomingReminders"
            ).textContent =
                upcoming.length;


            document.getElementById(
                "monthReminders"
            ).textContent =
                month.length;

        }


        function getNextReminderText(
            reminder
        ) {

            if (
                reminder.status !==
                "Active"
            ) {

                return "Paused";

            }


            const days =
                daysUntil(
                    reminder.date,
                    reminder.repeatYearly
                );


            if (
                days === null
            ) {
                return "—";
            }


            const schedule =
                [...reminder.reminderDays]
                    .map(Number)
                    .sort(
                        (a, b) =>
                            b - a
                    );


            const nextAlert =
                schedule
                    .filter(
                        day =>
                            day <= days
                    )
                    .sort(
                        (a, b) =>
                            b - a
                    )[0];


            if (
                nextAlert === undefined
            ) {

                return (
                    days === 0
                        ? "Today"
                        : "Final reminder passed"
                );

            }


            const difference =
                days -
                nextAlert;


            if (
                difference === 0
            ) {

                return "Today";

            }


            return (
                "In " +
                difference +
                " days"
            );

        }


        // =========================
        // MODAL
        // =========================

        function openReminderModal(
            reminder = null,
            prefillRecipient = null
        ) {
            submittingReminder = false;
            loadRecipients();

            clearErrors();


            reminderForm.reset();
            customOccasionGroup.style.display = "none";
            giftPlanEnabled.checked = false;
            syncGiftPlan();


            repeatYearly.checked =
                true;


            document
                .querySelectorAll(
                    'input[name="reminderDay"]'
                )
                .forEach(
                    checkbox =>
                        checkbox.checked =
                            true
                );


            editingId = null;


            document.getElementById(
                "modalTitle"
            ).textContent =
                "Add Reminder";


            if (reminder) {

                editingId =
                    reminder.id;


                document.getElementById(
                    "modalTitle"
                ).textContent =
                    "Edit Reminder";


                recipientSelect.value =
                    reminder.recipientId ||
                    "";


                const normalOccasions = [
                    "Birthday",
                    "Anniversary",
                    "Graduation",
                    "Wedding",
                    "Mother's Day",
                    "Father's Day"
                ];


                if (
                    normalOccasions.includes(
                        reminder.occasion
                    )
                ) {

                    occasionType.value =
                        reminder.occasion;

                    customOccasionGroup.style.display =
                        "none";

                } else {

                    occasionType.value =
                        "Other";

                    customOccasionGroup.style.display =
                        "block";

                    customOccasion.value =
                        reminder.occasion;

                }


                occasionDate.value =
                    reminder.date;


                reminderBudget.value =
                    reminder.budget ||
                    "";


                repeatYearly.checked =
                    reminder.repeatYearly !==
                    false;

                giftPlanEnabled.checked = reminder.giftPlanEnabled === true;
                syncGiftPlan();
                giftDeliveryMode.value = reminder.giftDeliveryMode === "Automatic" ? "Automatic" : "Reminder";
                syncGiftDeliveryMode();
                giftDeliveryAddress.value = reminder.giftDeliveryAddress || "";
                giftDeliveryTiming.value = reminder.giftDeliveryTiming || "occasion";
                automaticGiftConsent.checked = reminder.automaticGiftConsent === true;
                if (reminder.giftPaymentMethodId) giftPaymentMethod.value = String(reminder.giftPaymentMethodId);
                const savedProductIndex = availableGiftProducts.findIndex(product => String(product.id) === String(reminder.giftProductId) && (!reminder.giftProductSourceKey || product.__source === reminder.giftProductSourceKey));
                if (savedProductIndex >= 0) {
                    giftProductSelect.value = String(savedProductIndex);
                    updateGiftVariants(reminder.giftVariantId || "");
                }


                reminderNotes.value =
                    reminder.notes ||
                    "";


                document
                    .querySelectorAll(
                        'input[name="reminderDay"]'
                    )
                    .forEach(
                        function (checkbox) {

                            checkbox.checked =
                                reminder.reminderDays
                                    .map(String)
                                    .includes(
                                        checkbox.value
                                    );

                        }
                    );

            } else if (prefillRecipient) {
                recipientSelect.value = String(prefillRecipient.id);
                const birthday = String(prefillRecipient.birthday || "");
                if (/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
                    const parsedBirthday = new Date(birthday + "T00:00:00");
                    if (!Number.isNaN(parsedBirthday.getTime()) &&
                        parsedBirthday.getFullYear() === Number(birthday.slice(0, 4)) &&
                        parsedBirthday.getMonth() + 1 === Number(birthday.slice(5, 7)) &&
                        parsedBirthday.getDate() === Number(birthday.slice(8, 10))) {
                        occasionType.value = "Birthday";
                        occasionDate.value = birthday;
                    }
                }

            }


            reminderModal.classList.add(
                "show"
            );

        }


        function closeReminderModal() {

            reminderModal.classList.remove(
                "show"
            );

        }


        // =========================
        // FORM
        // =========================

        reminderForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();
                if (submittingReminder) return;
                const activeCustomer = window.EventBoxAuth?.current();
                if (window.EventBoxAuth && (!activeCustomer || activeCustomer.role !== 'Customer' || String(activeCustomer.id) !== String(currentCustomer.id))) {
                    document.getElementById('recipientError').textContent = 'Your account session changed. Reopen this section from your current account before saving.';
                    return;
                }


                clearErrors();


                const recipientId =
                    recipientSelect.value;


                let occasion =
                    occasionType.value;


                const date =
                    occasionDate.value;


                const reminderDays =
                    Array.from(
                        document.querySelectorAll(
                            'input[name="reminderDay"]:checked'
                        )
                    )
                        .map(
                            checkbox =>
                                Number(
                                    checkbox.value
                                )
                        );

                const giftSnapshot = reminderGiftSnapshot();


                let valid = true;


                if (!recipientId) {

                    document.getElementById(
                        "recipientError"
                    ).textContent =
                        "Please select a recipient.";

                    valid = false;

                }


                if (!occasion) {

                    document.getElementById(
                        "occasionError"
                    ).textContent =
                        "Please select an occasion.";

                    valid = false;

                }


                if (
                    occasion ===
                    "Other"
                ) {

                    occasion =
                        customOccasion.value
                            .trim();


                    if (!occasion) {

                        document.getElementById(
                            "occasionError"
                        ).textContent =
                            "Please enter the occasion name.";

                        valid = false;

                    }

                }


                const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + 'T00:00:00') : null;
                if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.getFullYear() !== Number(date.slice(0,4)) || parsedDate.getMonth()+1 !== Number(date.slice(5,7)) || parsedDate.getDate() !== Number(date.slice(8,10))) {

                    document.getElementById(
                        "dateError"
                    ).textContent =
                        "Please select a valid occasion date.";

                    valid = false;

                }


                if (
                    reminderDays.length ===
                    0
                ) {

                    document.getElementById(
                        "reminderDaysError"
                    ).textContent =
                        "Select at least one reminder time.";

                    valid = false;

                }


                if (!valid) {
                    return;
                }

                if (giftPlanEnabled.checked && (!giftSnapshot.giftProductId || !repeatYearly.checked)) {
                    document.getElementById("giftProductError").textContent = !giftSnapshot.giftProductId ? "Choose an available gift product." : "An annual gift plan must repeat every year.";
                    valid = false;
                }
                if (giftPlanEnabled.checked && selectedGiftProduct()?.variants?.length && !giftSnapshot.giftVariantId) {
                    document.getElementById("giftVariantError").textContent = "Choose an available product option.";
                    valid = false;
                }
                if (giftPlanEnabled.checked && giftSnapshot.giftDeliveryMode === "Automatic") {
                    if (!giftSnapshot.giftDeliveryAddress) {
                        document.getElementById("giftDeliveryAddressError").textContent = "Enter the delivery address for this annual gift.";
                        valid = false;
                    }
                    const paymentMethod = readArray("paymentMethods").find(method =>
                        belongsToCustomer(method) && String(method.id) === String(giftSnapshot.giftPaymentMethodId)
                    );
                    if (!paymentMethod) {
                        document.getElementById("giftPaymentMethodError").textContent = "Choose one of your saved payment methods.";
                        valid = false;
                    }
                    if (!giftSnapshot.automaticGiftConsent) {
                        document.getElementById("automaticGiftConsentError").textContent = "Confirm that you want to set up annual automatic sending.";
                        valid = false;
                    }
                }
                if (!valid) return;


                const recipients =
                    readArray(
                        "customerRecipients"
                    );


                const recipient = recipients.find(item => belongsToCustomer(item) && String(item.id) === String(recipientId));
                if (!recipient) {
                    document.getElementById('recipientError').textContent = 'Select one of your saved recipients. Add a recipient in Recipients first if the list is empty.';
                    return;
                }
                if (reminderDays.some(day => ![30,14,7,1].includes(day))) {
                    document.getElementById('reminderDaysError').textContent = 'Select valid reminder intervals.';
                    return;
                }
                if (reminderBudget.value && (!Number.isFinite(Number(reminderBudget.value)) || Number(reminderBudget.value) < 0)) {
                    document.getElementById('budgetError').textContent = 'Enter a budget of zero or more.';
                    return;
                }


                const reminderData = {

                    ...giftSnapshot,

                    recipientId:
                        recipientId,

                    recipientName:
                        recipient
                            ? (
                                recipient.name ||
                                recipient.fullName ||
                                "Recipient"
                            )
                            : "Recipient",

                    occasion:
                        occasion,

                    date:
                        date,

                    budget:
                        Number(
                            reminderBudget.value
                        ) || 0,

                    repeatYearly:
                        repeatYearly.checked,

                    reminderDays:
                        reminderDays.sort(
                            (a, b) =>
                                b - a
                        ),

                    notes:
                        reminderNotes.value
                            .trim(),

                    status:
                        "Active",

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                const reminders =
                    getReminders();


                if (editingId) {

                    const index =
                        reminders.findIndex(
                            reminder =>
                                String(
                                    reminder.id
                                ) ===
                                String(
                                    editingId
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        reminderData.id =
                            reminders[index].id;


                        reminderData.createdAt =
                            reminders[index].createdAt;


                        reminderData.status =
                            reminders[index].status;


                        reminders[index] = {
                            ...reminders[index],
                            ...reminderData
                        };

                    }

                } else {

                    reminderData.id =
                        "REM-" +
                        Date.now();


                    reminderData.createdAt =
                        new Date()
                            .toISOString();


                    reminderData.lastNotificationAt =
                        null;


                    reminders.push(
                        reminderData
                    );

                }


                submittingReminder = true;
                try { saveReminders(reminders); }
                catch (error) {
                    submittingReminder = false;
                    document.getElementById('reminderDaysError').textContent = 'Unable to save the reminder. Browser storage may be unavailable or full. Your entries have been kept.';
                    return;
                }
                closeReminderModal();


                renderReminders();


                showToast(
                    editingId
                        ? "Reminder updated."
                        : "Reminder created."
                );

            }
        );


        // =========================
        // CARD ACTIONS
        // =========================

        remindersGrid.addEventListener(
            "click",
            function (event) {

                const editBtn =
                    event.target.closest(
                        "[data-edit]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                const toggleBtn =
                    event.target.closest(
                        "[data-toggle]"
                    );


                const aiBtn =
                    event.target.closest(
                        "[data-ai]"
                    );

                const giftOrderBtn = event.target.closest("[data-gift-order]");


                const reminders =
                    getReminders();

                if (giftOrderBtn) {
                    const reminder = reminders.find(item => String(item.id) === String(giftOrderBtn.dataset.giftOrder) && belongsToCustomer(item));
                    if (!reminder || reminder.status !== "Active" || !reminder.giftPlanEnabled || !reminder.giftProductId) return;
                    const marketplace = window.EventBoxMarketplace;
                    const product = marketplace?.product(reminder.giftProductId, reminder.giftProductSourceKey);
                    const owner = product && marketplace.ownerFor(product);
                    if (!product || !marketplace.catalogueVisible(product) || product.availability === false || Number(product.stock) < 1 || owner?.role !== "ShopOwner" || owner.accountApprovalStatus !== "Approved" || owner.accountAccessStatus !== "Active" || owner.deletedAt) {
                        showToast("This saved gift is no longer available. Edit the reminder to choose another product.");
                        return;
                    }
                    const variant = product.variants?.length ? product.variants.find(item => String(item.id) === String(reminder.giftVariantId)) : null;
                    if (product.variants?.length && (!variant || variant.available === false || Number(variant.stockQuantity ?? variant.stock) < 1)) {
                        showToast("The saved product option is unavailable. Edit the reminder to choose another one.");
                        return;
                    }
                    const result = window.EventBoxTransactions?.addToCart({
                        id: product.id,
                        productSourceKey: product.__source,
                        quantity: 1,
                        ...(variant ? { variantId: variant.id, options: { variantId: variant.id, variantName: reminder.giftVariantName } } : {})
                    });
                    if (!result?.ok) {
                        showToast(result?.message || "The gift could not be added to your cart.");
                        return;
                    }
                    window.location.href = "customer-cart.html";
                    return;
                }


                if (editBtn) {

                    const reminder =
                        reminders.find(
                            item =>
                                String(item.id) ===
                                String(
                                    editBtn.dataset.edit
                                )
                        );


                    if (reminder) {

                        openReminderModal(
                            reminder
                        );

                    }

                }


                if (deleteBtn) {

                    deletingId =
                        deleteBtn.dataset.delete;


                    deleteModal.classList.add(
                        "show"
                    );

                }


                if (toggleBtn) {

                    const index =
                        reminders.findIndex(
                            item =>
                                String(item.id) ===
                                String(
                                    toggleBtn.dataset.toggle
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        reminders[index].status =
                            reminders[index].status ===
                            "Active"
                                ? "Paused"
                                : "Active";


                        reminders[index].updatedAt =
                            new Date()
                                .toISOString();


                        saveReminders(
                            reminders
                        );


                        renderReminders();

                    }

                }


                if (aiBtn) {

                    const reminder =
                        reminders.find(
                            item =>
                                String(item.id) ===
                                String(
                                    aiBtn.dataset.ai
                                )
                        );


                    if (!reminder) {
                        return;
                    }


                    const aiContext = {

                        reminderId:
                            reminder.id,

                        recipientId:
                            reminder.recipientId,

                        recipientName:
                            reminder.recipientName,

                        occasion:
                            reminder.occasion,

                        budget:
                            reminder.budget,

                        occasionDate:
                            reminder.date

                    };


                    localStorage.setItem(
                        "giftReminderContext",
                        JSON.stringify(
                            aiContext
                        )
                    );


                    window.location.href =
                        "customer-ai-recommendation.html?source=reminder";

                }

            }
        );


        // =========================
        // DELETE
        // =========================

        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                let reminders =
                    getReminders();


                reminders =
                    reminders.filter(
                        reminder =>
                            String(
                                reminder.id
                            ) !==
                            String(
                                deletingId
                            )
                    );


                saveReminders(
                    reminders
                );


                deletingId = null;


                deleteModal.classList.remove(
                    "show"
                );


                renderReminders();


                showToast(
                    "Reminder deleted."
                );

            }
        );


        document.getElementById(
            "cancelDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                deletingId = null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


        // =========================
        // OCCASION OTHER
        // =========================

        occasionType.addEventListener(
            "change",
            function () {

                customOccasionGroup.style.display =
                    occasionType.value ===
                    "Other"
                        ? "block"
                        : "none";

            }
        );


        // =========================
        // OPEN / CLOSE
        // =========================

        document.getElementById(
            "addReminderBtn"
        ).addEventListener(
            "click",
            function () {

                openReminderModal();

            }
        );


        document.getElementById(
            "emptyAddBtn"
        ).addEventListener(
            "click",
            function () {

                openReminderModal();

            }
        );


        document.getElementById(
            "closeReminderModal"
        ).addEventListener(
            "click",
            closeReminderModal
        );


        document.getElementById(
            "cancelReminderBtn"
        ).addEventListener(
            "click",
            closeReminderModal
        );


        reminderModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    reminderModal
                ) {

                    closeReminderModal();

                }

            }
        );


        deleteModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    deleteModal
                ) {

                    deleteModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // FILTER
        // =========================

        reminderSearch.addEventListener(
            "input",
            renderReminders
        );


        reminderFilter.addEventListener(
            "change",
            renderReminders
        );

        giftPlanEnabled.addEventListener("change", syncGiftPlan);
        giftDeliveryMode.addEventListener("change", syncGiftDeliveryMode);
        giftProductSelect.addEventListener("change", () => {
            document.getElementById("giftProductError").textContent = "";
            updateGiftVariants();
        });
        giftVariantSelect.addEventListener("change", () => {
            document.getElementById("giftVariantError").textContent = "";
        });


        // =========================
        // ERRORS
        // =========================

        function clearErrors() {
            document.getElementById('budgetError').textContent = ''; 
            document.getElementById("giftProductError").textContent = "";
            document.getElementById("giftVariantError").textContent = "";
            document.getElementById("giftDeliveryAddressError").textContent = "";
            document.getElementById("giftDeliveryTimingError").textContent = "";
            document.getElementById("giftPaymentMethodError").textContent = "";
            document.getElementById("automaticGiftConsentError").textContent = "";

            document.getElementById(
                "recipientError"
            ).textContent = "";


            document.getElementById(
                "occasionError"
            ).textContent = "";


            document.getElementById(
                "dateError"
            ).textContent = "";


            document.getElementById(
                "reminderDaysError"
            ).textContent = "";

        }


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(message) {

            clearTimeout(
                toastTimer
            );


            toast.textContent =
                message;


            toast.classList.add(
                "show"
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2200
                );

        }


        // =========================
        // INITIAL
        // =========================

        loadRecipients();

        renderReminders();

        if (pageParams.get("action") === "add") {
            const requestedRecipientId = pageParams.get("recipientId");
            const recipient = readArray("customerRecipients")
                .filter(belongsToCustomer)
                .find(item => String(item.id) === String(requestedRecipientId));

            if (recipient) {
                openReminderModal(null, recipient);
            } else {
                showToast("This recipient is not available in your account.");
            }

            window.history.replaceState(null, "", window.location.pathname);
        }

    }
); 
