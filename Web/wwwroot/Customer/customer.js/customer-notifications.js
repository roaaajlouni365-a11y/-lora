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

        // Newest notification id -> every id shown in its card.
        let groupedIds = new Map();
        document.body.classList.add('el-notifications-designed');
        const notificationArabic = localStorage.getItem('eb-lang') === 'ar';
        const nt = (en, ar) => notificationArabic ? ar : en;
        const overview = document.createElement('section');
        overview.className = 'notification-overview';
        overview.setAttribute('aria-label', nt('Notification summary','ملخص الإشعارات'));
        const notificationGroups = [
            ['all', nt('All Notifications','كل الإشعارات'), 'bell'],
            ['Bookings', nt('Bookings','الحجوزات'), 'calendar-days'],
            ['Orders', nt('Orders','الطلبات'), 'bag-shopping'],
            ['Reminders', nt('Reminders','التذكيرات'), 'star'],
            ['Updates', nt('Updates','التحديثات'), 'bullhorn']
        ];
        overview.innerHTML = notificationGroups.map(([key,label,icon]) => `<button type="button" data-notification-category="${key}" aria-pressed="${key==='all'}"><i class="fa-solid fa-${icon}" aria-hidden="true"></i><span><strong data-category-count="${key}">0</strong><span>${label}</span></span></button>`).join('');
        document.querySelector('.notifications-hero').after(overview);
        const toolbar = document.querySelector('.notifications-section .toolbar');
        const tabs = document.createElement('div');
        tabs.className = 'notification-category-tabs';
        tabs.setAttribute('role','group');
        tabs.setAttribute('aria-label',nt('Notification categories','فئات الإشعارات'));
        tabs.innerHTML = notificationGroups.map(([key,label]) => `<button type="button" data-notification-category="${key}" aria-pressed="${key==='all'}">${key==='all'?nt('All','الكل'):label}</button>`).join('');
        toolbar.prepend(tabs);
        const searchLabel = document.createElement('label');
        searchLabel.className = 'notification-search';
        const searchIcon = document.createElement('i');
        searchIcon.className = 'fa-solid fa-magnifying-glass';
        searchIcon.setAttribute('aria-hidden','true');
        const searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.placeholder = nt('Search in notifications…','ابحث في الإشعارات…');
        searchInput.setAttribute('aria-label',nt('Search notifications','البحث في الإشعارات'));
        searchLabel.append(searchIcon,searchInput);
        toolbar.querySelector('.filters').prepend(searchLabel);
        typeFilter.add(new Option(nt('Updates','التحديثات'),'Updates'));
        readFilter.options[0].textContent = nt('All Statuses','كل الحالات');
        document.querySelectorAll('[data-notification-category]').forEach(button => button.addEventListener('click',() => {
            typeFilter.value = button.dataset.notificationCategory;
            renderNotifications();
        }));
        searchInput.addEventListener('input',renderNotifications);
        const heroTitle = document.querySelector('.notifications-hero h1');
        heroTitle.insertAdjacentHTML('beforebegin','<span class="notification-heading-icon" aria-hidden="true"><i class="fa-regular fa-bell"></i></span>');
        const heroDescription = document.querySelector('.notifications-hero p');
        heroDescription.textContent = nt('Stay updated with your orders, bookings, and more.','تابع آخر أخبار طلباتك وحجوزاتك والمزيد.');
        heroDescription.className = 'notification-description';
        document.getElementById('markAllReadBtn').innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> '+nt('Mark All as Read','تعليم الكل كمقروء');


        // =========================
        // STORAGE
        // =========================

        function getNotifications(){return EventBoxMarketplace.notifications();}


        function saveNotifications(rows){try{EventBoxMarketplace.saveNotifications(rows);window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:'eb.notifications.v1'}));}catch(error){alert(error.message);throw error;}}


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
            if(/^SUPPORT_/.test(notification.eventType||notification.type||"")){const ref=notification.referenceId||notification.relatedEntityId;return notification.link||"customer-coordinator-messages.html?supportChat="+encodeURIComponent(ref||"");}
            if((notification.eventType||notification.type)==='FEEDBACK_REPLY')return 'customer-feedback.html';
            const category=categoryOf(notification.eventType||notification.type);
            if(category==='Messages')return 'customer-coordinator-messages.html';
            if(category==='Reminders')return 'customer-reminders.html';
            if(category==='Payments'){const order=/^PAYMENT_(RECEIVED|REFUNDED)$/.test(notification.eventType||'')&&(notification.referenceId||notification.relatedEntityId);return order?'customer-order-tracking.html?id='+encodeURIComponent(order):notification.link||'customer-orders.html';}

            const type =
                String(
                    notification.type ||
                    ""
                ).toLowerCase();


            const referenceId =
                notification.referenceId||notification.relatedEntityId;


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

        function categoryOf(type){const value=String(type||'').toUpperCase();if(/ORDER|DELIVERY|SHIP/.test(value))return 'Orders';if(/BOOKING/.test(value))return 'Bookings';if(/MESSAGE|SUPPORT/.test(value))return 'Messages';if(/REMINDER|OCCASION/.test(value))return 'Reminders';if(/SUBSCRIPTION/.test(value))return 'Subscriptions';if(/PAYMENT|REFUND/.test(value))return 'Payments';return 'System';}
        const safeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        function renderNotifications() {

            const allNotifications =
                getNotifications()
                    .filter(
                        belongsToCustomer
                    );
            const groupFor = n => categoryOf(n.eventType || n.type);
            const isUpdate = n => !['Bookings','Orders','Reminders'].includes(groupFor(n));
            document.querySelectorAll('[data-category-count]').forEach(counter => {
                const key = counter.dataset.categoryCount;
                counter.textContent = allNotifications.filter(n => key==='all'||(key==='Updates'?isUpdate(n):groupFor(n)===key)).length;
            });
            document.querySelectorAll('[data-notification-category]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.notificationCategory===typeFilter.value)));


            updateStats(allNotifications);
            const selected=typeFilter.value;const categories=[...new Set([...allNotifications.map(n=>categoryOf(n.eventType||n.type)),'Updates'])];typeFilter.replaceChildren();for(const label of ['All Categories',...categories]){const option=document.createElement('option');option.value=label==='All Categories'?'all':label;option.textContent=label;typeFilter.append(option)}typeFilter.value=categories.includes(selected)?selected:'all';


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


                            const typeMatch = typeValue==='all'||(typeValue==='Updates'?isUpdate(notification):groupFor(notification)===typeValue);
                            const searchMatch = `${notification.title||''} ${notification.message||''}`.toLocaleLowerCase().includes(searchInput.value.trim().toLocaleLowerCase());


                            return (
                                readMatch &&
                                typeMatch && searchMatch
                            );

                        }
                    )
                    .sort(
                        function (a, b) {

                            return (
                                new Date(
                                    b.timestamp || b.createdAt ||
                                    0
                                ) -
                                new Date(
                                    a.timestamp || a.createdAt ||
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


            // One card per order or booking: the newest update, with the earlier ones inside it.
            const threads=new Map(),latest=[];
            for(const item of filtered){const ref=item.referenceId||item.relatedEntityId,kind=categoryOf(item.eventType||item.type);const thread=ref&&['Orders','Bookings'].includes(kind)?kind+':'+ref:null;if(thread&&threads.has(thread)){threads.get(thread).push(item);continue;}if(thread)threads.set(thread,[]);latest.push(item);}
            const earlierUpdates=item=>threads.get(categoryOf(item.eventType||item.type)+':'+(item.referenceId||item.relatedEntityId))||[];

            groupedIds=new Map(latest.map(item=>[String(item.id),[item,...earlierUpdates(item)].map(x=>String(x.id))]));

            let previousGroup='';
            latest.forEach(
                function (notification) {

                    const stamp=new Date(notification.timestamp||notification.createdAt);const today=new Date();today.setHours(0,0,0,0);const yesterday=new Date(today);yesterday.setDate(yesterday.getDate()-1);const group=stamp>=today?'Today':stamp>=yesterday?'Yesterday':'Earlier';if(group!==previousGroup){const heading=document.createElement('h2');heading.className='notification-day-heading';heading.textContent=group;notificationsList.append(heading);previousGroup=group;}
                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "notification-card";
                    card.dataset.category = categoryOf(notification.eventType || notification.type);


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
                                ${safeText(notification.title || "Élora Update")}
                            </h3>

                            <p>
                                ${safeText(notification.message || "")}
                            </p>

                            <div class="notification-meta">

                                <span class="type-badge">
                                    ${safeText(categoryOf(notification.type))}
                                </span>

                                <span>
                                    ${formatDate(notification.timestamp||notification.createdAt)}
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
                                [notification, ...earlierUpdates(notification)].some(item => !isRead(item))
                                    ? `
                                        <button
                                            type="button"
                                            class="action-btn"
                                            data-read="${notification.id}"
                                        >
                                            ${nt('Mark as Read','تعليم كمقروء')}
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

                            <details class="notification-more"><summary aria-label="${nt('More actions','المزيد من الإجراءات')}">•••</summary><button
                                type="button"
                                class="action-btn delete-btn"
                                data-delete="${notification.id}"
                            >
                                ${nt('Delete','حذف')}
                            </button></details>

                        </div>
                    `;


                    const earlier=earlierUpdates(notification);if(earlier.length){const more=document.createElement('details');more.className='notification-earlier';more.innerHTML='<summary>'+(notificationArabic?'تحديثات سابقة ('+earlier.length+')':earlier.length+' earlier update'+(earlier.length===1?'':'s'))+'</summary><ul>'+earlier.map(x=>'<li><strong>'+safeText(x.title||'Élora Update')+'</strong> <span>'+safeText(x.message||'')+'</span> <time>'+formatDate(x.timestamp||x.createdAt)+'</time></li>').join('')+'</ul>';card.querySelector('.notification-content').append(more);if(earlier.some(x=>!isRead(x)))card.classList.add('unread');}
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

                    markEarlierRead(notifications, id);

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

        // Reading a card reads the earlier updates inside it.
        function markEarlierRead(notifications, id) {
            const ids = groupedIds.get(String(id)) || [];
            for (const item of notifications) {
                if (ids.includes(String(item.id)) && !isRead(item)) {
                    item.read = true;
                    item.isRead = true;
                    item.readAt = new Date().toISOString();
                }
            }
        }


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


            markEarlierRead(notifications, id);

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


                const removing = groupedIds.get(String(deletingId)) || [String(deletingId)];
                removing.forEach(id => EventBoxMarketplace.dismissNotification(id));
                let notifications =
                    getNotifications();


                notifications =
                    notifications.filter(
                        notification =>
                            !removing.includes(String(notification.id))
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

;document.addEventListener('DOMContentLoaded',()=>{const list=document.getElementById('notificationsList');if(!list)return;function badge(){const user=EventBoxAuth.current();const count=(EventBoxMarketplace.notifications()||[]).filter(n=>String(n.recipientId)===String(user?.id)&&!n.read&&!n.isRead&&!n.dismissed).length;document.querySelectorAll('#customerNotificationBadge,#notificationsCount,#notificationCount,.notification-badge').forEach(el=>{el.textContent=count;el.hidden=count===0});const summary=document.getElementById('notificationSummary');if(summary)summary.setAttribute('aria-label',count+' unread notifications')}badge();window.addEventListener('eventbox:data-changed',badge);});
