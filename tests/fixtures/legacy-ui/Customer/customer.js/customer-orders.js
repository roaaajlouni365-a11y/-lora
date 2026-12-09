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


                    card.innerHTML = `
                        <div class="order-top">

                            <div>

                                <h3 class="order-number"></h3>

                                <span class="order-date">
                                    Placed on ${formatDate(order.createdAt)}
                                </span>

                            </div>

                            <span
                                class="status-badge ${getStatusClass(order.status)}"
                            >
                                ${order.status}
                            </span>

                        </div>


                        <div class="order-body">

                            <div class="order-info">

                                <span>
                                    Total
                                </span>

                                <strong>
                                    ${order.total.toFixed(2)} JD
                                </strong>

                            </div>


                            <div class="order-info">

                                <span>
                                    Payment
                                </span>

                                <strong>
                                    ${
                                        order.paymentMethod ||
                                        order.paymentStatus ||
                                        "Not specified"
                                    }
                                </strong>

                            </div>


                            <div class="order-info">

                                <span>
                                    Items
                                </span>

                                <strong>
                                    ${
                                        order.items.length ||
                                        order.quantity ||
                                        1
                                    }
                                </strong>

                            </div>

                        </div>


                        <div class="order-items-preview">

                            <strong>
                                Order Items
                            </strong>

                            <p class="items-text">
                                ${getItemsText(order)}
                            </p>

                        </div>


                        <div class="order-actions">

                            <a
                                href="customer-order-details.html?id=${encodeURIComponent(orderId)}"
                                class="secondary-btn"
                            >
                                View Details
                            </a>

                            ${
                                order.status.toLowerCase() !==
                                "cancelled"
                                    ? `
                                        <a
                                            href="customer-order-tracking.html?id=${encodeURIComponent(orderId)}"
                                            class="primary-btn"
                                        >
                                            Track Order
                                        </a>
                                    `
                                    : ""
                            }

                            ${canCancelOrder(order) ? `
                                <button type="button" class="secondary-btn cancel-order-btn" data-cancel-order="${encodeURIComponent(orderId)}">
                                    Cancel Order
                                </button>
                            ` : ""}

                        </div>
                    `;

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
