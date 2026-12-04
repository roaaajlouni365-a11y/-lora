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
            if(/^SUPPORT_/.test(notification.eventType||notification.type||"")){const ref=notification.referenceId||notification.relatedEntityId;return notification.link||"shopowner-messages.html?supportChat="+encodeURIComponent(ref||"");}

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
            ntRenderChips(allNotifications);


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
                    "block"; notifPager.hidden = true; ntSelectedId = null; ntRenderDetail(allNotifications);


                return;

            }


            notificationsList.style.display = "grid";
            emptyState.style.display = "none";
            const pages = Math.max(1, Math.ceil(filtered.length / notifPageSize));
            if (notifPage > pages) notifPage = pages;
            const shown = filtered.slice((notifPage - 1) * notifPageSize, notifPage * notifPageSize);
            const icons = { order: "fa-cart-shopping", booking: "fa-regular fa-calendar", review: "fa-regular fa-star", subscription: "fa-check", account: "fa-regular fa-user" };
            shown.forEach(function (notification) {
                const kind = String(notification.type || "Account").toLowerCase();
                const item = document.createElement("article");
                item.className = "notification-item nt-row" + (notification.read ? "" : " unread");
                item.dataset.id = String(notification.id);
                if (String(notification.id) === String(ntSelectedId)) item.classList.add("is-selected");
                const icon = document.createElement("div");
                icon.className = "notification-icon nt-icon";
                const glyph = document.createElement("i");
                const iconClass = icons[kind] || "fa-regular fa-bell";
                glyph.className = (iconClass.startsWith("fa-regular") ? "" : "fa-solid ") + iconClass;
                glyph.setAttribute("aria-hidden", "true");
                icon.appendChild(glyph);
                const content = document.createElement("div");
                content.className = "notification-content nt-content";
                const title = document.createElement("h3");
                title.textContent = notification.title || "Notification";
                const message = document.createElement("p");
                message.textContent = notification.message || "";
                content.append(title, message);
                const date = document.createElement("span");
                date.className = "nt-date";
                date.textContent = formatDate(notification.createdAt);
                const type = document.createElement("span");
                type.className = "notification-type nt-type nt-type-" + kind;
                type.textContent = notification.type || "Account";
                const dot = document.createElement("span");
                dot.className = "nt-dot";
                dot.setAttribute("aria-label", notification.read ? "Read" : "Unread");
                const actions = document.createElement("div");
                actions.className = "notification-actions nt-actions";
                const addAction = function (label, icon, attr, extra) {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "action-btn" + (extra ? " " + extra : "");
                    button.dataset[attr] = notification.id;
                    button.title = label;
                    button.setAttribute("aria-label", label);
                    button.innerHTML = '<i class="fa-solid ' + icon + '" aria-hidden="true"></i>';
                    actions.appendChild(button);
                };
                if (!notification.read) addAction("Mark as read", "fa-check", "read");
                addAction("View", "fa-eye", "view");
                addAction("Delete", "fa-trash", "delete", "delete-btn");
                item.append(icon, content, date, type, dot, actions);
                notificationsList.appendChild(item);
            });
            if (ntSelectedId != null && !allNotifications.some(function (n) { return String(n.id) === String(ntSelectedId); })) ntSelectedId = null;
            notificationsList.querySelectorAll(".nt-row").forEach(function (row) { row.classList.toggle("is-selected", row.dataset.id === String(ntSelectedId)); });
            ntRenderDetail(allNotifications);
            renderNotifPager(filtered.length, pages);
        }

        let ntSelectedId = null;
        let ntClosed = false;
        const ntIcons = { order: "fa-solid fa-cart-shopping", booking: "fa-regular fa-calendar", review: "fa-regular fa-star", subscription: "fa-solid fa-check", account: "fa-regular fa-user" };
        function ntRenderChips(all) {
            const chips = document.getElementById("ntChips");
            document.getElementById("ntListCount").textContent = all.length;
            const types = [["all", "All"], ["Order", "Orders"], ["Booking", "Bookings"], ["Review", "Reviews"], ["Subscription", "Subscription"], ["Account", "Account"]];
            chips.replaceChildren();
            types.forEach(function (entry) {
                const count = entry[0] === "all" ? all.length : all.filter(function (n) { return (n.type || "Account") === entry[0]; }).length;
                if (entry[0] === "Account" && !count) return;
                const chip = document.createElement("button");
                chip.type = "button";
                chip.className = "nt-chip" + (typeFilter.value === entry[0] ? " is-active" : "");
                chip.setAttribute("aria-pressed", String(typeFilter.value === entry[0]));
                chip.textContent = entry[1] + " (" + count + ")";
                chip.addEventListener("click", function () { typeFilter.value = entry[0]; typeFilter.dispatchEvent(new Event("change", { bubbles: true })); });
                chips.appendChild(chip);
            });
        }
        function ntRenderDetail(all) {
            const body = document.getElementById("ntDetailBody");
            const empty = document.getElementById("ntDetailEmpty");
            const notification = ntSelectedId == null ? null : all.find(function (n) { return String(n.id) === String(ntSelectedId); });
            body.hidden = !notification;
            empty.hidden = !!notification;
            document.getElementById("ntDetail").classList.toggle("is-open", !!notification);
            document.body.classList.toggle("nt-modal-open", !!notification);
            if (!notification) return;
            const kind = String(notification.type || "Account").toLowerCase();
            const icon = document.getElementById("ntDetailIcon");
            icon.innerHTML = '<i class="' + (ntIcons[kind] || "fa-regular fa-bell") + '" aria-hidden="true"></i>';
            document.getElementById("ntDetailTitle").textContent = notification.title || "Notification";
            document.getElementById("ntDetailSubtitle").textContent = notification.read ? "Read" : "Unread";
            document.getElementById("ntDetailDate").textContent = formatDate(notification.createdAt);
            const type = document.getElementById("ntDetailType");
            type.className = "nt-type nt-type-" + kind;
            type.textContent = notification.type || "Account";
            document.getElementById("ntDetailMessage").textContent = notification.message || "No further details.";
            document.getElementById("ntDetailRead").hidden = !!notification.read;
        }
        function ntRowButton(selector) {
            const row = notificationsList.querySelector('.nt-row[data-id="' + CSS.escape(String(ntSelectedId)) + '"]');
            return row ? row.querySelector(selector) : null;
        }
        document.getElementById("ntDetailRead").addEventListener("click", function () { const b = ntRowButton("[data-read]"); if (b) b.click(); });
        document.getElementById("ntDetailOpen").addEventListener("click", function () { const b = ntRowButton("[data-view]"); if (b) b.click(); });
        document.getElementById("ntDetailDelete").addEventListener("click", function () { const b = ntRowButton("[data-delete]"); if (b) { ntSelectedId = null; ntClosed = false; b.click(); } });
        document.getElementById("ntDetailClose").addEventListener("click", function () { ntSelectedId = null; ntClosed = true; renderNotifications(); });
        notificationsList.addEventListener("click", function (event) {
            if (event.target.closest("button")) return;
            const row = event.target.closest(".nt-row");
            if (!row) return;
            ntSelectedId = row.dataset.id;
            ntClosed = false;
            renderNotifications();
        });
        (function () {
            const button = document.getElementById("ntFiltersBtn");
            const menu = document.getElementById("ntFiltersMenu");
            button.addEventListener("click", function () { menu.hidden = !menu.hidden; button.setAttribute("aria-expanded", String(!menu.hidden)); });
            document.addEventListener("click", function (event) { if (!menu.hidden && !event.target.closest(".nt-filters")) { menu.hidden = true; button.setAttribute("aria-expanded", "false"); } });
        })();

        let notifPage = 1;
        let notifPageSize = 5;
        const notifPager = document.createElement("div");
        notifPager.className = "nt-pager";
        emptyState.after(notifPager);
        function renderNotifPager(total, pages) {
            notifPager.replaceChildren();
            notifPager.hidden = total === 0;
            const from = total ? (notifPage - 1) * notifPageSize + 1 : 0;
            const summary = document.createElement("p");
            summary.textContent = "Showing " + from + "–" + Math.min(notifPage * notifPageSize, total) + " of " + total + " notifications";
            const nav = document.createElement("div");
            nav.className = "nt-pager-nav";
            const add = function (label, target, icon, current) {
                const button = document.createElement("button");
                button.type = "button";
                button.disabled = !current && (target < 1 || target > pages || target === notifPage);
                if (current) { button.className = "is-current"; button.setAttribute("aria-current", "page"); }
                if (icon) { button.innerHTML = '<i class="fa-solid ' + icon + '" aria-hidden="true"></i>'; button.setAttribute("aria-label", label); }
                else button.textContent = label;
                button.addEventListener("click", function () { notifPage = target; renderNotifications(); });
                nav.appendChild(button);
            };
            add("Previous page", notifPage - 1, "fa-angle-left");
            for (let n = 1; n <= pages; n++) add(String(n), n, null, n === notifPage);
            add("Next page", notifPage + 1, "fa-angle-right");
            const size = document.createElement("label");
            size.className = "nt-pager-size";
            size.append("Items per page: ");
            const select = document.createElement("select");
            [5, 10, 20].forEach(function (n) { select.add(new Option(String(n), String(n), false, n === notifPageSize)); });
            select.addEventListener("change", function () { notifPageSize = Number(select.value); notifPage = 1; renderNotifications(); });
            size.appendChild(select);
            notifPager.append(summary, nav, size);
        }
        [notificationSearch, typeFilter, statusFilter].forEach(function (control) {
            control.addEventListener("input", function () { notifPage = 1; }, true);
            control.addEventListener("change", function () { notifPage = 1; }, true);
        });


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


                    // Order/booking details are popup pages: open them the same way the Orders page does.
                    const target = getNotificationLink(notification);
                    if (window.EventBoxPopup && typeof window.EventBoxPopup.navigate === "function") window.EventBoxPopup.navigate(target);
                    else window.location.href = target;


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
document.addEventListener("click", function (event) {
    var detail = document.getElementById("ntDetail");
    if (detail && detail.classList.contains("is-open") && event.target === detail) document.getElementById("ntDetailClose").click();
});
document.addEventListener("keydown", function (event) {
    var detail = document.getElementById("ntDetail");
    if (event.key === "Escape" && detail && detail.classList.contains("is-open")) document.getElementById("ntDetailClose").click();
});
