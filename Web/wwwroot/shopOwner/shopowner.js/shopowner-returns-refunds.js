document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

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


    // Real requests from the server; a shop without requests sees the empty state.
    function getRequests() {
        try {
            const list = JSON.parse(localStorage.getItem("shopOwnerReturnsRefunds") || "[]");
            return Array.isArray(list) ? list : [];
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

        return `JOD ${Number(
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
                            #${safeHtml(request.id)}
                        </span>
                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${safeHtml(request.customerName)}
                            </strong>

                            <span>
                                ${safeHtml(request.phone || "-")}
                            </span>

                        </div>

                    </td>


                    <td>
                        #${safeHtml(request.orderId || "-")}
                    </td>


                    <td>
                        ${safeHtml(request.product || "-")}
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
                            data-id="${safeHtml(request.id)}"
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
                                this.dataset.id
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

                        String(request.customerName || "").toLowerCase()
                            .includes(search)

                        ||

                        String(
                            request.orderId
                        ).includes(search)

                        ||

                        String(request.product || "").toLowerCase()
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
                        String(item.id) ===
                        String(id)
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
                                String(item.id) ===
                                String(selectedRequestId)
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