document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const customersTableBody =
        document.getElementById("customersTableBody");

    const emptyState =
        document.getElementById("emptyState");

    const customerSearch =
        document.getElementById("customerSearch");

    const typeFilter =
        document.getElementById("typeFilter");

    const sortFilter =
        document.getElementById("sortFilter");


    const defaultCustomers = [

        {
            id: 6001,

            name: "Sarah Ahmad",

            email: "sarah@email.com",

            phone: "0790000001",

            orders: 5,

            bookings: 2,

            totalSpent: 235,

            joinedAt: "2026-08-12",

            type: "VIP"
        },

        {
            id: 6002,

            name: "Omar Ali",

            email: "omar@email.com",

            phone: "0790000002",

            orders: 3,

            bookings: 1,

            totalSpent: 125,

            joinedAt: "2026-09-01",

            type: "Returning"
        },

        {
            id: 6003,

            name: "Lina Mohammad",

            email: "lina@email.com",

            phone: "0790000003",

            orders: 1,

            bookings: 0,

            totalSpent: 45,

            joinedAt: "2026-10-04",

            type: "New"
        },

        {
            id: 6004,

            name: "Noor Khaled",

            email: "noor@email.com",

            phone: "0790000004",

            orders: 2,

            bookings: 2,

            totalSpent: 190,

            joinedAt: "2026-09-18",

            type: "Returning"
        },

        {
            id: 6005,

            name: "Ahmad Sami",

            email: "ahmad@email.com",

            phone: "0790000005",

            orders: 1,

            bookings: 1,

            totalSpent: 85,

            joinedAt: "2026-10-10",

            type: "New"
        },

        {
            id: 6006,

            name: "Rana Hani",

            email: "rana@email.com",

            phone: "0790000006",

            orders: 7,

            bookings: 3,

            totalSpent: 410,

            joinedAt: "2026-06-25",

            type: "VIP"
        }

    ];


    function getCustomers() {

        const stored =
            localStorage.getItem(
                "shopOwnerCustomers"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerCustomers",
                JSON.stringify(
                    defaultCustomers
                )
            );


            return defaultCustomers;

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let customers =
        getCustomers();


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


    function getInitials(name) {

        if (!name) {
            return "?";
        }


        return name
            .split(" ")
            .slice(0, 2)
            .map(
                function (part) {
                    return part.charAt(0);
                }
            )
            .join("")
            .toUpperCase();

    }


    function getTypeClass(type) {

        return (
            "type-" +
            String(type)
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
                                    ${safeHtml(customer.name)}
                                </strong>

                                <span>
                                    Customer #${customer.id}
                                </span>

                            </div>

                        </div>

                    </td>


                    <td>

                        <div class="contact-cell">

                            <span>
                                <i class="fa-regular fa-envelope"></i>
                                ${safeHtml(customer.email)}
                            </span>

                            <span>
                                <i class="fa-solid fa-phone"></i>
                                ${safeHtml(customer.phone)}
                            </span>

                        </div>

                    </td>


                    <td>
                        ${customer.orders}
                    </td>


                    <td>
                        ${customer.bookings}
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

                        <div class="actions">

                            <a
                                class="action-btn"
                                href="shopowner-customer-details.html?id=${customer.id}"
                                title="View Customer"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>

                            <button
                                type="button"
                                class="action-btn message-btn"
                                data-id="${customer.id}"
                                title="Message Customer"
                            >
                                <i class="fa-regular fa-message"></i>
                            </button>

                        </div>

                    </td>

                `;


                customersTableBody.appendChild(
                    row
                );

            }
        );


        attachMessageButtons();

    }


    function attachMessageButtons() {

        document
            .querySelectorAll(
                ".message-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const customerId =
                                Number(
                                    this.dataset.id
                                );


                            window.location.href =
                                `shopowner-messages.html?customer=${customerId}`;

                        }
                    );

                }
            );

    }


    function filterCustomers() {

        const search =
            customerSearch
                .value
                .trim()
                .toLowerCase();


        const selectedType =
            typeFilter.value;


        let filtered =
            customers.filter(
                function (customer) {

                    const matchesSearch =

                        customer.name
                            .toLowerCase()
                            .includes(search)

                        ||

                        customer.email
                            .toLowerCase()
                            .includes(search)

                        ||

                        customer.phone
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            customer.id
                        ).includes(search);


                    const matchesType =

                        selectedType ===
                        "All"

                        ||

                        customer.type ===
                        selectedType;


                    return (
                        matchesSearch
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

            case "OrdersHigh":

                sorted.sort(
                    function (a, b) {

                        return (
                            b.orders -
                            a.orders
                        );

                    }
                );

                break;


            case "SpentHigh":

                sorted.sort(
                    function (a, b) {

                        return (
                            b.totalSpent -
                            a.totalSpent
                        );

                    }
                );

                break;


            case "Name":

                sorted.sort(
                    function (a, b) {

                        return a.name.localeCompare(
                            b.name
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
            "returningCustomers"
        ).textContent =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "Returning"
                    );

                }
            ).length;


        document.getElementById(
            "vipCustomers"
        ).textContent =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "VIP"
                    );

                }
            ).length;

    }


    customerSearch.addEventListener(
        "input",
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
                JSON.parse(
                    stored
                );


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

    updateStatistics();

    filterCustomers();

});