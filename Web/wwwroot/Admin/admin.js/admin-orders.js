document.addEventListener("DOMContentLoaded", function () {

    const ordersTableBody =
        document.getElementById(
            "ordersTableBody"
        );

    const orderSearch =
        document.getElementById(
            "orderSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const paymentFilter =
        document.getElementById(
            "paymentFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const statusModal =
        document.getElementById(
            "statusModal"
        );

    const newStatus =
        document.getElementById(
            "newStatus"
        );

    const trackingNumber =
        document.getElementById(
            "trackingNumber"
        );

    const statusNote =
        document.getElementById(
            "statusNote"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedOrderId =
        null;


    const defaultOrders = [
        {
            id: 10001,
            customerId: 5001,
            customerName: "Sarah Ahmad",
            phone: "0790000001",
            providerId: 6001,
            providerName: "Happy Gifts",
            date: "2026-10-12",
            status: "Preparing",
            paymentStatus: "Paid",
            paymentMethod: "Card",
            trackingNumber: "",
            statusNote: "",
            items: [
                {
                    productId: 7001,
                    name: "Birthday Gift Box",
                    price: 35,
                    quantity: 1
                },
                {
                    productId: 7002,
                    name: "Chocolate Box",
                    price: 10,
                    quantity: 2
                }
            ]
        },

        {
            id: 10002,
            customerId: 5002,
            customerName: "Omar Ali",
            phone: "0790000002",
            providerId: 6002,
            providerName: "Bloom House",
            date: "2026-10-11",
            status: "Shipped",
            paymentStatus: "Paid",
            paymentMethod: "Cash",
            trackingNumber: "EB-TRK-10002",
            statusNote: "",
            items: [
                {
                    productId: 7003,
                    name: "Flower Bouquet",
                    price: 25,
                    quantity: 2
                }
            ]
        },

        {
            id: 10003,
            customerId: 5003,
            customerName: "Lina Mohammad",
            phone: "0790000003",
            providerId: 6001,
            providerName: "Happy Gifts",
            date: "2026-10-10",
            status: "Pending",
            paymentStatus: "Pending",
            paymentMethod: "Cash",
            trackingNumber: "",
            statusNote: "",
            items: [
                {
                    productId: 7005,
                    name: "Mini Celebration Box",
                    price: 18,
                    quantity: 1
                }
            ]
        },

        {
            id: 10004,
            customerId: 5001,
            customerName: "Sarah Ahmad",
            phone: "0790000001",
            providerId: 6003,
            providerName: "Craft Corner",
            date: "2026-10-08",
            status: "Delivered",
            paymentStatus: "Paid",
            paymentMethod: "Card",
            trackingNumber: "EB-TRK-10004",
            statusNote: "",
            items: [
                {
                    productId: 7004,
                    name: "Custom Gift Box",
                    price: 45,
                    quantity: 1
                }
            ]
        },

        {
            id: 10005,
            customerId: 5004,
            customerName: "Noor Khaled",
            phone: "0790000004",
            providerId: 6001,
            providerName: "Happy Gifts",
            date: "2026-10-06",
            status: "Cancelled",
            paymentStatus: "Refunded",
            paymentMethod: "Card",
            trackingNumber: "",
            statusNote: "Customer requested cancellation.",
            items: [
                {
                    productId: 7001,
                    name: "Birthday Gift Box",
                    price: 35,
                    quantity: 1
                }
            ]
        }
    ];


    function getOrders(){return EventBoxMarketplace.orders();}


    let orders =
        getOrders();


    function saveOrders() {

        localStorage.setItem(
            "adminOrders",
            JSON.stringify(
                orders
            )
        );

    }


    function calculateOrderTotal(order) {

        // The saved total includes delivery, exactly as the customer sees it.
        if (Number(order.total) > 0) {

            return Number(order.total);

        }


        if (
            Array.isArray(
                order.items
            )
        ) {

            return order.items.reduce(
                function (total, item) {

                    return (
                        total
                        +
                        Number(
                            item.price || 0
                        )
                        *
                        Number(
                            item.quantity || 1
                        )
                    );

                },
                0
            );

        }


        return Number(
            order.total || 0
        );

    }


    function getItemsCount(order) {

        if (
            !Array.isArray(
                order.items
            )
        ) {

            return 0;

        }


        return order.items.reduce(
            function (total, item) {

                return (
                    total
                    +
                    Number(
                        item.quantity || 1
                    )
                );

            },
            0
        );

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function formatDate(value) {

        const date =
            new Date(value || NaN);


        return Number.isNaN(date.getTime())
            ? "-"
            : date.toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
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


    let renderedOrdersSignature = null;
    function renderOrders(
        data = orders
    ) {
        const signature = JSON.stringify(data);
        if (signature === renderedOrdersSignature) return;
        renderedOrdersSignature = signature;

        ordersTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (order) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <a
                            href="admin-order-details.html?id=${order.id}"
                            class="order-id"
                        >
                            #${escapeHtml(order.orderNumber || order.id)}
                        </a>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    order.customerName ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${escapeHtml(
                                    order.customerPhone ||
                                    order.phone ||
                                    "-"
                                )}
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    order.providerName ||
                                    "Shop Owner"
                                )}
                            </strong>

                            <span>
                                ${
                                    order.providerId
                                        ? `#${order.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>
                        ${formatDate(
                            order.date
                        )}
                    </td>


                    <td>
                        ${getItemsCount(order)}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                calculateOrderTotal(order)
                            )}
                        </strong>
                    </td>


                    <td>

                        <span
                            class="payment-badge ${getPaymentClass(order.paymentStatus)}"
                        >
                            ${escapeHtml(
                                order.paymentStatus ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(order.status)}"
                        >
                            ${escapeHtml(
                                order.status ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-order-details.html?id=${order.id}"
                                class="action-btn"
                                title="View Order"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            <a
                                href="admin-order-tracking.html?id=${order.id}"
                                class="action-btn track-btn"
                                title="Track Order"
                            >
                                <i class="fa-solid fa-location-dot"></i>
                            </a>


                            <button
                                type="button"
                                class="action-btn status-btn"
                                data-id="${order.id}"
                                title="Update Status"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                        </div>

                    </td>

                `;


                ordersTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".status-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }


    function openStatusModal(id){const order=getOrders().find(o=>String(o.id)===String(id));if(!order)return;selectedOrderId=order.id;document.getElementById('modalOrderId').textContent=order.orderNumber||order.id;EventBoxTransactions.prepareOrderStatus(newStatus,order,statusModal);trackingNumber.value=order.trackingNumber||'';statusNote.value='';statusModal.classList.add('show');}


    function closeStatusModal() {

        selectedOrderId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveOrderStatus(){if(selectedOrderId==null)return;const result=EventBoxTransactions.transitionOrder(selectedOrderId,newStatus.value,statusNote.value.trim(),newStatus._storeSelect?.value,trackingNumber.value.trim());if(!result.ok){showToast(result.message);return;}orders=getOrders();closeStatusModal();updateStatistics();filterOrders();showToast('Order fulfillment updated.');}


    function filterOrders() {

        const search =
            orderSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedPayment =
            paymentFilter.value;


        let filtered =
            orders.filter(
                function (order) {

                    const matchesSearch =

                        `${order.orderNumber || ""} ${order.id || ""}`
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            order.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            order.customerPhone || order.phone || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            order.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        order.status ===
                        selectedStatus;


                    const matchesPayment =

                        selectedPayment ===
                        "All"

                        ||

                        order.paymentStatus ===
                        selectedPayment;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesPayment
                    );

                }
            );


        filtered =
            sortOrders(
                filtered
            );


        renderOrders(
            filtered
        );

    }


    function sortOrders(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.date)
                            -
                            new Date(b.date)
                        );

                    }
                );

                break;


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            calculateOrderTotal(b)
                            -
                            calculateOrderTotal(a)
                        );

                    }
                );

                break;


            case "Lowest":

                sorted.sort(
                    function (a, b) {

                        return (
                            calculateOrderTotal(a)
                            -
                            calculateOrderTotal(b)
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.date)
                            -
                            new Date(a.date)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalOrders"
        ).textContent =
            orders.length;


        document.getElementById(
            "pendingOrders"
        ).textContent =
            orders.filter(
                function (order) {

                    return (
                        order.status ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "activeOrders"
        ).textContent =
            orders.filter(
                function (order) {

                    return (
                        order.status ===
                        "Preparing"

                        ||

                        order.status ===
                        "Ready"

                        ||

                        order.status ===
                        "Out for Delivery"

                        ||

                        order.status ===
                        "Confirmed"
                    );

                }
            ).length;


        const revenue =
            orders
                .filter(
                    function (order) {

                        return (
                            order.paymentStatus ===
                            "Paid"
                            &&
                            !["Cancelled", "Rejected"].includes(order.status)
                        );

                    }
                )
                .reduce(
                    function (total, order) {

                        return (
                            total
                            +
                            calculateOrderTotal(
                                order
                            )
                        );

                    },
                    0
                );


        document.getElementById(
            "totalRevenue"
        ).textContent =
            formatMoney(
                revenue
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


    orderSearch.addEventListener(
        "input",
        filterOrders
    );


    statusFilter.addEventListener(
        "change",
        filterOrders
    );


    paymentFilter.addEventListener(
        "change",
        filterOrders
    );


    sortFilter.addEventListener(
        "change",
        filterOrders
    );


    document
        .getElementById(
            "closeStatusModal"
        )
        .addEventListener(
            "click",
            closeStatusModal
        );


    document
        .getElementById(
            "saveStatusBtn"
        )
        .addEventListener(
            "click",
            saveOrderStatus
        );


    statusModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                statusModal
            ) {

                closeStatusModal();

            }

        }
    );


    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentUser"
                );


                window.location.href =
                    "admin-login.html";

            }
        );


    function refreshOrders(){try{orders=getOrders();updateStatistics();filterOrders();}catch(error){showToast(error.message);}}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshOrders);
    loadAdminInfo();

    updateStatistics();

    filterOrders();

});

