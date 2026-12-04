 document.addEventListener(
    "DOMContentLoaded",
    function () {
        // Account sections and popup templates can still render an older Razor
        // view. Mount the action from the tracking script as well so it exists
        // wherever the delivered status is rendered, without rebuilding views.
        const estimate = document.getElementById('estimateText');
        if (estimate && !document.getElementById('orderFeedbackButton')) {
            const button = document.createElement('button');
            button.id = 'orderFeedbackButton';
            button.type = 'button';
            button.className = 'primary-btn order-feedback-button';
            button.disabled = true;
            button.textContent = 'Feedback available after delivery';
            estimate.after(button);
        }
        if (!document.querySelector('link[href*="customer-delivery-review.css"]')) {
            const stylesheet = document.createElement('link');
            stylesheet.rel = 'stylesheet';
            stylesheet.href = new URL('../customer.css/customer-delivery-review.css?v=3', document.baseURI).href;
            document.head.append(stylesheet);
        }
        if (!document.querySelector('script[src*="customer-delivery-review.js"]')) {
            const script = document.createElement('script');
            script.src = new URL('../customer.js/customer-delivery-review.js?v=3', document.baseURI).href;
            document.body.append(script);
        }
        function renderTracking(){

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


        const params =
            new URLSearchParams(
                window.location.search
            );


        const requestedId =
            params.get("id");


        const trackingContent =
            document.getElementById(
                "trackingContent"
            );

        const notFound =
            document.getElementById(
                "notFound"
            );


        // =========================
        // STORAGE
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


            const orderEmail =
                order.customerEmail ??
                order.email ??
                order.customer?.email;


            if (
                currentId &&
                orderCustomerId != null
            ) {

                return (
                    String(
                        orderCustomerId
                    ) ===
                    currentId
                );

            }


            if (
                currentEmail &&
                orderEmail
            ) {

                return (
                    String(
                        orderEmail
                    )
                        .toLowerCase() ===
                    currentEmail
                );

            }


            return false;

        }


        // =========================
        // LOAD ORDERS
        // =========================

        let orders = window.EventBoxCustomerRecords.orders();
        const found = orders.find(item => String(getOrderId(item)) === String(requestedId));
        const stamp=state=>found?.statusHistory?.find(entry=>entry.status===state)?.timestamp;
        const order=found?{...found,confirmedAt:found.confirmedAt||stamp('Confirmed'),preparingAt:found.preparingAt||stamp('Preparing'),shippedAt:found.shippedAt||stamp('Out for Delivery'),deliveredAt:found.deliveredAt||stamp('Delivered')}:null;
        if (!order) {
            trackingContent.style.display = 'none';
            notFound.style.display = 'block';
            return;
        }
        // =========================
        // STATUS
        // =========================

        const status =
            String(
                order.status ||
                order.orderStatus ||
                "Pending"
            );


        const statusOrder = [
            "pending",
            "confirmed",
            "preparing",
            "shipped",
            "delivered"
        ];


        const normalizedStatus =
            status
                .toLowerCase()
                .trim();


        function statusClass(value) {

            const normalized =
                value
                    .toLowerCase()
                    .replace(
                        /\s+/g,
                        "-"
                    );


            return (
                "status-" +
                normalized
            );

        }


        // =========================
        // FORMAT DATE
        // =========================

        function formatDate(value) {

            if (!value) {
                return "";
            }


            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "";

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
        // HEADER
        // =========================

        const orderId =
            getOrderId(
                order
            );

        const orderLabel =
            order.orderNumber ||
            orderId;


        document.getElementById(
            "orderTitle"
        ).textContent =
            "Order #" +
            orderLabel;


        document.getElementById(
            "orderDate"
        ).textContent =
            "Placed on " +
            (
                formatDate(
                    order.createdAt ||
                    order.orderDate ||
                    order.date
                ) ||
                "—"
            );


        const statusElement =
            document.getElementById(
                "orderStatus"
            );


        statusElement.textContent =
            status;


        statusElement.className =
            "status-badge " +
            statusClass(
                status
            );


        // =========================
        // TIMELINE
        // =========================

        const timeline =
            document.getElementById(
                "timeline"
            );


        const cancelledBox =
            document.getElementById(
                "cancelledBox"
            );


        const stages=['Pending','Confirmed','Preparing','Ready',...(/pickup/i.test(order.delivery?.method||'')?[]:['Out for Delivery']),'Delivered'];
        const terminal=['Rejected','Cancelled'].includes(status),index=stages.indexOf(status),history=Array.isArray(order.statusHistory)?order.statusHistory:[];timeline.replaceChildren();timeline.style.display='block';cancelledBox.style.display=terminal?'block':'none';
        if(terminal){const reasons=Object.values(order.fulfillments||{}).filter(f=>['Rejected','Cancelled'].includes(f.status)).map(f=>(f.storeName||'Shop')+': '+(f.history?.at(-1)?.reason||f.status));document.getElementById('cancelledText').textContent=order.cancellationReason||reasons.join(' · ')||status;}
        const ids={Pending:'placedDate',Confirmed:'confirmedDate',Preparing:'preparingDate',Ready:'readyDate','Out for Delivery':'shippedDate',Delivered:'deliveredDate'};
        stages.forEach((stage,n)=>{const step=document.createElement('div'),marker=document.createElement('div'),content=document.createElement('div'),title=document.createElement('h3'),date=document.createElement('span');step.className='timeline-step';step.dataset.status=stage.toLowerCase();const recorded=history.find(h=>h.status===stage);if(recorded||!terminal&&n<index)step.classList.add('completed');if(!terminal&&n===index)step.classList.add('current');marker.className='step-marker';marker.textContent=String(n+1);content.className='step-content';title.textContent=stage==='Pending'?'Order Placed — Pending Approval':stage==='Confirmed'?'Accepted':stage;date.className='step-date';date.id=ids[stage];date.textContent=recorded?formatDate(recorded.timestamp):stage==='Pending'?formatDate(order.createdAt):'Awaiting update';content.append(title,date);step.append(marker,content);timeline.appendChild(step);});
        for(const fulfillment of Object.values(order.fulfillments||{})){const block=document.createElement('div'),title=document.createElement('h3');block.className='step-content';title.textContent=(fulfillment.storeName||'Shop')+' — '+fulfillment.status;block.appendChild(title);for(const event of fulfillment.history||[]){const line=document.createElement('p');line.textContent=event.status+' · '+formatDate(event.timestamp)+(event.reason?' · '+event.reason:'');block.appendChild(line);}timeline.appendChild(block);}

        // =========================
        // CUSTOMER
        // =========================

        const customerName =
            order.delivery?.fullName ||
            order.customer?.fullName ||
            order.customerName ||
            order.fullName ||
            [currentCustomer.firstName, currentCustomer.lastName].filter(Boolean).join(" ") ||
            currentCustomer.name ||
            "—";


        document.getElementById(
            "pageCustomerName"
        ).textContent =
            customerName;


        document.getElementById(
            "customerPhone"
        ).textContent =
            order.customerPhone ||
            order.phone ||
            currentCustomer.phone ||
            "—";


        document.getElementById(
            "customerCity"
        ).textContent =
            order.city ||
            order.shippingAddress?.city ||
            "—";


        document.getElementById(
            "deliveryMethod"
        ).textContent =
            order.deliveryMethod ||
            "Standard Delivery";


        let address =
            order.address ||
            order.deliveryAddress ||
            order.shippingAddress?.address ||
            "";


        if (!address) {

            address =
                [
                    order.area,
                    order.city
                ]
                    .filter(Boolean)
                    .join(", ");

        }


        document.getElementById(
            "deliveryAddress"
        ).textContent =
            address ||
            "—";


        // =========================
        // SUMMARY
        // =========================

        const items =
            Array.isArray(
                order.items
            )
                ? order.items
                : [];


        const itemQuantity =
            items.reduce(
                function (
                    total,
                    item
                ) {

                    return (
                        total +
                        (
                            Number(
                                item.quantity
                            ) || 1
                        )
                    );

                },
                0
            );


        document.getElementById(
            "summaryOrderNumber"
        ).textContent =
            "Order #" +
            orderLabel;


        document.getElementById(
            "itemsCount"
        ).textContent =
            itemQuantity ||
            order.quantity ||
            items.length ||
            1;


        const total =
            Number(
                order.total ||
                order.totalAmount ||
                order.grandTotal ||
                0
            );


        document.getElementById(
            "orderTotal"
        ).textContent =
            total.toFixed(2) +
            " JD";


        document.getElementById(
            "paymentMethod"
        ).textContent =
            order.paymentMethod ||
            "Cash on Delivery";


        document.getElementById(
            "detailsBtn"
        ).href =
            "customer-order-details.html?id=" +
            encodeURIComponent(
                orderId
            );


        // =========================
        // ESTIMATED DELIVERY
        // =========================

        const estimatedDate =
            document.getElementById(
                "estimatedDate"
            );

        const estimateText =
            document.getElementById(
                "estimateText"
            );


        if (
            normalizedStatus ===
            "delivered"
        ) {

            estimatedDate.textContent =
                "Delivered";


            estimateText.textContent =
                order.deliveredAt
                    ? "Delivered on " +
                      formatDate(
                          order.deliveredAt
                      )
                    : "Your order has been delivered.";

        } else if (
            normalizedStatus ===
            "cancelled" || normalizedStatus === "rejected"
        ) {

            estimatedDate.textContent =
                "Cancelled";


            estimateText.textContent =
                "This order will not be delivered.";

        } else if (
            order.estimatedDeliveryDate
        ) {

            estimatedDate.textContent =
                formatDate(
                    order.estimatedDeliveryDate
                );


            estimateText.textContent =
                "Estimated delivery date.";

        } else {

            estimatedDate.textContent =
                "To Be Updated";


            estimateText.textContent =
                "The provider will update the estimated delivery date.";

        }

        }
        for(const event of ['storage','focus','eventbox:data-changed','eventbox:account-activated'])window.addEventListener(event,renderTracking);renderTracking();
    }
);
