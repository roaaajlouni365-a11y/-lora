document.addEventListener("DOMContentLoaded", function () {

    const notificationsList =
        document.getElementById(
            "notificationsList"
        );

    const notificationSearch =
        document.getElementById(
            "notificationSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const readFilter =
        document.getElementById(
            "readFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const notificationModal =
        document.getElementById(
            "notificationModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedNotificationId =
        null;


    let deletingNotificationId =
        null;


    const defaultNotifications = [
        {
            id: 22001,

            type: "Order",

            title: "New order received",

            message:
                "Order #10006 has been placed and is waiting for provider confirmation.",

            priority: "Normal",

            isRead: false,

            referenceId: 10006,

            referenceType: "Order",

            createdAt:
                "2026-10-12T14:10:00"
        },

        {
            id: 22002,

            type: "Booking",

            title: "Booking requires attention",

            message:
                "Booking #12002 is still pending and should be reviewed.",

            priority: "Important",

            isRead: false,

            referenceId: 12002,

            referenceType: "Booking",

            createdAt:
                "2026-10-12T12:45:00"
        },

        {
            id: 22003,

            type: "Payment",

            title: "Payment completed",

            message:
                "Payment for booking #12001 was successfully completed.",

            priority: "Normal",

            isRead: true,

            referenceId: 12001,

            referenceType: "Booking",

            createdAt:
                "2026-10-12T10:20:00"
        },

        {
            id: 22004,

            type: "Shop Owner",

            title: "Shop Owner verification submitted",

            message:
                "A provider has submitted verification documents for admin review.",

            priority: "Important",

            isRead: false,

            referenceId: 6006,

            referenceType: "Shop Owner",

            createdAt:
                "2026-10-11T16:30:00"
        },

        {
            id: 22005,

            type: "Complaint",

            title: "Urgent complaint received",

            message:
                "Complaint #21004 regarding a refund requires attention.",

            priority: "Urgent",

            isRead: false,

            referenceId: 21004,

            referenceType: "Complaint",

            createdAt:
                "2026-10-11T13:15:00"
        },

        {
            id: 22006,

            type: "System",

            title: "Daily platform summary ready",

            message:
                "The latest Event Box activity summary is available for review.",

            priority: "Normal",

            isRead: true,

            referenceId: null,

            referenceType: "System",

            createdAt:
                "2026-10-10T18:00:00"
        }
    ];


    function getNotifications(){return EventBoxMarketplace.notifications();}


    let notifications =
        getNotifications();


    function saveNotifications(){try{EventBoxMarketplace.saveNotifications(notifications);}catch(error){showToast(error.message);throw error;}}


    function renderNotifications(
        data = notifications
    ) {

        notificationsList.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            notificationsList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        notificationsList.style.display =
            "flex";


        emptyState.style.display =
            "none";


        data.forEach(
            function (notification) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    `notification-card ${
                        notification.isRead
                            ? ""
                            : "unread"
                    }`;


                card.innerHTML = `

                    <div
                        class="notification-icon ${normalize(
                            notification.type
                        )}"
                    >
                        <i class="${getTypeIcon(
                            notification.type
                        )}"></i>
                    </div>


                    <div class="notification-content">

                        <div class="notification-top">

                            <h3>
                                ${escapeHtml(
                                    notification.title
                                )}
                            </h3>

                            ${
                                notification.isRead
                                    ? ""
                                    : `
                                        <span
                                            class="unread-dot"
                                            title="Unread"
                                        ></span>
                                    `
                            }

                        </div>


                        <p class="notification-message">
                            ${escapeHtml(
                                notification.message
                            )}
                        </p>


                        <div class="notification-meta">

                            <span
                                class="type-badge type-${normalize(
                                    notification.type
                                )}"
                            >
                                ${escapeHtml(
                                    notification.type
                                )}
                            </span>


                            <span
                                class="priority-badge priority-${normalize(
                                    notification.priority
                                )}"
                            >
                                ${escapeHtml(
                                    notification.priority
                                )}
                            </span>


                            <span>
                                ${formatDateTime(
                                    notification.createdAt
                                )}
                            </span>

                        </div>

                    </div>


                    <div class="notification-actions">

                        <button
                            type="button"
                            class="action-btn view-btn"
                            data-id="${notification.id}"
                            title="View Notification"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn read-toggle-btn"
                            data-id="${notification.id}"
                            title="${
                                notification.isRead
                                    ? "Mark as Unread"
                                    : "Mark as Read"
                            }"
                        >
                            <i
                                class="fa-solid ${
                                    notification.isRead
                                        ? "fa-envelope"
                                        : "fa-envelope-open"
                                }"
                            ></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn delete-btn"
                            data-id="${notification.id}"
                            title="Delete Notification"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                `;


                notificationsList.appendChild(
                    card
                );

            }
        );


        attachNotificationEvents();

    }


    function attachNotificationEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openNotificationModal(
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".read-toggle-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            toggleReadStatus(
                                String(this.dataset.id)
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
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }


    function openNotificationModal(id) {

        const notification =
            notifications.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!notification) {

            return;

        }


        selectedNotificationId =
            notification.id;


        document.getElementById(
            "modalNotificationId"
        ).textContent =
            `Notification #${notification.id}`;


        document.getElementById(
            "modalTitle"
        ).textContent =
            notification.title
            ||
            "-";


        document.getElementById(
            "modalMessage"
        ).textContent =
            notification.message
            ||
            "-";


        document.getElementById(
            "modalType"
        ).textContent =
            notification.type
            ||
            "-";


        document.getElementById(
            "modalPriority"
        ).textContent =
            notification.priority
            ||
            "Normal";


        document.getElementById(
            "modalReadStatus"
        ).textContent =
            notification.isRead
                ? "Read"
                : "Unread";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                notification.createdAt
            );


        document.getElementById(
            "modalIcon"
        ).innerHTML =
            `<i class="${getTypeIcon(
                notification.type
            )}"></i>`;


        const referenceButton =
            document.getElementById(
                "modalReferenceBtn"
            );


        const url =
            getReferenceUrl(
                notification
            );


        referenceButton.href =
            url;


        referenceButton.style.display =
            url === "#"
                ? "none"
                : "flex";


        updateModalReadButton(
            notification
        );


        if (
            !notification.isRead
        ) {

            notification.isRead =
                true;


            notification.readAt =
                new Date()
                    .toISOString();


            saveNotifications();


            updateStatistics();

            filterNotifications();

        }


        notificationModal.classList.add(
            "show"
        );

    }


    function updateModalReadButton(
        notification
    ) {

        const button =
            document.getElementById(
                "toggleReadBtn"
            );


        if (
            notification.isRead
        ) {

            button.innerHTML = `
                <i class="fa-solid fa-envelope"></i>
                Mark as Unread
            `;

        } else {

            button.innerHTML = `
                <i class="fa-solid fa-check"></i>
                Mark as Read
            `;

        }

    }


    function toggleModalReadStatus() {

        if (
            selectedNotificationId ===
            null
        ) {

            return;

        }


        const notification =
            notifications.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(selectedNotificationId)
                    );

                }
            );


        if (!notification) {

            return;

        }


        notification.isRead =
            !notification.isRead;


        notification.readAt =
            notification.isRead
                ? new Date().toISOString()
                : null;


        saveNotifications();


        document.getElementById(
            "modalReadStatus"
        ).textContent =
            notification.isRead
                ? "Read"
                : "Unread";


        updateModalReadButton(
            notification
        );


        updateStatistics();

        filterNotifications();


        showToast(
            notification.isRead
                ? "Notification marked as read."
                : "Notification marked as unread."
        );

    }


    function toggleReadStatus(id) {

        const index =
            notifications.findIndex(
                function (notification) {

                    return (
                        String(notification.id) ===
                        String(id)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        notifications[index].isRead =
            !notifications[index].isRead;


        notifications[index].readAt =
            notifications[index].isRead
                ? new Date().toISOString()
                : null;


        saveNotifications();


        updateStatistics();

        filterNotifications();


        showToast(
            notifications[index].isRead
                ? "Notification marked as read."
                : "Notification marked as unread."
        );

    }


    function markAllAsRead() {

        const unread =
            notifications.some(
                function (notification) {

                    return !notification.isRead;

                }
            );


        if (!unread) {

            showToast(
                "All notifications are already read."
            );


            return;

        }


        const now =
            new Date()
                .toISOString();


        notifications.forEach(
            function (notification) {

                if (
                    !notification.isRead
                ) {

                    notification.isRead =
                        true;


                    notification.readAt =
                        now;

                }

            }
        );


        saveNotifications();


        updateStatistics();

        filterNotifications();


        showToast(
            "All notifications marked as read."
        );

    }


    function openDeleteModal(id) {

        deletingNotificationId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingNotificationId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingNotificationId ===
            null
        ) {

            return;

        }


        EventBoxMarketplace.dismissNotification(deletingNotificationId);
        notifications =
            notifications.filter(
                function (notification) {

                    return (
                        String(notification.id) !==
                        String(deletingNotificationId)
                    );

                }
            );


        saveNotifications();


        closeDeleteModal();


        updateStatistics();

        filterNotifications();


        showToast(
            "Notification deleted successfully."
        );

    }


    function closeNotificationModal() {

        selectedNotificationId =
            null;


        notificationModal.classList.remove(
            "show"
        );

    }


    function filterNotifications() {

        const search =
            notificationSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const read =
            readFilter.value;


        let filtered =
            notifications.filter(
                function (notification) {

                    const matchesSearch =

                        String(
                            notification.title || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            notification.message || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            notification.id || ""
                        )
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        notification.type ===
                        type;


                    const matchesRead =

                        read ===
                        "All"

                        ||

                        (
                            read ===
                            "Read"

                            &&

                            notification.isRead
                        )

                        ||

                        (
                            read ===
                            "Unread"

                            &&

                            !notification.isRead
                        );


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesRead
                    );

                }
            );


        filtered =
            sortNotifications(
                filtered
            );


        renderNotifications(
            filtered
        );

    }


    function sortNotifications(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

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


            case "Important":

                const priorityOrder = {
                    Urgent: 3,
                    Important: 2,
                    Normal: 1
                };


                sorted.sort(
                    function (a, b) {

                        const priorityDifference =
                            (
                                priorityOrder[b.priority]
                                ||
                                0
                            )
                            -
                            (
                                priorityOrder[a.priority]
                                ||
                                0
                            );


                        if (
                            priorityDifference !==
                            0
                        ) {

                            return priorityDifference;

                        }


                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalNotifications"
        ).textContent =
            notifications.length;


        const unread =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;


        document.getElementById(
            "unreadNotifications"
        ).textContent =
            unread;


        /* The shared header may replace this counter with its own. */
        const headerUnread = document.getElementById("headerUnreadCount");
        if (headerUnread) headerUnread.textContent = unread;


        document.getElementById(
            "importantNotifications"
        ).textContent =
            notifications.filter(
                function (notification) {

                    return (
                        notification.priority ===
                        "Important"

                        ||

                        notification.priority ===
                        "Urgent"
                    );

                }
            ).length;


        const todayKey =
            getDateKey(
                new Date()
            );


        document.getElementById(
            "todayNotifications"
        ).textContent =
            notifications.filter(
                function (notification) {

                    const date =
                        new Date(
                            notification.createdAt
                        );


                    if (
                        Number.isNaN(
                            date.getTime()
                        )
                    ) {

                        return false;

                    }


                    return (
                        getDateKey(date) ===
                        todayKey
                    );

                }
            ).length;

    }


    function getReferenceUrl(
        notification
    ) {
            if(notification.link)return notification.link;
            if(/^SUPPORT_/.test(notification.eventType||notification.type||"")){const ref=notification.referenceId||notification.relatedEntityId;return notification.link||"admin-messages.html?thread="+encodeURIComponent(ref||"");}

        if (
            !notification.referenceId
        ) {

            return "#";

        }


        switch (
            notification.referenceType
        ) {

            case "Order":

                return `admin-order-details.html?id=${notification.referenceId}`;


            case "Booking":

                return `admin-booking-details.html?id=${notification.referenceId}`;


            case "Shop Owner":

                return `admin-provider-details.html?id=${notification.referenceId}`;


            case "Complaint":

                return "admin-complaints.html";


            case "Payment":

                return "admin-payments.html";


            default:

                return "#";

        }

    }


    function getTypeIcon(type) {

        switch (type) {

            case "Order":

                return "fa-solid fa-cart-shopping";


            case "Booking":

                return "fa-solid fa-calendar-check";


            case "Payment":

                return "fa-solid fa-credit-card";


            case "Shop Owner":

                return "fa-solid fa-store";


            case "Complaint":

                return "fa-solid fa-triangle-exclamation";


            default:

                return "fa-solid fa-bell";

        }

    }


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

    }


    function getDateKey(date) {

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


    function formatDateTime(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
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


    notificationSearch.addEventListener(
        "input",
        filterNotifications
    );


    typeFilter.addEventListener(
        "change",
        filterNotifications
    );


    readFilter.addEventListener(
        "change",
        filterNotifications
    );


    sortFilter.addEventListener(
        "change",
        filterNotifications
    );


    document.getElementById(
        "markAllReadBtn"
    ).addEventListener(
        "click",
        markAllAsRead
    );


    document.getElementById(
        "closeNotificationModal"
    ).addEventListener(
        "click",
        closeNotificationModal
    );


    document.getElementById(
        "toggleReadBtn"
    ).addEventListener(
        "click",
        toggleModalReadStatus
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


    notificationModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                notificationModal
            ) {

                closeNotificationModal();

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


    function refreshNotifications(){notifications=getNotifications();updateStatistics();filterNotifications();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshNotifications);
    loadAdminInfo();

    updateStatistics();

    filterNotifications();

});