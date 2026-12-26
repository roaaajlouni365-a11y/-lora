document.addEventListener("DOMContentLoaded", function () {

    const periodFilter =
        document.getElementById(
            "periodFilter"
        );


    function getArray(key){const mappings={adminCustomers:()=>EventBoxMarketplace.customers(),adminProviders:()=>EventBoxMarketplace.shops(),adminProducts:()=>EventBoxMarketplace.products(),adminServices:()=>EventBoxMarketplace.services(),adminSubscriptions:()=>EventBoxMarketplace.subscriptions()};if(mappings[key])return mappings[key]();const rows=EventBoxAuth.read(key,[]);return Array.isArray(rows)?rows:[];}


    function getOrders(){return EventBoxMarketplace.orders();}


    function getBookings(){return EventBoxMarketplace.bookings();}


    function parseDate(value) {

        if (!value) {

            return null;

        }


        const raw =
            String(value);


        let date;


        if (
            /^\d{4}-\d{2}-\d{2}$/.test(
                raw
            )
        ) {

            const parts =
                raw
                    .split("-")
                    .map(Number);


            date =
                new Date(
                    parts[0],
                    parts[1] - 1,
                    parts[2]
                );

        } else {

            date =
                new Date(
                    raw
                );

        }


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return null;

        }


        return date;

    }


    function isInSelectedPeriod(value) {

        if (
            periodFilter.value ===
            "all"
        ) {

            return true;

        }


        const date =
            parseDate(
                value
            );


        if (!date) {

            return false;

        }


        const today =
            new Date();


        today.setHours(
            23,
            59,
            59,
            999
        );


        const start =
            new Date(
                today
            );


        start.setDate(
            today.getDate()
            -
            Number(
                periodFilter.value
            )
            +
            1
        );


        start.setHours(
            0,
            0,
            0,
            0
        );


        return (
            date >= start
            &&
            date <= today
        );

    }


    function getOrderDate(order) {

        return (
            order.createdAt
            ||
            order.date
            ||
            order.orderDate
        );

    }


    function getBookingDate(booking) {

        return (
            booking.createdAt
            ||
            booking.date
        );

    }


    function getOrderTotal(order) {

        if (
            Number.isFinite(
                Number(
                    order.total
                )
            )
            &&
            Number(
                order.total
            ) > 0
        ) {

            return Number(
                order.total
            );

        }


        const items =
            Array.isArray(
                order.items
            )
                ? order.items
                : [];


        return items.reduce(
            function (
                total,
                item
            ) {

                return (
                    total
                    +
                    Number(
                        item.price || 0
                    )
                    *
                    Number(
                        item.quantity || 0
                    )
                );

            },
            0
        )
        +
        Number(
            order.deliveryFee || 0
        );

    }


    function refreshAnalytics() {

        const allOrders =
            getOrders();


        const allBookings =
            getBookings();


        const customers =
            getArray(
                "adminCustomers"
            );


        const providers =
            getArray(
                "adminProviders"
            );


        const products =
            getArray(
                "adminProducts"
            );


        const services =
            getArray(
                "adminServices"
            );


        const subscriptions =
            getArray(
                "adminSubscriptions"
            );


        const reviews =
            getArray(
                "adminReviews"
            );


        const orders =
            allOrders.filter(
                function (order) {

                    return isInSelectedPeriod(
                        getOrderDate(
                            order
                        )
                    );

                }
            );


        const bookings =
            allBookings.filter(
                function (booking) {

                    return isInSelectedPeriod(
                        getBookingDate(
                            booking
                        )
                    );

                }
            );


        updateMainStats(
            orders,
            bookings,
            customers
        );


        renderRevenueChart(
            orders,
            bookings
        );


        renderOrderDonut( orders,
            [
                "Pending",
                "Confirmed",
                "Preparing",
                "Ready",
                "Out for Delivery",
                "Delivered",
                "Rejected",
                "Cancelled"
            ]
        );


        renderStatusList(
            "bookingStatusList",
            bookings,
            [
                "Pending",
                "Confirmed",
                "Completed",
                "Cancelled"
            ]
        );


        renderPaymentMethods(
            orders,
            bookings
        );


        renderOverview(
            providers,
            products,
            services,
            subscriptions
        );


        renderTopProviders(
            orders,
            bookings
        );


        renderTopServices(
            bookings
        );


        renderPerformance(
            orders,
            bookings,
            subscriptions,
            reviews
        );

    }


    function updateMainStats(orders,bookings,customers){const receipts=EventBoxMarketplace.payments().filter(p=>p.__source==='eb.payments'&&['Paid','Succeeded'].includes(p.status)&&isInSelectedPeriod(p.date));document.getElementById('totalRevenue').textContent=formatMoney(receipts.reduce((n,p)=>n+Number(p.amountJod),0));document.getElementById('totalOrders').textContent=orders.length;document.getElementById('totalBookings').textContent=bookings.length;document.getElementById('totalCustomers').textContent=customers.length;document.getElementById('revenueCaption').textContent='Recorded demo receipts — no real money charged';}


    function renderRevenueChart(){const chart=document.getElementById('revenueChart'),days=getChartDays(),monthly=periodFilter.value==='365'||periodFilter.value==='all',payments=EventBoxMarketplace.payments().filter(p=>p.__source==='eb.payments'&&['Paid','Succeeded'].includes(p.status));chart.replaceChildren();const bucket=(d,index)=>{const next=days[index+1];return payments.filter(p=>{const t=new Date(p.date);if(isNaN(t))return false;if(monthly)return t.getFullYear()===d.getFullYear()&&t.getMonth()===d.getMonth();const start=new Date(d.getFullYear(),d.getMonth(),d.getDate());const end=next?new Date(next.getFullYear(),next.getMonth(),next.getDate()):new Date(start.getTime()+864e5);return t>=start&&t<end;}).reduce((n,p)=>n+Number(p.amountJod||0),0);};const values=days.map(bucket),max=Math.max(...values,0);chart.classList.toggle('is-empty',max<=0);if(max<=0){chart.innerHTML='<div class="an-empty"><i class="fa-solid fa-chart-line" aria-hidden="true"></i><strong>No revenue recorded yet</strong><span>Paid receipts for the selected period will appear here.</span></div>';return;}const W=760,H=240,L=64,R=16,T=16,B=34,top=Math.ceil(max/4)*4||4,x=k=>L+(days.length===1?0:k*(W-L-R)/(days.length-1)),y=v=>T+(H-T-B)*(1-v/top);let grid='';for(let g=0;g<=4;g++){const v=top*g/4,yy=y(v);grid+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" class="an-grid"/><text x="'+(L-10)+'" y="'+(yy+4)+'" class="an-axis" text-anchor="end">'+escapeHtml(formatMoney(v).replace('.00',''))+'</text>';}const pts=values.map((v,k)=>x(k)+','+y(v)).join(' ');const area='M'+x(0)+','+y(0)+' L'+pts.split(' ').join(' L')+' L'+x(values.length-1)+','+y(0)+' Z';let marks='';values.forEach((v,k)=>{const label=monthly?days[k].toLocaleDateString('en-GB',{month:'short',year:'2-digit'}):days[k].toLocaleDateString('en-GB',{day:'2-digit',month:'short'});marks+='<circle cx="'+x(k)+'" cy="'+y(v)+'" r="4.5" class="an-dot"><title>'+escapeHtml(label+': '+formatMoney(v))+'</title></circle><text x="'+x(k)+'" y="'+(H-10)+'" class="an-axis" text-anchor="middle">'+escapeHtml(label)+'</text>';});chart.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" class="an-line" role="img" aria-label="Revenue over the selected period"><defs><linearGradient id="anFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A65B60" stop-opacity=".32"/><stop offset="1" stop-color="#A65B60" stop-opacity="0"/></linearGradient></defs>'+grid+'<path d="'+area+'" fill="url(#anFill)"/><polyline points="'+pts+'" class="an-path"/>'+marks+'</svg>';}
    function renderOrderDonut(orders,statuses){const box=document.getElementById('orderStatusList');const colors=['var(--an-1,#DEBAB6)','var(--an-2,#700B12)','var(--an-3,#A65B60)','var(--an-4,#948580)','var(--an-5,#A65B60)','var(--an-6,#4B0000)','#C98F6B','#CDBFB8'];const total=orders.length;box.innerHTML='';box.classList.toggle('is-empty',!total);if(!total){box.innerHTML='<div class="an-empty an-empty-sm"><i class="fa-solid fa-chart-pie" aria-hidden="true"></i><strong>No orders in this period</strong><span>Order statuses will appear once orders are placed.</span></div>';return;}const counts=statuses.map(st=>orders.filter(o=>o.status===st).length);const other=total-counts.reduce((a,b)=>a+b,0);let acc=0,stops=[];counts.forEach((c,k)=>{if(!c)return;const a=acc/total*360;acc+=c;stops.push(colors[k]+' '+a+'deg '+(acc/total*360)+'deg');});if(other>0)stops.push('#D9E1E5 '+(acc/total*360)+'deg 360deg');let legend='';statuses.forEach((st,k)=>{legend+='<li><i style="background:'+colors[k]+'"></i><span>'+escapeHtml(st)+'</span><strong>'+counts[k]+'</strong><em>'+Math.round(counts[k]/total*1000)/10+'%</em></li>';});box.innerHTML='<div class="an-donut" style="background:conic-gradient('+stops.join(',')+')"><div><strong>'+total+'</strong><span>Orders</span></div></div><ul class="an-legend">'+legend+'</ul>';}


    function getChartDays() {

        let count =
            7;


        if (
            periodFilter.value ===
            "30"
        ) {

            count =
                10;

        } else if (
            periodFilter.value ===
            "90"
        ) {

            count =
                12;

        } else if (
            periodFilter.value ===
            "365"

            ||

            periodFilter.value ===
            "all"
        ) {

            count =
                12;

        }


        const today =
            new Date();


        const days =
            [];


        if (
            periodFilter.value ===
            "365"

            ||

            periodFilter.value ===
            "all"
        ) {

            for (
                let i = count - 1;
                i >= 0;
                i--
            ) {

                days.push(
                    new Date(
                        today.getFullYear(),
                        today.getMonth() - i,
                        1
                    )
                );

            }


            return days;

        }


        const interval =
            Math.max(
                1,
                Math.floor(
                    Number(
                        periodFilter.value
                    )
                    /
                    count
                )
            );


        for (
            let i = count - 1;
            i >= 0;
            i--
        ) {

            const date =
                new Date(
                    today
                );


            date.setDate(
                today.getDate()
                -
                i * interval
            );


            days.push(
                date
            );

        }


        return days;

    }


    function renderStatusList(
        elementId,
        data,
        statuses
    ) {

        const container =
            document.getElementById(
                elementId
            );


        container.innerHTML =
            "";


        const total =
            data.length;
        container.classList.toggle("is-empty", !total);
        if (!total) { container.innerHTML = '<div class="an-empty an-empty-sm"><i class="fa-regular fa-calendar" aria-hidden="true"></i><strong>No bookings in this period</strong><span>Booking statuses will appear here.</span></div>'; return; }


        statuses.forEach(
            function (status) {

                const count =
                    data.filter(
                        function (item) {

                            return (
                                item.status ===
                                status
                            );

                        }
                    ).length;


                const percent =
                    total
                        ? Math.round(
                            count
                            /
                            total
                            *
                            100
                        )
                        : 0;


                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "status-item";


                item.innerHTML = `

                    <span class="status-name">
                        ${escapeHtml(status)}
                    </span>


                    <div class="status-progress">

                        <div
                            class="status-fill"
                            style="width:${percent}%"
                        ></div>

                    </div>


                    <span class="status-count">
                        ${count}
                    </span>

                `;


                container.appendChild(
                    item
                );

            }
        );

    }


    function renderPaymentMethods(
        orders,
        bookings
    ) {

        const container =
            document.getElementById(
                "paymentMethods"
            );


        container.innerHTML =
            "";


        const methods = {};


        [
            ...orders,
            ...bookings
        ].forEach(
            function (item) {

                const method =
                    item.paymentMethod
                    ||
                    "Unknown";


                methods[method] =
                    (
                        methods[method]
                        ||
                        0
                    )
                    +
                    1;

            }
        );


        const entries =
            Object.entries(
                methods
            )
                .sort(
                    function (a, b) {

                        return (
                            b[1]
                            -
                            a[1]
                        );

                    }
                );


        if (
            entries.length ===
            0
        ) {

            container.innerHTML = `
                <div class="mini-empty" style="display:block;">
                    No payment data available.
                </div>
            `;


            return;

        }


        entries.forEach(
            function (
                [method, count]
            ) {

                const element =
                    document.createElement(
                        "div"
                    );


                element.className =
                    "payment-method";


                element.innerHTML = `

                    <div class="payment-method-icon">
                        <i class="${getPaymentIcon(method)}"></i>
                    </div>


                    <div class="payment-method-info">

                        <strong>
                            ${escapeHtml(method)}
                        </strong>

                        <span>
                            Transactions
                        </span>

                    </div>


                    <span class="payment-method-count">
                        ${count}
                    </span>

                `;


                container.appendChild(
                    element
                );

            }
        );

    }


    function renderOverview(
        providers,
        products,
        services,
        subscriptions
    ) {

        document.getElementById(
            "overviewProviders"
        ).textContent =
            providers.length;


        document.getElementById(
            "overviewProducts"
        ).textContent =
            products.length;


        document.getElementById(
            "overviewServices"
        ).textContent =
            services.length;


        document.getElementById(
            "overviewSubscriptions"
        ).textContent =
            subscriptions.length;

    }


    function renderTopProviders(
        orders,
        bookings
    ) {

        const providerMap = {};


        orders.forEach(
            function (order) {

                if (
                    order.status ===
                    "Cancelled"
                ) {

                    return;

                }


                const id =
                    order.providerId
                    ||
                    order.providerName
                    ||
                    "Unknown";


                if (
                    !providerMap[id]
                ) {

                    providerMap[id] = {
                        name:
                            order.providerName
                            ||
                            "Unknown Shop Owner",

                        transactions:
                            0,

                        revenue:
                            0
                    };

                }


                providerMap[id].transactions++;


                if (
                    order.paymentStatus ===
                    "Paid"
                ) {

                    providerMap[id].revenue +=
                        getOrderTotal(
                            order
                        );

                }

            }
        );


        bookings.forEach(
            function (booking) {

                if (
                    booking.status ===
                    "Cancelled"
                ) {

                    return;

                }


                const id =
                    booking.providerId
                    ||
                    booking.providerName
                    ||
                    "Unknown";


                if (
                    !providerMap[id]
                ) {

                    providerMap[id] = {
                        name:
                            booking.providerName
                            ||
                            "Unknown Shop Owner",

                        transactions:
                            0,

                        revenue:
                            0
                    };

                }


                providerMap[id].transactions++;


                if (
                    booking.paymentStatus ===
                    "Paid"
                ) {

                    providerMap[id].revenue +=
                        Number(
                            booking.amount || 0
                        );

                }

            }
        );


        const top =
            Object.values(
                providerMap
            )
                .sort(
                    function (a, b) {

                        return (
                            b.revenue
                            -
                            a.revenue
                        );

                    }
                )
                .slice(
                    0,
                    5
                );


        const body =
            document.getElementById(
                "topProvidersBody"
            );


        const empty =
            document.getElementById(
                "providersEmpty"
            );


        body.innerHTML =
            "";


        if (
            top.length ===
            0
        ) {

            empty.style.display = "block"; body.closest(".table-wrapper").hidden = true;


            return;

        }


        empty.style.display = "none"; body.closest(".table-wrapper").hidden = false;


        top.forEach(
            function (
                provider,
                index
            ) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>
                        <span class="rank">
                            ${index + 1}
                        </span>

                        &nbsp;

                        <strong>
                            ${escapeHtml(provider.name)}
                        </strong>
                    </td>

                    <td>
                        ${provider.transactions}
                    </td>

                    <td>
                        <strong>
                            ${formatMoney(provider.revenue)}
                        </strong>
                    </td>

                `;


                body.appendChild(
                    row
                );

            }
        );

    }


    function renderTopServices(
        bookings
    ) {

        const serviceMap = {};


        bookings.forEach(
            function (booking) {

                if (
                    booking.status ===
                    "Cancelled"
                ) {

                    return;

                }


                const id =
                    booking.serviceId
                    ||
                    booking.serviceName
                    ||
                    "Unknown";


                if (
                    !serviceMap[id]
                ) {

                    serviceMap[id] = {
                        name:
                            booking.serviceName
                            ||
                            "Unknown Service",

                        bookings:
                            0,

                        revenue:
                            0
                    };

                }


                serviceMap[id].bookings++;


                if (
                    booking.paymentStatus ===
                    "Paid"
                ) {

                    serviceMap[id].revenue +=
                        Number(
                            booking.amount || 0
                        );

                }

            }
        );


        const top =
            Object.values(
                serviceMap
            )
                .sort(
                    function (a, b) {

                        return (
                            b.bookings
                            -
                            a.bookings
                        );

                    }
                )
                .slice(
                    0,
                    5
                );


        const body =
            document.getElementById(
                "topServicesBody"
            );


        const empty =
            document.getElementById(
                "servicesEmpty"
            );


        body.innerHTML =
            "";


        if (
            top.length ===
            0
        ) {

            empty.style.display = "block"; body.closest(".table-wrapper").hidden = true;


            return;

        }


        empty.style.display = "none"; body.closest(".table-wrapper").hidden = false;


        top.forEach(
            function (
                service,
                index
            ) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>
                        <span class="rank">
                            ${index + 1}
                        </span>

                        &nbsp;

                        <strong>
                            ${escapeHtml(service.name)}
                        </strong>
                    </td>

                    <td>
                        ${service.bookings}
                    </td>

                    <td>
                        <strong>
                            ${formatMoney(service.revenue)}
                        </strong>
                    </td>

                `;


                body.appendChild(
                    row
                );

            }
        );

    }


    function renderPerformance(
        orders,
        bookings,
        subscriptions,
        reviews
    ) {

        const validOrders =
            orders.filter(
                function (order) {

                    return (
                        order.status !==
                        "Cancelled"
                    );

                }
            );


        const validBookings =
            bookings.filter(
                function (booking) {

                    return (
                        booking.status !==
                        "Cancelled"
                    );

                }
            );


        const orderRevenue =
            validOrders.reduce(
                function (
                    total,
                    order
                ) {

                    return (
                        total
                        +
                        getOrderTotal(
                            order
                        )
                    );

                },
                0
            );


        const bookingRevenue =
            validBookings.reduce(
                function (
                    total,
                    booking
                ) {

                    return (
                        total
                        +
                        Number(
                            booking.amount || 0
                        )
                    );

                },
                0
            );


        document.getElementById(
            "averageOrderValue"
        ).textContent =
            formatMoney(
                validOrders.length
                    ? orderRevenue
                        /
                        validOrders.length
                    : 0
            );


        document.getElementById(
            "averageBookingValue"
        ).textContent =
            formatMoney(
                validBookings.length
                    ? bookingRevenue
                        /
                        validBookings.length
                    : 0
            );


        const delivered =
            orders.filter(
                function (order) {

                    return (
                        order.status ===
                        "Delivered"
                    );

                }
            ).length;


        document.getElementById(
            "orderCompletionRate"
        ).textContent =
            `${percentage(
                delivered,
                orders.length
            )}%`;


        const completedBookings =
            bookings.filter(
                function (booking) {

                    return (
                        booking.status ===
                        "Completed"
                    );

                }
            ).length;


        document.getElementById(
            "bookingCompletionRate"
        ).textContent =
            `${percentage(
                completedBookings,
                bookings.length
            )}%`;


        document.getElementById(
            "activeSubscriptions"
        ).textContent =
            subscriptions.filter(
                function (subscription) {

                    return (
                        subscription.status ===
                        "Active"
                    );

                }
            ).length;


        const publishedReviews =
            reviews.filter(
                function (review) {

                    return (
                        review.status ===
                        "Published"
                    );

                }
            );


        const rating =
            publishedReviews.length
                ? publishedReviews.reduce(
                    function (
                        total,
                        review
                    ) {

                        return (
                            total
                            +
                            Number(
                                review.rating || 0
                            )
                        );

                    },
                    0
                )
                /
                publishedReviews.length
                : 0;


        document.getElementById(
            "averageReviewRating"
        ).textContent =
            `${rating.toFixed(1)} / 5`;

    }


    function percentage(
        value,
        total
    ) {

        if (
            total <= 0
        ) {

            return 0;

        }


        return Math.round(
            value
            /
            total
            *
            100
        );

    }


    function getPaymentIcon(method) {

        const value =
            String(
                method || ""
            ).toLowerCase();


        if (
            value.includes(
                "cash"
            )
        ) {

            return "fa-solid fa-money-bill-wave";

        }


        if (
            value.includes(
                "bank"
            )
        ) {

            return "fa-solid fa-building-columns";

        }


        if (
            value.includes(
                "wallet"
            )
        ) {

            return "fa-solid fa-wallet";

        }


        return "fa-solid fa-credit-card";

    }


    function getDateKey(date) {

        return `${date.getFullYear()}-${
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                "0"
            )
        }-${
            String(
                date.getDate()
            ).padStart(
                2,
                "0"
            )
        }`;

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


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


    function updateNotificationBadge() {

        const notifications =
            getArray(
                "adminNotifications"
            );


        const unread =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            unread;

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


    periodFilter.addEventListener(
        "change",
        refreshAnalytics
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


    for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshAnalytics);
    loadAdminInfo();

    updateNotificationBadge();

    refreshAnalytics();

});