document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const calendarGrid =
        document.getElementById("calendarGrid");

    const calendarMonth =
        document.getElementById("calendarMonth");

    const selectedDateText =
        document.getElementById("selectedDateText");

    const selectedBookings =
        document.getElementById("selectedBookings");

    const totalBookings =
        document.getElementById("totalBookings");

    const todayBookings =
        document.getElementById("todayBookings");

    const monthBookings =
        document.getElementById("monthBookings");

    const bookingModal =
        document.getElementById("bookingModal");

    const modalBookingId =
        document.getElementById("modalBookingId");

    const modalService =
        document.getElementById("modalService");

    const modalCustomer =
        document.getElementById("modalCustomer");

    const modalDate =
        document.getElementById("modalDate");

    const modalTime =
        document.getElementById("modalTime");

    const modalStatus =
        document.getElementById("modalStatus");

    const bookingDetailsBtn =
        document.getElementById("bookingDetailsBtn");


    let currentDate =
        new Date();

    let selectedDate = null;


    const defaultBookings = [
        {
            id: 2001,
            customerName: "Sarah Ahmad",
            serviceName: "Birthday Photography",
            date: "2026-10-14",
            time: "10:00",
            status: "Confirmed",
            price: 70
        },

        {
            id: 2002,
            customerName: "Lina Ali",
            serviceName: "Birthday Decoration",
            date: "2026-10-14",
            time: "15:30",
            status: "Pending",
            price: 100
        },

        {
            id: 2003,
            customerName: "Omar Khaled",
            serviceName: "Custom Gift Service",
            date: "2026-10-18",
            time: "12:00",
            status: "Completed",
            price: 45
        },

        {
            id: 2004,
            customerName: "Rana Mohammad",
            serviceName: "Wedding Photography",
            date: "2026-10-21",
            time: "16:00",
            status: "Confirmed",
            price: 150
        }
    ];


    function getBookings() {

        const stored =
            localStorage.getItem(
                "shopOwnerBookings"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerBookings",
                JSON.stringify(defaultBookings)
            );


            return defaultBookings;

        }


        try {

            return JSON.parse(stored);

        } catch (error) {

            return [];

        }

    }


    let bookings =
        getBookings();


    function formatDateKey(date) {

        const year =
            date.getFullYear();

        const month =
            String(
                date.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                date.getDate()
            ).padStart(2, "0");


        return `${year}-${month}-${day}`;

    }


    function formatReadableDate(dateString) {

        const date =
            new Date(
                `${dateString}T00:00:00`
            );


        return date.toLocaleDateString(
            "en-GB",
            {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );

    }


    function getBookingsForDate(dateString) {

        return bookings.filter(
            function (booking) {

                return (
                    booking.date ===
                    dateString
                );

            }
        );

    }


    function getEventClass(status) {

        return (
            "event-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getBookingStatusClass(status) {

        switch (status) {

            case "Pending":
                return "event-pending";

            case "Confirmed":
                return "event-confirmed";

            case "Completed":
                return "event-completed";

            case "Cancelled":
                return "event-cancelled";

            default:
                return "event-pending";

        }

    }


    function renderCalendar() {

        calendarGrid.innerHTML = "";


        const year =
            currentDate.getFullYear();

        const month =
            currentDate.getMonth();


        calendarMonth.textContent =
            currentDate.toLocaleDateString(
                "en-US",
                {
                    month: "long",
                    year: "numeric"
                }
            );


        const firstDay =
            new Date(
                year,
                month,
                1
            ).getDay();


        const daysInMonth =
            new Date(
                year,
                month + 1,
                0
            ).getDate();


        for (
            let i = 0;
            i < firstDay;
            i++
        ) {

            const empty =
                document.createElement("div");


            empty.className =
                "calendar-day empty";


            calendarGrid.appendChild(
                empty
            );

        }


        for (
            let day = 1;
            day <= daysInMonth;
            day++
        ) {

            const date =
                new Date(
                    year,
                    month,
                    day
                );


            const dateKey =
                formatDateKey(date);


            const dayBookings =
                getBookingsForDate(dateKey);


            const dayElement =
                document.createElement("div");


            dayElement.className =
                "calendar-day";


            const today =
                new Date();


            if (
                date.toDateString() ===
                today.toDateString()
            ) {

                dayElement.classList.add(
                    "today"
                );

            }


            if (
                selectedDate === dateKey
            ) {

                dayElement.classList.add(
                    "selected"
                );

            }


            const visibleBookings =
                dayBookings.slice(0, 3);


            const eventsHtml =
                visibleBookings
                    .map(
                        function (booking) {

                            return `

                                <div
                                    class="calendar-event ${getEventClass(booking.status)}"
                                >
                                    ${booking.time} ${safeHtml(booking.serviceName)}
                                </div>

                            `;

                        }
                    )
                    .join("");


            const moreHtml =
                dayBookings.length > 3
                    ? `
                        <div class="more-events">
                            +${dayBookings.length - 3} more
                        </div>
                    `
                    : "";


            dayElement.innerHTML = `

                <div class="day-number">
                    ${day}
                </div>

                <div class="day-events">
                    ${eventsHtml}
                    ${moreHtml}
                </div>

            `;


            dayElement.addEventListener(
                "click",
                function () {

                    selectedDate =
                        dateKey;


                    renderCalendar();

                    renderSelectedBookings(
                        dateKey
                    );

                }
            );


            calendarGrid.appendChild(
                dayElement
            );

        }


        updateStatistics();

    }


    function renderSelectedBookings(
        dateString
    ) {

        const dateBookings =
            getBookingsForDate(
                dateString
            );


        selectedDateText.textContent =
            formatReadableDate(
                dateString
            );


        selectedBookings.innerHTML = "";


        if (
            dateBookings.length === 0
        ) {

            selectedBookings.innerHTML = `

                <div class="empty-bookings">

                    <i class="fa-regular fa-calendar-xmark"></i>

                    <p>
                        No bookings for this date.
                    </p>

                </div>

            `;


            return;

        }


        dateBookings.forEach(
            function (booking) {

                const item =
                    document.createElement("div");


                item.className =
                    "booking-item";


                item.innerHTML = `

                    <div class="booking-item-top">

                        <h4>
                            ${safeHtml(booking.serviceName)}
                        </h4>

                        <span
                            class="booking-status ${getBookingStatusClass(booking.status)}"
                        >
                            ${booking.status}
                        </span>

                    </div>

                    <p>
                        <i class="fa-solid fa-user"></i>
                        ${safeHtml(booking.customerName)}
                    </p>

                    <p>
                        <i class="fa-regular fa-clock"></i>
                        ${booking.time}
                    </p>

                `;


                item.addEventListener(
                    "click",
                    function () {

                        openBookingModal(
                            booking
                        );

                    }
                );


                selectedBookings.appendChild(
                    item
                );

            }
        );

    }


    function updateStatistics() {

        totalBookings.textContent =
            bookings.length;


        const todayKey =
            formatDateKey(
                new Date()
            );


        todayBookings.textContent =
            bookings.filter(
                function (booking) {

                    return (
                        booking.date ===
                        todayKey
                    );

                }
            ).length;


        const year =
            currentDate.getFullYear();

        const month =
            currentDate.getMonth();


        monthBookings.textContent =
            bookings.filter(
                function (booking) {

                    const date =
                        new Date(
                            `${booking.date}T00:00:00`
                        );


                    return (
                        date.getFullYear() === year
                        &&
                        date.getMonth() === month
                    );

                }
            ).length;

    }


    function openBookingModal(
        booking
    ) {

        modalBookingId.textContent =
            `Booking #${booking.id}`;


        modalService.textContent =
            booking.serviceName;


        modalCustomer.textContent =
            booking.customerName;


        modalDate.textContent =
            formatReadableDate(
                booking.date
            );


        modalTime.textContent =
            booking.time;


        modalStatus.textContent =
            booking.status;


        bookingDetailsBtn.href =
            `shopowner-booking-details.html?id=${booking.id}`;


        bookingModal.classList.add(
            "show"
        );

    }


    function closeBookingModal() {

        bookingModal.classList.remove(
            "show"
        );

    }


    document
        .getElementById(
            "previousMonthBtn"
        )
        .addEventListener(
            "click",
            function () {

                currentDate.setMonth(
                    currentDate.getMonth() - 1
                );


                selectedDate = null;


                renderCalendar();

            }
        );


    document
        .getElementById(
            "nextMonthBtn"
        )
        .addEventListener(
            "click",
            function () {

                currentDate.setMonth(
                    currentDate.getMonth() + 1
                );


                selectedDate = null;


                renderCalendar();

            }
        );


    document
        .getElementById(
            "todayBtn"
        )
        .addEventListener(
            "click",
            function () {

                currentDate =
                    new Date();


                selectedDate =
                    formatDateKey(
                        currentDate
                    );


                renderCalendar();


                renderSelectedBookings(
                    selectedDate
                );

            }
        );


    document
        .getElementById(
            "closeModalBtn"
        )
        .addEventListener(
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


    function loadOwnerInfo() {

        const currentUser =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentUser"
                )
            );


        if (!currentUser) {
            return;
        }


        document.getElementById(
            "ownerName"
        ).textContent =
            currentUser.name ||
            currentUser.businessName ||
            "Shop Owner";

    }


    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentUser"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


    loadOwnerInfo();

    renderCalendar();

});