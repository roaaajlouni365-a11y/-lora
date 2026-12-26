document.addEventListener("DOMContentLoaded", function () {

    const requestsTableBody =
        document.getElementById(
            "requestsTableBody"
        );

    const requestSearch =
        document.getElementById(
            "requestSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const reviewModal =
        document.getElementById(
            "reviewModal"
        );

    const reviewStatus =
        document.getElementById(
            "reviewStatus"
        );

    const refundAmount =
        document.getElementById(
            "refundAmount"
        );

    const adminNote =
        document.getElementById(
            "adminNote"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedRequestId =
        null;


    const defaultRequests = [
        {
            id: 11001,
            orderId: 10004,
            customerId: 5001,
            customerName: "Sarah Ahmad",
            productId: 7004,
            productName: "Custom Gift Box",
            type: "Return & Refund",
            reason: "The item arrived damaged.",
            requestedAmount: 45,
            refundAmount: 0,
            status: "Pending",
            requestedAt: "2026-10-10",
            adminNote: ""
        },

        {
            id: 11002,
            orderId: 10002,
            customerId: 5002,
            customerName: "Omar Ali",
            productId: 7003,
            productName: "Flower Bouquet",
            type: "Refund",
            reason: "Part of the order was missing.",
            requestedAmount: 25,
            refundAmount: 25,
            status: "Refunded",
            requestedAt: "2026-10-09",
            adminNote: "Refund completed."
        },

        {
            id: 11003,
            orderId: 10001,
            customerId: 5001,
            customerName: "Sarah Ahmad",
            productId: 7002,
            productName: "Chocolate Box",
            type: "Return",
            reason: "Customer received the wrong item.",
            requestedAmount: 10,
            refundAmount: 0,
            status: "Approved",
            requestedAt: "2026-10-08",
            adminNote: "Return approved."
        },

        {
            id: 11004,
            orderId: 10005,
            customerId: 5004,
            customerName: "Noor Khaled",
            productId: 7001,
            productName: "Birthday Gift Box",
            type: "Refund",
            reason: "Order was cancelled before dispatch.",
            requestedAmount: 35,
            refundAmount: 35,
            status: "Refunded",
            requestedAt: "2026-10-07",
            adminNote: "Refund completed after cancellation."
        },

        {
            id: 11005,
            orderId: 10004,
            customerId: 5001,
            customerName: "Sarah Ahmad",
            productId: 7004,
            productName: "Custom Gift Box",
            type: "Return",
            reason: "Changed mind after receiving the item.",
            requestedAmount: 45,
            refundAmount: 0,
            status: "Rejected",
            requestedAt: "2026-10-05",
            adminNote: "Request does not meet return policy."
        }
    ];


    function getRequests() {

        const stored =
            localStorage.getItem(
                "adminReturnsRefunds"
            );


        if (!stored) {

            localStorage.setItem(
                "adminReturnsRefunds",
                JSON.stringify(
                    defaultRequests
                )
            );


            return [
                ...defaultRequests
            ];

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let requests =
        getRequests();


    function saveRequests() {

        localStorage.setItem(
            "adminReturnsRefunds",
            JSON.stringify(
                requests
            )
        );

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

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


    function getTypeClass(type) {

        if (
            type ===
            "Return & Refund"
        ) {

            return "type-return-refund";

        }


        return (
            "type-" +
            String(
                type || "Return"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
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


    function renderRequests(
        data = requests
    ) {

        requestsTableBody.innerHTML =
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
            function (request) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <span class="request-id">
                            #${request.id}
                        </span>

                    </td>


                    <td>

                        <a
                            href="admin-order-details.html?id=${request.orderId}"
                            class="order-link"
                        >
                            #${request.orderId}
                        </a>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    request.customerName ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${
                                    request.customerId
                                        ? `#${request.customerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="product-cell">

                            <strong>
                                ${escapeHtml(
                                    request.productName ||
                                    "Product"
                                )}
                            </strong>

                            <span>
                                ${
                                    request.productId
                                        ? `#${request.productId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="type-badge ${getTypeClass(request.type)}"
                        >
                            ${escapeHtml(
                                request.type ||
                                "Return"
                            )}
                        </span>

                    </td>


                    <td>

                        <div
                            class="reason-text"
                            title="${escapeAttribute(
                                request.reason ||
                                ""
                            )}"
                        >
                            ${escapeHtml(
                                request.reason ||
                                "-"
                            )}
                        </div>

                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                request.requestedAmount
                            )}
                        </strong>
                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(request.status)}"
                        >
                            ${escapeHtml(
                                request.status ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>
                        ${formatDate(
                            request.requestedAt
                        )}
                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-order-details.html?id=${request.orderId}"
                                class="action-btn"
                                title="View Order"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            <button
                                type="button"
                                class="action-btn review-btn"
                                data-id="${request.id}"
                                title="Review Request"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                        </div>

                    </td>

                `;


                requestsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".review-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openReviewModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openReviewModal(id) {

        const request =
            requests.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!request) {

            return;

        }


        selectedRequestId =
            request.id;


        document.getElementById(
            "modalRequestId"
        ).textContent =
            `Request #${request.id}`;


        document.getElementById(
            "modalCustomer"
        ).textContent =
            request.customerName ||
            "-";


        document.getElementById(
            "modalOrder"
        ).textContent =
            `#${request.orderId}`;


        document.getElementById(
            "modalProduct"
        ).textContent =
            request.productName ||
            "-";


        document.getElementById(
            "modalAmount"
        ).textContent =
            formatMoney(
                request.requestedAmount
            );


        document.getElementById(
            "modalReason"
        ).textContent =
            request.reason ||
            "-";


        reviewStatus.value =
            request.status ||
            "Pending";


        refundAmount.value =
            request.refundAmount
            ||
            "";


        adminNote.value =
            request.adminNote ||
            "";


        clearError();


        reviewModal.classList.add(
            "show"
        );

    }


    function closeReviewModal() {

        selectedRequestId =
            null;


        reviewModal.classList.remove(
            "show"
        );

    }


    function saveReview() {

        clearError();


        if (
            selectedRequestId ===
            null
        ) {

            return;

        }


        const index =
            requests.findIndex(
                function (request) {

                    return (
                        Number(request.id) ===
                        Number(selectedRequestId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        const status =
            reviewStatus.value;


        const refund =
            Number(
                refundAmount.value || 0
            );


        if (
            refund < 0
        ) {

            showError(
                "Refund amount cannot be negative."
            );

            return;

        }


        if (
            refund >
            Number(
                requests[index].requestedAmount || 0
            )
        ) {

            showError(
                "Refund amount cannot exceed the requested amount."
            );

            return;

        }


        if (
            status === "Refunded"
            &&
            refund <= 0
        ) {

            showError(
                "Please enter the refunded amount."
            );

            return;

        }


        if (
            status === "Rejected"
            &&
            !adminNote.value.trim()
        ) {

            showError(
                "Please enter a reason for rejecting the request."
            );

            return;

        }


        requests[index].status =
            status;


        requests[index].refundAmount =
            refund;


        requests[index].adminNote =
            adminNote
                .value
                .trim();


        requests[index].updatedAt =
            new Date()
                .toISOString();


        if (
            status === "Refunded"
        ) {

            requests[index].refundedAt =
                new Date()
                    .toISOString();


            updateOrderPaymentStatus(
                requests[index].orderId
            );

        }


        saveRequests();

        closeReviewModal();

        updateStatistics();

        filterRequests();


        showToast(
            "Request updated successfully."
        );

    }


    function updateOrderPaymentStatus(
        orderId
    ) {

        let orders = [];


        try {

            orders =
                JSON.parse(
                    localStorage.getItem(
                        "adminOrders"
                    ) || "[]"
                );

        } catch (error) {

            return;

        }


        const index =
            orders.findIndex(
                function (order) {

                    return (
                        Number(order.id) ===
                        Number(orderId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        orders[index].paymentStatus =
            "Refunded";


        orders[index].updatedAt =
            new Date()
                .toISOString();


        localStorage.setItem(
            "adminOrders",
            JSON.stringify(
                orders
            )
        );

    }


    function filterRequests() {

        const search =
            requestSearch
                .value
                .trim()
                .toLowerCase();


        const selectedType =
            typeFilter.value;


        const selectedStatus =
            statusFilter.value;


        let filtered =
            requests.filter(
                function (request) {

                    const matchesSearch =

                        String(
                            request.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            request.orderId || ""
                        )
                            .includes(search)

                        ||

                        String(
                            request.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            request.productName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            request.reason || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesType =

                        selectedType ===
                        "All"

                        ||

                        request.type ===
                        selectedType;


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        request.status ===
                        selectedStatus;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortRequests(
                filtered
            );


        renderRequests(
            filtered
        );

    }


    function sortRequests(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.requestedAt)
                            -
                            new Date(b.requestedAt)
                        );

                    }
                );

                break;


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.requestedAmount || 0
                            )
                            -
                            Number(
                                a.requestedAmount || 0
                            )
                        );

                    }
                );

                break;


            case "Lowest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                a.requestedAmount || 0
                            )
                            -
                            Number(
                                b.requestedAmount || 0
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.requestedAt)
                            -
                            new Date(a.requestedAt)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalRequests"
        ).textContent =
            requests.length;


        document.getElementById(
            "pendingRequests"
        ).textContent =
            requests.filter(
                function (request) {

                    return (
                        request.status ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "approvedRequests"
        ).textContent =
            requests.filter(
                function (request) {

                    return (
                        request.status ===
                        "Approved"
                    );

                }
            ).length;


        const refunded =
            requests
                .filter(
                    function (request) {

                        return (
                            request.status ===
                            "Refunded"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        request
                    ) {

                        return (
                            total
                            +
                            Number(
                                request.refundAmount || 0
                            )
                        );

                    },
                    0
                );


        document.getElementById(
            "refundedAmount"
        ).textContent =
            formatMoney(
                refunded
            );

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function clearError() {

        formError.textContent =
            "";


        formError.classList.remove(
            "show"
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


    function escapeAttribute(value) {

        return String(
            value || ""
        )
            .replaceAll("&", "&amp;")
            .replaceAll('"', "&quot;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;");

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


    requestSearch.addEventListener(
        "input",
        filterRequests
    );


    typeFilter.addEventListener(
        "change",
        filterRequests
    );


    statusFilter.addEventListener(
        "change",
        filterRequests
    );


    sortFilter.addEventListener(
        "change",
        filterRequests
    );


    document.getElementById(
        "closeReviewModal"
    ).addEventListener(
        "click",
        closeReviewModal
    );


    document.getElementById(
        "saveReviewBtn"
    ).addEventListener(
        "click",
        saveReview
    );


    reviewModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                reviewModal
            ) {

                closeReviewModal();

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

    updateStatistics();

    filterRequests();

});