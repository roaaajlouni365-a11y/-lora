document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const notificationsList =
            document.getElementById(
                "notificationsList"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const readFilter =
            document.getElementById(
                "readFilter"
            );

        const typeFilter =
            document.getElementById(
                "typeFilter"
            );

        const deleteModal =
            document.getElementById(
                "deleteModal"
            );


        let deletingId = null;


        // =========================
        // STORAGE
        // =========================

        function getNotifications(){return EventBoxMarketplace.notifications();}


        function saveNotifications(rows){try{EventBoxMarketplace.saveNotifications(rows);}catch(error){alert(error.message);throw error;}}


        function belongsToCustomer(notification){return String(notification.recipientId)===String(currentCustomer.id);}


        function isRead(notification) {

            return (
                notification.read === true ||
                notification.isRead === true
            );

        }


        // =========================
        // DATE
        // =========================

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

                return "—";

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


        // =========================
        // ICON TEXT
        // =========================

        function getTypeCode(type) {

            switch (
                String(type)
                    .toLowerCase()
            ) {

                case "order":
                    return "OR";

                case "booking":
                    return "BK";

                case "reminder":
                    return "RM";

                case "subscription":
                    return "SB";

                case "account":
                    return "AC";

                default:
                    return "EB";

            }

        }


        // =========================
        // TARGET LINK
        // =========================

        function getNotificationLink(
            notification
        ) {

            const type =
                String(
                    notification.type ||
                    ""
                ).toLowerCase();


            const referenceId =
                notification.referenceId;


            if (
                (type === "order" || type.startsWith("order_")) &&
                referenceId
            ) {

                return (
                    "customer-order-tracking.html?id=" +
                    encodeURIComponent(
                        referenceId
                    )
                );

            }


            if (
                type === "booking" &&
                referenceId
            ) {

                return (
                    "customer-booking-details.html?id=" +
                    encodeURIComponent(
                        referenceId
                    )
                );

            }


            if (
                type === "reminder"
            ) {

                return "customer-reminders.html" + (referenceId ? "?id=" + encodeURIComponent(referenceId) : "");

            }


            if (
                type === "subscription"
            ) {

                return "customer-subscription.html";

            }


            if (
                type === "account"
            ) {

                return "customer-account.html";

            }


            return null;

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            notifications
        ) {

            const unread =
                notifications.filter(
                    notification =>
                        !isRead(
                            notification
                        )
                );


            const orders =
                notifications.filter(
                    notification =>
                        String(
                            notification.type
                        ).toLowerCase() ===
                        "order"
                );


            const reminders =
                notifications.filter(
                    notification =>
                        String(
                            notification.type
                        ).toLowerCase() ===
                        "reminder"
                );


            document.getElementById(
                "totalCount"
            ).textContent =
                notifications.length;


            document.getElementById(
                "unreadCount"
            ).textContent =
                unread.length;


            document.getElementById(
                "orderCount"
            ).textContent =
                orders.length;


            document.getElementById(
                "reminderCount"
            ).textContent =
                reminders.length;


            const markAllReadBtn =
                document.getElementById(
                    "markAllReadBtn"
                );


            markAllReadBtn.disabled =
                unread.length === 0;

        }


        // =========================
        // RENDER
        // =========================

        function renderNotifications() {

            const allNotifications =
                getNotifications()
                    .filter(
                        belongsToCustomer
                    );


            updateStats(
                allNotifications
            );


            const readValue =
                readFilter.value;


            const typeValue =
                typeFilter.value;


            const filtered =
                allNotifications
                    .filter(
                        function (notification) {

                            const notificationRead =
                                isRead(
                                    notification
                                );


                            let readMatch =
                                true;


                            if (
                                readValue ===
                                "read"
                            ) {

                                readMatch =
                                    notificationRead;

                            }


                            if (
                                readValue ===
                                "unread"
                            ) {

                                readMatch =
                                    !notificationRead;

                            }


                            const typeMatch =
                                typeValue ===
                                    "all" ||
                                String(
                                    notification.type
                                ) ===
                                    typeValue;


                            return (
                                readMatch &&
                                typeMatch
                            );

                        }
                    )
                    .sort(
                        function (a, b) {

                            return (
                                new Date(
                                    b.createdAt ||
                                    0
                                ) -
                                new Date(
                                    a.createdAt ||
                                    0
                                )
                            );

                        }
                    );


            document.getElementById(
                "notificationSummary"
            ).textContent =
                allNotifications.length === 1
                    ? "1 notification"
                    : allNotifications.length +
                      " notifications";


            notificationsList.innerHTML =
                "";


            if (
                filtered.length === 0
            ) {

                notificationsList.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                return;

            }


            notificationsList.style.display =
                "grid";

            emptyState.style.display =
                "none";


            filtered.forEach(
                function (notification) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "notification-card";


                    if (
                        !isRead(
                            notification
                        )
                    ) {

                        card.classList.add(
                            "unread"
                        );

                    }


                    const target =
                        getNotificationLink(
                            notification
                        );


                    card.innerHTML = `
                        <div class="notification-icon">
                            ${getTypeCode(notification.type)}
                        </div>

                        <div class="notification-content">

                            <h3>
                                ${notification.title || "Event Box Update"}
                            </h3>

                            <p>
                                ${notification.message || ""}
                            </p>

                            <div class="notification-meta">

                                <span class="type-badge">
                                    ${notification.type || "General"}
                                </span>

                                <span>
                                    ${formatDate(notification.createdAt)}
                                </span>

                                <span>
                                    ${
                                        isRead(notification)
                                            ? "Read"
                                            : "Unread"
                                    }
                                </span>

                            </div>

                        </div>

                        <div class="notification-actions">

                            ${
                                !isRead(notification)
                                    ? `
                                        <button
                                            type="button"
                                            class="action-btn"
                                            data-read="${notification.id}"
                                        >
                                            Mark Read
                                        </button>
                                    `
                                    : ""
                            }

                            ${
                                target
                                    ? `
                                        <button
                                            type="button"
                                            class="action-btn open-btn"
                                            data-open="${notification.id}"
                                        >
                                            Open
                                        </button>
                                    `
                                    : ""
                            }

                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-delete="${notification.id}"
                            >
                                Delete
                            </button>

                        </div>
                    `;


                    notificationsList.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // CARD ACTIONS
        // =========================

        notificationsList.addEventListener(
            "click",
            function (event) {

                const readBtn =
                    event.target.closest(
                        "[data-read]"
                    );


                const openBtn =
                    event.target.closest(
                        "[data-open]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                if (readBtn) {

                    markAsRead(
                        readBtn.dataset.read
                    );

                    return;

                }


                if (openBtn) {

                    const id =
                        openBtn.dataset.open;


                    let notifications =
                        getNotifications();


                    const index =
                        notifications.findIndex(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(id)
                        );


                    if (
                        index === -1
                    ) {

                        return;

                    }


                    notifications[index].read =
                        true;


                    notifications[index].isRead =
                        true;


                    notifications[index].readAt =
                        new Date()
                            .toISOString();


                    const target =
                        getNotificationLink(
                            notifications[index]
                        );


                    saveNotifications(
                        notifications
                    );


                    if (target) {

                        if (
                            window.EventBoxPopup &&
                            typeof window.EventBoxPopup.navigate === "function"
                        ) {

                            window.EventBoxPopup.navigate(target);

                        } else {

                            window.location.href =
                                target;

                        }

                    }


                    return;

                }


                if (deleteBtn) {

                    deletingId =
                        deleteBtn.dataset.delete;


                    deleteModal.classList.add(
                        "show"
                    );

                }

            }
        );


        // =========================
        // MARK READ
        // =========================

        function markAsRead(id) {

            const notifications =
                getNotifications();


            const index =
                notifications.findIndex(
                    notification =>
                        String(
                            notification.id
                        ) ===
                        String(id)
                );


            if (
                index === -1
            ) {

                return;

            }


            notifications[index].read =
                true;


            notifications[index].isRead =
                true;


            notifications[index].readAt =
                new Date()
                    .toISOString();


            saveNotifications(
                notifications
            );


            renderNotifications();


            showToast(
                "Notification marked as read."
            );

        }


        // =========================
        // MARK ALL READ
        // =========================

        document.getElementById(
            "markAllReadBtn"
        ).addEventListener(
            "click",
            function () {

                const notifications =
                    getNotifications();


                let changed =
                    false;


                notifications.forEach(
                    function (notification) {

                        if (
                            belongsToCustomer(
                                notification
                            ) &&
                            !isRead(
                                notification
                            )
                        ) {

                            notification.read =
                                true;


                            notification.isRead =
                                true;


                            notification.readAt =
                                new Date()
                                    .toISOString();


                            changed =
                                true;

                        }

                    }
                );


                if (!changed) {

                    return;

                }


                saveNotifications(
                    notifications
                );


                renderNotifications();


                showToast(
                    "All notifications marked as read."
                );

            }
        );


        // =========================
        // DELETE
        // =========================

        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                EventBoxMarketplace.dismissNotification(deletingId);
                let notifications =
                    getNotifications();


                notifications =
                    notifications.filter(
                        notification =>
                            String(
                                notification.id
                            ) !==
                            String(
                                deletingId
                            )
                    );


                saveNotifications(
                    notifications
                );


                deletingId = null;


                deleteModal.classList.remove(
                    "show"
                );


                renderNotifications();


                showToast(
                    "Notification deleted."
                );

            }
        );


        document.getElementById(
            "cancelDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                deletingId = null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


        deleteModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    deleteModal
                ) {

                    deletingId = null;


                    deleteModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // FILTERS
        // =========================

        readFilter.addEventListener(
            "change",
            renderNotifications
        );


        typeFilter.addEventListener(
            "change",
            renderNotifications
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

        for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,renderNotifications);renderNotifications();
    }
);
