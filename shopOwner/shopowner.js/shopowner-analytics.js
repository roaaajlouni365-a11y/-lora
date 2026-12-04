document.addEventListener("DOMContentLoaded", function () {

    const periodFilter =
        document.getElementById("periodFilter");

    const revenueChart =
        document.getElementById("revenueChart");


    const defaultAnalyticsHistory = [
        {
            date: "2026-10-01",
            revenue: 40
        },
        {
            date: "2026-10-03",
            revenue: 75
        },
        {
            date: "2026-10-05",
            revenue: 55
        },
        {
            date: "2026-10-07",
            revenue: 120
        },
        {
            date: "2026-10-09",
            revenue: 85
        },
        {
            date: "2026-10-10",
            revenue: 140
        },
        {
            date: "2026-10-11",
            revenue: 95
        }
    ];


    const defaultProducts = [
        {
            id: 1,
            name: "Birthday Gift Box",
            sold: 24,
            revenue: 840
        },
        {
            id: 2,
            name: "Flower Bouquet",
            sold: 18,
            revenue: 450
        },
        {
            id: 3,
            name: "Chocolate Box",
            sold: 16,
            revenue: 320
        },
        {
            id: 4,
            name: "Custom Gift Box",
            sold: 12,
            revenue: 540
        }
    ];


    const defaultServices = [
        {
            id: 1,
            name: "Event Photography",
            bookings: 14,
            revenue: 980
        },
        {
            id: 2,
            name: "Birthday Decoration",
            bookings: 11,
            revenue: 1100
        },
        {
            id: 3,
            name: "Custom Gift Service",
            bookings: 9,
            revenue: 405
        },
        {
            id: 4,
            name: "Wedding Photography",
            bookings: 6,
            revenue: 900
        }
    ];


    function getStorageArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(key) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getAnalyticsHistory() {

        let history =
            getStorageArray(
                "shopOwnerAnalyticsHistory"
            );


        if (history.length === 0) {

            history =
                defaultAnalyticsHistory;


            localStorage.setItem(
                "shopOwnerAnalyticsHistory",
                JSON.stringify(history)
            );

        }


        return history;

    }


    function formatMoney(value) {

        return `JD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function getOrders() {

        return getStorageArray(
            "shopOwnerOrders"
        );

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
            "shopOwnerReviews"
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


    function renderRevenueChart() {

        const days =
            Number(
                periodFilter.value
            );


        const history =
            getAnalyticsHistory();


        const now =
            new Date();


        const startDate =
            new Date(now);


        startDate.setDate(
            now.getDate() - days
        );


        let filtered =
            history.filter(
                function (item) {

                    return (
                        new Date(
                            `${item.date}T00:00:00`
                        )
                        >=
                        startDate
                    );

                }
            );


        if (filtered.length === 0) {

            filtered =
                history;

        }


        revenueChart.innerHTML =
            "";


        const maximum =
            Math.max(
                ...filtered.map(
                    function (item) {

                        return Number(
                            item.revenue || 0
                        );

                    }
                ),
                1
            );


        let periodRevenue =
            0;


        filtered.forEach(
            function (item) {

                const revenue =
                    Number(
                        item.revenue || 0
                    );


                periodRevenue +=
                    revenue;


                const height =
                    Math.max(
                        5,
                        revenue /
                        maximum *
                        100
                    );


                const column =
                    document.createElement(
                        "div"
                    );


                column.className =
                    "chart-column";


                const date =
                    new Date(
                        `${item.date}T00:00:00`
                    );


                const label =
                    date.toLocaleDateString(
                        "en-US",
                        {
                            month: "short",
                            day: "numeric"
                        }
                    );


                column.innerHTML = `

                    <div class="chart-value">
                        ${revenue > 0 ? `JD ${revenue}` : ""}
                    </div>

                    <div class="chart-bar-space">

                        <div
                            class="chart-bar"
                            style="height:${height}%"
                        ></div>

                    </div>

                    <div class="chart-label">
                        ${label}
                    </div>

                `;


                revenueChart.appendChild(
                    column
                );

            }
        );


        document.getElementById(
            "periodRevenue"
        ).textContent =
            formatMoney(
                periodRevenue
            );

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
            100 - orderPercentage;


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
                #5e524b 0% ${orderPercentage}%,
                #ebcfd6 ${orderPercentage}% 100%
            )
        `;

    }


    function getProductPerformance() {

        const orders =
            getOrders();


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


        return data.length > 0
            ? data
            : defaultProducts;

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
            "";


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
                            ${product.name}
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
            getBookings();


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


        return data.length > 0
            ? data
            : defaultServices;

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
            "";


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
                            ${service.name}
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
            getOrders();


        const bookings =
            getBookings();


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