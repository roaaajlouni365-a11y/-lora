document.addEventListener("DOMContentLoaded", function () {

    const customerContent =
        document.getElementById(
            "customerContent"
        );

    const notFound =
        document.getElementById(
            "notFound"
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


    let currentCustomer =
        null;


    function getCustomers() { return EventBoxMarketplace.customers(); }


    function saveCustomers(customers) {

        localStorage.setItem(
            "adminCustomers",
            JSON.stringify(
                customers
            )
        );

    }


    function getCustomerId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get(
            "id"
        );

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
                    String(customer.id) ===
                    String(id)
                );

            }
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


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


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
            String(
                type || "Regular"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Active"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderCustomer(customer) {
        setTimeout(function () { var box = document.getElementById("customerAvatar"); var src = String(customer.profileImage || customer.avatar || "").trim(); if (!box || !/^(data:image[/](png|jpe?g|webp|gif);base64,|https?:)/i.test(src)) return; var img = document.createElement("img"); img.src = src; img.alt = ""; img.addEventListener("error", function () { box.classList.remove("has-photo"); img.remove(); }, { once: true }); box.classList.add("has-photo"); box.appendChild(img); }, 0);

        document.getElementById(
            "customerAvatar"
        ).textContent =
            getInitials(
                customer.name
            );


        document.getElementById(
            "customerName"
        ).textContent =
            customer.name || "-";


        document.getElementById(
            "customerId"
        ).textContent =
            `Customer #${customer.id}`;


        document.getElementById(
            "customerEmail"
        ).textContent =
            customer.email || "-";


        document.getElementById(
            "customerPhone"
        ).textContent =
            customer.phone || "-";


        document.getElementById(
            "customerLocation"
        ).textContent =
            customer.location || "-";


        const typeBadge =
            document.getElementById(
                "customerType"
            );


        typeBadge.textContent =
            customer.type || "Regular";


        typeBadge.className =
            `type-badge ${getTypeClass(customer.type)}`;


        const statusBadge =
            document.getElementById(
                "customerStatus"
            );


        statusBadge.textContent =
            customer.status || "Active";


        statusBadge.className =
            `status-badge ${getStatusClass(customer.status)}`;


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
            "joinedDate"
        ).textContent =
            formatDate(
                customer.joinedAt
            );


        document.getElementById(
            "detailName"
        ).textContent =
            customer.name || "-";


        document.getElementById(
            "detailEmail"
        ).textContent =
            customer.email || "-";


        document.getElementById(
            "detailPhone"
        ).textContent =
            customer.phone || "-";


        document.getElementById(
            "detailLocation"
        ).textContent =
            customer.location || "-";


        document.getElementById(
            "detailType"
        ).textContent =
            customer.type || "Regular";


        document.getElementById(
            "detailStatus"
        ).textContent =
            customer.status || "Active";


        document.getElementById(
            "detailJoined"
        ).textContent =
            formatDate(
                customer.joinedAt
            );


        renderAccountStatus(
            customer
        );


        renderOrders(
            customer
        );


        renderBookings(
            customer
        );


        document.getElementById(
            "messageCustomerBtn"
        ).href =
            `admin-messages.html?customer=${customer.id}`;

    }


    function renderAccountStatus(customer) {

        const icon =
            document.getElementById(
                "statusIcon"
            );

        const title =
            document.getElementById(
                "statusTitle"
            );

        const description =
            document.getElementById(
                "statusDescription"
            );

        const reasonBox =
            document.getElementById(
                "statusReasonBox"
            );

        const reasonText =
            document.getElementById(
                "statusReasonText"
            );


        icon.className =
            "large-status-icon";


        if (
            customer.status ===
            "Suspended"
        ) {

            icon.classList.add(
                "suspended"
            );


            icon.innerHTML =
                '<i class="fa-solid fa-user-clock"></i>';


            title.textContent =
                "Suspended Account";


            description.textContent =
                "This customer account is temporarily suspended.";

        } else if (
            customer.status ===
            "Blocked"
        ) {

            icon.classList.add(
                "blocked"
            );


            icon.innerHTML =
                '<i class="fa-solid fa-user-lock"></i>';


            title.textContent =
                "Blocked Account";


            description.textContent =
                "This customer cannot currently access Event Box.";

        } else {

            icon.innerHTML =
                '<i class="fa-solid fa-user-check"></i>';


            title.textContent =
                "Active Account";


            description.textContent =
                "This customer can use all Event Box services.";

        }


        if (
            customer.statusReason
        ) {

            reasonBox.classList.add(
                "show"
            );


            reasonText.textContent =
                customer.statusReason;

        } else {

            reasonBox.classList.remove(
                "show"
            );

        }

    }


    function getOrders() { return EventBoxMarketplace.orders(); }


    function getBookings() { return EventBoxMarketplace.bookings(); }


    function calculateOrderTotal(order) {

        if (
            Array.isArray(
                order.items
            )
        ) {

            return order.items.reduce(
                function (total, item) {

                    return (
                        total
                        +
                        Number(
                            item.price || 0
                        )
                        *
                        Number(
                            item.quantity || 1
                        )
                    );

                },
                0
            );

        }


        return Number(
            order.total || 0
        );

    }


    function getCustomerOrders(customer){return getOrders().filter(order=>String(order.customerId??order.customer?.id)===String(customer.id));}


    function getCustomerBookings(customer){return getBookings().filter(booking=>String(booking.customerId??booking.customer?.id)===String(customer.id));}


    function renderOrders(customer) {

        const body =
            document.getElementById(
                "ordersTableBody"
            );

        const empty =
            document.getElementById(
                "emptyOrders"
            );


        const card =
            body.closest(
                ".activity-card"
            );


        const wrapper =
            card.querySelector(
                ".table-wrapper"
            );


        const orders =
            getCustomerOrders(
                customer
            );


        body.innerHTML =
            "";


        if (
            orders.length === 0
        ) {

            wrapper.style.display =
                "none";


            empty.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        empty.style.display =
            "none";


        orders
            .slice()
            .reverse()
            .slice(0, 5)
            .forEach(
                function (order) {

                    const row =
                        document.createElement(
                            "tr"
                        );


                    const status =
                        order.status ||
                        "Pending";


                    row.innerHTML = `

                        <td>
                            <a
                                class="table-link"
                                href="admin-order-details.html?id=${order.id}"
                            >
                                #${order.id}
                            </a>
                        </td>

                        <td>
                            ${formatDate(order.date)}
                        </td>

                        <td>
                            ${formatMoney(calculateOrderTotal(order))}
                        </td>

                        <td>
                            ${escapeHtml(order.payment || "-")}
                        </td>

                        <td>
                            <span
                                class="status-badge ${getStatusClass(status)}"
                            >
                                ${escapeHtml(status)}
                            </span>
                        </td>

                        <td>
                            <a
                                href="admin-order-details.html?id=${order.id}"
                                class="action-link"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>
                        </td>

                    `;


                    body.appendChild(
                        row
                    );

                }
            );

    }


    function renderBookings(customer) {

        const body =
            document.getElementById(
                "bookingsTableBody"
            );

        const empty =
            document.getElementById(
                "emptyBookings"
            );


        const card =
            body.closest(
                ".activity-card"
            );


        const wrapper =
            card.querySelector(
                ".table-wrapper"
            );


        const bookings =
            getCustomerBookings(
                customer
            );


        body.innerHTML =
            "";


        if (
            bookings.length === 0
        ) {

            wrapper.style.display =
                "none";


            empty.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        empty.style.display =
            "none";


        bookings
            .slice()
            .reverse()
            .slice(0, 5)
            .forEach(
                function (booking) {

                    const status =
                        booking.status ||
                        "Pending";


                    const row =
                        document.createElement(
                            "tr"
                        );


                    row.innerHTML = `

                        <td>
                            <a
                                class="table-link"
                                href="admin-booking-details.html?id=${booking.id}"
                            >
                                #${booking.id}
                            </a>
                        </td>

                        <td>
                            ${escapeHtml(
                                booking.serviceName
                                ||
                                booking.service
                                ||
                                "Service"
                            )}
                        </td>

                        <td>
                            ${formatDate(booking.date)}
                        </td>

                        <td>
                            ${escapeHtml(booking.time || "-")}
                        </td>

                        <td>
                            ${formatMoney(
                                booking.price
                                ||
                                booking.amount
                                ||
                                0
                            )}
                        </td>

                        <td>
                            <span
                                class="status-badge ${getStatusClass(status)}"
                            >
                                ${escapeHtml(status)}
                            </span>
                        </td>

                        <td>
                            <a
                                href="admin-booking-details.html?id=${booking.id}"
                                class="action-link"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>
                        </td>

                    `;


                    body.appendChild(
                        row
                    );

                }
            );

    }


    function openStatusModal() {

        if (!currentCustomer) {
            return;
        }


        document.getElementById(
            "modalCustomerName"
        ).textContent =
            currentCustomer.name;


        newStatus.value =
            currentCustomer.status ||
            "Active";


        statusReason.value =
            currentCustomer.statusReason ||
            "";


        statusModal.classList.add(
            "show"
        );

    }


    function closeStatusModal() {

        statusModal.classList.remove(
            "show"
        );

    }


    function saveStatus(){if(!currentCustomer)return;try{currentCustomer=EventBoxMarketplace.setCustomerStatus(currentCustomer.id,newStatus.value,statusReason.value.trim());closeStatusModal();renderCustomer(currentCustomer);showToast('Customer status updated successfully.');}catch(error){showToast(error.message);}}


    function escapeHtml(value) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(
                value || ""
            );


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

            } else if (
                currentUser
            ) {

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


    document.getElementById(
        "changeStatusBtn"
    ).addEventListener(
        "click",
        openStatusModal
    );


    document.getElementById(
        "closeStatusModal"
    ).addEventListener(
        "click",
        closeStatusModal
    );


    document.getElementById(
        "saveStatusBtn"
    ).addEventListener(
        "click",
        saveStatus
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


    document.getElementById(
        "logoutBtn"
    ).addEventListener(
        "click",
        function () {

            EventBoxAuth.sessionData.removeItem(
                "currentUser"
            );


            window.location.href =
                "admin-login.html";

        }
    );


    function refreshCustomer(){try{const updated=findCustomer();if(updated){currentCustomer=updated;renderCustomer(currentCustomer);}}catch(error){showToast(error.message);}}
    window.addEventListener('eventbox:data-changed',refreshCustomer);window.addEventListener('storage',refreshCustomer);window.addEventListener('focus',refreshCustomer);
    loadAdminInfo();


    currentCustomer =
        findCustomer();


    if (!currentCustomer) {

        customerContent.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    renderCustomer(
        currentCustomer
    );

});