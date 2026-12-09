document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        // =========================
        // PROTECT PAGE
        // =========================

        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const bookingsList =
            document.getElementById(
                "bookingsList"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const bookingsSummary =
            document.getElementById(
                "bookingsSummary"
            );

        const bookingSearch =
            document.getElementById(
                "bookingSearch"
            );

        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        // =========================
        // HELPERS
        // =========================

        function readArray(key) {

            try {

                const value =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(value)
                    ? value
                    : [];

            } catch (error) {

                return [];

            }

        }


        function getBookingId(booking) {

            return (
                booking.id ||
                booking.bookingId ||
                ""
            );

        }


        function getStatus(booking) {

            return String(
                booking.status ||
                booking.bookingStatus ||
                "Pending"
            );

        }


        function belongsToCustomer(booking) {

            const customerId =
                currentCustomer.id != null
                    ? String(
                        currentCustomer.id
                    )
                    : null;


            const customerEmail =
                currentCustomer.email
                    ? currentCustomer.email
                        .toLowerCase()
                    : null;


            const bookingCustomerId =
                booking.customerId ??
                booking.userId ??
                booking.customer?.id;


            const bookingCustomerEmail =
                booking.customerEmail ??
                booking.email ??
                booking.customer?.email;


            if (
                bookingCustomerId != null &&
                customerId != null
            ) {

                return (
                    String(
                        bookingCustomerId
                    ) ===
                    customerId
                );

            }


            if (
                bookingCustomerEmail &&
                customerEmail
            ) {

                return (
                    String(
                        bookingCustomerEmail
                    )
                        .toLowerCase() ===
                    customerEmail
                );

            }


            return false;

        }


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
                    month: "short",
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


        function getStatusClass(status) {

            return (
                "status-" +
                status
                    .toLowerCase()
                    .trim()
                    .replace(
                        /\s+/g,
                        "-"
                    )
            );

        }


        // =========================
        // LOAD BOOKINGS
        // =========================

        let bookings = window.EventBoxCustomerRecords.bookings();

        // =========================
        // RENDER
        // =========================

        function renderBookings() {
            bookings = window.EventBoxCustomerRecords.bookings().map(booking => ({...booking, id:getBookingId(booking), status:getStatus(booking)}));

            const searchValue =
                bookingSearch.value
                    .trim()
                    .toLowerCase();


            const selectedStatus =
                statusFilter.value;


            const filtered =
                bookings
                    .filter(
                        function (booking) {

                            const providerName =
                                String(
                                    booking.providerName ||
                                    booking.provider?.name ||
                                    booking.shopName ||
                                    ""
                                ).toLowerCase();


                            const serviceName =
                                String(
                                    booking.serviceName ||
                                    booking.service?.name ||
                                    booking.title ||
                                    ""
                                ).toLowerCase();


                            const bookingId =
                                String(
                                    booking.id
                                ).toLowerCase();


                            const matchesSearch =
                                !searchValue ||
                                providerName.includes(
                                    searchValue
                                ) ||
                                serviceName.includes(
                                    searchValue
                                ) ||
                                bookingId.includes(
                                    searchValue
                                );


                            const normalizedStatus =
                                booking.status
                                    .toLowerCase()
                                    .replace(
                                        /\s+/g,
                                        "-"
                                    );


                            const matchesStatus =
                                selectedStatus ===
                                    "all" ||
                                normalizedStatus ===
                                    selectedStatus;


                            return (
                                matchesSearch &&
                                matchesStatus
                            );

                        }
                    )
                    .sort(
                        function (a, b) {

                            const aDate =
                                new Date(
                                    a.bookingDate ||
                                    a.date ||
                                    a.createdAt ||
                                    0
                                );


                            const bDate =
                                new Date(
                                    b.bookingDate ||
                                    b.date ||
                                    b.createdAt ||
                                    0
                                );


                            return (
                                bDate -
                                aDate
                            );

                        }
                    );


            bookingsList.innerHTML =
                "";


            bookingsSummary.textContent =
                bookings.length === 1
                    ? "1 booking"
                    : bookings.length +
                      " bookings";


            if (
                filtered.length === 0
            ) {

                bookingsList.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                return;

            }


            bookingsList.style.display =
                "grid";

            emptyState.style.display =
                "none";


            filtered.forEach(
                function (booking) {

                    const bookingId =
                        booking.id ||
                        "Booking";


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

                    const providerId =
                        booking.providerId ||
                        booking.provider?.id ||
                        "";
                    const coordinatorProvider =
                        window.EventBoxMarketplace?.coordinators?.().some(
                            coordinator => String(coordinator.id) === String(providerId)
                        );
                    const providerDetailsPage = coordinatorProvider
                        ? "customer-coordinator-details.html"
                        : "customer-provider-details.html";
                    const providerActionLabel = coordinatorProvider
                        ? "View Coordinator"
                        : "View Provider";


                    const date =
                        booking.bookingDate ||
                        booking.date ||
                        "—";


                    const time =
                        booking.bookingTime ||
                        booking.time ||
                        "—";


                    const price =
                        Number(
                            booking.price ||
                            booking.total ||
                            booking.amount ||
                            0
                        );


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "booking-card";


                    card.innerHTML = `
                        <div class="booking-top">

                            <div>

                                <h3 class="booking-title">
                                    ${serviceName}
                                </h3>

                                <span class="booking-provider">
                                    ${providerName}
                                </span>

                            </div>

                            <span
                                class="status-badge ${getStatusClass(booking.status)}"
                            >
                                ${booking.status}
                            </span>

                        </div>


                        <div class="booking-body">

                            <div class="booking-info">

                                <span>
                                    Booking #
                                </span>

                                <strong>
                                    ${bookingId}
                                </strong>

                            </div>


                            <div class="booking-info">

                                <span>
                                    Date
                                </span>

                                <strong>
                                    ${formatDate(date)}
                                </strong>

                            </div>


                            <div class="booking-info">

                                <span>
                                    Time
                                </span>

                                <strong>
                                    ${formatTime(time)}
                                </strong>

                            </div>


                            <div class="booking-info">

                                <span>
                                    Price
                                </span>

                                <strong>
                                    ${price.toFixed(2)} JD
                                </strong>

                            </div>

                        </div>


                        <div class="booking-actions">

                            <a
                                href="${providerDetailsPage}?id=${encodeURIComponent(providerId)}"
                                class="secondary-btn"
                            >
                                ${providerActionLabel}
                            </a>

                            <a
                                href="customer-booking-details.html?id=${encodeURIComponent(bookingId)}"
                                class="primary-btn"
                            >
                                View Booking
                            </a>

                        </div>
                    `;


                    bookingsList.appendChild(
                        card
                    );

                }
            );

        }


        bookingSearch.addEventListener(
            "input",
            renderBookings
        );


        statusFilter.addEventListener(
            "change",
            renderBookings
        );


        window.addEventListener('storage', renderBookings);
        window.addEventListener('eventbox:data-changed', renderBookings);
        window.addEventListener('eventbox:account-activated', renderBookings);
        window.addEventListener('focus', renderBookings);
        renderBookings();
    }
);
