document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            readObject(
                "currentShopOwner"
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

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


        const notificationSearch =
            document.getElementById(
                "notificationSearch"
            );


        const typeFilter =
            document.getElementById(
                "typeFilter"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        // =========================
        // STORAGE
        // =========================

        function readObject(
            key
        ) {

            try {

                return JSON.parse(
                    EventBoxAuth.storageFor(key).getItem(
                        key
                    )
                );

            } catch (error) {

                return null;

            }

        }


        function readArray(key){if(key==='shopOwnerNotifications')return EventBoxMarketplace.notifications();const value=EventBoxAuth.read(key,[]);return Array.isArray(value)?value:[];}


        function saveNotifications(rows){try{EventBoxMarketplace.saveNotifications(rows);}catch(error){alert(error.message);throw error;}}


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


        function belongsToOwner(notification){return String(notification.recipientId)===String(currentShopOwner.id);}


        // =========================
        // FORMAT
        // =========================

        function formatDate(
            value
        ) {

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
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric",

                    hour:
                        "2-digit",

                    minute:
                        "2-digit"
                }
            );

        }


        function getTypeCode(
            type
        ) {

            const value =
                String(
                    type ||
                    ""
                ).toLowerCase();


            if (
                value === "order"
            ) {
                return "OR";
            }


            if (
                value === "booking"
            ) {
                return "BK";
            }


            if (
                value === "review"
            ) {
                return "RV";
            }


            if (
                value === "subscription"
            ) {
                return "SB";
            }


            return "AC";

        }


        // =========================
        // LINK ROUTING
        // =========================

        function getNotificationLink(
            notification
        ) {

            const type =
                String(
                    notification.type ||
                    ""
                ).toLowerCase();


            const reference =
                notification.referenceId;


            if (
                type === "order"
            ) {

                if (reference) {

                    return (
                        "shopowner-order-details.html?id=" +
                        encodeURIComponent(
                            reference
                        )
                    );

                }


                return "shopowner-orders.html";

            }


            if (
                type === "booking"
            ) {

                if (reference) {

                    return (
                        "shopowner-booking-details.html?id=" +
                        encodeURIComponent(
                            reference
                        )
                    );

                }


                return "shopowner-bookings.html";

            }


            if (
                type === "review"
            ) {

                return "shopowner-reviews.html";

            }


            if (
                type === "subscription"
            ) {

                return "shopowner-subscription.html";

            }


            if (
                notification.link
            ) {

                return notification.link;

            }


            return "shopowner-dashboard.html";

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            notifications
        ) {

            document.getElementById(
                "totalNotifications"
            ).textContent =
                notifications.length;


            document.getElementById(
                "unreadNotifications"
            ).textContent =
                notifications.filter(
                    item =>
                        !item.read
                ).length;


            document.getElementById(
                "orderNotifications"
            ).textContent =
                notifications.filter(
                    item =>
                        item.type ===
                        "Order"
                ).length;


            document.getElementById(
                "bookingNotifications"
            ).textContent =
                notifications.filter(
                    item =>
                        item.type ===
                        "Booking"
                ).length;

        }


        // =========================
        // RENDER
        // =========================

        function renderNotifications() {

            const allNotifications =
                readArray(
                    "shopOwnerNotifications"
                )
                    .filter(
                        belongsToOwner
                    );


            updateStats(
                allNotifications
            );


            const query =
                notificationSearch.value
                    .trim()
                    .toLowerCase();


            const selectedType =
                typeFilter.value;


            const selectedStatus =
                statusFilter.value;


            const filtered =
                allNotifications
                    .filter(
                        function (
                            notification
                        ) {

                            const searchable =
                                [
                                    notification.title,
                                    notification.message,
                                    notification.type,
                                    notification.referenceId
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                    .toLowerCase();


                            const matchesSearch =
                                !query ||
                                searchable.includes(
                                    query
                                );


                            const matchesType =
                                selectedType ===
                                    "all" ||
                                notification.type ===
                                    selectedType;


                            let matchesStatus =
                                true;


                            if (
                                selectedStatus ===
                                "read"
                            ) {

                                matchesStatus =
                                    notification.read ===
                                    true;

                            }


                            if (
                                selectedStatus ===
                                "unread"
                            ) {

                                matchesStatus =
                                    notification.read !==
                                    true;

                            }


                            return (
                                matchesSearch &&
                                matchesType &&
                                matchesStatus
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.createdAt ||
                                0
                            )
                    );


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
                function (
                    notification
                ) {

                    const item =
                        document.createElement(
                            "article"
                        );


                    item.className =
                        "notification-item";


                    if (
                        !notification.read
                    ) {

                        item.classList.add(
                            "unread"
                        );

                    }


                    const icon =
                        document.createElement(
                            "div"
                        );


                    icon.className =
                        "notification-icon";


                    icon.textContent =
                        getTypeCode(
                            notification.type
                        );


                    const content =
                        document.createElement(
                            "div"
                        );


                    content.className =
                        "notification-content";


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        notification.title ||
                        "Notification";


                    const message =
                        document.createElement(
                            "p"
                        );


                    message.textContent =
                        notification.message ||
                        "";


                    const meta =
                        document.createElement(
                            "div"
                        );


                    meta.className =
                        "notification-meta";


                    const type =
                        document.createElement(
                            "span"
                        );


                    type.className =
                        "notification-type";


                    type.textContent =
                        notification.type ||
                        "Account";


                    const date =
                        document.createElement(
                            "span"
                        );


                    date.textContent =
                        formatDate(
                            notification.createdAt
                        );


                    meta.appendChild(
                        type
                    );


                    meta.appendChild(
                        date
                    );


                    content.appendChild(
                        title
                    );


                    content.appendChild(
                        message
                    );


                    content.appendChild(
                        meta
                    );


                    const actions =
                        document.createElement(
                            "div"
                        );


                    actions.className =
                        "notification-actions";


                    if (
                        !notification.read
                    ) {

                        const readBtn =
                            document.createElement(
                                "button"
                            );


                        readBtn.type =
                            "button";


                        readBtn.className =
                            "action-btn";


                        readBtn.textContent =
                            "Mark Read";


                        readBtn.dataset.read =
                            notification.id;


                        actions.appendChild(
                            readBtn
                        );

                    }


                    const viewBtn =
                        document.createElement(
                            "button"
                        );


                    viewBtn.type =
                        "button";


                    viewBtn.className =
                        "action-btn";


                    viewBtn.textContent =
                        "View";


                    viewBtn.dataset.view =
                        notification.id;


                    actions.appendChild(
                        viewBtn
                    );


                    const deleteBtn =
                        document.createElement(
                            "button"
                        );


                    deleteBtn.type =
                        "button";


                    deleteBtn.className =
                        "action-btn delete-btn";


                    deleteBtn.textContent =
                        "Delete";


                    deleteBtn.dataset.delete =
                        notification.id;


                    actions.appendChild(
                        deleteBtn
                    );


                    item.appendChild(
                        icon
                    );


                    item.appendChild(
                        content
                    );


                    item.appendChild(
                        actions
                    );


                    notificationsList.appendChild(
                        item
                    );

                }
            );

        }


        // =========================
        // UPDATE ONE
        // =========================

        function updateNotification(
            id,
            updater
        ) {

            const notifications =
                readArray(
                    "shopOwnerNotifications"
                );


            const index =
                notifications.findIndex(
                    item =>
                        String(
                            item.id
                        ) ===
                        String(
                            id
                        ) &&
                        belongsToOwner(
                            item
                        )
                );


            if (
                index === -1
            ) {

                return;

            }


            updater(
                notifications[index]
            );


            saveNotifications(
                notifications
            );


            renderNotifications();

        }


        // =========================
        // ITEM ACTIONS
        // =========================

        notificationsList.addEventListener(
            "click",
            function (event) {

                const readBtn =
                    event.target.closest(
                        "[data-read]"
                    );


                const viewBtn =
                    event.target.closest(
                        "[data-view]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                if (readBtn) {

                    updateNotification(
                        readBtn.dataset.read,
                        function (
                            notification
                        ) {

                            notification.read =
                                true;


                            notification.readAt =
                                new Date()
                                    .toISOString();

                        }
                    );


                    return;

                }


                if (viewBtn) {

                    const notifications =
                        readArray(
                            "shopOwnerNotifications"
                        );


                    const notification =
                        notifications.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    viewBtn.dataset.view
                                ) &&
                                belongsToOwner(
                                    item
                                )
                        );


                    if (!notification) {
                        return;
                    }


                    notification.read =
                        true;


                    notification.readAt =
                        notification.readAt ||
                        new Date()
                            .toISOString();


                    saveNotifications(
                        notifications
                    );


                    window.location.href =
                        getNotificationLink(
                            notification
                        );


                    return;

                }


                if (deleteBtn) {
                    EventBoxMarketplace.dismissNotification(deleteBtn.dataset.delete);

                    let notifications =
                        readArray(
                            "shopOwnerNotifications"
                        );


                    notifications =
                        notifications.filter(
                            function (
                                notification
                            ) {

                                if (
                                    String(
                                        notification.id
                                    ) !==
                                    String(
                                        deleteBtn.dataset.delete
                                    )
                                ) {

                                    return true;

                                }


                                return !belongsToOwner(
                                    notification
                                );

                            }
                        );


                    saveNotifications(
                        notifications
                    );


                    renderNotifications();


                    showToast(
                        "Notification deleted."
                    );

                }

            }
        );


        // =========================
        // MARK ALL READ
        // =========================

        document.getElementById(
            "markAllReadBtn"
        ).addEventListener(
            "click",
            function () {

                const notifications =
                    readArray(
                        "shopOwnerNotifications"
                    );


                let changed =
                    false;


                notifications.forEach(
                    function (
                        notification
                    ) {

                        if (
                            belongsToOwner(
                                notification
                            ) &&
                            !notification.read
                        ) {

                            notification.read =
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

                    showToast(
                        "No unread notifications."
                    );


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
        // FILTERS
        // =========================

        notificationSearch.addEventListener(
            "input",
            renderNotifications
        );


        typeFilter.addEventListener(
            "change",
            renderNotifications
        );


        statusFilter.addEventListener(
            "change",
            renderNotifications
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

        for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,renderNotifications);renderNotifications();
    }
);