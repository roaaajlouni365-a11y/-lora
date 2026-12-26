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


        const payoutModal =
            document.getElementById(
                "payoutModal"
            );


        const payoutForm =
            document.getElementById(
                "payoutForm"
            );


        const payoutsTable =
            document.getElementById(
                "payoutsTable"
            );


        const tableWrapper =
            document.getElementById(
                "tableWrapper"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const payoutSearch =
            document.getElementById(
                "payoutSearch"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        let availableBalance =
            0;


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


        function savePayouts(
            payouts
        ) {

            localStorage.setItem(
                "shopPayouts",
                JSON.stringify(
                    payouts
                )
            );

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


        function getRecordOwnerId(
            record
        ) {

            return (
                record.providerId ??
                record.shopOwnerId ??
                record.ownerId ??
                null
            );

        }


        function collectionHasOwnerData(
            records
        ) {

            return records.some(
                function (record) {

                    if (
                        getRecordOwnerId(
                            record
                        ) != null
                    ) {

                        return true;

                    }


                    if (
                        Array.isArray(
                            record.items
                        )
                    ) {

                        return record.items.some(
                            item =>
                                (
                                    item.providerId != null ||
                                    item.shopOwnerId != null ||
                                    item.ownerId != null
                                )
                        );

                    }


                    return false;

                }
            );

        }


        function belongsToOwner(
            record,
            hasOwnerData
        ) {

            const ownerId =
                getRecordOwnerId(
                    record
                );


            if (
                ownerId != null
            ) {

                return (
                    String(
                        ownerId
                    ) ===
                    String(
                        getOwnerId()
                    )
                );

            }


            if (
                Array.isArray(
                    record.items
                )
            ) {

                const owned =
                    record.items.some(
                        function (item) {

                            const itemOwnerId =
                                item.providerId ??
                                item.shopOwnerId ??
                                item.ownerId;


                            return (
                                itemOwnerId != null &&
                                String(
                                    itemOwnerId
                                ) ===
                                String(
                                    getOwnerId()
                                )
                            );

                        }
                    );


                if (owned) {
                    return true;
                }

            }


            /*
                Legacy single-provider prototype only.
            */

            return !hasOwnerData;

        }


        // =========================
        // MONEY
        // =========================

        function money(
            value
        ) {

            return (
                Number(
                    value || 0
                ).toFixed(2) +
                " JOD"
            );

        }


        function getOrderAmount(
            order
        ) {

            if (
                order.providerTotal != null
            ) {

                return Number(
                    order.providerTotal
                ) || 0;

            }


            if (
                getRecordOwnerId(
                    order
                ) != null
            ) {

                return Number(
                    order.subtotal ??
                    order.total ??
                    0
                ) || 0;

            }


            if (
                Array.isArray(
                    order.items
                )
            ) {

                const ownedItems =
                    order.items.filter(
                        function (item) {

                            const ownerId =
                                item.providerId ??
                                item.shopOwnerId ??
                                item.ownerId;


                            return (
                                ownerId != null &&
                                String(
                                    ownerId
                                ) ===
                                String(
                                    getOwnerId()
                                )
                            );

                        }
                    );


                if (
                    ownedItems.length
                ) {

                    return ownedItems.reduce(
                        function (
                            total,
                            item
                        ) {

                            return (
                                total +
                                (
                                    Number(
                                        item.price
                                    ) || 0
                                ) *
                                (
                                    Number(
                                        item.quantity
                                    ) || 1
                                )
                            );

                        },
                        0
                    );

                }

            }


            return Number(
                order.subtotal ??
                order.total ??
                0
            ) || 0;

        }


        function getBookingAmount(
            booking
        ) {

            return Number(
                booking.providerTotal ??
                booking.price ??
                booking.total ??
                booking.amount ??
                0
            ) || 0;

        }


        // =========================
        // COMPLETED REVENUE
        // =========================

        function getCompletedRevenue() {

            const orders =
                readArray(
                    "shopOrders"
                );


            const bookings =
                readArray(
                    "customerBookings"
                );


            const ordersHaveOwners =
                collectionHasOwnerData(
                    orders
                );


            const bookingsHaveOwners =
                collectionHasOwnerData(
                    bookings
                );


            const orderRevenue =
                orders
                    .filter(
                        order =>
                            belongsToOwner(
                                order,
                                ordersHaveOwners
                            )
                    )
                    .filter(
                        order =>
                            String(
                                order.status
                            ) ===
                            "Delivered"
                    )
                    .reduce(
                        (
                            total,
                            order
                        ) =>
                            total +
                            getOrderAmount(
                                order
                            ),
                        0
                    );


            const bookingRevenue =
                bookings
                    .filter(
                        booking =>
                            belongsToOwner(
                                booking,
                                bookingsHaveOwners
                            )
                    )
                    .filter(
                        booking =>
                            String(
                                booking.status
                            ) ===
                            "Completed"
                    )
                    .reduce(
                        (
                            total,
                            booking
                        ) =>
                            total +
                            getBookingAmount(
                                booking
                            ),
                        0
                    );


            return (
                orderRevenue +
                bookingRevenue
            );

        }


        // =========================
        // PAYOUTS
        // =========================

        function getMyPayouts() {

            return readArray(
                "shopPayouts"
            )
                .filter(
                    payout =>
                        String(
                            payout.providerId
                        ) ===
                        String(
                            getOwnerId()
                        )
                );

        }


        function calculateBalances() {

            const completedRevenue =
                getCompletedRevenue();


            const payouts =
                getMyPayouts();


            /*
                Rejected requests do not reserve balance.

                Pending, Processing and Paid have already
                been allocated from provider earnings.
            */

            const allocated =
                payouts
                    .filter(
                        payout =>
                            payout.status !==
                            "Rejected"
                    )
                    .reduce(
                        (
                            total,
                            payout
                        ) =>
                            total +
                            (
                                Number(
                                    payout.amount
                                ) || 0
                            ),
                        0
                    );


            const pending =
                payouts
                    .filter(
                        payout =>
                            (
                                payout.status ===
                                    "Pending" ||
                                payout.status ===
                                    "Processing"
                            )
                    )
                    .reduce(
                        (
                            total,
                            payout
                        ) =>
                            total +
                            (
                                Number(
                                    payout.amount
                                ) || 0
                            ),
                        0
                    );


            const paid =
                payouts
                    .filter(
                        payout =>
                            payout.status ===
                            "Paid"
                    )
                    .reduce(
                        (
                            total,
                            payout
                        ) =>
                            total +
                            (
                                Number(
                                    payout.amount
                                ) || 0
                            ),
                        0
                    );


            availableBalance =
                Math.max(
                    0,
                    completedRevenue -
                    allocated
                );


            document.getElementById(
                "availableBalance"
            ).textContent =
                money(
                    availableBalance
                );


            document.getElementById(
                "modalAvailableBalance"
            ).textContent =
                money(
                    availableBalance
                );


            document.getElementById(
                "pendingPayouts"
            ).textContent =
                money(
                    pending
                );


            document.getElementById(
                "paidOut"
            ).textContent =
                money(
                    paid
                );


            document.getElementById(
                "payoutCount"
            ).textContent =
                payouts.length;


            document.getElementById(
                "requestPayoutBtn"
            ).disabled =
                availableBalance <= 0;

        }


        // =========================
        // FORMAT DATE
        // =========================

        function formatDate(
            value
        ) {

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
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        function statusClass(
            status
        ) {

            if (
                status ===
                "Paid"
            ) {

                return "status-paid";

            }


            if (
                status ===
                "Processing"
            ) {

                return "status-processing";

            }


            if (
                status ===
                "Rejected"
            ) {

                return "status-rejected";

            }


            return "status-pending";

        }


        // =========================
        // RENDER
        // =========================

        function renderPayouts() {

            calculateBalances();


            const query =
                payoutSearch.value
                    .trim()
                    .toLowerCase();


            const selectedStatus =
                statusFilter.value;


            const payouts =
                getMyPayouts()
                    .filter(
                        function (payout) {

                            const matchesSearch =
                                !query ||
                                String(
                                    payout.id ||
                                    ""
                                )
                                    .toLowerCase()
                                    .includes(
                                        query
                                    );


                            const matchesStatus =
                                selectedStatus ===
                                    "all" ||
                                payout.status ===
                                    selectedStatus;


                            return (
                                matchesSearch &&
                                matchesStatus
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.createdAt ||
                                0
                            )
                    );


            payoutsTable.innerHTML =
                "";


            if (
                payouts.length === 0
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


            payouts.forEach(
                function (payout) {

                    const row =
                        document.createElement(
                            "tr"
                        );


                    const reference =
                        document.createElement(
                            "td"
                        );


                    reference.className =
                        "payout-reference";


                    reference.textContent =
                        payout.id;


                    const requested =
                        document.createElement(
                            "td"
                        );


                    requested.textContent =
                        formatDate(
                            payout.createdAt
                        );


                    const amount =
                        document.createElement(
                            "td"
                        );


                    amount.className =
                        "amount-cell";


                    amount.textContent =
                        money(
                            payout.amount
                        );


                    const statusCell =
                        document.createElement(
                            "td"
                        );


                    const badge =
                        document.createElement(
                            "span"
                        );


                    badge.className =
                        "status-badge " +
                        statusClass(
                            payout.status
                        );


                    badge.textContent =
                        payout.status;


                    statusCell.appendChild(
                        badge
                    );


                    const processed =
                        document.createElement(
                            "td"
                        );


                    processed.textContent =
                        formatDate(
                            payout.processedAt
                        );


                    const note =
                        document.createElement(
                            "td"
                        );


                    note.textContent =
                        payout.adminNote ||
                        payout.note ||
                        "—";


                    row.appendChild(
                        reference
                    );


                    row.appendChild(
                        requested
                    );


                    row.appendChild(
                        amount
                    );


                    row.appendChild(
                        statusCell
                    );


                    row.appendChild(
                        processed
                    );


                    row.appendChild(
                        note
                    );


                    payoutsTable.appendChild(
                        row
                    );

                }
            );

        }


        // =========================
        // MODAL
        // =========================

        function openModal() {

            calculateBalances();


            if (
                availableBalance <= 0
            ) {

                showToast(
                    "No available balance for payout."
                );


                return;

            }


            payoutForm.reset();


            document.getElementById(
                "amountError"
            ).textContent =
                "";


            payoutModal.classList.add(
                "show"
            );

        }


        function closeModal() {

            payoutModal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "requestPayoutBtn"
        ).addEventListener(
            "click",
            openModal
        );


        document.getElementById(
            "closePayoutModal"
        ).addEventListener(
            "click",
            closeModal
        );


        document.getElementById(
            "cancelPayoutBtn"
        ).addEventListener(
            "click",
            closeModal
        );


        payoutModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    payoutModal
                ) {

                    closeModal();

                }

            }
        );


        // =========================
        // CREATE REQUEST
        // =========================

        payoutForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                calculateBalances();


                const amount =
                    Number(
                        document.getElementById(
                            "payoutAmount"
                        ).value
                    );


                const note =
                    document.getElementById(
                        "payoutNote"
                    ).value.trim();


                const error =
                    document.getElementById(
                        "amountError"
                    );


                error.textContent =
                    "";


                if (
                    !Number.isFinite(
                        amount
                    ) ||
                    amount <= 0
                ) {

                    error.textContent =
                        "Enter a valid payout amount.";


                    return;

                }


                if (
                    amount >
                    availableBalance
                ) {

                    error.textContent =
                        "Amount cannot exceed your available balance.";


                    return;

                }


                const payouts =
                    readArray(
                        "shopPayouts"
                    );


                payouts.push(
                    {

                        id:
                            "PAYOUT-" +
                            Date.now(),

                        providerId:
                            getOwnerId(),

                        shopOwnerId:
                            getOwnerId(),

                        amount:
                            Number(
                                amount.toFixed(2)
                            ),

                        currency:
                            "JOD",

                        status:
                            "Pending",

                        note:
                            note,

                        adminNote:
                            "",

                        createdAt:
                            new Date()
                                .toISOString(),

                        updatedAt:
                            new Date()
                                .toISOString(),

                        processedAt:
                            null

                    }
                );


                savePayouts(
                    payouts
                );


                closeModal();


                renderPayouts();


                showToast(
                    "Payout request submitted."
                );

            }
        );


        // =========================
        // FILTERS
        // =========================

        payoutSearch.addEventListener(
            "input",
            renderPayouts
        );


        statusFilter.addEventListener(
            "change",
            renderPayouts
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
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(
            message
        ) {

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

        renderPayouts();

    }
);