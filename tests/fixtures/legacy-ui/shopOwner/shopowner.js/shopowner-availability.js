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


        const scheduleRows =
            Array.from(
                document.querySelectorAll(
                    ".day-row"
                )
            );


        const blockedDatesList =
            document.getElementById(
                "blockedDatesList"
            );


        const blockedEmpty =
            document.getElementById(
                "blockedEmpty"
            );


        const acceptBookings =
            document.getElementById(
                "acceptBookings"
            );


        let blockedDates =
            [];


        // =========================
        // OWNER
        // =========================

        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        // =========================
        // STORAGE
        // =========================

        function getAllAvailability() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "shopAvailability"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveAllAvailability(
            data
        ) {

            localStorage.setItem(
                "shopAvailability",
                JSON.stringify(
                    data
                )
            );

        }


        function getCurrentAvailability() {

            return getAllAvailability()
                .find(
                    item =>
                        String(
                            item.providerId
                        ) ===
                        String(
                            getOwnerId()
                        )
                );

        }


        // =========================
        // DAY SWITCHES
        // =========================

        scheduleRows.forEach(
            function (row) {

                const checkbox =
                    row.querySelector(
                        ".day-enabled"
                    );


                const start =
                    row.querySelector(
                        ".start-time"
                    );


                const end =
                    row.querySelector(
                        ".end-time"
                    );


                checkbox.addEventListener(
                    "change",
                    function () {

                        start.disabled =
                            !checkbox.checked;


                        end.disabled =
                            !checkbox.checked;


                        updateStats();

                    }
                );

            }
        );


        // =========================
        // LOAD
        // =========================

        function loadAvailability() {

            const saved =
                getCurrentAvailability();


            if (!saved) {

                blockedDates =
                    [];


                renderBlockedDates();


                updateStats();


                return;

            }


            if (
                Array.isArray(
                    saved.weeklySchedule
                )
            ) {

                scheduleRows.forEach(
                    function (row) {

                        const day =
                            row.dataset.day;


                        const savedDay =
                            saved.weeklySchedule.find(
                                item =>
                                    item.day ===
                                    day
                            );


                        if (!savedDay) {
                            return;
                        }


                        const checkbox =
                            row.querySelector(
                                ".day-enabled"
                            );


                        const start =
                            row.querySelector(
                                ".start-time"
                            );


                        const end =
                            row.querySelector(
                                ".end-time"
                            );


                        checkbox.checked =
                            Boolean(
                                savedDay.enabled
                            );


                        start.value =
                            savedDay.start ||
                            "09:00";


                        end.value =
                            savedDay.end ||
                            "17:00";


                        start.disabled =
                            !checkbox.checked;


                        end.disabled =
                            !checkbox.checked;

                    }
                );

            }


            blockedDates =
                Array.isArray(
                    saved.blockedDates
                )
                    ? saved.blockedDates
                    : [];


            acceptBookings.checked =
                saved.acceptBookings !==
                false;


            renderBlockedDates();


            updateStats();

        }


        // =========================
        // BLOCKED DATES
        // =========================

        function formatDate(
            value
        ) {

            if (!value) {
                return "—";
            }


            const date =
                new Date(
                    value +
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


        function renderBlockedDates() {

            blockedDatesList.innerHTML =
                "";


            if (
                blockedDates.length === 0
            ) {

                blockedDatesList.style.display =
                    "none";


                blockedEmpty.style.display =
                    "block";


                updateStats();


                return;

            }


            blockedDatesList.style.display =
                "grid";


            blockedEmpty.style.display =
                "none";


            blockedDates
                .slice()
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
                    function (item) {

                        const wrapper =
                            document.createElement(
                                "div"
                            );


                        wrapper.className =
                            "blocked-item";


                        const info =
                            document.createElement(
                                "div"
                            );


                        info.className =
                            "blocked-info";


                        const date =
                            document.createElement(
                                "strong"
                            );


                        date.textContent =
                            formatDate(
                                item.date
                            );


                        const reason =
                            document.createElement(
                                "span"
                            );


                        reason.textContent =
                            item.reason ||
                            "Unavailable";


                        info.appendChild(
                            date
                        );


                        info.appendChild(
                            reason
                        );


                        const remove =
                            document.createElement(
                                "button"
                            );


                        remove.type =
                            "button";


                        remove.className =
                            "remove-date-btn";


                        remove.textContent =
                            "Remove";


                        remove.dataset.removeDate =
                            item.date;


                        wrapper.appendChild(
                            info
                        );


                        wrapper.appendChild(
                            remove
                        );


                        blockedDatesList.appendChild(
                            wrapper
                        );

                    }
                );


            updateStats();

        }


        document.getElementById(
            "blockDateForm"
        ).addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const date =
                    document.getElementById(
                        "blockedDate"
                    ).value;


                const reason =
                    document.getElementById(
                        "blockedReason"
                    ).value.trim();


                const error =
                    document.getElementById(
                        "blockDateError"
                    );


                error.textContent =
                    "";


                if (!date) {

                    error.textContent =
                        "Select a date.";


                    return;

                }


                const duplicate =
                    blockedDates.some(
                        item =>
                            item.date ===
                            date
                    );


                if (duplicate) {

                    error.textContent =
                        "This date is already blocked.";


                    return;

                }


                blockedDates.push(
                    {
                        id:
                            "BLK-" +
                            Date.now(),

                        date:
                            date,

                        reason:
                            reason ||
                            "Unavailable"
                    }
                );


                document.getElementById(
                    "blockDateForm"
                ).reset();


                renderBlockedDates();

            }
        );


        blockedDatesList.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-remove-date]"
                    );


                if (!button) {
                    return;
                }


                blockedDates =
                    blockedDates.filter(
                        item =>
                            item.date !==
                            button.dataset.removeDate
                    );


                renderBlockedDates();

            }
        );


        // =========================
        // VALIDATE WEEKLY
        // =========================

        function collectSchedule() {

            const schedule =
                [];


            let valid =
                true;


            scheduleRows.forEach(
                function (row) {

                    const enabled =
                        row.querySelector(
                            ".day-enabled"
                        ).checked;


                    const start =
                        row.querySelector(
                            ".start-time"
                        ).value;


                    const end =
                        row.querySelector(
                            ".end-time"
                        ).value;


                    if (
                        enabled &&
                        (
                            !start ||
                            !end ||
                            start >= end
                        )
                    ) {

                        valid =
                            false;

                    }


                    schedule.push(
                        {
                            day:
                                row.dataset.day,

                            enabled:
                                enabled,

                            start:
                                start,

                            end:
                                end
                        }
                    );

                }
            );


            return {
                valid:
                    valid,

                schedule:
                    schedule
            };

        }


        // =========================
        // SAVE
        // =========================

        document.getElementById(
            "saveAvailabilityBtn"
        ).addEventListener(
            "click",
            function () {

                const result =
                    collectSchedule();


                if (!result.valid) {

                    showToast(
                        "Check your working hours."
                    );


                    return;

                }


                const all =
                    getAllAvailability();


                const existingIndex =
                    all.findIndex(
                        item =>
                            String(
                                item.providerId
                            ) ===
                            String(
                                getOwnerId()
                            )
                    );


                const record = {

                    providerId:
                        getOwnerId(),

                    shopOwnerId:
                        getOwnerId(),

                    weeklySchedule:
                        result.schedule,

                    blockedDates:
                        blockedDates,

                    acceptBookings:
                        acceptBookings.checked,

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                if (
                    existingIndex !== -1
                ) {

                    record.createdAt =
                        all[
                            existingIndex
                        ].createdAt ||
                        new Date()
                            .toISOString();


                    all[
                        existingIndex
                    ] =
                        record;

                } else {

                    record.id =
                        "AVL-" +
                        Date.now();


                    record.createdAt =
                        new Date()
                            .toISOString();


                    all.push(
                        record
                    );

                }


                saveAllAvailability(
                    all
                );


                updateStats();


                showToast(
                    "Availability saved."
                );

            }
        );


        // =========================
        // STATS
        // =========================

        function updateStats() {

            const workingDays =
                scheduleRows.filter(
                    row =>
                        row.querySelector(
                            ".day-enabled"
                        ).checked
                ).length;


            document.getElementById(
                "workingDaysCount"
            ).textContent =
                workingDays;


            document.getElementById(
                "blockedDatesCount"
            ).textContent =
                blockedDates.length;


            document.getElementById(
                "availabilityStatus"
            ).textContent =
                acceptBookings.checked
                    ? "Available"
                    : "Paused";

        }


        acceptBookings.addEventListener(
            "change",
            updateStats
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

        loadAvailability();

    }
);