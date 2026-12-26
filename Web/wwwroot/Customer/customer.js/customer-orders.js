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


        const ordersList =
            document.getElementById(
                "ordersList"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const ordersSummary =
            document.getElementById(
                "ordersSummary"
            );

        const orderSearch =
            document.getElementById(
                "orderSearch"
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


        function getOrderId(order) {

            return (
                order.id ||
                order.orderId ||
                order.orderNumber ||
                ""
            );

        }


        function getStatus(order) {

            return String(
                order.status ||
                order.orderStatus ||
                "Pending"
            );

        }


        function canCancelOrder(order) {

            const fulfillments = Object.values(
                order.fulfillments && typeof order.fulfillments === "object"
                    ? order.fulfillments
                    : {}
            ).filter(item => item && typeof item === "object");

            const states = fulfillments.length
                ? fulfillments.map(item => String(item.status || getStatus(order)))
                : [getStatus(order)];

            return states.some(status => !["Rejected", "Cancelled"].includes(status)) &&
                states.every(status => ["Pending", "Confirmed", "Rejected", "Cancelled"].includes(status));

        }


        function getOrderDate(order) {

            return (
                order.createdAt ||
                order.orderDate ||
                order.date ||
                new Date()
                    .toISOString()
            );

        }


        function getTotal(order) {

            return Number(
                order.total ||
                order.totalAmount ||
                order.grandTotal ||
                0
            );

        }


        function belongsToCustomer(order) {

            const currentId =
                currentCustomer.id != null
                    ? String(
                        currentCustomer.id
                    )
                    : null;


            const currentEmail =
                currentCustomer.email
                    ? currentCustomer.email
                        .toLowerCase()
                    : null;


            const orderCustomerId =
                order.customerId ??
                order.userId ??
                order.customer?.id;


            const orderCustomerEmail =
                order.customerEmail ??
                order.email ??
                order.customer?.email;


            if (
                orderCustomerId != null &&
                currentId != null
            ) {

                return (
                    String(
                        orderCustomerId
                    ) ===
                    currentId
                );

            }


            if (
                orderCustomerEmail &&
                currentEmail
            ) {

                return (
                    String(
                        orderCustomerEmail
                    )
                        .toLowerCase() ===
                    currentEmail
                );

            }


            return false;
        }

        function normalizeOrder(order) {

            const items =
                Array.isArray(
                    order.items
                )
                    ? order.items
                    : [];


            return {

                ...order,

                id:
                    getOrderId(
                        order
                    ),

                status:
                    getStatus(
                        order
                    ),

                createdAt:
                    getOrderDate(
                        order
                    ),

                total:
                    getTotal(
                        order
                    ),

                items:
                    items

            };

        }


        // =========================
        // LOAD ORDERS
        // =========================

        let orders = window.EventBoxCustomerRecords.orders();
        // =========================
        // FORMAT DATE
        // =========================

        function formatDate(value) {

            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "—";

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


        // =========================
        // ITEMS PREVIEW
        // =========================

        function getItemsText(order) {

            if (
                !order.items ||
                order.items.length === 0
            ) {

                return (
                    order.productName ||
                    order.itemName ||
                    "Order items"
                );

            }


            return order.items
                .slice(
                    0,
                    3
                )
                .map(
                    function (item) {

                        const quantity =
                            Number(
                                item.quantity
                            ) || 1;


                        return (
                            (
                                item.name ||
                                item.productName ||
                                "Item"
                            ) +
                            " × " +
                            quantity
                        );

                    }
                )
                .join(", ");

        }


        // =========================
        // STATUS CLASS
        // =========================

        function getStatusClass(status) {

            const value =
                status
                    .toLowerCase()
                    .replace(
                        /\s+/g,
                        "-"
                    );


            const supported = [
                "pending",
                "confirmed",
                "preparing",
                "ready",
                "out-for-delivery",
                "shipped",
                "delivered",
                "rejected",
                "cancelled"
            ];


            return supported.includes(
                value
            )
                ? "status-" + value
                : "status-pending";

        }


        // =========================
        // RENDER
        // =========================

        let renderedOrdersSignature = null;
        function renderOrders() {
            orders = window.EventBoxCustomerRecords.orders().map(normalizeOrder);

            const searchValue =
                orderSearch.value
                    .trim()
                    .toLowerCase();


            const selectedStatus =
                statusFilter.value;


            const filtered =
                orders
                    .filter(
                        function (order) {

                            const orderId =
                                String(
                                    order.id
                                )
                                    .toLowerCase();


                            const matchesSearch =
                                !searchValue ||
                                orderId.includes(
                                    searchValue
                                );


                            const matchesStatus =
                                selectedStatus ===
                                    "all" ||
                                order.status
                                    .toLowerCase() ===
                                    selectedStatus;


                            return (
                                matchesSearch &&
                                matchesStatus
                            );

                        }
                    )
                    .sort(
                        function (a, b) {

                            return (
                                new Date(
                                    b.createdAt
                                ) -
                                new Date(
                                    a.createdAt
                                )
                            );

                        }
                    );


            // Focus can fire between pointerdown and click when this page is an
            // account iframe. Preserve existing buttons unless their data changed.
            const signature = JSON.stringify([orders, searchValue, selectedStatus]);
            if (signature === renderedOrdersSignature) return;
            renderedOrdersSignature = signature;
            if (typeof syncOrderTabs === "function") { try { syncOrderTabs(); } catch (_) {} }
            ordersList.innerHTML =
                "";


            ordersSummary.textContent =
                orders.length === 1
                    ? "1 order"
                    : orders.length +
                      " orders";


            if (
                filtered.length === 0
            ) {

                ordersList.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                return;

            }


            ordersList.style.display =
                "grid";

            emptyState.style.display =
                "none";


            filtered.forEach(
                function (order) {

                    const orderId =
                        order.id ||
                        order.orderId ||
                        order.orderNumber ||
                        "Order";

                    const orderLabel =
                        order.orderNumber ||
                        orderId;


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "order-card";


                    const statusKey = String(order.status || "").toLowerCase();
                    const statusIcon = statusKey === "delivered" ? "fa-truck" : statusKey === "cancelled" ? "fa-xmark" : statusKey === "shipped" ? "fa-truck-fast" : "fa-hourglass-half";
                    const placedAt = new Date(order.createdAt);
                    const placedTime = Number.isNaN(placedAt.getTime()) ? "" : " at " + placedAt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
                    card.innerHTML = `
                        <div class="order-main">
                            <div class="order-thumb" aria-hidden="true"><i class="fa-solid fa-gift"></i></div>
                            <div class="order-top">
                                <div>
                                    <h3 class="order-number"></h3>
                                    <span class="order-date"><i class="fa-regular fa-calendar" aria-hidden="true"></i> Placed on ${formatDate(order.createdAt)}${placedTime}</span>
                                    <p class="items-text">${getItemsText(order)}</p>
                                </div>
                                <div class="order-side">
                                    <span class="status-badge ${getStatusClass(order.status)}"><i class="fa-solid ${statusIcon}" aria-hidden="true"></i> ${order.status}</span>
                                    <strong class="order-total">Total: ${order.total.toFixed(2)} JOD</strong>
                                    <span class="order-meta">${order.paymentMethod || "Payment not specified"}${order.paymentMethod === "Card" ? " · " + (order.paymentStatus === "Paid" ? "Paid" : "Not paid yet") : ""} · ${order.items.length || order.quantity || 1} item(s)</span>
                                </div>
                            </div>
                        </div>
                        <div class="order-actions">
                            <a href="customer-order-details.html?id=${encodeURIComponent(orderId)}" class="order-details-link"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> View Details</a>
                            <span class="order-actions-right">
                            ${order.paymentMethod === "Card" && order.paymentStatus !== "Paid" && !["cancelled", "rejected"].includes(statusKey) ? `
                                <button type="button" class="primary-btn pay-now-btn" data-pay-order="${encodeURIComponent(orderId)}"><i class="fa-solid fa-credit-card" aria-hidden="true"></i> Pay now</button>
                            ` : ""}
                            ${canCancelOrder(order) ? `
                                <button type="button" class="secondary-btn cancel-order-btn" data-cancel-order="${encodeURIComponent(orderId)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i> Cancel Order</button>
                            ` : ""}
                            ${statusKey !== "cancelled" ? `
                                <a href="customer-order-tracking.html?id=${encodeURIComponent(orderId)}" class="primary-btn"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> Track Order</a>
                            ` : ""}
                            </span>
                        </div>
                    `;

                    const firstImage = (order.items.find(function (item) { return item && typeof item.image === "string" && /^(data:image\/|https?:|\/|\.\.?\/)/.test(item.image); }) || {}).image;
                    if (firstImage) {
                        const img = document.createElement("img");
                        img.alt = "";
                        img.loading = "lazy";
                        img.src = firstImage;
                        const thumb = card.querySelector(".order-thumb");
                        thumb.textContent = "";
                        thumb.appendChild(img);
                    }

                    card.querySelector(".order-number").textContent =
                        "Order #" + orderLabel;


                    if(order.fulfillments&&typeof order.fulfillments==='object'){
                        const group=document.createElement('div');group.className='order-items-preview';
                        Object.values(order.fulfillments).forEach(fulfillment=>{
                            if(!fulfillment||typeof fulfillment!=='object')return;
                            const line=document.createElement('p');line.className='items-text';
                            line.textContent=(fulfillment.storeName||'Store')+': '+(fulfillment.status||'Pending');
                            const latest=Array.isArray(fulfillment.history)?fulfillment.history.at(-1):null;
                            if(latest?.reason)line.textContent+=' — '+latest.reason;
                            group.appendChild(line);
                        });card.insertBefore(group,card.querySelector('.order-actions'));
                    }
                    ordersList.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // EVENTS
        // =========================

        // "Pay now" for card orders that are not paid yet: opens Stripe's secure payment page.
        ordersList.addEventListener("click", async function (event) {
            const pay = event.target.closest("[data-pay-order]");
            if (!pay) return;
            pay.disabled = true;
            const result = await window.EventBoxPayments.startOrderCheckout(decodeURIComponent(pay.dataset.payOrder));
            if (result.ok && result.url) { window.location.href = result.url; return; }
            alert(result.message || "The payment page could not be opened. Please try again.");
            pay.disabled = false;
        });

        ordersList.addEventListener("click", function (event) {

            const button = event.target.closest("[data-cancel-order]");
            if (!button) return;

            const orderId = decodeURIComponent(button.dataset.cancelOrder || "");
            const latestOrder = window.EventBoxCustomerRecords.orders().find(
                item => String(getOrderId(item)) === String(orderId)
            );

            if (!latestOrder || !belongsToCustomer(latestOrder) || !canCancelOrder(latestOrder)) {
                alert("This order can no longer be cancelled.");
                renderOrders();
                return;
            }

            if (!window.confirm("Cancel this order? The available stock will be restored.")) return;

            const result = window.EventBoxTransactions.cancelOrder(orderId, "Cancelled by customer");
            if (!result.ok) {
                alert(result.message || "The order could not be cancelled.");
                renderOrders();
                return;
            }

            alert("Your order was cancelled.");
            renderOrders();

        });

        orderSearch.addEventListener(
            "input",
            renderOrders
        );


        statusFilter.addEventListener(
            "change",
            renderOrders
        );

        // Status tabs: a shortcut for the status filter (same filtering logic).
        // Keep one visible status control; generate shortcuts for every supported select option.
        const tabHost=document.querySelector('.orders-tabs');for(const option of statusFilter.options){if(tabHost.querySelector('[data-status="'+option.value+'"]'))continue;const button=document.createElement('button');button.type='button';button.className='orders-tab';button.dataset.status=option.value;button.setAttribute('aria-pressed','false');button.append(document.createTextNode(option.textContent+' '));const count=document.createElement('span');count.dataset.count=option.value;button.append(count);tabHost.append(button)}statusFilter.hidden=true;
        const orderTabs = Array.from(document.querySelectorAll(".orders-tab[data-status]"));
        function syncOrderTabs() {
            const counts = { all: orders.length };
            orders.forEach(function (order) {
                const key = String(order.status || "").toLowerCase();
                counts[key] = (counts[key] || 0) + 1;
            });
            orderTabs.forEach(function (tab) {
                const key = tab.dataset.status;
                const isActive = statusFilter.value === key;
                tab.classList.toggle("active", isActive);
                tab.setAttribute("aria-pressed", String(isActive));
                const count = tab.querySelector("[data-count]");
                if (count) count.textContent = "(" + (counts[key] || 0) + ")";
            });
        }
        orderTabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
                statusFilter.value = tab.dataset.status;
                renderOrders();
                syncOrderTabs();
            });
        });
        statusFilter.addEventListener("change", syncOrderTabs);


        // =========================
        // INITIAL
        // =========================

        window.addEventListener('storage', renderOrders);
        window.addEventListener('eventbox:data-changed', renderOrders);
        window.addEventListener('eventbox:account-activated', renderOrders);
        window.addEventListener('focus', renderOrders);
        renderOrders();
    }
);

;document.addEventListener('DOMContentLoaded',()=>{const heading=document.querySelector('.orders-head');if(!heading)return;const back=document.createElement('a');back.className='account-page-back';back.href='customer-account.html';back.textContent='← Back';back.setAttribute('aria-label','Back to account overview');heading.prepend(back);const empty=document.getElementById('emptyState');const icon=document.createElement('i');icon.className='account-empty-icon';icon.innerHTML='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>';icon.setAttribute('aria-hidden','true');empty.prepend(icon);});
