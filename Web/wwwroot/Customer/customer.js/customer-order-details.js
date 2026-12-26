document.addEventListener(
    "DOMContentLoaded",
    function () {
        function renderDetails(){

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

        // Resolve the current account from the canonical user registry too.
        // Historical orders may not contain a customer-name snapshot even
        // though the signed-in customer profile already has one.
        const customerAccount =
            (typeof EventBoxAuth?.users === "function"
                ? EventBoxAuth.users().find(user =>
                    user && user.role === "Customer" &&
                    String(user.id) === String(currentCustomer.id)
                )
                : null) ||
            (typeof EventBoxAuth?.current === "function"
                ? EventBoxAuth.current()
                : null) ||
            currentCustomer;


        const params =
            new URLSearchParams(
                window.location.search
            );


        const requestedId =
            params.get(
                "id"
            );


        const orderContent =
            document.getElementById(
                "orderContent"
            );

        const notFound =
            document.getElementById(
                "notFound"
            );


        // =========================
        // STORAGE HELPERS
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


        function belongsToCustomer(order) {

            const customerId =
                currentCustomer.id != null
                    ? String(
                        currentCustomer.id
                    )
                    : null;


            const customerEmail =
                currentCustomer.email
                    ? currentCustomer.email
                        .toLowerCase()
                    : null;


            const orderCustomerId =
                order.customerId ??
                order.userId ??
                order.customer?.id;


            const orderEmail =
                order.customerEmail ??
                order.email ??
                order.customer?.email;


            if (
                orderCustomerId != null &&
                customerId != null
            ) {

                return (
                    String(
                        orderCustomerId
                    ) ===
                    customerId
                );

            }


            if (
                orderEmail &&
                customerEmail
            ) {

                return (
                    String(
                        orderEmail
                    )
                        .toLowerCase() ===
                    customerEmail
                );

            }


            return false;

        }


        function canCancelOrder(order) {

            const fulfillments = Object.values(
                order.fulfillments && typeof order.fulfillments === "object"
                    ? order.fulfillments
                    : {}
            ).filter(item => item && typeof item === "object");

            const states = fulfillments.length
                ? fulfillments.map(item => String(item.status || order.status || "Pending"))
                : [String(order.status || order.orderStatus || "Pending")];

            return states.some(value => !["Rejected", "Cancelled"].includes(value)) &&
                states.every(value => ["Pending", "Confirmed", "Rejected", "Cancelled"].includes(value));

        }


        // =========================
        // LOAD ORDERS
        // =========================

        let orders = window.EventBoxCustomerRecords.orders();
        // =========================
        // FIND ORDER
        // =========================

        let order = null;


        if (requestedId) {

            order =
                orders.find(
                    function (item) {

                        return (
                            String(
                                getOrderId(
                                    item
                                )
                            ) ===
                            String(
                                requestedId
                            )
                        );

                    }
                );

        }


        if (!order) {

            orderContent.style.display =
                "none";

            notFound.style.display =
                "block";

            return;

        }


        // =========================
        // NORMALIZE
        // =========================

        const orderId =
            getOrderId(
                order
            );


        const status =
            String(
                order.status ||
                order.orderStatus ||
                "Pending"
            );


        const items =
            Array.isArray(
                order.items
            )
                ? order.items
                : [];


        const deliveryFee =
            Number(
                order.deliveryPrice ??
                order.deliveryFee ??
                order.delivery ??
                0
            ) || 0;


        const discount =
            Number(
                order.discount ??
                order.discountAmount ??
                0
            ) || 0;


        let subtotal =
            Number(
                order.subtotal
            );


        if (
            !subtotal &&
            items.length > 0
        ) {

            subtotal =
                items.reduce(
                    function (
                        total,
                        item
                    ) {

                        const price =
                            Number(
                                item.price
                            ) || 0;


                        const quantity =
                            Number(
                                item.quantity
                            ) || 1;


                        return (
                            total +
                            price *
                            quantity
                        );

                    },
                    0
                );

        }


        subtotal =
            subtotal || 0;


        let total =
            Number(
                order.total ||
                order.totalAmount ||
                order.grandTotal
            );


        if (!total) {

            total =
                subtotal +
                deliveryFee -
                discount;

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


            return date.toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            );

        }


        // =========================
        // STATUS CLASS
        // =========================

        function getStatusClass(value) {

            const normalized =
                value
                    .toLowerCase()
                    .replace(
                        /\s+/g,
                        "-"
                    );


            const allowed = [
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


            return allowed.includes(
                normalized
            )
                ? "status-" +
                  normalized
                : "status-pending";

        }


        // =========================
        // HEADER
        // =========================

        document.getElementById(
            "orderTitle"
        ).textContent =
            "Order #" +
            orderId;


        document.getElementById(
            "orderDate"
        ).textContent =
            "Placed on " +
            formatDate(
                order.createdAt ||
                order.orderDate ||
                order.date
            );


        const orderStatus =
            document.getElementById(
                "orderStatus"
            );


        orderStatus.textContent =
            status;


        orderStatus.className =
            "status-badge " +
            getStatusClass(
                status
            );


        // =========================
        // ITEMS
        // =========================

        const itemsList =
            document.getElementById(
                "itemsList"
            );


        itemsList.innerHTML =
            "";


        document.getElementById(
            "itemsCount"
        ).textContent =
            items.length === 1
                ? "1 item"
                : items.length +
                  " items";


        if (
            items.length === 0
        ) {

            const emptyItem =
                document.createElement(
                    "p"
                );


            emptyItem.textContent =
                order.productName ||
                order.itemName ||
                "Order items are not available.";


            emptyItem.style.color =
                "#7E6F67";


            itemsList.appendChild(
                emptyItem
            );

        } else {

            items.forEach(
                function (item) {

                    const quantity =
                        Number(
                            item.quantity
                        ) || 1;


                    const price =
                        Number(
                            item.price
                        ) || 0;


                    const image =
                        item.image ||
                        "../../Share/gifts.png";


                    const itemElement =
                        document.createElement(
                            "div"
                        );


                    itemElement.className =
                        "order-item";


                    itemElement.innerHTML = `
                        <div class="item-image">

                            <img
                                src="${image}"
                                alt="${item.name || "Product"}"
                                onerror="this.src='../../Share/gifts.png'"
                            >

                        </div>

                        <div class="item-content">

                            <h3>
                                ${item.name || item.productName || "Product"}
                            </h3>

                            <p>
                                Quantity: ${quantity}
                            </p>

                        </div>

                        <div class="item-price">

                            <strong>
                                ${(price * quantity).toFixed(2)} JOD
                            </strong>

                            <span>
                                ${price.toFixed(2)} JOD each
                            </span>

                        </div>
                    `;

                    if (item.options?.packageId) {
                        const label = document.createElement('small');
                        label.className = 'order-package-label';
                        label.textContent = `${item.options.packageName || 'Ready Package'} · ${item.options.packagePart || 'Item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}`;
                        itemElement.querySelector('.item-content h3')?.after(label);
                    }


                    itemsList.appendChild(
                        itemElement
                    );

                }
            );

        }


        // =========================
        // CUSTOMER INFO
        // =========================

        const fullName =
            order.delivery?.fullName ||
            order.customer?.fullName ||
            order.fullName ||
            order.customerName ||
            order.customer?.name ||
            [customerAccount.firstName, customerAccount.lastName].filter(Boolean).join(" ") ||
            customerAccount.name ||
            [currentCustomer.firstName, currentCustomer.lastName].filter(Boolean).join(" ") ||
            currentCustomer.name ||
            "—";


        document.getElementById(
            "orderCustomerName"
        ).textContent =
            fullName;


        document.getElementById(
            "customerPhone"
        ).textContent =
            order.phone ||
            order.customerPhone ||
            currentCustomer.phone ||
            "—";


        document.getElementById(
            "customerEmail"
        ).textContent =
            order.email ||
            order.customerEmail ||
            currentCustomer.email ||
            "—";


        document.getElementById(
            "customerCity"
        ).textContent =
            order.city ||
            order.shippingAddress?.city ||
            "—";


        // =========================
        // ADDRESS
        // =========================

        let address =
            order.address ||
            order.deliveryAddress ||
            "";


        if (!address) {

            const area =
                order.area ||
                order.shippingAddress?.area ||
                "";


            const street =
                order.shippingAddress?.address ||
                "";


            address =
                [
                    street,
                    area,
                    order.city
                ]
                    .filter(Boolean)
                    .join(", ");

        }


        document.getElementById(
            "deliveryAddress"
        ).textContent =
            address || "—";


        document.getElementById(
            "orderNotes"
        ).textContent =
            order.notes ||
            order.orderNotes ||
            "No notes";


        // =========================
        // PAYMENT
        // =========================

        document.getElementById(
            "paymentMethod"
        ).textContent =
            order.paymentMethod ||
            "Cash on Delivery";


        document.getElementById(
            "paymentStatus"
        ).textContent =
            order.paymentStatus || 'Pending';


        // =========================
        // TOTALS
        // =========================

        document.getElementById(
            "subtotal"
        ).textContent =
            subtotal.toFixed(2) +
            " JOD";


        document.getElementById(
            "deliveryFee"
        ).textContent =
            deliveryFee.toFixed(2) +
            " JOD";


        document.getElementById(
            "total"
        ).textContent =
            total.toFixed(2) +
            " JOD";


        if (discount > 0) {

            const discountRow =
                document.getElementById(
                    "discountRow"
                );


            discountRow.style.display =
                "flex";


            document.getElementById(
                "discount"
            ).textContent =
                "-" +
                discount.toFixed(2) +
                " JOD";

        }


        // =========================
        // TRACK BUTTON
        // =========================

        const trackOrderBtn =
            document.getElementById(
                "trackOrderBtn"
            );

        let cancelOrderBtn = document.getElementById("cancelOrderBtn");
        if (!cancelOrderBtn) {
            cancelOrderBtn = document.createElement("button");
            cancelOrderBtn.type = "button";
            cancelOrderBtn.id = "cancelOrderBtn";
            cancelOrderBtn.className = "cancel-order-btn";
            cancelOrderBtn.textContent = "Cancel Order";
            trackOrderBtn.insertAdjacentElement("afterend", cancelOrderBtn);
        }

        cancelOrderBtn.hidden = !canCancelOrder(order);
        cancelOrderBtn.onclick = async function () {
            const latestOrder = window.EventBoxCustomerRecords.orders().find(
                item => String(getOrderId(item)) === String(requestedId)
            );
            if (!latestOrder || !belongsToCustomer(latestOrder) || !canCancelOrder(latestOrder)) {
                alert("This order can no longer be cancelled.");
                renderDetails();
                return;
            }
            if (!await window.EloraConfirm("Cancel this order? The available stock will be restored.", "Cancel order")) return;
            const result = window.EventBoxTransactions.cancelOrder(requestedId, "Cancelled by customer");
            if (!result.ok) {
                alert(result.message || "The order could not be cancelled.");
                renderDetails();
                return;
            }
            alert("Your order was cancelled.");
            renderDetails();
        };


        trackOrderBtn.href =
            "customer-order-tracking.html?id=" +
            encodeURIComponent(
                orderId
            );


        if (
            status.toLowerCase() ===
            "cancelled"
        ) {

            trackOrderBtn.style.display =
                "none";

        }

        }
        for(const event of ['storage','focus','eventbox:data-changed','eventbox:account-activated'])window.addEventListener(event,renderDetails);renderDetails();
    }
);
