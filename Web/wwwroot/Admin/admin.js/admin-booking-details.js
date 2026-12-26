document.addEventListener("DOMContentLoaded", function () {

    const bookingContent =
        document.getElementById(
            "bookingContent"
        );

    const notFound =
        document.getElementById(
            "notFound"
        );

    const statusModal =
        document.getElementById(
            "statusModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let currentBooking =
        null;


    function getBookings(){return EventBoxMarketplace.bookings();}


    function saveBookings(bookings) {

        localStorage.setItem(
            "adminBookings",
            JSON.stringify(
                bookings
            )
        );

    }


    function getBookingId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get(
            "id"
        );

    }


    function findBooking() {

        const bookings =
            getBookings();


        const id =
            getBookingId();


        if (!id) {

            return null;

        }


        return bookings.find(
            function (booking) {

                return (
                    String(booking.id) ===
                    String(id)
                );

            }
        ) || null;

    }


    function getCustomerById(id) { return EventBoxMarketplace.customers().find(customer=>String(customer.id)===String(id))||null; }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function formatDate(value) {

        if (!value) {

            return "-";

        }


        const raw =
            String(value).includes("T")
                ? value
                : `${value}T00:00:00`;


        const date =
            new Date(raw);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function formatTime(value) {

        if (!value) {

            return "-";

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


    function formatDuration(minutes) {

        const value =
            Number(
                minutes || 0
            );


        if (!value) {

            return "-";

        }


        if (
            value < 60
        ) {

            return `${value} min`;

        }


        const hours =
            Math.floor(
                value / 60
            );


        const remaining =
            value % 60;


        return remaining
            ? `${hours} hr ${remaining} min`
            : `${hours} hr`;

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Pending"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getPaymentClass(status) {

        return (
            "payment-" +
            String(
                status || "Pending"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderBooking(booking) {

        document.getElementById(
            "bookingTitle"
        ).textContent =
            `Booking #${booking.bookingNumber || booking.id}`;


        document.getElementById(
            "bookingCreated"
        ).textContent =
            `Created on ${formatDate(
                booking.createdAt
                ||
                booking.date
            )}`;


        const statusBadge =
            document.getElementById(
                "bookingStatus"
            );


        statusBadge.textContent =
            booking.status ||
            "Pending";


        statusBadge.className =
            `status-badge ${getStatusClass(
                booking.status
            )}`;


        const paymentBadge =
            document.getElementById(
                "paymentStatus"
            );


        paymentBadge.textContent =
            booking.paymentStatus ||
            "Pending";


        paymentBadge.className =
            `payment-badge ${getPaymentClass(
                booking.paymentStatus
            )}`;


        document.getElementById(
            "statDate"
        ).textContent =
            formatDate(
                booking.date
            );


        document.getElementById(
            "statTime"
        ).textContent =
            formatTime(
                booking.time
            );


        document.getElementById(
            "statDuration"
        ).textContent =
            formatDuration(
                booking.duration
            );


        document.getElementById(
            "statAmount"
        ).textContent =
            formatMoney(
                booking.amount
                ||
                booking.price
            );


        renderCustomer(
            booking
        );


        renderProvider(
            booking
        );


        renderService(
            booking
        );


        renderPayment(
            booking
        );


        document.getElementById(
            "customerNote"
        ).textContent =
            booking.note
            ||
            booking.customerNote
            ||
            "No customer note.";


        document.getElementById(
            "adminNoteDisplay"
        ).textContent =
            booking.adminNote
            ||
            "No admin note.";

    }


    function renderCustomer(booking) {

        const customer =
            getCustomerById(
                booking.customerId
            );


        document.getElementById(
            "customerName"
        ).textContent =
            booking.customerName
            ||
            customer?.name
            ||
            "-";


        document.getElementById(
            "customerId"
        ).textContent =
            booking.customerId
                ? `#${booking.customerId}`
                : "-";


        document.getElementById(
            "customerPhone"
        ).textContent =
            booking.customerPhone
            ||
            booking.phone
            ||
            customer?.phone
            ||
            "-";


        document.getElementById(
            "customerEmail"
        ).textContent =
            booking.customerEmail
            ||
            customer?.email
            ||
            "-";


        document.getElementById(
            "customerDetailsLink"
        ).href =
            booking.customerId
                ? `admin-customer-details.html?id=${booking.customerId}`
                : "admin-customers.html";

    }


    function renderProvider(booking) {

        document.getElementById(
            "providerName"
        ).textContent =
            booking.providerName
            ||
            "-";


        document.getElementById(
            "providerId"
        ).textContent =
            booking.providerId
                ? `#${booking.providerId}`
                : "-";


        document.getElementById(
            "providerService"
        ).textContent =
            booking.serviceName
            ||
            "-";


        document.getElementById(
            "providerDetailsLink"
        ).href =
            booking.providerId
                ? `admin-provider-details.html?id=${booking.providerId}`
                : "admin-providers.html";

    }


    function renderService(booking) {

        document.getElementById(
            "serviceName"
        ).textContent =
            booking.serviceName
            ||
            booking.service
            ||
            "-";


        document.getElementById(
            "serviceId"
        ).textContent =
            booking.serviceId
                ? `Service #${booking.serviceId}`
                : "-";


        document.getElementById(
            "bookingDate"
        ).textContent =
            formatDate(
                booking.date
            );


        document.getElementById(
            "bookingTime"
        ).textContent =
            formatTime(
                booking.time
            );


        document.getElementById(
            "bookingDuration"
        ).textContent =
            formatDuration(
                booking.duration
            );


        document.getElementById(
            "bookingLocation"
        ).textContent =
            booking.location
            ||
            booking.address
            ||
            "-";


        document.getElementById(
            "serviceDetailsLink"
        ).href =
            booking.serviceId
                ? `admin-service-details.html?id=${booking.serviceId}`
                : "admin-services.html";

    }


    function renderPayment(booking) {

        document.getElementById(
            "paymentAmount"
        ).textContent =
            formatMoney(
                booking.amount
                ||
                booking.price
            );


        document.getElementById(
            "detailPaymentStatus"
        ).textContent =
            booking.paymentStatus
            ||
            "Pending";


        document.getElementById(
            "paymentMethod"
        ).textContent =
            booking.paymentMethod
            ||
            "-";


        document.getElementById(
            "detailBookingStatus"
        ).textContent =
            booking.status
            ||
            "Pending";

    }


    function openStatusModal() {

        if (!currentBooking) {

            return;

        }


        document.getElementById(
            "modalBookingId"
        ).textContent =
            `Booking #${currentBooking.id}`;


        document.getElementById(
            "newStatus"
        ).value =
            currentBooking.status
            ||
            "Pending";


        document.getElementById(
            "editAdminNote"
        ).value =
            currentBooking.adminNote
            ||
            "";


        statusModal.classList.add(
            "show"
        );

    }


    function closeStatusModal() {

        statusModal.classList.remove(
            "show"
        );

    }


    function saveStatus(){if(!currentBooking)return;const result=EventBoxTransactions.updateBooking(currentBooking.id,document.getElementById('newStatus').value,document.getElementById('editAdminNote').value.trim());if(!result.ok){showToast(result.message);return;}currentBooking=getBookings().find(b=>String(b.id)===String(currentBooking.id));closeStatusModal();renderBooking(currentBooking);showToast('Booking updated.');}


    function showToast(message) {

        toastMessage.textContent =
            message;


        toast.classList.add(
            "show"
        );


        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2000
        );

    }


    function loadAdminInfo() {

        const profile =
            localStorage.getItem(
                "adminProfile"
            );


        const currentUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        let admin =
            null;


        try {

            if (profile) {

                admin =
                    JSON.parse(
                        profile
                    );

            } else if (
                currentUser
            ) {

                admin =
                    JSON.parse(
                        currentUser
                    );

            }

        } catch (error) {

            admin =
                null;

        }


        if (admin) {

            document.getElementById(
                "headerAdminName"
            ).textContent =
                admin.name
                ||
                "Administrator";

        }

    }


    document.getElementById(
        "updateStatusBtn"
    ).addEventListener(
        "click",
        openStatusModal
    );


    document.getElementById(
        "closeStatusModal"
    ).addEventListener(
        "click",
        closeStatusModal
    );


    document.getElementById(
        "saveStatusBtn"
    ).addEventListener(
        "click",
        saveStatus
    );


    statusModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                statusModal
            ) {

                closeStatusModal();

            }

        }
    );


    document.getElementById(
        "logoutBtn"
    ).addEventListener(
        "click",
        function () {

            EventBoxAuth.sessionData.removeItem(
                "currentUser"
            );


            window.location.href =
                "admin-login.html";

        }
    );


    function refreshBooking(){const updated=findBooking();if(updated){currentBooking=updated;renderBooking(updated);}}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshBooking);
    loadAdminInfo();


    currentBooking =
        findBooking();


    if (!currentBooking) {

        bookingContent.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    renderBooking(
        currentBooking
    );

});