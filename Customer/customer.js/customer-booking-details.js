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


        const params =
            new URLSearchParams(
                window.location.search
            );


        const bookingId =
            params.get("id");


        const bookingContent =
            document.getElementById(
                "bookingContent"
            );

        const notFound =
            document.getElementById(
                "notFound"
            );


        // =========================
        // STORAGE
        // =========================

        function getBookings() {
            return window.EventBoxCustomerRecords.bookings();
        }
        function saveBookings(bookings) {
            // Update only records already in each repository; preserve other customers' history.
            for (const key of ['eb.bookings', 'customerBookings']) {
                const stored = EventBoxAuth.read(key, []);
                if (!Array.isArray(stored)) throw new Error('Invalid booking storage');
                const next = stored.map(item => {
                    if (!window.EventBoxCustomerRecords.owns(item, EventBoxAuth.current())) return item;
                    const changed = bookings.find(booking => String(getId(booking)) === String(getId(item)));
                    return changed ? {...item, ...changed} : item;
                });
                if (!EventBoxAuth.write(key, next)) throw new Error('Booking could not be saved');
            }
        }

        function getId(booking) {

            return (
                booking.id ||
                booking.bookingId ||
                ""
            );

        }


        function belongsToCustomer(booking) {

            const currentId =
                currentCustomer.id != null
                    ? String(
                        currentCustomer.id
                    )
                    : null;


            const currentEmail =
                currentCustomer.email
                    ? currentCustomer.email
                        .toLowerCase()
                    : null;


            const bookingCustomerId =
                booking.customerId ??
                booking.userId ??
                booking.customer?.id;


            const bookingEmail =
                booking.customerEmail ??
                booking.email ??
                booking.customer?.email;


            if (
                bookingCustomerId != null &&
                currentId != null
            ) {

                return (
                    String(
                        bookingCustomerId
                    ) ===
                    currentId
                );

            }


            if (
                bookingEmail &&
                currentEmail
            ) {

                return (
                    String(
                        bookingEmail
                    )
                        .toLowerCase() ===
                    currentEmail
                );

            }


            return false;

        }


        let bookings =
            getBookings();


        let bookingIndex =
            bookings.findIndex(
                function (booking) {

                    return (
                        String(
                            getId(booking)
                        ) ===
                        String(bookingId) &&
                        belongsToCustomer(
                            booking
                        )
                    );

                }
            );


        if (
            bookingIndex === -1
        ) {

            bookingContent.style.display =
                "none";

            notFound.style.display =
                "block";

            return;

        }


        let booking =
            bookings[
                bookingIndex
            ];


        // =========================
        // HELPERS
        // =========================

        function formatDate(value) {

            if (!value) {
                return "—";
            }


            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return value;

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


        function formatTime(value) {

            if (!value) {
                return "—";
            }


            const parts =
                String(value)
                    .split(":");


            if (
                parts.length < 2
            ) {

                return value;

            }


            const date =
                new Date();


            date.setHours(
                Number(parts[0]),
                Number(parts[1]),
                0,
                0
            );


            return date.toLocaleTimeString(
                "en-US",
                {
                    hour: "numeric",
                    minute: "2-digit"
                }
            );

        }


        function normalizeStatus(value) {

            return String(
                value ||
                "Pending"
            );

        }


        function statusClass(value) {

            return (
                "status-" +
                value
                    .toLowerCase()
                    .trim()
                    .replace(
                        /\s+/g,
                        "-"
                    )
            );

        }


        // =========================
        // RENDER
        // =========================

        function renderBooking() {

            booking =
                bookings[
                    bookingIndex
                ];


            const status =
                normalizeStatus(
                    booking.status ||
                    booking.bookingStatus
                );


            const serviceName =
                booking.serviceName ||
                booking.service?.name ||
                booking.title ||
                "Event Service";


            const providerName =
                booking.providerName ||
                booking.provider?.name ||
                booking.shopName ||
                "Event Box Provider";


            document.getElementById(
                "bookingTitle"
            ).textContent =
                serviceName;


            document.getElementById(
                "bookingReference"
            ).textContent =
                "Booking #" +
                getId(
                    booking
                );


            const statusElement =
                document.getElementById(
                    "bookingStatus"
                );


            statusElement.textContent =
                status;


            statusElement.className =
                "status-badge " +
                statusClass(
                    status
                );


            document.getElementById(
                "serviceName"
            ).textContent =
                serviceName;


            document.getElementById(
                "providerName"
            ).textContent =
                providerName;


            document.getElementById(
                "providerCardName"
            ).textContent =
                providerName;


            document.getElementById(
                "serviceType"
            ).textContent =
                booking.serviceType ||
                booking.category ||
                "Event Service";


            document.getElementById(
                "bookingDate"
            ).textContent =
                formatDate(
                    booking.bookingDate ||
                    booking.date
                );


            document.getElementById(
                "bookingTime"
            ).textContent =
                formatTime(
                    booking.bookingTime ||
                    booking.time
                );


            document.getElementById(
                "bookingDuration"
            ).textContent =
                booking.duration ||
                "—";


            document.getElementById(
                "bookingPrice"
            ).textContent =
                (
                    Number(
                        booking.price ||
                        booking.amount ||
                        booking.total ||
                        0
                    )
                ).toFixed(2) +
                " JD";


            document.getElementById(
                "bookingLocation"
            ).textContent =
                booking.location ||
                booking.address ||
                booking.provider?.address ||
                "—";


            document.getElementById(
                "bookingNotes"
            ).textContent =
                booking.notes ||
                "No notes";


            const name =
                booking.customerName ||
                booking.customer?.name ||
                currentCustomer.name ||
                [
                    currentCustomer.firstName,
                    currentCustomer.lastName
                ]
                    .filter(Boolean)
                    .join(" ") ||
                "—";


            document.getElementById(
                "customerName"
            ).textContent =
                name;


            document.getElementById(
                "customerPhone"
            ).textContent =
                booking.customerPhone ||
                booking.phone ||
                currentCustomer.phone ||
                "—";


            document.getElementById(
                "customerEmail"
            ).textContent =
                booking.customerEmail ||
                booking.email ||
                currentCustomer.email ||
                "—";


            document.getElementById(
                "paymentMethod"
            ).textContent =
                booking.paymentMethod ||
                "Not specified";


            document.getElementById(
                "paymentStatus"
            ).textContent =
                booking.paymentStatus ||
                "Pending";


            // Provider Link

            const providerId =
                booking.providerId ||
                booking.provider?.id ||
                "";


            const viewProviderBtn =
                document.getElementById(
                    "viewProviderBtn"
                );


            viewProviderBtn.href =
                "customer-provider-details.html?id=" +
                encodeURIComponent(
                    providerId
                );


            updateActionButtons(
                status
            );

        }


        // =========================
        // ACTION RULES
        // =========================

        function updateActionButtons(status) {

            const confirmBtn =
                document.getElementById(
                    "confirmBookingBtn"
                );

            const cancelBtn =
                document.getElementById(
                    "cancelBookingBtn"
                );

            const rescheduleBtn =
                document.getElementById(
                    "rescheduleBookingBtn"
                );

            const hint =
                document.getElementById(
                    "actionHint"
                );


            const normalized =
                status
                    .toLowerCase();


            confirmBtn.style.display =
                "";

            cancelBtn.style.display =
                "";

            rescheduleBtn.style.display =
                "";


            if (
                normalized ===
                "confirmed"
            ) {

                confirmBtn.style.display =
                    "none";


                hint.textContent =
                    "Your booking is confirmed.";

            }


            if (
                normalized ===
                "reschedule requested"
            ) {

                confirmBtn.style.display =
                    "none";

                rescheduleBtn.style.display =
                    "none";


                hint.textContent =
                    "Your reschedule request is waiting for provider approval.";

            }


            if (
                normalized ===
                    "completed" ||
                normalized ===
                    "cancelled"
            ) {

                confirmBtn.style.display =
                    "none";

                rescheduleBtn.style.display =
                    "none";

                cancelBtn.style.display =
                    "none";


                hint.textContent =
                    normalized ===
                    "completed"
                        ? "This booking has been completed."
                        : "This booking has been cancelled.";

            }

        }


        // =========================
        // MODALS
        // =========================

        const confirmModal =
            document.getElementById(
                "confirmModal"
            );

        const cancelModal =
            document.getElementById(
                "cancelModal"
            );

        const rescheduleModal =
            document.getElementById(
                "rescheduleModal"
            );


        function openModal(modal) {

            modal.classList.add(
                "show"
            );

        }


        function closeModal(modal) {

            modal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "confirmBookingBtn"
        ).addEventListener(
            "click",
            function () {

                openModal(
                    confirmModal
                );

            }
        );


        document.getElementById(
            "cancelBookingBtn"
        ).addEventListener(
            "click",
            function () {

                openModal(
                    cancelModal
                );

            }
        );


        document.getElementById(
            "rescheduleBookingBtn"
        ).addEventListener(
            "click",
            function () {

                const dateInput =
                    document.getElementById(
                        "newBookingDate"
                    );


                const today =
                    new Date();


                today.setHours(
                    0,
                    0,
                    0,
                    0
                );


                dateInput.min =
                    today
                        .toISOString()
                        .split("T")[0];


                openModal(
                    rescheduleModal
                );

            }
        );


        document
            .querySelectorAll(
                "[data-close-modal]"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const modal =
                                document.getElementById(
                                    button.dataset.closeModal
                                );


                            if (modal) {

                                closeModal(
                                    modal
                                );

                            }

                        }
                    );

                }
            );


        [
            confirmModal,
            cancelModal,
            rescheduleModal
        ].forEach(
            function (modal) {

                modal.addEventListener(
                    "click",
                    function (event) {

                        if (
                            event.target ===
                            modal
                        ) {

                            closeModal(
                                modal
                            );

                        }

                    }
                );

            }
        );


        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key ===
                    "Escape"
                ) {

                    closeModal(
                        confirmModal
                    );

                    closeModal(
                        cancelModal
                    );

                    closeModal(
                        rescheduleModal
                    );

                }

            }
        );


        // =========================
        // CONFIRM BOOKING
        // =========================

        document.getElementById(
            "confirmBookingAction"
        ).addEventListener(
            "click",
            function () {

                if (booking.confirmationRequired) { showToast('This request must be confirmed by the provider.'); return; }
                bookings[
                    bookingIndex
                ].status =
                    "Confirmed";


                bookings[
                    bookingIndex
                ].confirmedAt =
                    new Date()
                        .toISOString();


                saveBookings(
                    bookings
                );


                closeModal(
                    confirmModal
                );


                renderBooking();
                if (booking.confirmationRequired) document.getElementById('confirmBookingBtn').style.display = 'none';


                addNotification(
                    "Booking Confirmed",
                    "Your booking for " +
                    (
                        booking.serviceName ||
                        booking.title ||
                        "the service"
                    ) +
                    " has been confirmed."
                );


                showToast(
                    "Booking confirmed successfully."
                );

            }
        );


        // =========================
        // CANCEL BOOKING
        // =========================

        document.getElementById(
            "confirmCancelAction"
        ).addEventListener(
            "click",
            function () {

                const reason =
                    document.getElementById(
                        "cancelReason"
                    )
                        .value
                        .trim();


                const error =
                    document.getElementById(
                        "cancelReasonError"
                    );


                error.textContent =
                    "";


                if (!reason) {

                    error.textContent =
                        "Please enter a cancellation reason.";

                    return;

                }


                bookings[
                    bookingIndex
                ].status =
                    "Cancelled";


                bookings[
                    bookingIndex
                ].cancellationReason =
                    reason;


                bookings[
                    bookingIndex
                ].cancelledAt =
                    new Date()
                        .toISOString();


                saveBookings(
                    bookings
                );


                closeModal(
                    cancelModal
                );


                renderBooking();
                if (booking.confirmationRequired) document.getElementById('confirmBookingBtn').style.display = 'none';


                addNotification(
                    "Booking Cancelled",
                    "Booking #" +
                    getId(booking) +
                    " has been cancelled."
                );


                showToast(
                    "Booking cancelled."
                );

            }
        );


        // =========================
        // RESCHEDULE
        // =========================

        document.getElementById(
            "confirmRescheduleAction"
        ).addEventListener(
            "click",
            function () {

                const date =
                    document.getElementById(
                        "newBookingDate"
                    ).value;


                const time =
                    document.getElementById(
                        "newBookingTime"
                    ).value;


                const reason =
                    document.getElementById(
                        "rescheduleReason"
                    )
                        .value
                        .trim();


                const error =
                    document.getElementById(
                        "rescheduleError"
                    );


                error.textContent =
                    "";


                if (
                    !date ||
                    !time
                ) {

                    error.textContent =
                        "Please select a new date and time.";

                    return;

                }


                const requestedDate =
                    new Date(
                        date +
                        "T" +
                        time
                    );


                if (
                    requestedDate <=
                    new Date()
                ) {

                    error.textContent =
                        "Please choose a future date and time.";

                    return;

                }


                bookings[
                    bookingIndex
                ].status =
                    "Reschedule Requested";


                bookings[
                    bookingIndex
                ].rescheduleRequest = {

                    oldDate:
                        booking.bookingDate ||
                        booking.date ||
                        null,

                    oldTime:
                        booking.bookingTime ||
                        booking.time ||
                        null,

                    requestedDate:
                        date,

                    requestedTime:
                        time,

                    reason:
                        reason,

                    requestedAt:
                        new Date()
                            .toISOString(),

                    status:
                        "Pending"

                };


                saveBookings(
                    bookings
                );


                closeModal(
                    rescheduleModal
                );


                renderBooking();
                if (booking.confirmationRequired) document.getElementById('confirmBookingBtn').style.display = 'none';


                addNotification(
                    "Reschedule Request Sent",
                    "Your booking reschedule request has been sent to the provider."
                );


                showToast(
                    "Reschedule request sent."
                );

            }
        );


        // =========================
        // NOTIFICATIONS
        // =========================

        function addNotification(
            title,
            message
        ) {

            let notifications = [];


            try {

                const stored =
                    JSON.parse(
                        localStorage.getItem(
                            "customerNotifications"
                        )
                    );


                notifications =
                    Array.isArray(stored)
                        ? stored
                        : [];

            } catch (error) {

                notifications = [];

            }


            notifications.unshift(
                {
                    id:
                        Date.now(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    title:
                        title,

                    message:
                        message,

                    type:
                        "Booking",

                    referenceId:
                        getId(
                            booking
                        ),

                    read:
                        false,

                    createdAt:
                        new Date()
                            .toISOString()
                }
            );


            localStorage.setItem(
                "customerNotifications",
                JSON.stringify(
                    notifications
                )
            );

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


        renderBooking();
                if (booking.confirmationRequired) document.getElementById('confirmBookingBtn').style.display = 'none';

    }
);