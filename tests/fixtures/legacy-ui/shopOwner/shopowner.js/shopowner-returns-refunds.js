document.addEventListener("DOMContentLoaded", function () {

    const returnsTableBody =
        document.getElementById("returnsTableBody");

    const emptyState =
        document.getElementById("emptyState");

    const returnSearch =
        document.getElementById("returnSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const typeFilter =
        document.getElementById("typeFilter");

    const detailsModal =
        document.getElementById("detailsModal");

    const requestStatus =
        document.getElementById("requestStatus");

    const shopNote =
        document.getElementById("shopNote");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let selectedRequestId = null;


    const defaultRequests = [
        {
            id: 4001,

            customerName: "Sarah Ahmad",
            phone: "0790000001",

            orderId: 1001,

            product: "Birthday Gift Box",

            type: "Return",

            amount: 35,

            reason: "The product arrived damaged and I would like to return it.",

            date: "2026-10-09",

            status: "Pending",

            shopNote: ""
        },

        {
            id: 4002,

            customerName: "Omar Ali",
            phone: "0790000002",

            orderId: 1002,

            product: "Flower Bouquet",

            type: "Refund",

            amount: 25,

            reason: "The order was cancelled before delivery.",

            date: "2026-10-10",

            status: "Approved",

            shopNote: "Refund approved after reviewing the order."
        },

        {
            id: 4003,

            customerName: "Lina Mohammad",
            phone: "0790000003",

            orderId: 1003,

            product: "Custom Gift Box",

            type: "Refund",

            amount: 45,

            reason: "The item did not match the requested customization.",

            date: "2026-10-11",

            status: "Refunded",

            shopNote: "Customer refund completed."
        },

        {
            id: 4004,

            customerName: "Noor Khaled",
            phone: "0790000004",

            orderId: 1004,

            product: "Chocolate Box",

            type: "Return",

            amount: 20,

            reason: "Customer changed their mind after delivery.",

            date: "2026-10-12",

            status: "Rejected",

            shopNote: "Return policy does not cover change of mind after opening."
        }
    ];


    function getRequests() {

        const stored =
            localStorage.getItem(
                "shopOwnerReturnsRefunds"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerReturnsRefunds",
                JSON.stringify(defaultRequests)
            );


            return defaultRequests;

        }


        try {

            return JSON.parse(stored);

        } catch (error) {

            return [];

        }

    }


    let requests =
        getRequests();


    function saveRequests() {

        localStorage.setItem(
            "shopOwnerReturnsRefunds",
            JSON.stringify(requests)
        );

    }


    function formatMoney(value) {

        return `JD ${Number(
            value || 0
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


    function getStatusClass(status) {

        return (
            "status-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getTypeClass(type) {

        return (
            "type-" +
            String(type)
                .toLowerCase()
        );

    }


    function renderRequests(
        data = requests
    ) {

        returnsTableBody.innerHTML = "";


        if (data.length === 0) {

            document.querySelector(
                ".table-wrapper"
            ).style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        document.querySelector(
            ".table-wrapper"
        ).style.display =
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
                        <span class="request-number">
                            #${request.id}
                        </span>
                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${request.customerName}
                            </strong>

                            <span>
                                ${request.phone || "-"}
                            </span>

                        </div>

                    </td>


                    <td>
                        #${request.orderId}
                    </td>


                    <td>
                        ${request.product}
                    </td>


                    <td>

                        <span
                            class="type-badge ${getTypeClass(request.type)}"
                        >
                            ${request.type}
                        </span>

                    </td>


                    <td>
                        ${formatMoney(request.amount)}
                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(request.status)}"
                        >
                            ${request.status}
                        </span>

                    </td>


                    <td>

                        <button
                            class="view-btn"
                            data-id="${request.id}"
                            title="View details"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                    </td>

                `;


                returnsTableBody.appendChild(
                    row
                );

            }
        );


        attachViewButtons();

    }


    function attachViewButtons() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openRequestDetails(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function filterRequests() {

        const search =
            returnSearch
                .value
                .trim()
                .toLowerCase();


        const status =
            statusFilter.value;


        const type =
            typeFilter.value;


        const filtered =
            requests.filter(
                function (request) {

                    const matchesSearch =

                        request.customerName
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            request.orderId
                        ).includes(search)

                        ||

                        request.product
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            request.id
                        ).includes(search);


                    const matchesStatus =

                        status === "All"

                        ||

                        request.status ===
                        status;


                    const matchesType =

                        type === "All"

                        ||

                        request.type ===
                        type;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesType
                    );

                }
            );


        renderRequests(
            filtered
        );

    }


    function openRequestDetails(id) {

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
            "modalType"
        ).textContent =
            request.type;


        document.getElementById(
            "modalCustomer"
        ).textContent =
            request.customerName;


        document.getElementById(
            "modalOrder"
        ).textContent =
            `#${request.orderId}`;


        document.getElementById(
            "modalProduct"
        ).textContent =
            request.product;


        document.getElementById(
            "modalAmount"
        ).textContent =
            formatMoney(
                request.amount
            );


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDate(
                request.date
            );


        document.getElementById(
            "modalStatus"
        ).textContent =
            request.status;


        document.getElementById(
            "modalReason"
        ).textContent =
            request.reason ||
            "No reason provided.";


        requestStatus.value =
            request.status;


        shopNote.value =
            request.shopNote || "";


        detailsModal.classList.add(
            "show"
        );

    }


    function closeModal() {

        detailsModal.classList.remove(
            "show"
        );


        selectedRequestId =
            null;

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
                function (item) {

                    return (
                        item.status ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "approvedRequests"
        ).textContent =
            requests.filter(
                function (item) {

                    return (
                        item.status ===
                        "Approved"
                    );

                }
            ).length;


        document.getElementById(
            "refundedRequests"
        ).textContent =
            requests.filter(
                function (item) {

                    return (
                        item.status ===
                        "Refunded"
                    );

                }
            ).length;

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
            "saveRequestBtn"
        )
        .addEventListener(
            "click",
            function () {

                if (
                    selectedRequestId ===
                    null
                ) {

                    return;

                }


                const index =
                    requests.findIndex(
                        function (item) {

                            return (
                                Number(item.id) ===
                                Number(
                                    selectedRequestId
                                )
                            );

                        }
                    );


                if (index === -1) {
                    return;
                }


                requests[index].status =
                    requestStatus.value;


                requests[index].shopNote =
                    shopNote.value.trim();


                saveRequests();


                updateStatistics();

                filterRequests();

                closeModal();


                showToast(
                    "Request updated successfully."
                );

            }
        );


    document
        .getElementById(
            "closeModalBtn"
        )
        .addEventListener(
            "click",
            closeModal
        );


    detailsModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                detailsModal
            ) {

                closeModal();

            }

        }
    );


    returnSearch.addEventListener(
        "input",
        filterRequests
    );


    statusFilter.addEventListener(
        "change",
        filterRequests
    );


    typeFilter.addEventListener(
        "change",
        filterRequests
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

    renderRequests();

    updateStatistics();

});