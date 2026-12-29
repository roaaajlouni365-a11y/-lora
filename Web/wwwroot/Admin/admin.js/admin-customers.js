document.addEventListener("DOMContentLoaded", function () {

    const customersTableBody =
        document.getElementById(
            "customersTableBody"
        );

    const customerSearch =
        document.getElementById(
            "customerSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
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

    const statusReason =
        document.getElementById(
            "statusReason"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedCustomerId =
        null;


    const defaultCustomers = [
        {
            id: 5001,
            name: "Sarah Ahmad",
            email: "sarah@email.com",
            phone: "0790000001",
            orders: 5,
            bookings: 2,
            totalSpent: 235,
            joinedAt: "2026-08-12",
            type: "VIP",
            status: "Active",
            location: "Amman",
            statusReason: ""
        },

        {
            id: 5002,
            name: "Omar Ali",
            email: "omar@email.com",
            phone: "0790000002",
            orders: 3,
            bookings: 1,
            totalSpent: 125,
            joinedAt: "2026-09-01",
            type: "Regular",
            status: "Active",
            location: "Irbid",
            statusReason: ""
        },

        {
            id: 5003,
            name: "Lina Mohammad",
            email: "lina@email.com",
            phone: "0790000003",
            orders: 1,
            bookings: 0,
            totalSpent: 45,
            joinedAt: "2026-10-04",
            type: "New",
            status: "Active",
            location: "Zarqa",
            statusReason: ""
        },

        {
            id: 5004,
            name: "Noor Khaled",
            email: "noor@email.com",
            phone: "0790000004",
            orders: 2,
            bookings: 2,
            totalSpent: 190,
            joinedAt: "2026-09-18",
            type: "Regular",
            status: "Suspended",
            location: "Amman",
            statusReason: "Account review required."
        },

        {
            id: 5005,
            name: "Ahmad Sami",
            email: "ahmad@email.com",
            phone: "0790000005",
            orders: 1,
            bookings: 1,
            totalSpent: 85,
            joinedAt: "2026-10-10",
            type: "New",
            status: "Active",
            location: "Salt",
            statusReason: ""
        },

        {
            id: 5006,
            name: "Rana Hani",
            email: "rana@email.com",
            phone: "0790000006",
            orders: 7,
            bookings: 3,
            totalSpent: 410,
            joinedAt: "2026-06-25",
            type: "VIP",
            status: "Blocked",
            location: "Amman",
            statusReason: "Multiple suspicious transactions."
        }
    ];


    function getCustomers() {
        const monthAgo = Date.now() - 30 * 864e5;
        return EventBoxMarketplace.customers().map(customer => ({ ...customer, type: Date.parse(customer.joinedAt) > monthAgo ? "New" : customer.type }));
    }


    let customers =
        getCustomers();


    function saveCustomers() {

        localStorage.setItem(
            "adminCustomers",
            JSON.stringify(
                customers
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


        const date =
            new Date(
                String(value).length > 10 ? value : `${value}T00:00:00`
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


    function getInitials(name) {

        return String(
            name || "?"
        )
            .split(" ")
            .slice(0, 2)
            .map(
                function (part) {

                    return part
                        .charAt(0)
                        .toUpperCase();

                }
            )
            .join("");

    }


    function getTypeClass(type) {

        return (
            "type-" +
            String(type)
                .toLowerCase()
                .replaceAll(" ", "-")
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


    function renderCustomers(
        data = customers
    ) {

        customersTableBody.innerHTML =
            "";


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
            function (customer) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <div class="customer-cell">

                            <div class="customer-avatar">
                                ${getInitials(customer.name)}
                            </div>

                            <div>

                                <strong>
                                    ${escapeHtml(customer.name)}
                                </strong>

                                <span>
                                    #${customer.id}
                                </span>

                            </div>

                        </div>

                    </td>


                    <td>

                        <div class="contact-cell">

                            <span>
                                <i class="fa-regular fa-envelope"></i>
                                ${escapeHtml(customer.email)}
                            </span>

                            <span>
                                <i class="fa-solid fa-phone"></i>
                                ${escapeHtml(customer.phone)}
                            </span>

                        </div>

                    </td>


                    <td>
                        ${customer.orders || 0}
                    </td>


                    <td>
                        ${customer.bookings || 0}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(customer.totalSpent)}
                        </strong>
                    </td>


                    <td>
                        ${formatDate(customer.joinedAt)}
                    </td>


                    <td>

                        <span
                            class="type-badge ${getTypeClass(customer.type)}"
                        >
                            ${customer.type}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(customer.status)}"
                        >
                            ${customer.status}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-customer-details.html?id=${customer.id}"
                                class="action-btn"
                                title="View Customer"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            <button
                                type="button"
                                class="action-btn status-action status-btn"
                                data-id="${customer.id}"
                                title="Update Status"
                            >
                                <i class="fa-solid fa-user-gear"></i>
                            </button>

                        </div>

                    </td>

                `;


                customersTableBody.appendChild(
                    row
                );

            }
        );


        attachStatusButtons();

    }


    function attachStatusButtons() {

        document
            .querySelectorAll(
                ".status-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(this.dataset.id);

                        }
                    );

                }
            );

    }


    function openStatusModal(id) {

        const customer =
            customers.find(
                function (item) {

                    return (
                        String(item.id) === String(id)
                    );

                }
            );


        if (!customer) {
            return;
        }


        selectedCustomerId =
            customer.id;


        document.getElementById(
            "statusCustomerName"
        ).textContent =
            customer.name;


        // A status that is no longer offered (a deleted account) is still shown as it is.
        newStatus.querySelector("option[data-current]")?.remove();

        if (![...newStatus.options].some(option => option.value === customer.status)) {
            const current = new Option(customer.status, customer.status);
            current.dataset.current = "";
            newStatus.append(current);
        }

        newStatus.value =
            customer.status;


        statusReason.value =
            customer.statusReason || "";


        statusModal.classList.add(
            "show"
        );

    }


    function closeStatusModal() {

        selectedCustomerId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveCustomerStatus(){
        if(selectedCustomerId==null)return;
        try{EventBoxMarketplace.setCustomerStatus(selectedCustomerId,newStatus.value,statusReason.value.trim());customers=getCustomers();updateStatistics();filterCustomers();closeStatusModal();showToast('Customer status updated successfully.');}catch(error){showToast(error.message);}
    }


    function filterCustomers() {

        const search =
            customerSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedType =
            typeFilter.value;


        let filtered =
            customers.filter(
                function (customer) {

                    const matchesSearch =

                        String(customer.name)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(customer.email)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(customer.phone)
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(customer.id)
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        customer.status ===
                        selectedStatus;


                    const matchesType =

                        selectedType ===
                        "All"

                        ||

                        customer.type ===
                        selectedType;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesType
                    );

                }
            );


        filtered =
            sortCustomers(
                filtered
            );


        renderCustomers(
            filtered
        );

    }


    function sortCustomers(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Orders":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(b.orders || 0)
                            -
                            Number(a.orders || 0)
                        );

                    }
                );

                break;


            case "Spent":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(b.totalSpent || 0)
                            -
                            Number(a.totalSpent || 0)
                        );

                    }
                );

                break;


            case "Name":

                sorted.sort(
                    function (a, b) {

                        return String(
                            a.name
                        ).localeCompare(
                            String(b.name)
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(
                                b.joinedAt
                            )
                            -
                            new Date(
                                a.joinedAt
                            )
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalCustomers"
        ).textContent =
            customers.length;


        document.getElementById(
            "newCustomers"
        ).textContent =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "New"
                    );

                }
            ).length;


        document.getElementById(
            "activeCustomers"
        ).textContent =
            customers.filter(
                function (customer) {

                    return (
                        customer.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "suspendedCustomers"
        ).textContent =
            customers.filter(
                function (customer) {

                    return (
                        customer.status ===
                        "Suspended"
                    );

                }
            ).length;

    }


    function escapeHtml(text) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(text || "");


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

            } else if (currentUser) {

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


    customerSearch.addEventListener(
        "input",
        filterCustomers
    );


    statusFilter.addEventListener(
        "change",
        filterCustomers
    );


    typeFilter.addEventListener(
        "change",
        filterCustomers
    );


    sortFilter.addEventListener(
        "change",
        filterCustomers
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
            saveCustomerStatus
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


    function refreshCustomers(){try{customers=getCustomers();updateStatistics();filterCustomers();}catch(error){showToast(error.message);}}
    window.addEventListener('eventbox:data-changed',refreshCustomers);window.addEventListener('storage',refreshCustomers);window.addEventListener('focus',refreshCustomers);
    loadAdminInfo();

    updateStatistics();

    filterCustomers();

});
