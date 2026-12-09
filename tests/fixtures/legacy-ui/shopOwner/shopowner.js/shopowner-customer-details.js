document.addEventListener("DOMContentLoaded", function () {

    const customerContainer =
        document.getElementById("customerContainer");

    const notFound =
        document.getElementById("notFound");

    const noteModal =
        document.getElementById("noteModal");

    const noteText =
        document.getElementById("noteText");

    const noteCount =
        document.getElementById("noteCount");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let currentCustomer = null;


    const defaultCustomers = [
        {
            id: 6001,
            name: "Sarah Ahmad",
            email: "sarah@email.com",
            phone: "0790000001",
            location: "Amman - Khalda",
            orders: 5,
            bookings: 2,
            totalSpent: 235,
            joinedAt: "2026-08-12",
            type: "VIP",
            notes: [
                {
                    text: "Prefers gift wrapping in soft pink colors.",
                    date: "2026-10-02"
                }
            ]
        },

        {
            id: 6002,
            name: "Omar Ali",
            email: "omar@email.com",
            phone: "0790000002",
            location: "Amman - Sweifieh",
            orders: 3,
            bookings: 1,
            totalSpent: 125,
            joinedAt: "2026-09-01",
            type: "Returning",
            notes: []
        },

        {
            id: 6003,
            name: "Lina Mohammad",
            email: "lina@email.com",
            phone: "0790000003",
            location: "Irbid",
            orders: 1,
            bookings: 0,
            totalSpent: 45,
            joinedAt: "2026-10-04",
            type: "New",
            notes: []
        },

        {
            id: 6004,
            name: "Noor Khaled",
            email: "noor@email.com",
            phone: "0790000004",
            location: "Amman - Abdoun",
            orders: 2,
            bookings: 2,
            totalSpent: 190,
            joinedAt: "2026-09-18",
            type: "Returning",
            notes: []
        },

        {
            id: 6005,
            name: "Ahmad Sami",
            email: "ahmad@email.com",
            phone: "0790000005",
            location: "Zarqa",
            orders: 1,
            bookings: 1,
            totalSpent: 85,
            joinedAt: "2026-10-10",
            type: "New",
            notes: []
        },

        {
            id: 6006,
            name: "Rana Hani",
            email: "rana@email.com",
            phone: "0790000006",
            location: "Amman",
            orders: 7,
            bookings: 3,
            totalSpent: 410,
            joinedAt: "2026-06-25",
            type: "VIP",
            notes: []
        }
    ];


    function getCustomers() {

        const stored =
            localStorage.getItem("shopOwnerCustomers");


        if (!stored) {

            localStorage.setItem(
                "shopOwnerCustomers",
                JSON.stringify(defaultCustomers)
            );

            return defaultCustomers;
        }


        try {

            const parsed =
                JSON.parse(stored);


            return parsed.map(function (customer) {

                return {
                    ...customer,

                    location:
                        customer.location || "Not provided",

                    notes:
                        Array.isArray(customer.notes)
                            ? customer.notes
                            : []
                };

            });

        } catch (error) {

            return defaultCustomers;

        }

    }


    function saveCustomers(customers) {

        localStorage.setItem(
            "shopOwnerCustomers",
            JSON.stringify(customers)
        );

    }


    function getCustomerId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findCustomer() {

        const customers =
            getCustomers();


        const id =
            getCustomerId();


        if (!id) {

            return customers.length
                ? customers[0]
                : null;
        }


        return customers.find(
            function (customer) {

                return (
                    Number(customer.id) ===
                    Number(id)
                );

            }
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


        return new Date(
            `${value}T00:00:00`
        ).toLocaleDateString(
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
            .map(function (part) {

                return part.charAt(0);

            })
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


    function getStatusClass(status) {

        return (
            "status-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getCustomerOrders(customer) {

        const stored =
            localStorage.getItem(
                "shopOwnerOrders"
            );


        if (!stored) {
            return [];
        }


        try {

            const orders =
                JSON.parse(stored);


            return orders.filter(
                function (order) {

                    return (
                        String(order.phone || "") ===
                        String(customer.phone || "")
                        ||
                        String(order.customerName || "")
                            .toLowerCase() ===
                        String(customer.name || "")
                            .toLowerCase()
                    );

                }
            );

        } catch (error) {

            return [];

        }

    }


    function getCustomerBookings(customer) {

        const stored =
            localStorage.getItem(
                "shopOwnerBookings"
            );


        if (!stored) {
            return [];
        }


        try {

            const bookings =
                JSON.parse(stored);


            return bookings.filter(
                function (booking) {

                    return (
                        String(booking.phone || "") ===
                        String(customer.phone || "")
                        ||
                        String(booking.customerName || "")
                            .toLowerCase() ===
                        String(customer.name || "")
                            .toLowerCase()
                    );

                }
            );

        } catch (error) {

            return [];

        }

    }


    function renderCustomer(customer) {

        document.getElementById(
            "customerAvatar"
        ).textContent =
            getInitials(customer.name);


        document.getElementById(
            "customerName"
        ).textContent =
            customer.name;


        document.getElementById(
            "customerId"
        ).textContent =
            `Customer #${customer.id}`;


        document.getElementById(
            "customerEmail"
        ).textContent =
            customer.email;


        document.getElementById(
            "customerPhone"
        ).textContent =
            customer.phone;


        const typeElement =
            document.getElementById(
                "customerType"
            );


        typeElement.textContent =
            customer.type;


        typeElement.className =
            `customer-type ${getTypeClass(customer.type)}`;


        document.getElementById(
            "totalOrders"
        ).textContent =
            customer.orders || 0;


        document.getElementById(
            "totalBookings"
        ).textContent =
            customer.bookings || 0;


        document.getElementById(
            "totalSpent"
        ).textContent =
            formatMoney(
                customer.totalSpent
            );


        document.getElementById(
            "customerSince"
        ).textContent =
            formatDate(
                customer.joinedAt
            );


        document.getElementById(
            "infoEmail"
        ).textContent =
            customer.email;


        document.getElementById(
            "infoPhone"
        ).textContent =
            customer.phone;


        document.getElementById(
            "infoLocation"
        ).textContent =
            customer.location ||
            "Not provided";


        document.getElementById(
            "infoJoined"
        ).textContent =
            formatDate(
                customer.joinedAt
            );


        renderOrders(
            getCustomerOrders(customer)
        );


        renderBookings(
            getCustomerBookings(customer)
        );


        renderNotes(
            customer.notes || []
        );

    }


    function renderOrders(orders) {

        const container =
            document.getElementById(
                "ordersList"
            );


        container.innerHTML = "";


        if (orders.length === 0) {

            container.innerHTML = `
                <div class="empty-activity">
                    No orders found for this customer.
                </div>
            `;

            return;
        }


        orders
            .slice(0, 5)
            .forEach(
                function (order) {

                    const amount =
                        Array.isArray(order.items)
                            ? order.items.reduce(
                                function (total, item) {

                                    return (
                                        total +
                                        Number(item.price || 0) *
                                        Number(item.quantity || 1)
                                    );

                                },
                                0
                            )
                            : Number(order.total || 0);


                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "activity-item";


                    item.innerHTML = `

                        <div class="activity-left">

                            <div class="activity-icon">
                                <i class="fa-solid fa-bag-shopping"></i>
                            </div>

                            <div>

                                <strong>
                                    Order #${order.id}
                                </strong>

                                <span>
                                    ${formatDate(order.date)}
                                </span>

                            </div>

                        </div>


                        <div class="activity-right">

                            <strong>
                                ${formatMoney(amount)}
                            </strong>

                            <span
                                class="status-badge ${getStatusClass(order.status || "Pending")}"
                            >
                                ${order.status || "Pending"}
                            </span>

                        </div>

                    `;


                    item.addEventListener(
                        "click",
                        function () {

                            EventBoxPopup.navigate(
                                `shopowner-order-details.html?id=${order.id}`
                            );

                        }
                    );


                    container.appendChild(
                        item
                    );

                }
            );

    }


    function renderBookings(bookings) {

        const container =
            document.getElementById(
                "bookingsList"
            );


        container.innerHTML = "";


        if (bookings.length === 0) {

            container.innerHTML = `
                <div class="empty-activity">
                    No bookings found for this customer.
                </div>
            `;

            return;
        }


        bookings
            .slice(0, 5)
            .forEach(
                function (booking) {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "activity-item";


                    const serviceName =
                        booking.serviceName ||
                        booking.service ||
                        "Service Booking";


                    item.innerHTML = `

                        <div class="activity-left">

                            <div class="activity-icon">
                                <i class="fa-solid fa-calendar-check"></i>
                            </div>

                            <div>

                                <strong>
                                    ${serviceName}
                                </strong>

                                <span>
                                    ${formatDate(booking.date)}
                                    ${booking.time ? `• ${booking.time}` : ""}
                                </span>

                            </div>

                        </div>


                        <div class="activity-right">

                            <strong>
                                ${formatMoney(booking.amount || booking.price || 0)}
                            </strong>

                            <span
                                class="status-badge ${getStatusClass(booking.status || "Pending")}"
                            >
                                ${booking.status || "Pending"}
                            </span>

                        </div>

                    `;


                    item.addEventListener(
                        "click",
                        function () {

                            EventBoxPopup.navigate(
                                `shopowner-booking-details.html?id=${booking.id}`
                            );

                        }
                    );


                    container.appendChild(
                        item
                    );

                }
            );

    }


    function renderNotes(notes) {

        const container =
            document.getElementById(
                "notesList"
            );


        container.innerHTML = "";


        if (notes.length === 0) {

            container.innerHTML = `
                <p class="empty-notes">
                    No notes added yet.
                </p>
            `;

            return;
        }


        notes
            .slice()
            .reverse()
            .forEach(
                function (note) {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "note-item";


                    item.innerHTML = `

                        <p>
                            ${note.text}
                        </p>

                        <span>
                            ${formatDate(note.date)}
                        </span>

                    `;


                    container.appendChild(
                        item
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
            "messageCustomerBtn"
        )
        .addEventListener(
            "click",
            function () {

                if (!currentCustomer) {
                    return;
                }


                window.location.href =
                    `shopowner-messages.html?customer=${currentCustomer.id}`;

            }
        );


    document
        .getElementById(
            "addNoteBtn"
        )
        .addEventListener(
            "click",
            function () {

                noteText.value = "";

                noteCount.textContent =
                    "0 / 500";


                noteModal.classList.add(
                    "show"
                );


                noteText.focus();

            }
        );


    document
        .getElementById(
            "closeNoteModal"
        )
        .addEventListener(
            "click",
            function () {

                noteModal.classList.remove(
                    "show"
                );

            }
        );


    noteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                noteModal
            ) {

                noteModal.classList.remove(
                    "show"
                );

            }

        }
    );


    noteText.addEventListener(
        "input",
        function () {

            noteCount.textContent =
                `${noteText.value.length} / 500`;

        }
    );


    document
        .getElementById(
            "saveNoteBtn"
        )
        .addEventListener(
            "click",
            function () {

                const text =
                    noteText.value.trim();


                if (!text) {

                    alert(
                        "Please write a note first."
                    );

                    return;

                }


                const customers =
                    getCustomers();


                const index =
                    customers.findIndex(
                        function (customer) {

                            return (
                                Number(customer.id) ===
                                Number(currentCustomer.id)
                            );

                        }
                    );


                if (index === -1) {
                    return;
                }


                if (
                    !Array.isArray(
                        customers[index].notes
                    )
                ) {

                    customers[index].notes =
                        [];

                }


                customers[index].notes.push(
                    {
                        text: text,

                        date:
                            new Date()
                                .toISOString()
                                .split("T")[0]
                    }
                );


                saveCustomers(
                    customers
                );


                currentCustomer =
                    customers[index];


                renderNotes(
                    currentCustomer.notes
                );


                noteModal.classList.remove(
                    "show"
                );


                showToast(
                    "Customer note added successfully."
                );

            }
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


    currentCustomer =
        findCustomer();


    if (!currentCustomer) {

        customerContainer.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;
    }


    loadOwnerInfo();

    renderCustomer(
        currentCustomer
    );

});
