document.addEventListener("DOMContentLoaded", function () {

    const bookingsTableBody =
        document.getElementById(
            "bookingsTableBody"
        );

    const bookingSearch =
        document.getElementById(
            "bookingSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const paymentFilter =
        document.getElementById(
            "paymentFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const statusModal =
        document.getElementById(
            "statusModal"
        );

    const newStatus =
        document.getElementById(
            "newStatus"
        );

    const adminNote =
        document.getElementById(
            "adminNote"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedBookingId =
        null;


    const defaultBookings = [
        {
            id: 12001,

            customerId: 5001,
            customerName: "Sarah Ahmad",
            customerPhone: "0790000001",

            providerId: 6004,
            providerName: "Memory Studio",

            serviceId: 9001,
            serviceName: "Birthday Photography",

            date: "2026-10-15",
            time: "15:00",

            duration: 120,

            amount: 70,

            paymentStatus: "Paid",
            paymentMethod: "Card",

            status: "Confirmed",

            location: "Amman",

            note: "Birthday photography for 15 guests.",

            adminNote: "",

            createdAt: "2026-10-10"
        },

        {
            id: 12002,

            customerId: 5002,
            customerName: "Omar Ali",
            customerPhone: "0790000002",

            providerId: 6005,
            providerName: "Party House",

            serviceId: 9003,
            serviceName: "Birthday Decoration",

            date: "2026-10-18",
            time: "12:00",

            duration: 180,

            amount: 100,

            paymentStatus: "Pending",
            paymentMethod: "Cash",

            status: "Pending",

            location: "Irbid",

            note: "Blue and white birthday theme.",

            adminNote: "",

            createdAt: "2026-10-11"
        },

        {
            id: 12003,

            customerId: 5003,
            customerName: "Lina Mohammad",
            customerPhone: "0790000003",

            providerId: 6003,
            providerName: "Craft Corner",

            serviceId: 9004,
            serviceName: "Custom Gift Service",

            date: "2026-10-20",
            time: "11:00",

            duration: 60,

            amount: 45,

            paymentStatus: "Paid",
            paymentMethod: "Card",

            status: "Confirmed",

            location: "Zarqa",

            note: "Personalized anniversary gift.",

            adminNote: "",

            createdAt: "2026-10-12"
        },

        {
            id: 12004,

            customerId: 5001,
            customerName: "Sarah Ahmad",
            customerPhone: "0790000001",

            providerId: 6004,
            providerName: "Memory Studio",

            serviceId: 9002,
            serviceName: "Wedding Photography",

            date: "2026-09-28",
            time: "16:00",

            duration: 240,

            amount: 150,

            paymentStatus: "Paid",
            paymentMethod: "Card",

            status: "Completed",

            location: "Amman",

            note: "",

            adminNote: "",

            createdAt: "2026-09-20"
        },

        {
            id: 12005,

            customerId: 5004,
            customerName: "Noor Khaled",
            customerPhone: "0790000004",

            providerId: 6006,
            providerName: "Elegant Events",

            serviceId: 9005,
            serviceName: "Event Coordination",

            date: "2026-10-25",
            time: "14:00",

            duration: 300,

            amount: 200,

            paymentStatus: "Refunded",
            paymentMethod: "Card",

            status: "Cancelled",

            location: "Amman",

            note: "Customer requested cancellation.",

            adminNote: "Cancelled and refunded.",

            createdAt: "2026-10-05"
        }
    ];


    function getBookings(){return EventBoxMarketplace.bookings();}


    let bookings =
        getBookings();


    function saveBookings() {

        localStorage.setItem(
            "adminBookings",
            JSON.stringify(
                bookings
            )
        );

    }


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


    function renderBookings(
        data = bookings
    ) {

        bookingsTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (booking) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <a
                            href="admin-booking-details.html?id=${booking.id}"
                            class="booking-id"
                        >
                            #${escapeHtml(booking.bookingNumber || booking.id)}
                        </a>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    booking.customerName ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${escapeHtml(
                                    booking.customerPhone ||
                                    "-"
                                )}
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="service-cell">

                            <strong>
                                ${escapeHtml(
                                    booking.serviceName ||
                                    "Service"
                                )}
                            </strong>

                            <span>
                                ${
                                    booking.serviceId
                                        ? `#${booking.serviceId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    booking.providerName ||
                                    "Shop Owner"
                                )}
                            </strong>

                            <span>
                                ${
                                    booking.providerId
                                        ? `#${booking.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>
                        ${formatDate(
                            booking.date
                        )}
                    </td>


                    <td>
                        ${formatTime(
                            booking.startAt
                                ? new Date(booking.startAt).toTimeString().slice(0, 5)
                                : booking.time || booking.bookingTime
                        )}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                booking.amount
                            )}
                        </strong>
                    </td>


                    <td>

                        <span
                            class="payment-badge ${getPaymentClass(
                                booking.paymentStatus
                            )}"
                        >
                            ${escapeHtml(
                                booking.paymentStatus ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(
                                booking.status
                            )}"
                        >
                            ${escapeHtml(
                                booking.status ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-booking-details.html?id=${booking.id}"
                                class="action-btn"
                                title="View Booking"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            ${
                                booking.serviceId
                                    ? `
                                        <a
                                            href="admin-service-details.html?id=${booking.serviceId}"
                                            class="action-btn"
                                            title="View Service"
                                        >
                                            <i class="fa-solid fa-bell-concierge"></i>
                                        </a>
                                    `
                                    : ""
                            }


                            <button
                                type="button"
                                class="action-btn edit-status-btn status-btn"
                                data-id="${booking.id}"
                                title="Update Status"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                        </div>

                    </td>

                `;


                bookingsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".status-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }


    function openStatusModal(id) {

        const booking =
            bookings.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!booking) {

            return;

        }


        selectedBookingId =
            booking.id;


        document.getElementById(
            "modalBookingId"
        ).textContent =
            `Booking #${booking.bookingNumber || booking.id}`;


        newStatus.value =
            booking.status ||
            "Pending";


        adminNote.value =
            booking.adminNote ||
            "";


        statusModal.classList.add(
            "show"
        );

    }


    function closeStatusModal() {

        selectedBookingId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveBookingStatus(){if(selectedBookingId==null)return;const result=EventBoxTransactions.updateBooking(selectedBookingId,newStatus.value,adminNote.value.trim());if(!result.ok){showToast(result.message);return;}bookings=getBookings();closeStatusModal();updateStatistics();filterBookings();showToast('Booking status updated.');}


    function filterBookings() {

        const search =
            bookingSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedPayment =
            paymentFilter.value;


        let filtered =
            bookings.filter(
                function (booking) {

                    const matchesSearch =

                        `${booking.bookingNumber || ""} ${booking.id || ""}`
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            booking.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            booking.customerPhone || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            booking.serviceName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            booking.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        booking.status ===
                        selectedStatus;


                    const matchesPayment =

                        selectedPayment ===
                        "All"

                        ||

                        booking.paymentStatus ===
                        selectedPayment;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesPayment
                    );

                }
            );


        filtered =
            sortBookings(
                filtered
            );


        renderBookings(
            filtered
        );

    }


    function sortBookings(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.createdAt || a.date)
                            -
                            new Date(b.createdAt || b.date)
                        );

                    }
                );

                break;


            case "Upcoming":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(
                                a.startAt || a.date
                            )
                            -
                            new Date(
                                b.startAt || b.date
                            )
                        );

                    }
                );

                break;


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.amount || 0
                            )
                            -
                            Number(
                                a.amount || 0
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(
                                b.createdAt || b.date
                            )
                            -
                            new Date(
                                a.createdAt || a.date
                            )
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalBookings"
        ).textContent =
            bookings.length;


        document.getElementById(
            "pendingBookings"
        ).textContent =
            bookings.filter(
                function (booking) {

                    return (
                        booking.status ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "confirmedBookings"
        ).textContent =
            bookings.filter(
                function (booking) {

                    return (
                        booking.status ===
                        "Confirmed"
                    );

                }
            ).length;


        const revenue =
            bookings
                .filter(
                    function (booking) {

                        return (
                            booking.paymentStatus ===
                            "Paid"

                            &&

                            booking.status !==
                            "Cancelled"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        booking
                    ) {

                        return (
                            total
                            +
                            Number(
                                booking.amount || 0
                            )
                        );

                    },
                    0
                );


        document.getElementById(
            "bookingRevenue"
        ).textContent =
            formatMoney(
                revenue
            );

    }


    function escapeHtml(value) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(
                value || ""
            );


        return div.innerHTML;

    }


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


    bookingSearch.addEventListener(
        "input",
        filterBookings
    );


    statusFilter.addEventListener(
        "change",
        filterBookings
    );


    paymentFilter.addEventListener(
        "change",
        filterBookings
    );


    sortFilter.addEventListener(
        "change",
        filterBookings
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
        saveBookingStatus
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


    function refreshBookings(){bookings=getBookings();updateStatistics();filterBookings();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshBookings);
    loadAdminInfo();

    updateStatistics();

    filterBookings();

});