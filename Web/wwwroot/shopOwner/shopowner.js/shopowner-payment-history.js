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


        const paymentTable =
            document.getElementById(
                "paymentTable"
            );


        const tableWrapper =
            document.getElementById(
                "tableWrapper"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const paymentSearch =
            document.getElementById(
                "paymentSearch"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        const cycleFilter =
            document.getElementById(
                "cycleFilter"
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


        function readArray(
            key
        ) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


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


        // =========================
        // PAYMENT RECORDS
        // =========================

        function getPaymentRecords(){return EventBoxMarketplace.payments().map(p=>({...p,providerId:EventBoxAuth.current().id,shopOwnerId:EventBoxAuth.current().id,paymentStatus:p.status,planName:p.source,plan:p.source,paymentReference:p.transactionReference,paidAt:p.date,createdAt:p.date,price:p.amount,paymentAmount:p.amount,cardBrand:'Demo',cardLast4:'—'}));}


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
                new Date(
                    value
                );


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
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        function formatAmount(
            payment
        ) {

            const amount =
                Number(
                    payment.amount ??
                    payment.price
                );


            if (
                !Number.isFinite(
                    amount
                ) ||
                amount <= 0
            ) {

                return "—";

            }


            return (
                amount.toFixed(2) +
                " JOD"
            );

        }


        function getPaymentStatus(
            payment
        ) {

            return (
                payment.paymentStatus ||
                (
                    payment.status ===
                    "Active"
                        ? "Paid"
                        : payment.status
                ) ||
                "Pending"
            );

        }


        function statusClass(
            status
        ) {

            const value =
                String(
                    status
                ).toLowerCase();


            if (
                value === "paid"
            ) {

                return "status-paid";

            }


            if (
                value === "failed"
            ) {

                return "status-failed";

            }


            if (
                value === "refunded"
            ) {

                return "status-refunded";

            }


            return "status-pending";

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            records
        ) {

            document.getElementById(
                "paymentCount"
            ).textContent =
                records.length;


            document.getElementById(
                "successfulCount"
            ).textContent =
                records.filter(
                    payment =>
                        getPaymentStatus(
                            payment
                        ) === "Paid"
                ).length;


            const latest =
                records
                    .slice()
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.paidAt ||
                                b.updatedAt ||
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.paidAt ||
                                a.updatedAt ||
                                a.createdAt ||
                                0
                            )
                    )[0];


            document.getElementById(
                "currentPlan"
            ).textContent =
                latest
                    ? (
                        latest.billingCycle ||
                        "Provider"
                    )
                    : "—";

        }


        // =========================
        // RENDER
        // =========================

        function renderPayments() {

            const allRecords =
                getPaymentRecords();


            updateStats(
                allRecords
            );


            const query =
                paymentSearch.value
                    .trim()
                    .toLowerCase();


            const selectedStatus =
                statusFilter.value;


            const selectedCycle =
                cycleFilter.value;


            const filtered =
                allRecords
                    .filter(
                        function (payment) {

                            const reference =
                                String(
                                    payment.paymentReference ||
                                    payment.id ||
                                    ""
                                ).toLowerCase();


                            const plan =
                                String(
                                    payment.planName ||
                                    ""
                                ).toLowerCase();


                            const matchesSearch =
                                !query ||
                                reference.includes(
                                    query
                                ) ||
                                plan.includes(
                                    query
                                );


                            const matchesStatus =
                                selectedStatus ===
                                    "all" ||
                                getPaymentStatus(
                                    payment
                                ) ===
                                    selectedStatus;


                            const matchesCycle =
                                selectedCycle ===
                                    "all" ||
                                payment.billingCycle ===
                                    selectedCycle;


                            return (
                                matchesSearch &&
                                matchesStatus &&
                                matchesCycle
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.paidAt ||
                                b.updatedAt ||
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.paidAt ||
                                a.updatedAt ||
                                a.createdAt ||
                                0
                            )
                    );


            paymentTable.innerHTML =
                "";


            if (
                filtered.length === 0
            ) {

                tableWrapper.style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            tableWrapper.style.display =
                "block";


            emptyState.style.display =
                "none";


            filtered.forEach(
                function (payment) {

                    const row =
                        document.createElement(
                            "tr"
                        );


                    const referenceCell =
                        document.createElement(
                            "td"
                        );


                    referenceCell.className =
                        "payment-id";


                    referenceCell.textContent =
                        payment.paymentReference ||
                        payment.id ||
                        "—";


                    const dateCell =
                        document.createElement(
                            "td"
                        );


                    dateCell.textContent =
                        formatDate(
                            payment.paidAt ||
                            payment.createdAt
                        );


                    const planCell =
                        document.createElement(
                            "td"
                        );


                    planCell.textContent =
                        payment.planName ||
                        "Provider Plan";


                    const cycleCell =
                        document.createElement(
                            "td"
                        );


                    cycleCell.textContent =
                        payment.billingCycle ||
                        "—";


                    const methodCell =
                        document.createElement(
                            "td"
                        );


                    methodCell.className =
                        "payment-method";


                    if (
                        payment.cardBrand &&
                        payment.cardLast4
                    ) {

                        methodCell.textContent =
                            payment.cardBrand +
                            " •••• " +
                            payment.cardLast4;

                    } else {

                        methodCell.textContent =
                            "—";

                    }


                    const amountCell =
                        document.createElement(
                            "td"
                        );


                    amountCell.textContent =
                        formatAmount(
                            payment
                        );


                    const statusCell =
                        document.createElement(
                            "td"
                        );


                    const badge =
                        document.createElement(
                            "span"
                        );


                    const status =
                        getPaymentStatus(
                            payment
                        );


                    badge.className =
                        "status-badge " +
                        statusClass(
                            status
                        );


                    badge.textContent =
                        status;


                    statusCell.appendChild(
                        badge
                    );


                    row.appendChild(
                        referenceCell
                    );


                    row.appendChild(
                        dateCell
                    );


                    row.appendChild(
                        planCell
                    );


                    row.appendChild(
                        cycleCell
                    );


                    row.appendChild(
                        methodCell
                    );


                    row.appendChild(
                        amountCell
                    );


                    row.appendChild(
                        statusCell
                    );


                    paymentTable.appendChild(
                        row
                    );

                }
            );

        }


        // =========================
        // FILTERS
        // =========================

        paymentSearch.addEventListener(
            "input",
            renderPayments
        );


        statusFilter.addEventListener(
            "change",
            renderPayments
        );


        cycleFilter.addEventListener(
            "change",
            renderPayments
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
        // INITIAL
        // =========================

        renderPayments();

    }
);