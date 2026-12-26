document.addEventListener("DOMContentLoaded", function () {

    const periodFilter =
        document.getElementById("periodFilter");

    const revenueChart =
        document.getElementById("revenueChart");


    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const emptyNote = text => `<p class="analytics-empty">${text}</p>`;
    const isClosed = status => ["Cancelled", "Rejected"].includes(status);


    function getStorageArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(key) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    // The shop's own part of each order, the same list the dashboard and orders pages use.
    let shopOrders = null;

    function getOrders() {
        if (!shopOrders) {
            try {
                shopOrders = EventBoxShopOrders.list(EventBoxShopProducts.account().id);
            } catch (error) {
                shopOrders = [];
            }
        }
        return shopOrders;
    }


    function getBookings() {

        return getStorageArray(
            "shopOwnerBookings"
        );

    }


    function getCustomers() {

        return getStorageArray(
            "shopOwnerCustomers"
        );

    }


    function getReviews() {

        return getStorageArray(
            "shopOwnerFeedback"
        );

    }


    function getCoupons() {

        return getStorageArray(
            "shopOwnerCoupons"
        );

    }


    function calculateOrderTotal(order) {

        if (
            Array.isArray(order.items)
        ) {

            return order.items.reduce(
                function (total, item) {

                    return (
                        total +
                        Number(item.price || 0) *
                        Number(item.quantity || 1)
                    );

                },
                0
            );

        }


        return Number(
            order.total || 0
        );

    }


    function getCompletedOrdersRevenue() {

        return getOrders()
            .filter(
                function (order) {

                    return (
                        order.status === "Completed"
                        ||
                        order.status === "Delivered"
                    );

                }
            )
            .reduce(
                function (total, order) {

                    return (
                        total +
                        calculateOrderTotal(order)
                    );

                },
                0
            );

    }


    function getCompletedBookingsRevenue() {

        return getBookings()
            .filter(
                function (booking) {

                    return (
                        booking.status ===
                        "Completed"
                    );

                }
            )
            .reduce(
                function (total, booking) {

                    return (
                        total +
                        Number(
                            booking.price ||
                            booking.amount ||
                            0
                        )
                    );

                },
                0
            );

    }


    function renderMainStats() {

        const orders =
            getOrders();


        const bookings =
            getBookings();


        const customers =
            getCustomers();


        const totalRevenue =
            getCompletedOrdersRevenue()
            +
            getCompletedBookingsRevenue();


        document.getElementById(
            "totalRevenue"
        ).textContent =
            formatMoney(totalRevenue);


        document.getElementById(
            "totalOrders"
        ).textContent =
            orders.length;


        document.getElementById(
            "totalBookings"
        ).textContent =
            bookings.length;


        document.getElementById(
            "totalCustomers"
        ).textContent =
            customers.length;

    }


    const dayKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    // Completed sales only, so the chart agrees with Total Revenue. Long periods are grouped by month.
    function renderRevenueChart() {
        const days = Number(periodFilter.value);
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - days + 1);
        const byMonth = days > 31;
        const totals = new Map();

        const add = (value, amount) => {
            const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
            if (Number.isNaN(date.getTime()) || date < start) return;
            const key = byMonth ? dayKey(date).slice(0, 7) : dayKey(date);
            totals.set(key, (totals.get(key) || 0) + Number(amount || 0));
        };
        getOrders().filter(order => ["Completed", "Delivered"].includes(order.status)).forEach(order => add(order.date, calculateOrderTotal(order)));
        getBookings().filter(booking => booking.status === "Completed").forEach(booking => add(booking.date, booking.price || booking.amount));

        const points = [...totals].sort((a, b) => a[0].localeCompare(b[0]));
        const maximum = Math.max(...points.map(point => point[1]), 1);

        document.getElementById("periodRevenue").textContent =
            formatMoney(points.reduce((sum, point) => sum + point[1], 0));
        revenueChart.innerHTML = points.length ? points.map(([key, revenue]) => {
            const label = new Date(`${byMonth ? key + "-01" : key}T00:00:00`).toLocaleDateString("en-US", byMonth ? { month: "short", year: "numeric" } : { month: "short", day: "numeric" });
            return `
                <div class="chart-column">
                    <div class="chart-value">${revenue > 0 ? formatMoney(revenue) : ""}</div>
                    <div class="chart-bar-space"><div class="chart-bar" style="height:${Math.max(5, revenue / maximum * 100)}%"></div></div>
                    <div class="chart-label">${label}</div>
                </div>`;
        }).join("") : emptyNote("No completed sales in this period.");
    }


    function renderSalesPerformance() {

        const orders =
            getOrders().length;


        const bookings =
            getBookings().length;


        const total =
            orders + bookings;


        const orderPercentage =
            total > 0
                ? Math.round(
                    orders /
                    total *
                    100
                )
                : 0;


        const bookingPercentage =
            total > 0 ? 100 - orderPercentage : 0;


        document.getElementById(
            "totalSalesCount"
        ).textContent =
            total;


        document.getElementById(
            "ordersPercentage"
        ).textContent =
            `${orderPercentage}%`;


        document.getElementById(
            "bookingsPercentage"
        ).textContent =
            `${bookingPercentage}%`;


        document.getElementById(
            "salesDonut"
        ).style.background = `
            conic-gradient(
                var(--donut-orders, #700B12) 0% ${orderPercentage}%,
                var(--donut-bookings, #DEBAB6) ${orderPercentage}% 100%
            )
        `;

    }


    function getProductPerformance() {

        const orders =
            getOrders().filter(order => ["Completed", "Delivered"].includes(order.status));


        const map =
            {};


        orders.forEach(
            function (order) {

                if (
                    !Array.isArray(
                        order.items
                    )
                ) {

                    return;

                }


                order.items.forEach(
                    function (item) {

                        const name =
                            item.name ||
                            "Product";


                        if (!map[name]) {

                            map[name] = {
                                name: name,
                                sold: 0,
                                revenue: 0
                            };

                        }


                        const quantity =
                            Number(
                                item.quantity || 1
                            );


                        map[name].sold +=
                            quantity;


                        map[name].revenue +=
                            quantity *
                            Number(
                                item.price || 0
                            );

                    }
                );

            }
        );


        const data =
            Object.values(map);


        return data;

    }


    function renderTopProducts() {

        const container =
            document.getElementById(
                "topProductsList"
            );


        const products =
            getProductPerformance()
                .sort(
                    function (a, b) {

                        return (
                            b.revenue -
                            a.revenue
                        );

                    }
                )
                .slice(0, 4);


        container.innerHTML =
            products.length ? "" : emptyNote("No products sold yet.");


        products.forEach(
            function (product, index) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "ranking-item";


                item.innerHTML = `

                    <div class="rank-number">
                        ${index + 1}
                    </div>

                    <div class="rank-info">

                        <strong>
                            ${safeHtml(product.name)}
                        </strong>

                        <span>
                            ${product.sold} items sold
                        </span>

                    </div>

                    <div class="rank-value">

                        <strong>
                            ${formatMoney(product.revenue)}
                        </strong>

                        <span>
                            Revenue
                        </span>

                    </div>

                `;


                container.appendChild(
                    item
                );

            }
        );

    }


    function getServicePerformance() {

        const bookings =
            getBookings().filter(booking => !isClosed(booking.status));


        const map =
            {};


        bookings.forEach(
            function (booking) {

                const name =
                    booking.serviceName
                    ||
                    booking.service
                    ||
                    "Service";


                if (!map[name]) {

                    map[name] = {
                        name: name,
                        bookings: 0,
                        revenue: 0
                    };

                }


                map[name].bookings +=
                    1;


                map[name].revenue +=
                    Number(
                        booking.price ||
                        booking.amount ||
                        0
                    );

            }
        );


        const data =
            Object.values(map);


        return data;

    }


    function renderTopServices() {

        const container =
            document.getElementById(
                "topServicesList"
            );


        const services =
            getServicePerformance()
                .sort(
                    function (a, b) {

                        return (
                            b.bookings -
                            a.bookings
                        );

                    }
                )
                .slice(0, 4);


        container.innerHTML =
            services.length ? "" : emptyNote("No services booked yet.");


        services.forEach(
            function (service, index) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "ranking-item";


                item.innerHTML = `

                    <div class="rank-number">
                        ${index + 1}
                    </div>

                    <div class="rank-info">

                        <strong>
                            ${safeHtml(service.name)}
                        </strong>

                        <span>
                            ${service.bookings} bookings
                        </span>

                    </div>

                    <div class="rank-value">

                        <strong>
                            ${formatMoney(service.revenue)}
                        </strong>

                        <span>
                            Revenue
                        </span>

                    </div>

                `;


                container.appendChild(
                    item
                );

            }
        );

    }


    function renderCustomerOverview() {

        const customers =
            getCustomers();


        const total =
            Math.max(
                customers.length,
                1
            );


        const newCount =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "New"
                    );

                }
            ).length;


        const returningCount =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "Returning"
                    );

                }
            ).length;


        const vipCount =
            customers.filter(
                function (customer) {

                    return (
                        customer.type ===
                        "VIP"
                    );

                }
            ).length;


        document.getElementById(
            "newCustomersValue"
        ).textContent =
            newCount;


        document.getElementById(
            "returningCustomersValue"
        ).textContent =
            returningCount;


        document.getElementById(
            "vipCustomersValue"
        ).textContent =
            vipCount;


        document.getElementById(
            "newCustomersBar"
        ).style.width =
            `${newCount / total * 100}%`;


        document.getElementById(
            "returningCustomersBar"
        ).style.width =
            `${returningCount / total * 100}%`;


        document.getElementById(
            "vipCustomersBar"
        ).style.width =
            `${vipCount / total * 100}%`;

    }


    function renderPerformanceSummary() {

        const orders =
            getOrders().filter(order => !isClosed(order.status));


        const bookings =
            getBookings().filter(booking => booking.price != null && !isClosed(booking.status));


        const reviews =
            getReviews();


        const coupons =
            getCoupons();


        const orderTotal =
            orders.reduce(
                function (total, order) {

                    return (
                        total +
                        calculateOrderTotal(order)
                    );

                },
                0
            );


        const bookingTotal =
            bookings.reduce(
                function (total, booking) {

                    return (
                        total +
                        Number(
                            booking.price ||
                            booking.amount ||
                            0
                        )
                    );

                },
                0
            );


        const averageOrder =
            orders.length > 0
                ? orderTotal /
                  orders.length
                : 0;


        const averageBooking =
            bookings.length > 0
                ? bookingTotal /
                  bookings.length
                : 0;


        const averageRating =
            reviews.length > 0
                ? reviews.reduce(
                    function (total, review) {

                        return (
                            total +
                            Number(
                                review.rating || 0
                            )
                        );

                    },
                    0
                ) /
                reviews.length
                : 0;


        const couponUses =
            coupons.reduce(
                function (total, coupon) {

                    return (
                        total +
                        Number(
                            coupon.used || 0
                        )
                    );

                },
                0
            );


        document.getElementById(
            "averageOrderValue"
        ).textContent =
            formatMoney(
                averageOrder
            );


        document.getElementById(
            "averageBookingValue"
        ).textContent =
            formatMoney(
                averageBooking
            );


        document.getElementById(
            "averageRating"
        ).textContent =
            `${averageRating.toFixed(1)} / 5`;


        document.getElementById(
            "couponUsage"
        ).textContent =
            couponUses;

    }


    function renderAll() {

        renderMainStats();

        renderRevenueChart();

        renderSalesPerformance();

        renderTopProducts();

        renderTopServices();

        renderCustomerOverview();

        renderPerformanceSummary();

    }


    periodFilter.addEventListener(
        "change",
        renderRevenueChart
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

    renderAll();

});