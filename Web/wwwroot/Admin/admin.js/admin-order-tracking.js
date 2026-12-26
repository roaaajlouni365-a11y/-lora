document.addEventListener("DOMContentLoaded", function () {

    const trackingContent =
        document.getElementById(
            "trackingContent"
        );

    const notFound =
        document.getElementById(
            "notFound"
        );

    const trackingModal =
        document.getElementById(
            "trackingModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let currentOrder =
        null;


    const statusOrder = [
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready",
        "Out for Delivery",
        "Delivered"
    ];


    function getOrders() {

        return EventBoxMarketplace.orders();

    }


    function getOrderId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get(
            "id"
        );

    }


    function findOrder() {

        const id =
            getOrderId();


        if (!id) {

            return null;

        }


        return getOrders().find(
            function (order) {

                return (
                    String(order.id) ===
                    String(id)
                );

            }
        ) || null;

    }


    function formatDate(value) {

        if (!value) {

            return "-";

        }


        const raw =
            String(value).includes("T")
                ? value
                : `${value}T00:00:00`;


        const date =
            new Date(raw);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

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


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Pending"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getPaymentClass(status) {

        return (
            "payment-" +
            String(
                status || "Pending"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderOrder(order) {

        document.getElementById(
            "orderNumber"
        ).textContent =
            `Order #${order.orderNumber || order.id}`;


        document.getElementById(
            "orderDate"
        ).textContent =
            `Placed on ${formatDate(order.date)}`;


        const statusBadge =
            document.getElementById(
                "orderStatus"
            );


        statusBadge.textContent =
            order.status ||
            "Pending";


        statusBadge.className =
            `status-badge ${getStatusClass(order.status)}`;


        const paymentBadge =
            document.getElementById(
                "paymentStatus"
            );


        paymentBadge.textContent =
            order.paymentStatus ||
            "Pending";


        paymentBadge.className =
            `payment-badge ${getPaymentClass(order.paymentStatus)}`;


        document.getElementById(
            "customerName"
        ).textContent =
            order.customerName ||
            "-";


        document.getElementById(
            "customerPhone"
        ).textContent =
            order.customerPhone ||
            order.phone ||
            "-";


        document.getElementById(
            "providerName"
        ).textContent =
            order.providerName ||
            "-";


        document.getElementById(
            "providerId"
        ).textContent =
            order.providerId
                ? `Shop Owner #${order.providerId}`
                : "-";


        const trackingValue =
            order.trackingNumber
            ||
            Object.values(order.fulfillments || {})
                .map(part => part.trackingNumber)
                .filter(Boolean)
                .join(", ")
            ||
            "Not assigned";


        document.getElementById(
            "trackingNumber"
        ).textContent =
            trackingValue;


        document.getElementById(
            "detailTracking"
        ).textContent =
            trackingValue;


        const city =
            order.delivery?.city

            ||

            order.deliveryCity
            ||
            order.city
            ||
            "-";


        const address =
            [order.delivery?.address, order.delivery?.area].filter(Boolean).join(", ")

            ||

            order.deliveryAddress
            ||
            order.address
            ||
            "-";


        document.getElementById(
            "deliveryCity"
        ).textContent =
            city;


        document.getElementById(
            "deliveryAddress"
        ).textContent =
            address;


        document.getElementById(
            "detailCity"
        ).textContent =
            city;


        document.getElementById(
            "detailAddress"
        ).textContent =
            address;




        document.getElementById(
            "detailsBtn"
        ).href =
            `admin-order-details.html?id=${order.id}`;


        renderTimeline(
            order
        );


        renderCurrentStatus(
            order.status
        );


        renderHistory(
            order
        );

    }


    function renderTimeline(order) {

        const timeline =
            document.getElementById(
                "timeline"
            );


        timeline.innerHTML =
            "";


        if (
            ["Cancelled", "Rejected"].includes(order.status)
        ) {

            const cancelledItem =
                document.createElement(
                    "div"
                );


            cancelledItem.className =
                "timeline-item cancelled current";


            cancelledItem.innerHTML = `

                <div class="timeline-icon">
                    <i class="fa-solid fa-xmark"></i>
                </div>

                <div class="timeline-content">

                    <h3>Order ${escapeHtml(order.status)}</h3>

                    <p>
                        This order was ${escapeHtml(order.status.toLowerCase())}.
                    </p>

                    <span>
                        ${escapeHtml(
                            getTrackingHistory(order).at(-1)?.note ||
                            order.cancellationReason ||
                            "-"
                        )}
                    </span>

                </div>

            `;


            timeline.appendChild(
                cancelledItem
            );


            return;

        }


        const currentIndex =
            statusOrder.indexOf(
                order.status
            );


        const steps = [
            {
                status: "Pending",
                icon: "fa-clock",
                title: "Order Placed",
                description: "The order has been received."
            },
            {
                status: "Confirmed",
                icon: "fa-circle-check",
                title: "Order Confirmed",
                description: "The provider has confirmed the order."
            },
            {
                status: "Preparing",
                icon: "fa-box",
                title: "Preparing Order",
                description: "The order is being prepared."
            },
            {
                status: "Ready",
                icon: "fa-box-open",
                title: "Ready",
                description: "The order is packed and ready."
            },

            {
                status: "Out for Delivery",
                icon: "fa-truck",
                title: "Out for Delivery",
                description: "The order is on the way to the customer."
            },
            {
                status: "Delivered",
                icon: "fa-house-circle-check",
                title: "Delivered",
                description: "The order has been delivered."
            }
        ];


        steps.forEach(
            function (
                step,
                index
            ) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "timeline-item";


                if (
                    index <
                    currentIndex
                ) {

                    item.classList.add(
                        "completed"
                    );

                }


                if (
                    index ===
                    currentIndex
                ) {

                    item.classList.add(
                        "current"
                    );

                }


                item.innerHTML = `

                    <div class="timeline-icon">
                        <i class="fa-solid ${step.icon}"></i>
                    </div>

                    <div class="timeline-content">

                        <h3>
                            ${step.title}
                        </h3>

                        <p>
                            ${step.description}
                        </p>

                        ${
                            index === currentIndex
                                ? `
                                    <span>
                                        Current status
                                    </span>
                                `
                                : index < currentIndex
                                    ? `
                                        <span>
                                            Completed
                                        </span>
                                    `
                                    : `
                                        <span>
                                            Waiting
                                        </span>
                                    `
                        }

                    </div>

                `;


                timeline.appendChild(
                    item
                );

            }
        );

    }


    function renderCurrentStatus(status) {

        const icon =
            document.getElementById(
                "currentStatusIcon"
            );

        const title =
            document.getElementById(
                "currentStatusTitle"
            );

        const description =
            document.getElementById(
                "currentStatusDescription"
            );


        title.textContent =
            status ||
            "Pending";


        switch (status) {

            case "Confirmed":

                icon.innerHTML =
                    '<i class="fa-solid fa-circle-check"></i>';

                description.textContent =
                    "The provider has confirmed the order.";

                break;


            case "Preparing":

                icon.innerHTML =
                    '<i class="fa-solid fa-box"></i>';

                description.textContent =
                    "The provider is preparing the order.";

                break;


            case "Ready":

                icon.innerHTML =
                    '<i class="fa-solid fa-box-open"></i>';

                description.textContent =
                    "The order is packed and ready.";

                break;


            case "Rejected":

                icon.innerHTML =
                    '<i class="fa-solid fa-xmark"></i>';

                description.textContent =
                    "The shop could not accept this order.";

                break;


            case "Out for Delivery":

                icon.innerHTML =
                    '<i class="fa-solid fa-truck"></i>';

                description.textContent =
                    "The order is on the way to the customer.";

                break;


            case "Delivered":

                icon.innerHTML =
                    '<i class="fa-solid fa-house-circle-check"></i>';

                description.textContent =
                    "The order has been delivered successfully.";

                break;


            case "Cancelled":

                icon.innerHTML =
                    '<i class="fa-solid fa-xmark"></i>';

                description.textContent =
                    "The order has been cancelled.";

                break;


            default:

                icon.innerHTML =
                    '<i class="fa-solid fa-clock"></i>';

                description.textContent =
                    "The order is waiting for confirmation.";

        }

    }


    function getTrackingHistory(order) {

        return (Array.isArray(order.statusHistory) ? order.statusHistory : [])
            .map(
                entry => ({
                    status: entry.status,
                    note: entry.reason,
                    updatedAt: entry.timestamp
                })
            );

    }


    function renderHistory(order) {

        const historyList =
            document.getElementById(
                "historyList"
            );

        const emptyHistory =
            document.getElementById(
                "emptyHistory"
            );


        const history =
            getTrackingHistory(
                order
            );


        historyList.innerHTML =
            "";


        if (
            history.length === 0
        ) {

            historyList.style.display =
                "none";


            emptyHistory.style.display =
                "block";


            return;

        }


        historyList.style.display =
            "flex";


        emptyHistory.style.display =
            "none";


        history
            .slice()
            .reverse()
            .forEach(
                function (entry) {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "history-item";


                    item.innerHTML = `

                        <div class="history-icon">
                            <i class="fa-solid fa-location-dot"></i>
                        </div>


                        <div class="history-content">

                            <h4>
                                ${escapeHtml(
                                    entry.status ||
                                    "Tracking Update"
                                )}
                            </h4>


                            <p>
                                ${escapeHtml(
                                    entry.note ||
                                    "Status updated."
                                )}
                            </p>


                            <span>
                                ${formatDateTime(
                                    entry.updatedAt
                                )}
                            </span>

                        </div>

                    `;


                    historyList.appendChild(
                        item
                    );

                }
            );

    }


    function openTrackingModal() {

        if (!currentOrder) {
            return;
        }

        document.getElementById("modalOrderNumber").textContent =
            `Order #${currentOrder.orderNumber || currentOrder.id}`;

        // Offers only the next allowed steps, per shop.
        EventBoxTransactions.prepareOrderStatus(
            document.getElementById("newTrackingStatus"),
            currentOrder,
            trackingModal
        );

        document.getElementById("newTrackingNumber").value =
            currentOrder.trackingNumber || "";

        document.getElementById("trackingNote").value =
            "";

        trackingModal.classList.add("show");

    }


    function closeTrackingModal() {

        trackingModal.classList.remove(
            "show"
        );

    }


    function saveTrackingUpdate() {

        if (!currentOrder) {
            return;
        }

        const select =
            document.getElementById("newTrackingStatus");

        const result =
            EventBoxTransactions.transitionOrder(
                currentOrder.id,
                select.value,
                document.getElementById("trackingNote").value.trim(),
                select._storeSelect?.value,
                document.getElementById("newTrackingNumber").value.trim()
            );

        if (!result.ok) {
            showToast(result.message);
            return;
        }

        currentOrder =
            findOrder();

        closeTrackingModal();

        renderOrder(currentOrder);

        showToast("Tracking updated successfully.");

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


    document.getElementById(
        "updateTrackingBtn"
    ).addEventListener(
        "click",
        openTrackingModal
    );


    document.getElementById(
        "closeTrackingModal"
    ).addEventListener(
        "click",
        closeTrackingModal
    );


    document.getElementById(
        "saveTrackingBtn"
    ).addEventListener(
        "click",
        saveTrackingUpdate
    );


    trackingModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                trackingModal
            ) {

                closeTrackingModal();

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


    currentOrder =
        findOrder();


    if (!currentOrder) {

        trackingContent.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    renderOrder(
        currentOrder
    );


    window.addEventListener(
        "eventbox:data-changed",
        function () {

            const updated =
                findOrder();

            if (updated) {
                currentOrder = updated;
                renderOrder(currentOrder);
            }

        }
    );

});
