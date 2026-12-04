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


        const bookingsTable =
            document.getElementById(
                "bookingsTable"
            );


        const bookingSearch =
            document.getElementById(
                "bookingSearch"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const actionModal =
            document.getElementById(
                "actionModal"
            );


        const rescheduleModal =
            document.getElementById(
                "rescheduleModal"
            );


        let selectedBookingId =
            null;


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


        // =========================
        // HELPERS
        // =========================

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


        function getBookingDate(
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


        function getBookingTime(
            booking
        ) {

            return (
                booking.bookingTime ||
                booking.time ||
                booking.eventTime ||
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
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        function statusClass(
            status
        ) {

            const normalized =
                String(
                    status ||
                    ""
                ).toLowerCase();


            if (
                normalized ===
                "confirmed"
            ) {

                return "status-confirmed";

            }


            if (
                normalized ===
                "cancelled"
            ) {

                return "status-cancelled";

            }


            if (
                normalized ===
                "completed"
            ) {

                return "status-completed";

            }


            if (
                normalized.includes(
                    "reschedule"
                )
            ) {

                return "status-reschedule";

            }


            return "";

        }


        // =========================
        // NOTIFICATION
        // =========================

        function addCustomerNotification(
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

        function renderBookings() {

            const myBookings =
                getBookings()
                    .filter(
                        belongsToOwner
                    );


            const query =
                bookingSearch.value
                    .trim()
                    .toLowerCase();


            const selectedStatus =
                statusFilter.value;


            const filtered =
                myBookings.filter(
                    function (booking) {

                        const id =
                            String(
                                getBookingId(
                                    booking
                                )
                            ).toLowerCase();


                        const customer =
                            getCustomerName(
                                booking
                            ).toLowerCase();


                        const service =
                            getServiceName(
                                booking
                            ).toLowerCase();


                        const matchesSearch =
                            !query ||
                            id.includes(
                                query
                            ) ||
                            customer.includes(
                                query
                            ) ||
                            service.includes(
                                query
                            );


                        const matchesStatus =
                            selectedStatus ===
                                "all" ||
                            String(
                                booking.status ||
                                "Pending"
                            ) ===
                                selectedStatus;


                        return (
                            matchesSearch &&
                            matchesStatus
                        );

                    }
                );


            document.getElementById(
                "totalBookings"
            ).textContent =
                myBookings.length;


            document.getElementById(
                "pendingBookings"
            ).textContent =
                myBookings.filter(
                    booking =>
                        String(
                            booking.status ||
                            "Pending"
                        ) ===
                        "Pending"
                ).length;


            document.getElementById(
                "confirmedBookings"
            ).textContent =
                myBookings.filter(
                    booking =>
                        booking.status ===
                        "Confirmed"
                ).length;


            document.getElementById(
                "completedBookings"
            ).textContent =
                myBookings.filter(
                    booking =>
                        booking.status ===
                        "Completed"
                ).length;


            bookingsTable.innerHTML =
                "";


            if (
                filtered.length === 0
            ) {

                document.querySelector(
                    ".table-wrapper"
                ).style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            document.querySelector(
                ".table-wrapper"
            ).style.display =
                "block";


            emptyState.style.display =
                "none";


            filtered.forEach(
                function (booking) {

                    const row =
                        document.createElement(
                            "tr"
                        );


                    const id =
                        getBookingId(
                            booking
                        );


                    const status =
                        booking.status ||
                        "Pending";


                    const bookingCell =
                        document.createElement(
                            "td"
                        );


                    bookingCell.className =
                        "booking-id";


                    bookingCell.textContent =
                        id;


                    const customerCell =
                        document.createElement(
                            "td"
                        );


                    customerCell.className =
                        "customer-name";


                    customerCell.textContent =
                        getCustomerName(
                            booking
                        );


                    const serviceCell =
                        document.createElement(
                            "td"
                        );


                    serviceCell.className =
                        "service-name";


                    serviceCell.textContent =
                        getServiceName(
                            booking
                        );


                    const dateCell =
                        document.createElement(
                            "td"
                        );


                    dateCell.textContent =
                        formatDate(
                            getBookingDate(
                                booking
                            )
                        );


                    const timeCell =
                        document.createElement(
                            "td"
                        );


                    timeCell.textContent =
                        getBookingTime(
                            booking
                        ) ||
                        "—";


                    const statusCell =
                        document.createElement(
                            "td"
                        );


                    const badge =
                        document.createElement(
                            "span"
                        );


                    badge.className =
                        "status-badge " +
                        statusClass(
                            status
                        );


                    badge.textContent =
                        status;


                    statusCell.appendChild(
                        badge
                    );


                    const actionCell =
                        document.createElement(
                            "td"
                        );


                    const button =
                        document.createElement(
                            "button"
                        );


                    button.type =
                        "button";


                    button.className =
                        "action-btn";


                    if (
                        status ===
                        "Reschedule Requested"
                    ) {

                        button.textContent =
                            "Review Request";


                        button.dataset.reschedule =
                            id;

                    } else {

                        button.textContent =
                            "Manage";


                        button.dataset.manage =
                            id;

                    }


                    actionCell.appendChild(
                        button
                    );


                    row.appendChild(
                        bookingCell
                    );


                    row.appendChild(
                        customerCell
                    );


                    row.appendChild(
                        serviceCell
                    );


                    row.appendChild(
                        dateCell
                    );


                    row.appendChild(
                        timeCell
                    );


                    row.appendChild(
                        statusCell
                    );


                    row.appendChild(
                        actionCell
                    );


                    bookingsTable.appendChild(
                        row
                    );

                }
            );

        }


        // =========================
        // FIND BOOKING
        // =========================

        function findBooking(
            id
        ) {

            return getBookings().find(
                function (booking) {

                    return (
                        String(
                            getBookingId(
                                booking
                            )
                        ) ===
                        String(id) &&
                        belongsToOwner(
                            booking
                        )
                    );

                }
            );

        }


        // =========================
        // ACTION MODAL
        // =========================

        function openActionModal(
            booking
        ) {

            selectedBookingId =
                getBookingId(
                    booking
                );


            document.getElementById(
                "modalCustomer"
            ).textContent =
                getCustomerName(
                    booking
                );


            document.getElementById(
                "modalService"
            ).textContent =
                getServiceName(
                    booking
                );


            document.getElementById(
                "modalDate"
            ).textContent =
                formatDate(
                    getBookingDate(
                        booking
                    )
                );


            document.getElementById(
                "modalTime"
            ).textContent =
                getBookingTime(
                    booking
                ) ||
                "—";


            const status =
                booking.status ||
                "Pending";


            document.getElementById(
                "confirmBookingBtn"
            ).style.display =
                status === "Pending"
                    ? "block"
                    : "none";


            document.getElementById(
                "completeBookingBtn"
            ).style.display =
                status === "Confirmed"
                    ? "block"
                    : "none";


            document.getElementById(
                "cancelBookingBtn"
            ).style.display =
                (
                    status !==
                        "Cancelled" &&
                    status !==
                        "Completed"
                )
                    ? "block"
                    : "none";


            actionModal.classList.add(
                "show"
            );

        }


        function closeActionModal() {

            actionModal.classList.remove(
                "show"
            );


            selectedBookingId =
                null;

        }


        // =========================
        // RESCHEDULE MODAL
        // =========================

        function openRescheduleModal(
            booking
        ) {

            selectedBookingId =
                getBookingId(
                    booking
                );


            const request =
                booking.rescheduleRequest ||
                {};


            document.getElementById(
                "oldDate"
            ).textContent =
                formatDate(
                    request.oldDate ||
                    getBookingDate(
                        booking
                    )
                );


            document.getElementById(
                "oldTime"
            ).textContent =
                request.oldTime ||
                getBookingTime(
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


            rescheduleModal.classList.add(
                "show"
            );

        }


        function closeRescheduleModal() {

            rescheduleModal.classList.remove(
                "show"
            );


            selectedBookingId =
                null;

        }


        // =========================
        // UPDATE STATUS
        // =========================

        function updateBookingStatus(status){const booking=getBookings().find(b=>String(b.id)===String(selectedBookingId));if(!booking)return;const target=booking.status==='Pending'&&status==='Cancelled'?'Rejected':status;const reason=['Rejected','Cancelled'].includes(target)?prompt('Enter a reason for '+target.toLowerCase())||'':'';const result=EventBoxTransactions.updateBooking(booking.id,target,reason);if(!result.ok){showToast(result.message);return;}closeActionModal();renderBookings();showToast('Booking updated.');}


        // =========================
        // ACTION BUTTONS
        // =========================

        document.getElementById(
            "confirmBookingBtn"
        ).addEventListener(
            "click",
            function () {

                updateBookingStatus(
                    "Confirmed"
                );

            }
        );


        document.getElementById(
            "completeBookingBtn"
        ).addEventListener(
            "click",
            function () {

                updateBookingStatus(
                    "Completed"
                );

            }
        );


        document.getElementById(
            "cancelBookingBtn"
        ).addEventListener(
            "click",
            function () {

                updateBookingStatus(
                    "Cancelled"
                );

            }
        );


        // =========================
        // RESCHEDULE ACTIONS
        // =========================

        document.getElementById(
            "acceptRescheduleBtn"
        ).addEventListener(
            "click",
            function () {

                const bookings =
                    getBookings();


                const index =
                    bookings.findIndex(
                        booking =>
                            String(
                                getBookingId(
                                    booking
                                )
                            ) ===
                            String(
                                selectedBookingId
                            ) &&
                            belongsToOwner(
                                booking
                            )
                    );


                if (
                    index === -1
                ) {

                    return;

                }


                const request =
                    bookings[index]
                        .rescheduleRequest;


                if (!request) {
                    return;
                }


                bookings[index].date =
                    request.requestedDate;


                bookings[index].bookingDate =
                    request.requestedDate;


                bookings[index].time =
                    request.requestedTime;


                bookings[index].bookingTime =
                    request.requestedTime;


                bookings[index].status =
                    "Confirmed";


                bookings[index]
                    .rescheduleRequest.status =
                    "Accepted";


                bookings[index]
                    .rescheduleRequest.reviewedAt =
                    new Date()
                        .toISOString();


                bookings[index].updatedAt =
                    new Date()
                        .toISOString();


                addCustomerNotification(
                    bookings[index],
                    "Reschedule Request Accepted",
                    "Your booking reschedule request has been accepted."
                );


                saveBookings(
                    bookings
                );


                closeRescheduleModal();


                renderBookings();


                showToast(
                    "Reschedule request accepted."
                );

            }
        );


        document.getElementById(
            "rejectRescheduleBtn"
        ).addEventListener(
            "click",
            function () {

                const bookings =
                    getBookings();


                const index =
                    bookings.findIndex(
                        booking =>
                            String(
                                getBookingId(
                                    booking
                                )
                            ) ===
                            String(
                                selectedBookingId
                            ) &&
                            belongsToOwner(
                                booking
                            )
                    );


                if (
                    index === -1
                ) {

                    return;

                }


                if (
                    bookings[index]
                        .rescheduleRequest
                ) {

                    bookings[index]
                        .rescheduleRequest.status =
                        "Rejected";


                    bookings[index]
                        .rescheduleRequest.reviewedAt =
                        new Date()
                            .toISOString();

                }


                bookings[index].status =
                    "Confirmed";


                bookings[index].updatedAt =
                    new Date()
                        .toISOString();


                addCustomerNotification(
                    bookings[index],
                    "Reschedule Request Declined",
                    "Your booking reschedule request was not accepted."
                );


                saveBookings(
                    bookings
                );


                closeRescheduleModal();


                renderBookings();


                showToast(
                    "Reschedule request rejected."
                );

            }
        );


        // =========================
        // TABLE EVENTS
        // =========================

        bookingsTable.addEventListener(
            "click",
            function (event) {

                const manageBtn =
                    event.target.closest(
                        "[data-manage]"
                    );


                const rescheduleBtn =
                    event.target.closest(
                        "[data-reschedule]"
                    );


                if (manageBtn) {

                    const booking =
                        findBooking(
                            manageBtn.dataset.manage
                        );


                    if (booking) {

                        openActionModal(
                            booking
                        );

                    }


                    return;

                }


                if (rescheduleBtn) {

                    const booking =
                        findBooking(
                            rescheduleBtn.dataset.reschedule
                        );


                    if (booking) {

                        openRescheduleModal(
                            booking
                        );

                    }

                }

            }
        );


        // =========================
        // MODAL CLOSE
        // =========================

        document.getElementById(
            "closeActionModal"
        ).addEventListener(
            "click",
            closeActionModal
        );


        document.getElementById(
            "closeRescheduleModal"
        ).addEventListener(
            "click",
            closeRescheduleModal
        );


        actionModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    actionModal
                ) {

                    closeActionModal();

                }

            }
        );


        rescheduleModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    rescheduleModal
                ) {

                    closeRescheduleModal();

                }

            }
        );


        // =========================
        // FILTERS
        // =========================

        bookingSearch.addEventListener(
            "input",
            renderBookings
        );


        statusFilter.addEventListener(
            "change",
            renderBookings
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

        for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,renderBookings);
        renderBookings();
    }
);