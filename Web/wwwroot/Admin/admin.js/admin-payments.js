document.addEventListener("DOMContentLoaded", function () {

    const paymentsTableBody =
        document.getElementById(
            "paymentsTableBody"
        );

    const paymentSearch =
        document.getElementById(
            "paymentSearch"
        );

    const sourceFilter =
        document.getElementById(
            "sourceFilter"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const methodFilter =
        document.getElementById(
            "methodFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const paymentModal =
        document.getElementById(
            "paymentModal"
        );


    let payments =
        buildPayments();


    function getLocalArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    // All totals on this page are in JOD, also when the card was charged in another currency.
    function buildPayments(){return EventBoxMarketplace.payments().map(p=>({...p,amount:p.amountJod}));}


    function calculateOrderTotal(order) {

        if (
            Number.isFinite(
                Number(order.total)
            )
            &&
            order.total !== undefined
            &&
            order.total !== null
        ) {

            return Number(
                order.total
            );

        }


        if (
            Number.isFinite(
                Number(order.amount)
            )
            &&
            order.amount !== undefined
            &&
            order.amount !== null
        ) {

            return Number(
                order.amount
            );

        }


        if (
            !Array.isArray(
                order.items
            )
        ) {

            return 0;

        }


        const subtotal =
            order.items.reduce(
                function (
                    total,
                    item
                ) {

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


        return (
            subtotal
            +
            Number(
                order.deliveryFee || 0
            )
            -
            Number(
                order.discount || 0
            )
        );

    }


    function renderPayments(
        data = payments
    ) {

        paymentsTableBody.innerHTML =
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
            function (payment) {

                const row =
                    document.createElement(
                        "tr"
                    );


                const referenceUrl = payment.referenceUrl||'admin-payments.html';

                row.innerHTML = `

                    <td>

                        <button
                            type="button"
                            class="transaction-id payment-details-btn"
                            data-id="${payment.id}"
                        >
                            #${payment.id}
                        </button>

                    </td>


                    <td>

                        <a
                            href="${referenceUrl}"
                            class="reference-link"
                        >
                            #${payment.referenceId}
                        </a>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    payment.customerName
                                    ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${
                                    payment.customerId
                                        ? `#${payment.customerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    payment.providerName
                                    ||
                                    "Shop Owner"
                                )}
                            </strong>

                            <span>
                                ${
                                    payment.providerId
                                        ? `#${payment.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="source-badge source-${normalize(
                                payment.source
                            )}"
                        >
                            ${escapeHtml(
                                payment.source
                            )}
                        </span>

                    </td>


                    <td>
                        ${escapeHtml(
                            payment.method
                            ||
                            "-"
                        )}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                payment.amount
                            )}
                        </strong>
                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(
                                payment.status
                            )}"
                        >
                            ${escapeHtml(
                                payment.status
                                ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>
                        ${formatDate(
                            payment.date
                        )}
                    </td>


                    <td>

                        <button
                            type="button"
                            class="action-btn payment-details-btn"
                            data-id="${payment.id}"
                            title="View Payment"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                    </td>

                `;


                paymentsTableBody.appendChild(
                    row
                );

            }
        );


        attachPaymentEvents();

    }


    function attachPaymentEvents() {

        document
            .querySelectorAll(
                ".payment-details-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openPaymentModal(
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }


    function openPaymentModal(id) {

        const payment =
            payments.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!payment) {

            return;

        }


        document.getElementById(
            "modalTransactionId"
        ).textContent =
            `Transaction #${payment.id}`;


        document.getElementById(
            "modalCustomer"
        ).textContent =
            payment.customerName
            ||
            "-";


        document.getElementById(
            "modalProvider"
        ).textContent =
            payment.providerName
            ||
            "-";


        document.getElementById(
            "modalReference"
        ).textContent =
            `#${payment.referenceId}`;


        document.getElementById(
            "modalSource"
        ).textContent =
            payment.source
            ||
            "-";


        document.getElementById(
            "modalMethod"
        ).textContent =
            payment.method
            ||
            "-";


        document.getElementById(
            "modalAmount"
        ).textContent =
            formatMoney(
                payment.amount
            );


        document.getElementById(
            "modalStatus"
        ).textContent =
            payment.status
            ||
            "Pending";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                payment.date
            );


        document.getElementById(
            "modalReferenceBtn"
        ).href =
            payment.source ===
            "Booking"
                ? `admin-booking-details.html?id=${payment.referenceId}`
                : `admin-order-details.html?id=${payment.referenceId}`;


        paymentModal.classList.add(
            "show"
        );

    }


    function closePaymentModal() {

        paymentModal.classList.remove(
            "show"
        );

    }


    function filterPayments() {

        const search =
            paymentSearch
                .value
                .trim()
                .toLowerCase();


        const source =
            sourceFilter.value;


        const status =
            statusFilter.value;


        const method =
            methodFilter.value;


        let filtered =
            payments.filter(
                function (payment) {

                    const matchesSearch =

                        String(
                            payment.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            payment.referenceId || ""
                        )
                            .includes(search)

                        ||

                        String(
                            payment.transactionReference || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            payment.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            payment.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesSource =

                        source ===
                        "All"

                        ||

                        payment.source ===
                        source;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        payment.status ===
                        status;


                    const matchesMethod =

                        method ===
                        "All"

                        ||

                        payment.method ===
                        method;


                    return (
                        matchesSearch
                        &&
                        matchesSource
                        &&
                        matchesStatus
                        &&
                        matchesMethod
                    );

                }
            );


        filtered =
            sortPayments(
                filtered
            );


        renderPayments(
            filtered
        );

    }


    function sortPayments(data) {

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
                            Number(
                                b.amount || 0
                            )
                            -
                            Number(
                                a.amount || 0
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
                                a.amount || 0
                            )
                            -
                            Number(
                                b.amount || 0
                            )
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
            "totalTransactions"
        ).textContent =
            payments.length;


        const paid =
            payments
                .filter(
                    function (payment) {

                        return (
                            payment.status ===
                            "Paid"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payment
                    ) {

                        return (
                            total
                            +
                            Number(
                                payment.amount || 0
                            )
                        );

                    },
                    0
                );


        const pending =
            payments
                .filter(
                    function (payment) {

                        return (
                            payment.status ===
                            "Pending"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payment
                    ) {

                        return (
                            total
                            +
                            Number(
                                payment.amount || 0
                            )
                        );

                    },
                    0
                );


        const refunded =
            payments
                .filter(
                    function (payment) {

                        return (
                            payment.status ===
                            "Refunded"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payment
                    ) {

                        return (
                            total
                            +
                            Number(
                                payment.amount || 0
                            )
                        );

                    },
                    0
                );


        document.getElementById(
            "paidAmount"
        ).textContent =
            formatMoney(
                paid
            );


        document.getElementById(
            "pendingAmount"
        ).textContent =
            formatMoney(
                pending
            );


        document.getElementById(
            "refundedAmount"
        ).textContent =
            formatMoney(
                refunded
            );

    }


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            )
            .replaceAll(
                "&",
                "-"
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


        const date =
            new Date(value);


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


    paymentSearch.addEventListener(
        "input",
        filterPayments
    );


    sourceFilter.addEventListener(
        "change",
        filterPayments
    );


    statusFilter.addEventListener(
        "change",
        filterPayments
    );


    methodFilter.addEventListener(
        "change",
        filterPayments
    );


    sortFilter.addEventListener(
        "change",
        filterPayments
    );


    document.getElementById(
        "closePaymentModal"
    ).addEventListener(
        "click",
        closePaymentModal
    );


    paymentModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                paymentModal
            ) {

                closePaymentModal();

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


    function refreshPayments(){payments=buildPayments();updateStatistics();filterPayments();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshPayments);
    loadAdminInfo();

    updateStatistics();

    filterPayments();

});