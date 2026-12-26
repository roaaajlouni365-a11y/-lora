document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const customerContainer =
        document.getElementById("customerContainer");

    const notFound =
        document.getElementById("notFound");

    let currentCustomer = null;


    // The server supplies the shop's own customers, orders and bookings.
    function readList(key) {
        try {
            const list = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }


    function getCustomers() {
        return readList("shopOwnerCustomers");
    }


    function getCustomerId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findCustomer() {
        const id = getCustomerId();

        return id
            ? getCustomers().find(function (customer) {
                return String(customer.id) === String(id);
            })
            : null;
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


    function belongsTo(customer) {
        return function (record) {
            return String(record.customerId || "") === String(customer.id);
        };
    }


    function getCustomerOrders(customer) {
        return readList("eb.orders")
            .filter(belongsTo(customer))
            .map(function (order) {
                return { ...order, date: String(order.createdAt || order.date || "").slice(0, 10) };
            })
            .sort(function (a, b) { return b.date.localeCompare(a.date); });
    }


    function getCustomerBookings(customer) {
        return readList("shopOwnerBookings")
            .filter(belongsTo(customer))
            .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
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
                                    ${safeHtml(serviceName)}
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


                window.top.location.href =
                    `/shopOwner/shopowner.html/shopowner-messages.html?customer=${encodeURIComponent(currentCustomer.id)}`;

            }
        );


    // Customer notes have no database table, so nothing typed here could be saved.
    document.getElementById("addNoteBtn").hidden = true;
    document.getElementById("addNoteBtn").style.display = "none";
    document.getElementById("notesList").closest(".card").style.display = "none";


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
