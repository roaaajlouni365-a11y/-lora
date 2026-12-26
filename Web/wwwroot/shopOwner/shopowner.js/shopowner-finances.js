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


        const transactionSearch =
            document.getElementById(
                "transactionSearch"
            );


        const typeFilter =
            document.getElementById(
                "typeFilter"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        const transactionsTable =
            document.getElementById(
                "transactionsTable"
            );


        const tableWrapper =
            document.getElementById(
                "tableWrapper"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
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


        function hasOwnershipMetadata(
            record
        ) {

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
                    function (item) {

                        return (
                            item.providerId != null ||
                            item.shopOwnerId != null ||
                            item.ownerId != null
                        );

                    }
                );

            }


            return false;

        }


        /*
            Legacy prototype compatibility:

            Old checkout orders did not save providerId.

            If the entire stored collection has no
            provider ownership information, Event Box
            treats it as the original single-provider
            prototype.

            Once provider IDs exist, unowned records
            are not shown to another provider.
        */

        function belongsToOwner(
            record,
            collectionHasOwners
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

                const ownedItem =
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


                if (ownedItem) {

                    return true;

                }

            }


            return !collectionHasOwners;

        }


        // =========================
        // FORMAT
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

                return String(
                    value
                );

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


        // =========================
        // CUSTOMER
        // =========================

        function getOrderCustomer(
            order
        ) {

            if (
                order.customer &&
                typeof order.customer ===
                    "object"
            ) {

                return (
                    order.customer.fullName ||
                    order.customer.name ||
                    "Customer"
                );

            }


            return (
                order.customer ||
                order.customerName ||
                "Customer"
            );

        }


        function getBookingCustomer(
            booking
        ) {

            return (
                booking.customerName ||
                booking.customer?.name ||
                booking.customer?.fullName ||
                booking.name ||
                "Customer"
            );

        }


        // =========================
        // OWNER ORDER AMOUNT
        // =========================

        function getOrderAmount(
            order
        ) {

            /*
                Use a provider-specific total first
                when backend data provides one.
            */

            if (
                order.providerTotal != null
            ) {

                return Number(
                    order.providerTotal
                ) || 0;

            }


            const ownerId =
                getRecordOwnerId(
                    order
                );


            if (
                ownerId != null
            ) {

                return Number(
                    order.subtotal ??
                    order.total ??
                    0
                ) || 0;

            }


            /*
                Multi-provider cart compatibility.

                If items contain provider IDs,
                calculate only this provider's items.
            */

            if (
                Array.isArray(
                    order.items
                )
            ) {

                const ownedItems =
                    order.items.filter(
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


                if (
                    ownedItems.length > 0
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


            /*
                Legacy single-provider prototype.
                subtotal excludes delivery when available.
            */

            return Number(
                order.subtotal ??
                order.total ??
                0
            ) || 0;

        }


        // =========================
        // BOOKING AMOUNT
        // =========================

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
        // FINANCIAL STATUS
        // =========================

        function getOrderFinancialStatus(
            order
        ) {

            const status =
                String(
                    order.status ||
                    "Pending"
                );


            if (
                status ===
                "Cancelled"
            ) {

                return "Cancelled";

            }


            if (
                status ===
                "Delivered"
            ) {

                return "Completed";

            }


            return "Pending";

        }


        function getBookingFinancialStatus(
            booking
        ) {

            const status =
                String(
                    booking.status ||
                    "Pending"
                );


            if (
                status ===
                "Cancelled"
            ) {

                return "Cancelled";

            }


            if (
                status ===
                "Completed"
            ) {

                return "Completed";

            }


            return "Pending";

        }


        // =========================
        // BUILD TRANSACTIONS
        // =========================

        function getTransactions() {

            const orders =
                readArray(
                    "shopOrders"
                );


            const bookings =
                readArray(
                    "customerBookings"
                );


            const orderCollectionHasOwners =
                orders.some(
                    hasOwnershipMetadata
                );


            const bookingCollectionHasOwners =
                bookings.some(
                    hasOwnershipMetadata
                );


            const orderTransactions =
                orders
                    .filter(
                        order =>
                            belongsToOwner(
                                order,
                                orderCollectionHasOwners
                            )
                    )
                    .map(
                        function (order) {

                            const id =
                                order.id ||
                                order.orderNumber ||
                                "Order";


                            return {

                                id:
                                    id,

                                type:
                                    "Order",

                                customer:
                                    getOrderCustomer(
                                        order
                                    ),

                                date:
                                    order.createdAt ||
                                    order.date ||
                                    "",

                                displayStatus:
                                    order.status ||
                                    "Pending",

                                financialStatus:
                                    getOrderFinancialStatus(
                                        order
                                    ),

                                amount:
                                    getOrderAmount(
                                        order
                                    ),

                                link:
                                    "shopowner-order-details.html?id=" +
                                    encodeURIComponent(
                                        id
                                    )

                            };

                        }
                    );


            const bookingTransactions =
                bookings
                    .filter(
                        booking =>
                            belongsToOwner(
                                booking,
                                bookingCollectionHasOwners
                            )
                    )
                    .map(
                        function (
                            booking
                        ) {

                            const id =
                                booking.id ||
                                booking.bookingId ||
                                booking.bookingNumber ||
                                "Booking";


                            return {

                                id:
                                    id,

                                type:
                                    "Booking",

                                customer:
                                    getBookingCustomer(
                                        booking
                                    ),

                                date:
                                    booking.createdAt ||
                                    booking.bookingDate ||
                                    booking.date ||
                                    "",

                                displayStatus:
                                    booking.status ||
                                    "Pending",

                                financialStatus:
                                    getBookingFinancialStatus(
                                        booking
                                    ),

                                amount:
                                    getBookingAmount(
                                        booking
                                    ),

                                link:
                                    "shopowner-booking-details.html?id=" +
                                    encodeURIComponent(
                                        id
                                    )

                            };

                        }
                    );


            return [
                ...orderTransactions,
                ...bookingTransactions
            ];

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            transactions
        ) {

            const active =
                transactions.filter(
                    transaction =>
                        transaction
                            .financialStatus !==
                        "Cancelled"
                );


            const completed =
                active.filter(
                    transaction =>
                        transaction
                            .financialStatus ===
                        "Completed"
                );


            const pending =
                active.filter(
                    transaction =>
                        transaction
                            .financialStatus ===
                        "Pending"
                );


            const totalRevenue =
                active.reduce(
                    (
                        total,
                        transaction
                    ) =>
                        total +
                        transaction.amount,
                    0
                );


            const completedRevenue =
                completed.reduce(
                    (
                        total,
                        transaction
                    ) =>
                        total +
                        transaction.amount,
                    0
                );


            const pendingRevenue =
                pending.reduce(
                    (
                        total,
                        transaction
                    ) =>
                        total +
                        transaction.amount,
                    0
                );


            document.getElementById(
                "totalRevenue"
            ).textContent =
                money(
                    totalRevenue
                );


            document.getElementById(
                "completedRevenue"
            ).textContent =
                money(
                    completedRevenue
                );


            document.getElementById(
                "pendingRevenue"
            ).textContent =
                money(
                    pendingRevenue
                );


            document.getElementById(
                "transactionCount"
            ).textContent =
                active.length;


            // Orders

            const orders =
                active.filter(
                    transaction =>
                        transaction.type ===
                        "Order"
                );


            const orderRevenue =
                orders.reduce(
                    (
                        total,
                        transaction
                    ) =>
                        total +
                        transaction.amount,
                    0
                );


            document.getElementById(
                "orderRevenue"
            ).textContent =
                money(
                    orderRevenue
                );


            document.getElementById(
                "orderCount"
            ).textContent =
                orders.length +
                (
                    orders.length === 1
                        ? " order"
                        : " orders"
                );


            // Bookings

            const bookings =
                active.filter(
                    transaction =>
                        transaction.type ===
                        "Booking"
                );


            const bookingRevenue =
                bookings.reduce(
                    (
                        total,
                        transaction
                    ) =>
                        total +
                        transaction.amount,
                    0
                );


            document.getElementById(
                "bookingRevenue"
            ).textContent =
                money(
                    bookingRevenue
                );


            document.getElementById(
                "bookingCount"
            ).textContent =
                bookings.length +
                (
                    bookings.length === 1
                        ? " booking"
                        : " bookings"
                );

        }


        // =========================
        // STATUS CLASS
        // =========================

        function statusClass(
            status
        ) {

            if (
                status ===
                "Completed"
            ) {

                return "status-completed";

            }


            if (
                status ===
                "Cancelled"
            ) {

                return "status-cancelled";

            }


            return "status-pending";

        }


        // =========================
        // RENDER
        // =========================

        function renderTransactions() {

            const transactions =
                getTransactions();


            updateStats(
                transactions
            );


            const query =
                transactionSearch.value
                    .trim()
                    .toLowerCase();


            const selectedType =
                typeFilter.value;


            const selectedStatus =
                statusFilter.value;


            const filtered =
                transactions
                    .filter(
                        function (
                            transaction
                        ) {

                            const searchable =
                                (
                                    transaction.id +
                                    " " +
                                    transaction.customer
                                ).toLowerCase();


                            const matchesSearch =
                                !query ||
                                searchable.includes(
                                    query
                                );


                            const matchesType =
                                selectedType ===
                                    "all" ||
                                transaction.type ===
                                    selectedType;


                            const matchesStatus =
                                selectedStatus ===
                                    "all" ||
                                transaction
                                    .financialStatus ===
                                    selectedStatus;


                            return (
                                matchesSearch &&
                                matchesType &&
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
                                b.date ||
                                0
                            ) -
                            new Date(
                                a.date ||
                                0
                            )
                    );


            transactionsTable.innerHTML =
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
                function (
                    transaction
                ) {

                    const row =
                        document.createElement(
                            "tr"
                        );


                    // Reference

                    const referenceCell =
                        document.createElement(
                            "td"
                        );


                    referenceCell.className =
                        "reference";


                    referenceCell.textContent =
                        transaction.id;


                    // Type

                    const typeCell =
                        document.createElement(
                            "td"
                        );


                    const typeBadge =
                        document.createElement(
                            "span"
                        );


                    typeBadge.className =
                        "type-badge";


                    typeBadge.textContent =
                        transaction.type;


                    typeCell.appendChild(
                        typeBadge
                    );


                    // Customer

                    const customerCell =
                        document.createElement(
                            "td"
                        );


                    customerCell.textContent =
                        transaction.customer;


                    // Date

                    const dateCell =
                        document.createElement(
                            "td"
                        );


                    dateCell.textContent =
                        formatDate(
                            transaction.date
                        );


                    // Status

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
                            transaction
                                .financialStatus
                        );


                    badge.textContent =
                        transaction.displayStatus;


                    statusCell.appendChild(
                        badge
                    );


                    // Amount

                    const amountCell =
                        document.createElement(
                            "td"
                        );


                    amountCell.className =
                        "amount";


                    amountCell.textContent =
                        money(
                            transaction.amount
                        );


                    // Action

                    const actionCell =
                        document.createElement(
                            "td"
                        );


                    const link =
                        document.createElement(
                            "a"
                        );


                    link.className =
                        "view-btn";


                    link.href =
                        transaction.link;


                    link.textContent =
                        "View";


                    actionCell.appendChild(
                        link
                    );


                    row.appendChild(
                        referenceCell
                    );


                    row.appendChild(
                        typeCell
                    );


                    row.appendChild(
                        customerCell
                    );


                    row.appendChild(
                        dateCell
                    );


                    row.appendChild(
                        statusCell
                    );


                    row.appendChild(
                        amountCell
                    );


                    row.appendChild(
                        actionCell
                    );


                    transactionsTable.appendChild(
                        row
                    );

                }
            );

        }


        // =========================
        // FILTERS
        // =========================

        transactionSearch.addEventListener(
            "input",
            renderTransactions
        );


        typeFilter.addEventListener(
            "change",
            renderTransactions
        );


        statusFilter.addEventListener(
            "change",
            renderTransactions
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

        renderTransactions();

    }
);