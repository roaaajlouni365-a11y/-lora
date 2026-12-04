document.addEventListener("DOMContentLoaded", function () {

    const remindersTableBody =
        document.getElementById(
            "remindersTableBody"
        );

    const reminderSearch =
        document.getElementById(
            "reminderSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const reminderModal =
        document.getElementById(
            "reminderModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let editingReminderId =
        null;


    let deletingReminderId =
        null;


    const defaultReminders = [
        {
            id: 24001,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            occasionType: "Birthday",

            title: "Sarah's Birthday",

            eventDate: "2026-11-05",

            notifyBefore: 7,

            notificationChannel: "Both",

            recurring: true,

            status: "Active",

            note: "Recommend birthday gift ideas.",

            createdAt: "2026-10-01T10:00:00"
        },

        {
            id: 24002,

            customerId: 5002,
            customerName: "Omar Ali",

            occasionType: "Anniversary",

            title: "Wedding Anniversary",

            eventDate: "2026-10-22",

            notifyBefore: 7,

            notificationChannel: "In-App",

            recurring: true,

            status: "Active",

            note: "Suggest flowers and personalized gifts.",

            createdAt: "2026-10-03T12:00:00"
        },

        {
            id: 24003,

            customerId: 5003,
            customerName: "Lina Mohammad",

            occasionType: "Graduation",

            title: "Graduation Celebration",

            eventDate: "2026-10-18",

            notifyBefore: 3,

            notificationChannel: "Email",

            recurring: false,

            status: "Active",

            note: "Suggest graduation gift box.",

            createdAt: "2026-10-08T09:30:00"
        },

        {
            id: 24004,

            customerId: 5004,
            customerName: "Noor Khaled",

            occasionType: "Birthday",

            title: "Noor Birthday",

            eventDate: "2026-09-28",

            notifyBefore: 7,

            notificationChannel: "Both",

            recurring: true,

            status: "Sent",

            note: "",

            sentAt: "2026-09-21T08:00:00",

            createdAt: "2026-09-01T11:00:00"
        },

        {
            id: 24005,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            occasionType: "Custom",

            title: "Family Celebration",

            eventDate: "2026-12-01",

            notifyBefore: 14,

            notificationChannel: "In-App",

            recurring: false,

            status: "Paused",

            note: "Waiting for customer confirmation.",

            createdAt: "2026-10-10T13:00:00"
        }
    ];


    function getArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getReminders() {

        const stored =
            localStorage.getItem(
                "adminReminders"
            );


        if (!stored) {

            localStorage.setItem(
                "adminReminders",
                JSON.stringify(
                    defaultReminders
                )
            );


            return [
                ...defaultReminders
            ];

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let reminders =
        getReminders();


    function saveReminders() {

        localStorage.setItem(
            "adminReminders",
            JSON.stringify(
                reminders
            )
        );

    }


    function loadCustomers() {

        const customers =
            getArray(
                "adminCustomers"
            );


        const select =
            document.getElementById(
                "customerSelect"
            );


        select.innerHTML = `
            <option value="">
                Select customer
            </option>
        `;


        customers.forEach(
            function (customer) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    customer.id;


                option.textContent =
                    `${
                        customer.name
                        ||
                        "Customer"
                    } (#${customer.id})`;


                select.appendChild(
                    option
                );

            }
        );


        return customers;

    }


    let customers =
        loadCustomers();


    function renderReminders(
        data = reminders
    ) {

        remindersTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length ===
            0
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
            function (reminder) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <span class="reminder-id">
                            #${reminder.id}
                        </span>

                        <div>
                            <strong>
                                ${escapeHtml(
                                    reminder.title
                                    ||
                                    "Reminder"
                                )}
                            </strong>
                        </div>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    reminder.customerName
                                    ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${
                                    reminder.customerId
                                        ? `#${reminder.customerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="type-badge type-${normalize(
                                reminder.occasionType
                            )}"
                        >
                            ${escapeHtml(
                                reminder.occasionType
                            )}
                        </span>

                    </td>


                    <td>
                        ${formatDate(
                            reminder.eventDate
                        )}
                    </td>


                    <td>
                        ${Number(
                            reminder.notifyBefore || 0
                        )} days
                    </td>


                    <td>

                        <span class="channel-badge">
                            ${escapeHtml(
                                reminder.notificationChannel
                                ||
                                "-"
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="recurring-badge ${
                                reminder.recurring
                                    ? "recurring-yes"
                                    : "recurring-no"
                            }"
                        >
                            ${
                                reminder.recurring
                                    ? "Yes"
                                    : "No"
                            }
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(
                                reminder.status
                            )}"
                        >
                            ${escapeHtml(
                                reminder.status
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn send-btn"
                                data-id="${reminder.id}"
                                title="Mark as Sent"
                            >
                                <i class="fa-solid fa-paper-plane"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn edit-btn"
                                data-id="${reminder.id}"
                                title="Edit Reminder"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${reminder.id}"
                                title="Delete Reminder"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </td>

                `;


                remindersTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".edit-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditReminder(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".send-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            markReminderSent(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".delete-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDeleteModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openCreateReminder() {

        editingReminderId =
            null;


        document.getElementById(
            "reminderModalTitle"
        ).textContent =
            "Add Reminder";


        clearReminderForm();


        reminderModal.classList.add(
            "show"
        );

    }


    function openEditReminder(id) {

        const reminder =
            reminders.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!reminder) {

            return;

        }


        editingReminderId =
            reminder.id;


        document.getElementById(
            "reminderModalTitle"
        ).textContent =
            "Edit Reminder";


        document.getElementById(
            "customerSelect"
        ).value =
            String(
                reminder.customerId
                ||
                ""
            );


        document.getElementById(
            "occasionType"
        ).value =
            reminder.occasionType
            ||
            "Birthday";


        document.getElementById(
            "reminderTitle"
        ).value =
            reminder.title
            ||
            "";


        document.getElementById(
            "eventDate"
        ).value =
            reminder.eventDate
            ||
            "";


        document.getElementById(
            "notifyBefore"
        ).value =
            String(
                reminder.notifyBefore
                ||
                7
            );


        document.getElementById(
            "notificationChannel"
        ).value =
            reminder.notificationChannel
            ||
            "In-App";


        document.getElementById(
            "reminderStatus"
        ).value =
            ["Active", "Paused", "Cancelled"]
                .includes(
                    reminder.status
                )
                ? reminder.status
                : "Active";


        document.getElementById(
            "recurring"
        ).checked =
            Boolean(
                reminder.recurring
            );


        document.getElementById(
            "reminderNote"
        ).value =
            reminder.note
            ||
            "";


        clearError();


        reminderModal.classList.add(
            "show"
        );

    }


    function clearReminderForm() {

        document.getElementById(
            "customerSelect"
        ).value =
            "";


        document.getElementById(
            "occasionType"
        ).value =
            "Birthday";


        document.getElementById(
            "reminderTitle"
        ).value =
            "";


        document.getElementById(
            "eventDate"
        ).value =
            "";


        document.getElementById(
            "notifyBefore"
        ).value =
            "7";


        document.getElementById(
            "notificationChannel"
        ).value =
            "In-App";


        document.getElementById(
            "reminderStatus"
        ).value =
            "Active";


        document.getElementById(
            "recurring"
        ).checked =
            true;


        document.getElementById(
            "reminderNote"
        ).value =
            "";


        clearError();

    }


    function closeReminderModal() {

        editingReminderId =
            null;


        reminderModal.classList.remove(
            "show"
        );

    }


    function saveReminder() {

        clearError();


        const customerId =
            Number(
                document.getElementById(
                    "customerSelect"
                ).value
            );


        const customer =
            customers.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        customerId
                    );

                }
            );


        const occasionType =
            document.getElementById(
                "occasionType"
            ).value;


        const title =
            document.getElementById(
                "reminderTitle"
            )
                .value
                .trim();


        const eventDate =
            document.getElementById(
                "eventDate"
            ).value;


        if (
            !customer
        ) {

            showError(
                "Please select a customer."
            );


            return;

        }


        if (
            !title
        ) {

            showError(
                "Please enter a reminder title."
            );


            return;

        }


        if (
            !eventDate
        ) {

            showError(
                "Please select the event date."
            );


            return;

        }


        const now =
            new Date()
                .toISOString();


        const reminderData = {

            customerId:
                Number(
                    customer.id
                ),

            customerName:
                customer.name
                ||
                "Customer",

            occasionType,

            title,

            eventDate,

            notifyBefore:
                Number(
                    document.getElementById(
                        "notifyBefore"
                    ).value
                ),

            notificationChannel:
                document.getElementById(
                    "notificationChannel"
                ).value,

            recurring:
                document.getElementById(
                    "recurring"
                ).checked,

            status:
                document.getElementById(
                    "reminderStatus"
                ).value,

            note:
                document.getElementById(
                    "reminderNote"
                )
                    .value
                    .trim(),

            updatedAt:
                now
        };


        const wasEditing =
            editingReminderId !==
            null;


        if (
            !wasEditing
        ) {

            reminders.push(
                {
                    id:
                        generateReminderId(),

                    ...reminderData,

                    createdAt:
                        now
                }
            );

        } else {

            const index =
                reminders.findIndex(
                    function (reminder) {

                        return (
                            Number(reminder.id) ===
                            Number(editingReminderId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            reminders[index] = {

                ...reminders[index],

                ...reminderData
            };

        }


        saveReminders();


        closeReminderModal();


        updateStatistics();

        filterReminders();


        showToast(
            wasEditing
                ? "Reminder updated successfully."
                : "Reminder created successfully."
        );

    }


    function markReminderSent(id) {

        const index =
            reminders.findIndex(
                function (reminder) {

                    return (
                        Number(reminder.id) ===
                        Number(id)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        reminders[index].status =
            "Sent";


        reminders[index].sentAt =
            new Date()
                .toISOString();


        reminders[index].updatedAt =
            reminders[index].sentAt;


        saveReminders();


        createReminderNotification(
            reminders[index]
        );


        updateStatistics();

        filterReminders();


        showToast(
            "Reminder marked as sent."
        );

    }


    function createReminderNotification(
        reminder
    ) {

        const notifications =
            getArray(
                "adminNotifications"
            );


        const id =
            notifications.length
                ? Math.max(
                    ...notifications.map(
                        function (item) {

                            return Number(
                                item.id || 0
                            );

                        }
                    ),
                    22000
                ) + 1
                : 22001;


        notifications.unshift(
            {
                id,

                type: "System",

                title:
                    `Reminder sent: ${reminder.title}`,

                message:
                    `Reminder for ${reminder.customerName} was marked as sent.`,

                priority: "Normal",

                isRead: false,

                referenceId:
                    reminder.id,

                referenceType:
                    "Reminder",

                createdAt:
                    new Date()
                        .toISOString()
            }
        );


        localStorage.setItem(
            "adminNotifications",
            JSON.stringify(
                notifications
            )
        );


        updateNotificationBadge();

    }


    function openDeleteModal(id) {

        deletingReminderId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingReminderId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingReminderId ===
            null
        ) {

            return;

        }


        reminders =
            reminders.filter(
                function (reminder) {

                    return (
                        Number(reminder.id) !==
                        Number(deletingReminderId)
                    );

                }
            );


        saveReminders();


        closeDeleteModal();


        updateStatistics();

        filterReminders();


        showToast(
            "Reminder deleted successfully."
        );

    }


    function filterReminders() {

        const search =
            reminderSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            reminders.filter(
                function (reminder) {

                    const matchesSearch =

                        String(
                            reminder.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            reminder.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            reminder.title || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            reminder.occasionType || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        reminder.occasionType ===
                        type;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        reminder.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortReminders(
                filtered
            );


        renderReminders(
            filtered
        );

    }


    function sortReminders(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Newest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

                break;


            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.createdAt)
                            -
                            new Date(b.createdAt)
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        const aDate =
                            parseDate(
                                a.eventDate
                            );


                        const bDate =
                            parseDate(
                                b.eventDate
                            );


                        return (
                            (aDate?.getTime() || 0)
                            -
                            (bDate?.getTime() || 0)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalReminders"
        ).textContent =
            reminders.length;


        document.getElementById(
            "activeReminders"
        ).textContent =
            reminders.filter(
                function (reminder) {

                    return (
                        reminder.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "sentReminders"
        ).textContent =
            reminders.filter(
                function (reminder) {

                    return (
                        reminder.status ===
                        "Sent"
                    );

                }
            ).length;


        const today =
            new Date();


        today.setHours(
            0,
            0,
            0,
            0
        );


        const nextThirty =
            new Date(
                today
            );


        nextThirty.setDate(
            today.getDate() + 30
        );


        const upcoming =
            reminders.filter(
                function (reminder) {

                    if (
                        reminder.status !==
                        "Active"
                    ) {

                        return false;

                    }


                    const date =
                        parseDate(
                            reminder.eventDate
                        );


                    return (
                        date
                        &&
                        date >= today
                        &&
                        date <= nextThirty
                    );

                }
            ).length;


        document.getElementById(
            "upcomingReminders"
        ).textContent =
            upcoming;

    }


    function generateReminderId() {

        if (
            reminders.length ===
            0
        ) {

            return 24001;

        }


        return (
            Math.max(
                ...reminders.map(
                    function (reminder) {

                        return Number(
                            reminder.id || 0
                        );

                    }
                ),
                24000
            )
            +
            1
        );

    }


    function parseDate(value) {

        if (!value) {

            return null;

        }


        const parts =
            String(value)
                .split("-")
                .map(Number);


        if (
            parts.length === 3
        ) {

            return new Date(
                parts[0],
                parts[1] - 1,
                parts[2]
            );

        }


        const date =
            new Date(value);


        return Number.isNaN(
            date.getTime()
        )
            ? null
            : date;

    }


    function formatDate(value) {

        const date =
            parseDate(
                value
            );


        if (!date) {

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


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replace(/\s+/g, "-");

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


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function clearError() {

        formError.textContent =
            "";


        formError.classList.remove(
            "show"
        );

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


    function updateNotificationBadge() {

        const notifications =
            getArray(
                "adminNotifications"
            );


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;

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
        "createReminderBtn"
    ).addEventListener(
        "click",
        openCreateReminder
    );


    document.getElementById(
        "closeReminderModal"
    ).addEventListener(
        "click",
        closeReminderModal
    );


    document.getElementById(
        "saveReminderBtn"
    ).addEventListener(
        "click",
        saveReminder
    );


    document.getElementById(
        "cancelDeleteBtn"
    ).addEventListener(
        "click",
        closeDeleteModal
    );


    document.getElementById(
        "confirmDeleteBtn"
    ).addEventListener(
        "click",
        confirmDelete
    );


    reminderSearch.addEventListener(
        "input",
        filterReminders
    );


    typeFilter.addEventListener(
        "change",
        filterReminders
    );


    statusFilter.addEventListener(
        "change",
        filterReminders
    );


    sortFilter.addEventListener(
        "change",
        filterReminders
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

                closeDeleteModal();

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

    updateNotificationBadge();

    updateStatistics();

    filterReminders();

});