document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentShopOwner"
                )
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const params =
            new URLSearchParams(
                window.location.search
            );


        const requestedId =
            params.get("id");


        const bookingContent =
            document.getElementById(
                "bookingContent"
            );


        const notFound =
            document.getElementById(
                "notFound"
            );


        const cancelModal =
            document.getElementById(
                "cancelModal"
            );


        // =========================
        // STORAGE
        // =========================

        function getBookings(){return EventBoxMarketplace.bookings();}


        function saveBookings(rows){try{EventBoxTransactions.saveBookingViews(rows);}catch(error){showToast(error.message);throw error;}}


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        function belongsToOwner(booking){return String(EventBoxMarketplace.ownerFor(booking)?.id)===String(currentShopOwner.id);}


        function getBookingId(
            booking
        ) {

            return (
                booking.id ||
                booking.bookingId ||
                booking.bookingNumber ||
                ""
            );

        }


        let bookings =
            getBookings();


        let bookingIndex =
            bookings.findIndex(
                function (booking) {

                    return (
                        String(
                            getBookingId(
                                booking
                            )
                        ) ===
                        String(
                            requestedId
                        ) &&
                        belongsToOwner(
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


        // =========================
        // HELPERS
        // =========================

        function getBooking() {

            return bookings[
                bookingIndex
            ];

        }


        function getCustomerName(
            booking
        ) {

            return (
                booking.customerName ||
                booking.customer?.name ||
                booking.name ||
                "Customer"
            );

        }


        function getServiceName(
            booking
        ) {

            return (
                booking.serviceName ||
                booking.service ||
                booking.title ||
                "Service"
            );

        }


        function getDate(
            booking
        ) {

            return (
                booking.bookingDate ||
                booking.serviceDate ||
                booking.eventDate ||
                booking.date ||
                ""
            );

        }


        function getTime(
            booking
        ) {

            return (
                booking.bookingTime ||
                booking.eventTime ||
                booking.time ||
                ""
            );

        }


        function formatDate(
            value
        ) {

            if (!value) {
                return "—";
            }


            const date =
                new Date(
                    value.includes("T")
                        ? value
                        : value +
                          "T00:00:00"
                );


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
                    day:
                        "2-digit",

                    month:
                        "long",

                    year:
                        "numeric"
                }
            );

        }


        function formatDateTime(
            value
        ) {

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

                return "—";

            }


            return date.toLocaleString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric",

                    hour:
                        "2-digit",

                    minute:
                        "2-digit"
                }
            );

        }


        function statusClass(
            status
        ) {

            const value =
                String(
                    status ||
                    ""
                ).toLowerCase();


            if (
                value ===
                "confirmed"
            ) {

                return "status-confirmed";

            }


            if (
                value ===
                "completed"
            ) {

                return "status-completed";

            }


            if (
                value ===
                "cancelled"
            ) {

                return "status-cancelled";

            }


            if (
                value.includes(
                    "reschedule"
                )
            ) {

                return "status-reschedule";

            }


            return "";

        }


        // =========================
        // NOTIFICATIONS
        // =========================

        function notifyCustomer(
            booking,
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

                notifications =
                    [];

            }


            notifications.unshift(
                {

                    id:
                        "NOT-" +
                        Date.now(),

                    customerId:
                        booking.customerId,

                    customerEmail:
                        booking.customerEmail,

                    title:
                        title,

                    message:
                        message,

                    type:
                        "Booking",

                    referenceId:
                        getBookingId(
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
        // RENDER
        // =========================

        function renderBooking() {

            const booking =
                getBooking();


            const id =
                getBookingId(
                    booking
                );


            const status =
                booking.status ||
                "Pending";


            const price =
                Number(
                    booking.price ||
                    booking.total ||
                    booking.amount ||
                    0
                );


            document.getElementById(
                "bookingNumber"
            ).textContent =
                "Booking " + id;


            document.getElementById(
                "bookingCreatedDate"
            ).textContent =
                booking.createdAt
                    ? "Created " +
                      formatDateTime(
                          booking.createdAt
                      )
                    : "";


            const statusBadge =
                document.getElementById(
                    "bookingStatus"
                );


            statusBadge.textContent =
                status;


            statusBadge.className =
                "status-badge " +
                statusClass(
                    status
                );


            document.getElementById(
                "serviceName"
            ).textContent =
                getServiceName(
                    booking
                );


            document.getElementById(
                "bookingDate"
            ).textContent =
                formatDate(
                    getDate(
                        booking
                    )
                );


            document.getElementById(
                "bookingTime"
            ).textContent =
                getTime(
                    booking
                ) ||
                "—";


            document.getElementById(
                "bookingDuration"
            ).textContent =
                booking.duration ||
                "Not specified";


            document.getElementById(
                "bookingPrice"
            ).textContent =
                price > 0
                    ? price.toFixed(2) +
                      " JOD"
                    : "Not set";


            document.getElementById(
                "bookingLocation"
            ).textContent =
                booking.location ||
                booking.address ||
                "Not specified";


            document.getElementById(
                "customerName"
            ).textContent =
                getCustomerName(
                    booking
                );


            document.getElementById(
                "customerEmail"
            ).textContent =
                booking.customerEmail ||
                booking.email ||
                "—";


            document.getElementById(
                "customerPhone"
            ).textContent =
                booking.customerPhone ||
                booking.phone ||
                "—";


            document.getElementById(
                "bookingNotes"
            ).textContent =
                booking.notes ||
                "No notes provided.";


            document.getElementById(
                "summaryId"
            ).textContent =
                id;


            document.getElementById(
                "summaryStatus"
            ).textContent =
                status;


            document.getElementById(
                "summaryPrice"
            ).textContent =
                price > 0
                    ? price.toFixed(2) +
                      " JOD"
                    : "Not set";


            document.getElementById(
                "paymentStatus"
            ).textContent =
                booking.paymentStatus ||
                booking.paymentMethod ||
                "Not specified";


            renderActions(
                status
            );


            renderReschedule(
                booking
            );


            renderTimeline(
                booking
            );

        }


        // =========================
        // ACTION VISIBILITY
        // =========================

        function renderActions(
            status
        ) {

            const confirmBtn =
                document.getElementById(
                    "confirmBtn"
                );


            const completeBtn =
                document.getElementById(
                    "completeBtn"
                );


            const cancelBtn =
                document.getElementById(
                    "cancelBtn"
                );


            confirmBtn.style.display =
                status === "Pending"
                    ? "block"
                    : "none";


            completeBtn.style.display =
                status === "Confirmed"
                    ? "block"
                    : "none";


            cancelBtn.style.display =
                (
                    status !== "Cancelled" &&
                    status !== "Completed"
                )
                    ? "block"
                    : "none";

        }


        // =========================
        // RESCHEDULE
        // =========================

        function renderReschedule(
            booking
        ) {

            const section =
                document.getElementById(
                    "rescheduleSection"
                );


            const request =
                booking.rescheduleRequest;


            if (
                !request ||
                booking.status !==
                    "Reschedule Requested"
            ) {

                section.style.display =
                    "none";


                return;

            }


            section.style.display =
                "block";


            document.getElementById(
                "oldDate"
            ).textContent =
                formatDate(
                    request.oldDate ||
                    getDate(
                        booking
                    )
                );


            document.getElementById(
                "oldTime"
            ).textContent =
                request.oldTime ||
                getTime(
                    booking
                ) ||
                "—";


            document.getElementById(
                "requestedDate"
            ).textContent =
                formatDate(
                    request.requestedDate
                );


            document.getElementById(
                "requestedTime"
            ).textContent =
                request.requestedTime ||
                "—";


            document.getElementById(
                "rescheduleReason"
            ).textContent =
                request.reason ||
                "No reason provided.";

        }


        // =========================
        // TIMELINE
        // =========================

        function renderTimeline(
            booking
        ) {

            const timeline =
                document.getElementById(
                    "bookingTimeline"
                );


            timeline.innerHTML =
                "";


            const events = [];


            if (
                booking.createdAt
            ) {

                events.push(
                    {
                        title:
                            "Booking Created",

                        date:
                            booking.createdAt
                    }
                );

            }


            if (
                booking.confirmedAt
            ) {

                events.push(
                    {
                        title:
                            "Booking Confirmed",

                        date:
                            booking.confirmedAt
                    }
                );

            }


            if (
                booking.rescheduleRequest
                    ?.requestedAt
            ) {

                events.push(
                    {
                        title:
                            "Reschedule Requested",

                        date:
                            booking
                                .rescheduleRequest
                                .requestedAt
                    }
                );

            }


            if (
                booking.rescheduleRequest
                    ?.reviewedAt
            ) {

                events.push(
                    {
                        title:
                            "Reschedule " +
                            (
                                booking
                                    .rescheduleRequest
                                    .status ||
                                "Reviewed"
                            ),

                        date:
                            booking
                                .rescheduleRequest
                                .reviewedAt
                    }
                );

            }


            if (
                booking.completedAt
            ) {

                events.push(
                    {
                        title:
                            "Booking Completed",

                        date:
                            booking.completedAt
                    }
                );

            }


            if (
                booking.cancelledAt
            ) {

                events.push(
                    {
                        title:
                            "Booking Cancelled",

                        date:
                            booking.cancelledAt
                    }
                );

            }


            events
                .sort(
                    (
                        a,
                        b
                    ) =>
                        new Date(
                            a.date
                        ) -
                        new Date(
                            b.date
                        )
                )
                .forEach(
                    function (event) {

                        const item =
                            document.createElement(
                                "div"
                            );


                        item.className =
                            "timeline-item";


                        const dot =
                            document.createElement(
                                "div"
                            );


                        dot.className =
                            "timeline-dot";


                        const content =
                            document.createElement(
                                "div"
                            );


                        content.className =
                            "timeline-content";


                        const title =
                            document.createElement(
                                "strong"
                            );


                        title.textContent =
                            event.title;


                        const time =
                            document.createElement(
                                "span"
                            );


                        time.textContent =
                            formatDateTime(
                                event.date
                            );


                        content.appendChild(
                            title
                        );


                        content.appendChild(
                            time
                        );


                        item.appendChild(
                            dot
                        );


                        item.appendChild(
                            content
                        );


                        timeline.appendChild(
                            item
                        );

                    }
                );

        }


        // =========================
        // UPDATE STATUS
        // =========================

        function updateStatus(status){const booking=getBooking(),target=booking.status==='Pending'&&status==='Cancelled'?'Rejected':status,reason=['Rejected','Cancelled'].includes(target)?prompt('Enter a reason')||'':'';const result=EventBoxTransactions.updateBooking(booking.id,target,reason);if(!result.ok){showToast(result.message);return;}bookings=getBookings();bookingIndex=bookings.findIndex(b=>String(b.id)===String(requestedId));renderBooking();showToast('Booking updated.');}


        // =========================
        // CONFIRM / COMPLETE
        // =========================

        document.getElementById(
            "confirmBtn"
        ).addEventListener(
            "click",
            function () {

                updateStatus(
                    "Confirmed"
                );

            }
        );


        document.getElementById(
            "completeBtn"
        ).addEventListener(
            "click",
            function () {

                updateStatus(
                    "Completed"
                );

            }
        );


        // =========================
        // CANCEL
        // =========================

        document.getElementById(
            "cancelBtn"
        ).addEventListener(
            "click",
            function () {

                document.getElementById(
                    "cancelReason"
                ).value =
                    "";


                document.getElementById(
                    "cancelReasonError"
                ).textContent =
                    "";


                cancelModal.classList.add(
                    "show"
                );

            }
        );


        function closeCancelModal() {

            cancelModal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "closeCancelModal"
        ).addEventListener(
            "click",
            closeCancelModal
        );


        document.getElementById(
            "keepBookingBtn"
        ).addEventListener(
            "click",
            closeCancelModal
        );


        document.getElementById(
            "confirmCancelBtn"
        ).addEventListener(
            "click",
            function () {

                const reason =
                    document.getElementById(
                        "cancelReason"
                    ).value.trim();


                if (
                    reason.length < 3
                ) {

                    document.getElementById(
                        "cancelReasonError"
                    ).textContent =
                        "Please enter a cancellation reason.";


                    return;

                }


                const booking =
                    getBooking();


                booking.status =
                    "Cancelled";


                booking.cancellationReason =
                    reason;


                booking.cancelledBy =
                    "Provider";


                booking.cancelledAt =
                    new Date()
                        .toISOString();


                booking.updatedAt =
                    new Date()
                        .toISOString();


                notifyCustomer(
                    booking,
                    "Booking Cancelled",
                    "Your booking for " +
                    getServiceName(
                        booking
                    ) +
                    " has been cancelled by the provider."
                );


                saveBookings(
                    bookings
                );


                closeCancelModal();


                renderBooking();


                showToast(
                    "Booking cancelled."
                );

            }
        );


        // =========================
        // ACCEPT RESCHEDULE
        // =========================

        document.getElementById(
            "acceptRescheduleBtn"
        ).addEventListener(
            "click",
            function () {

                const booking =
                    getBooking();


                const request =
                    booking.rescheduleRequest;


                if (!request) {
                    return;
                }


                booking.date =
                    request.requestedDate;


                booking.bookingDate =
                    request.requestedDate;


                booking.time =
                    request.requestedTime;


                booking.bookingTime =
                    request.requestedTime;


                booking.status =
                    "Confirmed";


                request.status =
                    "Accepted";


                request.reviewedAt =
                    new Date()
                        .toISOString();


                booking.updatedAt =
                    new Date()
                        .toISOString();


                notifyCustomer(
                    booking,
                    "Reschedule Request Accepted",
                    "Your requested booking date and time have been approved."
                );


                saveBookings(
                    bookings
                );


                renderBooking();


                showToast(
                    "Reschedule request accepted."
                );

            }
        );


        // =========================
        // REJECT RESCHEDULE
        // =========================

        document.getElementById(
            "rejectRescheduleBtn"
        ).addEventListener(
            "click",
            function () {

                const booking =
                    getBooking();


                const request =
                    booking.rescheduleRequest;


                if (!request) {
                    return;
                }


                request.status =
                    "Rejected";


                request.reviewedAt =
                    new Date()
                        .toISOString();


                booking.status =
                    "Confirmed";


                booking.updatedAt =
                    new Date()
                        .toISOString();


                notifyCustomer(
                    booking,
                    "Reschedule Request Declined",
                    "Your reschedule request was declined. Your original booking time remains unchanged."
                );


                saveBookings(
                    bookings
                );


                renderBooking();


                showToast(
                    "Reschedule request rejected."
                );

            }
        );


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentShopOwner"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(
            message
        ) {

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

        function refreshBooking(){bookings=getBookings();bookingIndex=bookings.findIndex(b=>String(b.id)===String(requestedId));if(bookingIndex>=0)renderBooking();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshBooking);
        renderBooking();
    }
);