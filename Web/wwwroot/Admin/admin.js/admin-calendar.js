document.addEventListener("DOMContentLoaded", function () {

    const calendarGrid =
        document.getElementById(
            "calendarGrid"
        );

    const calendarMonth =
        document.getElementById(
            "calendarMonth"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const bookingModal =
        document.getElementById(
            "bookingModal"
        );

    const upcomingList =
        document.getElementById(
            "upcomingList"
        );

    const emptyUpcoming =
        document.getElementById(
            "emptyUpcoming"
        );


    let bookings =
        getBookings();


    const today =
        new Date();


    let currentDate =
        new Date(
            today.getFullYear(),
            today.getMonth(),
            1
        );


    function getBookings() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminBookings"
                )
                ||
                localStorage.getItem(
                    "shopOwnerBookings"
                )
                ||
                "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function renderCalendar() {

        calendarGrid.innerHTML =
            "";


        calendarMonth.textContent =
            currentDate.toLocaleDateString(
                "en-US",
                {
                    month: "long",
                    year: "numeric"
                }
            );


        const year =
            currentDate.getFullYear();


        const month =
            currentDate.getMonth();


        const firstDay =
            new Date(
                year,
                month,
                1
            );


        const startDay =
            firstDay.getDay();


        const daysInMonth =
            new Date(
                year,
                month + 1,
                0
            ).getDate();


        const previousMonthDays =
            new Date(
                year,
                month,
                0
            ).getDate();


        const totalCells =
            42;


        for (
            let index = 0;
            index < totalCells;
            index++
        ) {

            let cellDate;

            let dayNumber;

            let otherMonth =
                false;


            if (
                index < startDay
            ) {

                dayNumber =
                    previousMonthDays
                    -
                    startDay
                    +
                    index
                    +
                    1;


                cellDate =
                    new Date(
                        year,
                        month - 1,
                        dayNumber
                    );


                otherMonth =
                    true;

            } else if (
                index >=
                startDay + daysInMonth
            ) {

                dayNumber =
                    index
                    -
                    startDay
                    -
                    daysInMonth
                    +
                    1;


                cellDate =
                    new Date(
                        year,
                        month + 1,
                        dayNumber
                    );


                otherMonth =
                    true;

            } else {

                dayNumber =
                    index
                    -
                    startDay
                    +
                    1;


                cellDate =
                    new Date(
                        year,
                        month,
                        dayNumber
                    );

            }


            renderCalendarDay(
                cellDate,
                dayNumber,
                otherMonth
            );

        }


        updateStatistics();

        renderUpcoming();

    }


    function renderCalendarDay(
        date,
        dayNumber,
        otherMonth
    ) {

        const cell =
            document.createElement(
                "div"
            );


        cell.className =
            "calendar-day";


        if (
            otherMonth
        ) {

            cell.classList.add(
                "other-month"
            );

        }


        if (
            isSameDate(
                date,
                today
            )
        ) {

            cell.classList.add(
                "today"
            );

        }


        const dateKey =
            toDateKey(
                date
            );


        const dayBookings =
            getFilteredBookings().filter(
                function (booking) {

                    return (
                        booking.date ===
                        dateKey
                    );

                }
            );


        const visibleBookings =
            dayBookings.slice(
                0,
                3
            );


        cell.innerHTML = `

            <div class="day-header">

                <span class="day-number">
                    ${dayNumber}
                </span>

                ${
                    dayBookings.length
                        ? `
                            <span class="booking-count">
                                ${dayBookings.length}
                            </span>
                        `
                        : ""
                }

            </div>

            <div class="day-events"></div>

        `;


        const eventsContainer =
            cell.querySelector(
                ".day-events"
            );


        visibleBookings.forEach(
            function (booking) {

                const event =
                    document.createElement(
                        "button"
                    );


                event.type =
                    "button";


                event.className =
                    `calendar-event ${normalizeStatus(
                        booking.status
                    )}`;


                event.dataset.id =
                    booking.id;


                event.innerHTML = `

                    <strong>
                        ${escapeHtml(
                            formatTime(
                                booking.time
                            )
                        )}
                        -
                        ${escapeHtml(
                            booking.serviceName
                            ||
                            booking.service
                            ||
                            "Service"
                        )}
                    </strong>

                    <span>
                        ${escapeHtml(
                            booking.customerName
                            ||
                            "Customer"
                        )}
                    </span>

                `;


                event.addEventListener(
                    "click",
                    function () {

                        openBookingModal(
                            Number(
                                booking.id
                            )
                        );

                    }
                );


                eventsContainer.appendChild(
                    event
                );

            }
        );


        if (
            dayBookings.length > 3
        ) {

            const more =
                document.createElement(
                    "div"
                );


            more.className =
                "more-events";


            more.textContent =
                `+${dayBookings.length - 3} more`;


            eventsContainer.appendChild(
                more
            );

        }


        calendarGrid.appendChild(
            cell
        );

    }


    function getFilteredBookings() {

        const selected =
            statusFilter.value;


        if (
            selected === "All"
        ) {

            return bookings;

        }


        return bookings.filter(
            function (booking) {

                return (
                    booking.status ===
                    selected
                );

            }
        );

    }


    function updateStatistics() {

        const year =
            currentDate.getFullYear();


        const month =
            currentDate.getMonth();


        const filtered =
            getFilteredBookings();


        const monthTotal =
            filtered.filter(
                function (booking) {

                    if (
                        !booking.date
                    ) {

                        return false;

                    }


                    const date =
                        new Date(
                            `${booking.date}T00:00:00`
                        );


                    return (
                        date.getFullYear() ===
                        year

                        &&

                        date.getMonth() ===
                        month
                    );

                }
            ).length;


        document.getElementById(
            "monthBookings"
        ).textContent =
            monthTotal;


        const todayKey =
            toDateKey(
                today
            );


        document.getElementById(
            "todayBookings"
        ).textContent =
            bookings.filter(
                function (booking) {

                    return (
                        booking.date ===
                        todayKey

                        &&

                        booking.status !==
                        "Cancelled"
                    );

                }
            ).length;


        const now =
            new Date();


        document.getElementById(
            "upcomingBookings"
        ).textContent =
            bookings.filter(
                function (booking) {

                    const date =
                        getBookingDateTime(
                            booking
                        );


                    return (
                        date

                        &&

                        date >= now

                        &&

                        booking.status !==
                        "Cancelled"

                        &&

                        booking.status !==
                        "Completed"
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

    }


    function renderUpcoming() {

        upcomingList.innerHTML =
            "";


        const now =
            new Date();


        const upcoming =
            bookings
                .filter(
                    function (booking) {

                        const date =
                            getBookingDateTime(
                                booking
                            );


                        return (
                            date

                            &&

                            date >= now

                            &&

                            booking.status !==
                            "Cancelled"

                            &&

                            booking.status !==
                            "Completed"
                        );

                    }
                )
                .sort(
                    function (a, b) {

                        return (
                            getBookingDateTime(a)
                            -
                            getBookingDateTime(b)
                        );

                    }
                )
                .slice(
                    0,
                    6
                );


        if (
            upcoming.length === 0
        ) {

            upcomingList.style.display =
                "none";


            emptyUpcoming.style.display =
                "block";


            return;

        }


        upcomingList.style.display =
            "grid";


        emptyUpcoming.style.display =
            "none";


        upcoming.forEach(
            function (booking) {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "upcoming-card";


                card.innerHTML = `

                    <div class="upcoming-top">

                        <div>

                            <h3>
                                ${escapeHtml(
                                    booking.serviceName
                                    ||
                                    booking.service
                                    ||
                                    "Service"
                                )}
                            </h3>

                            <p>
                                Booking #${booking.id}
                            </p>

                        </div>


                        <div class="upcoming-date">
                            ${formatShortDate(
                                booking.date
                            )}
                        </div>

                    </div>


                    <div class="upcoming-details">

                        <div class="upcoming-row">
                            <i class="fa-solid fa-user"></i>

                            <span>
                                ${escapeHtml(
                                    booking.customerName
                                    ||
                                    "Customer"
                                )}
                            </span>
                        </div>


                        <div class="upcoming-row">
                            <i class="fa-solid fa-clock"></i>

                            <span>
                                ${escapeHtml(
                                    formatTime(
                                        booking.time
                                    )
                                )}
                            </span>
                        </div>


                        <div class="upcoming-row">
                            <i class="fa-solid fa-store"></i>

                            <span>
                                ${escapeHtml(
                                    booking.providerName
                                    ||
                                    "Shop Owner"
                                )}
                            </span>
                        </div>

                    </div>


                    <a
                        href="admin-booking-details.html?id=${booking.id}"
                    >
                        View Booking
                        <i class="fa-solid fa-arrow-right"></i>
                    </a>

                `;


                upcomingList.appendChild(
                    card
                );

            }
        );

    }


    function openBookingModal(id) {

        const booking =
            bookings.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!booking) {

            return;

        }


        document.getElementById(
            "modalBookingTitle"
        ).textContent =
            `Booking #${booking.id}`;


        document.getElementById(
            "modalBookingStatus"
        ).textContent =
            booking.status ||
            "Pending";


        document.getElementById(
            "modalCustomer"
        ).textContent =
            booking.customerName ||
            "-";


        document.getElementById(
            "modalService"
        ).textContent =
            booking.serviceName
            ||
            booking.service
            ||
            "-";


        document.getElementById(
            "modalProvider"
        ).textContent =
            booking.providerName ||
            "-";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatFullDate(
                booking.date
            );


        document.getElementById(
            "modalTime"
        ).textContent =
            formatTime(
                booking.time
            );


        document.getElementById(
            "modalAmount"
        ).textContent =
            formatMoney(
                booking.amount
                ||
                booking.price
            );


        document.getElementById(
            "modalDetailsBtn"
        ).href =
            `admin-booking-details.html?id=${booking.id}`;


        bookingModal.classList.add(
            "show"
        );

    }


    function closeBookingModal() {

        bookingModal.classList.remove(
            "show"
        );

    }


    function getBookingDateTime(booking) {

        if (
            !booking.date
        ) {

            return null;

        }


        const time =
            booking.time ||
            "00:00";


        const date =
            new Date(
                `${booking.date}T${time}`
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return null;

        }


        return date;

    }


    function toDateKey(date) {

        const year =
            date.getFullYear();


        const month =
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                date.getDate()
            ).padStart(
                2,
                "0"
            );


        return `${year}-${month}-${day}`;

    }


    function isSameDate(a, b) {

        return (
            a.getFullYear() ===
            b.getFullYear()

            &&

            a.getMonth() ===
            b.getMonth()

            &&

            a.getDate() ===
            b.getDate()
        );

    }


    function normalizeStatus(status) {

        return String(
            status || "Pending"
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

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


    function formatShortDate(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


        return date.toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric"
            }
        );

    }


    function formatFullDate(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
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
        "prevMonthBtn"
    ).addEventListener(
        "click",
        function () {

            currentDate =
                new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth() - 1,
                    1
                );


            renderCalendar();

        }
    );


    document.getElementById(
        "nextMonthBtn"
    ).addEventListener(
        "click",
        function () {

            currentDate =
                new Date(
                    currentDate.getFullYear(),
                    currentDate.getMonth() + 1,
                    1
                );


            renderCalendar();

        }
    );


    document.getElementById(
        "todayBtn"
    ).addEventListener(
        "click",
        function () {

            currentDate =
                new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    1
                );


            renderCalendar();

        }
    );


    statusFilter.addEventListener(
        "change",
        renderCalendar
    );


    document.getElementById(
        "closeBookingModal"
    ).addEventListener(
        "click",
        closeBookingModal
    );


    bookingModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                bookingModal
            ) {

                closeBookingModal();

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


    loadAdminInfo();

    renderCalendar();

});