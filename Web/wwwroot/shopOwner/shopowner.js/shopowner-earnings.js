document.addEventListener("DOMContentLoaded", function () {

    const availableBalance =
        document.getElementById("availableBalance");

    const totalEarnings =
        document.getElementById("totalEarnings");

    const monthlyEarnings =
        document.getElementById("monthlyEarnings");

    const pendingEarnings =
        document.getElementById("pendingEarnings");

    const withdrawBalance =
        document.getElementById("withdrawBalance");

    const modalAvailableBalance =
        document.getElementById("modalAvailableBalance");

    const earningsChart =
        document.getElementById("earningsChart");

    const yearFilter =
        document.getElementById("yearFilter");

    const transactionsTable =
        document.getElementById("transactionsTable");

    const emptyState =
        document.getElementById("emptyState");

    const transactionSearch =
        document.getElementById("transactionSearch");

    const transactionFilter =
        document.getElementById("transactionFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const withdrawModal =
        document.getElementById("withdrawModal");

    const withdrawAmount =
        document.getElementById("withdrawAmount");

    const paymentMethod =
        document.getElementById("paymentMethod");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    const defaultTransactions = [

        {
            id: 5001,
            type: "Order",
            reference: "#1001",
            source: "Birthday Gift Box",
            date: "2026-10-03",
            amount: 55,
            status: "Completed"
        },

        {
            id: 5002,
            type: "Booking",
            reference: "#2001",
            source: "Event Photography",
            date: "2026-10-05",
            amount: 70,
            status: "Completed"
        },

        {
            id: 5003,
            type: "Order",
            reference: "#1002",
            source: "Flower Bouquet",
            date: "2026-10-07",
            amount: 25,
            status: "Completed"
        },

        {
            id: 5004,
            type: "Booking",
            reference: "#2002",
            source: "Birthday Decoration",
            date: "2026-10-10",
            amount: 100,
            status: "Pending"
        },

        {
            id: 5005,
            type: "Order",
            reference: "#1003",
            source: "Custom Gift Box",
            date: "2026-10-11",
            amount: 45,
            status: "Completed"
        },

        {
            id: 5006,
            type: "Withdrawal",
            reference: "#W001",
            source: "Bank Transfer",
            date: "2026-09-28",
            amount: -120,
            status: "Completed"
        }

    ];


    function getTransactions() {

        const stored =
            localStorage.getItem(
                "shopOwnerTransactions"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerTransactions",
                JSON.stringify(
                    defaultTransactions
                )
            );


            return defaultTransactions;

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let transactions =
        getTransactions();


    function saveTransactions() {

        localStorage.setItem(
            "shopOwnerTransactions",
            JSON.stringify(
                transactions
            )
        );

    }


    function formatMoney(value) {

        return `JOD ${Math.abs(
            Number(value || 0)
        ).toFixed(2)}`;

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function calculateEarnings() {

        const completedIncome =
            transactions
                .filter(
                    function (item) {

                        return (
                            item.status === "Completed"
                            &&
                            item.amount > 0
                        );

                    }
                )
                .reduce(
                    function (total, item) {

                        return (
                            total +
                            Number(item.amount)
                        );

                    },
                    0
                );


        const withdrawals =
            transactions
                .filter(
                    function (item) {

                        return (
                            item.type === "Withdrawal"
                            &&
                            item.status === "Completed"
                        );

                    }
                )
                .reduce(
                    function (total, item) {

                        return (
                            total +
                            Math.abs(
                                Number(item.amount)
                            )
                        );

                    },
                    0
                );


        const pending =
            transactions
                .filter(
                    function (item) {

                        return (
                            item.status === "Pending"
                            &&
                            item.amount > 0
                        );

                    }
                )
                .reduce(
                    function (total, item) {

                        return (
                            total +
                            Number(item.amount)
                        );

                    },
                    0
                );


        const now =
            new Date();


        const currentMonth =
            now.getMonth();


        const currentYear =
            now.getFullYear();


        const monthTotal =
            transactions
                .filter(
                    function (item) {

                        if (
                            item.amount <= 0
                            ||
                            item.status !== "Completed"
                        ) {

                            return false;

                        }


                        const date =
                            new Date(
                                `${item.date}T00:00:00`
                            );


                        return (
                            date.getMonth() ===
                            currentMonth
                            &&
                            date.getFullYear() ===
                            currentYear
                        );

                    }
                )
                .reduce(
                    function (total, item) {

                        return (
                            total +
                            Number(item.amount)
                        );

                    },
                    0
                );


        const available =
            Math.max(
                completedIncome -
                withdrawals,
                0
            );


        totalEarnings.textContent =
            formatMoney(
                completedIncome
            );


        monthlyEarnings.textContent =
            formatMoney(
                monthTotal
            );


        pendingEarnings.textContent =
            formatMoney(
                pending
            );


        availableBalance.textContent =
            formatMoney(
                available
            );


        withdrawBalance.textContent =
            formatMoney(
                available
            );


        modalAvailableBalance.textContent =
            formatMoney(
                available
            );


        return available;

    }


    function getTransactionIcon(type) {

        switch (type) {

            case "Order":
                return "fa-solid fa-cart-shopping";

            case "Booking":
                return "fa-solid fa-calendar-check";

            case "Withdrawal":
                return "fa-solid fa-money-bill-transfer";

            default:
                return "fa-solid fa-wallet";

        }

    }


    function renderTransactions(
        data = transactions
    ) {

        transactionsTable.innerHTML = "";


        if (data.length === 0) {

            document.querySelector(
                ".table-wrapper"
            ).style.display = "none";


            emptyState.style.display =
                "block";


            return;

        }


        document.querySelector(
            ".table-wrapper"
        ).style.display = "block";


        emptyState.style.display =
            "none";


        data
            .slice()
            .sort(
                function (a, b) {

                    return new Date(
                        b.date
                    ) - new Date(
                        a.date
                    );

                }
            )
            .forEach(
                function (transaction) {

                    const row =
                        document.createElement("tr");


                    const amountClass =
                        transaction.amount >= 0
                            ? "amount-positive"
                            : "amount-negative";


                    const amountPrefix =
                        transaction.amount >= 0
                            ? "+"
                            : "-";


                    row.innerHTML = `

                        <td>

                            <div class="transaction-info">

                                <div class="transaction-icon">

                                    <i class="${getTransactionIcon(transaction.type)}"></i>

                                </div>

                                <div>

                                    <strong>
                                        ${transaction.type}
                                    </strong>

                                    <span>
                                        ${transaction.reference}
                                    </span>

                                </div>

                            </div>

                        </td>


                        <td>
                            ${transaction.source}
                        </td>


                        <td>
                            ${formatDate(transaction.date)}
                        </td>


                        <td class="${amountClass}">
                            ${amountPrefix}${formatMoney(transaction.amount)}
                        </td>


                        <td>

                            <span
                                class="status-badge status-${transaction.status.toLowerCase()}"
                            >
                                ${transaction.status}
                            </span>

                        </td>

                    `;


                    transactionsTable.appendChild(
                        row
                    );

                }
            );

    }


    function filterTransactions() {

        const search =
            transactionSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            transactionFilter.value;


        const status =
            statusFilter.value;


        const filtered =
            transactions.filter(
                function (item) {

                    const matchesSearch =

                        item.reference
                            .toLowerCase()
                            .includes(search)

                        ||

                        item.source
                            .toLowerCase()
                            .includes(search)

                        ||

                        item.type
                            .toLowerCase()
                            .includes(search);


                    const matchesType =
                        type === "All"
                        ||
                        item.type === type;


                    const matchesStatus =
                        status === "All"
                        ||
                        item.status === status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        renderTransactions(
            filtered
        );

    }


    function loadYearFilter() {

        const years =
            [
                ...new Set(
                    transactions.map(
                        function (item) {

                            return new Date(
                                `${item.date}T00:00:00`
                            ).getFullYear();

                        }
                    )
                )
            ];


        const currentYear =
            new Date().getFullYear();


        if (
            !years.includes(
                currentYear
            )
        ) {

            years.push(
                currentYear
            );

        }


        years.sort(
            function (a, b) {
                return b - a;
            }
        );


        yearFilter.innerHTML = "";


        years.forEach(
            function (year) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    year;


                option.textContent =
                    year;


                if (
                    year === currentYear
                ) {

                    option.selected =
                        true;

                }


                yearFilter.appendChild(
                    option
                );

            }
        );

    }


    function renderChart() {

        earningsChart.innerHTML = "";


        const selectedYear =
            Number(
                yearFilter.value
            );


        const monthNames = [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec"
        ];


        const monthlyValues =
            new Array(12).fill(0);


        transactions.forEach(
            function (item) {

                if (
                    item.amount <= 0
                    ||
                    item.status !== "Completed"
                ) {

                    return;

                }


                const date =
                    new Date(
                        `${item.date}T00:00:00`
                    );


                if (
                    date.getFullYear() !==
                    selectedYear
                ) {

                    return;

                }


                monthlyValues[
                    date.getMonth()
                ] += Number(
                    item.amount
                );

            }
        );


        const maximum =
            Math.max(
                ...monthlyValues,
                1
            );


        monthlyValues.forEach(
            function (value, index) {

                const column =
                    document.createElement(
                        "div"
                    );


                column.className =
                    "chart-column";


                const height =
                    value === 0
                        ? 2
                        : Math.max(
                            8,
                            value / maximum * 100
                        );


                column.innerHTML = `

                    <div class="chart-value">
                        ${value > 0 ? `JOD ${value.toFixed(0)}` : ""}
                    </div>

                    <div class="chart-bar-wrapper">

                        <div
                            class="chart-bar"
                            style="height: ${height}%"
                        ></div>

                    </div>

                    <div class="chart-month">
                        ${monthNames[index]}
                    </div>

                `;


                earningsChart.appendChild(
                    column
                );

            }
        );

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


    document
        .getElementById(
            "withdrawBtn"
        )
        .addEventListener(
            "click",
            function () {

                const balance =
                    calculateEarnings();


                if (balance <= 0) {

                    alert(
                        "You do not have an available balance to withdraw."
                    );

                    return;

                }


                withdrawAmount.value =
                    "";


                withdrawModal.classList.add(
                    "show"
                );

            }
        );


    document
        .getElementById(
            "closeWithdrawModal"
        )
        .addEventListener(
            "click",
            function () {

                withdrawModal.classList.remove(
                    "show"
                );

            }
        );


    withdrawModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                withdrawModal
            ) {

                withdrawModal.classList.remove(
                    "show"
                );

            }

        }
    );


    document
        .getElementById(
            "confirmWithdrawBtn"
        )
        .addEventListener(
            "click",
            function () {

                const amount =
                    Number(
                        withdrawAmount.value
                    );


                const balance =
                    calculateEarnings();


                if (
                    !amount
                    ||
                    amount <= 0
                ) {

                    alert(
                        "Please enter a valid withdrawal amount."
                    );

                    return;

                }


                if (
                    amount > balance
                ) {

                    alert(
                        "Withdrawal amount cannot exceed your available balance."
                    );

                    return;

                }


                const withdrawal = {

                    id: Date.now(),

                    type: "Withdrawal",

                    reference:
                        `#W${Date.now().toString().slice(-5)}`,

                    source:
                        paymentMethod.value,

                    date:
                        new Date()
                            .toISOString()
                            .split("T")[0],

                    amount:
                        -amount,

                    status:
                        "Pending"

                };


                transactions.push(
                    withdrawal
                );


                saveTransactions();


                withdrawModal.classList.remove(
                    "show"
                );


                loadYearFilter();

                renderChart();

                renderTransactions();

                calculateEarnings();


                showToast(
                    "Withdrawal request submitted successfully."
                );

            }
        );


    transactionSearch.addEventListener(
        "input",
        filterTransactions
    );


    transactionFilter.addEventListener(
        "change",
        filterTransactions
    );


    statusFilter.addEventListener(
        "change",
        filterTransactions
    );


    yearFilter.addEventListener(
        "change",
        renderChart
    );


    function loadOwnerInfo() {

        const stored =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (!stored) {
            return;
        }


        try {

            const currentUser =
                JSON.parse(stored);


            document.getElementById(
                "ownerName"
            ).textContent =
                currentUser.name
                ||
                currentUser.businessName
                ||
                "Shop Owner";

        } catch (error) {

            console.log(
                "Could not load current user."
            );

        }

    }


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
                    "shopowner-login.html";

            }
        );


    loadOwnerInfo();

    loadYearFilter();

    renderChart();

    renderTransactions();

    calculateEarnings();

});