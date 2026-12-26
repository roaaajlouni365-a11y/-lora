document.addEventListener("DOMContentLoaded", function () {

    const subscriptionsTableBody =
        document.getElementById(
            "subscriptionsTableBody"
        );

    const subscriptionSearch =
        document.getElementById(
            "subscriptionSearch"
        );

    const planFilter =
        document.getElementById(
            "planFilter"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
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

    const renewalDate =
        document.getElementById(
            "renewalDate"
        );

    const autoRenew =
        document.getElementById(
            "autoRenew"
        );

    const adminNote =
        document.getElementById(
            "adminNote"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedSubscriptionId =
        null;


    const defaultSubscriptions = [
        {
            id: 16001,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            plan: "Annual",

            amount: 120,

            paymentStatus: "Paid",

            status: "Active",

            startDate: "2026-01-15",

            renewalDate: "2027-01-15",

            autoRenew: true,

            benefits: [
                "Smart event reminders",
                "Priority recommendations",
                "Special member offers"
            ],

            adminNote: "",

            createdAt: "2026-01-15T10:00:00"
        },

        {
            id: 16002,

            customerId: 5002,
            customerName: "Omar Ali",

            plan: "Monthly",

            amount: 12,

            paymentStatus: "Paid",

            status: "Active",

            startDate: "2026-09-20",

            renewalDate: "2026-10-20",

            autoRenew: true,

            benefits: [
                "Event reminders",
                "Personalized recommendations"
            ],

            adminNote: "",

            createdAt: "2026-09-20T12:00:00"
        },

        {
            id: 16003,

            customerId: 5003,
            customerName: "Lina Mohammad",

            plan: "Quarterly",

            amount: 30,

            paymentStatus: "Paid",

            status: "Active",

            startDate: "2026-08-01",

            renewalDate: "2026-11-01",

            autoRenew: false,

            benefits: [
                "Event reminders",
                "Priority suggestions"
            ],

            adminNote: "",

            createdAt: "2026-08-01T09:30:00"
        },

        {
            id: 16004,

            customerId: 5004,
            customerName: "Noor Khaled",

            plan: "Monthly",

            amount: 12,

            paymentStatus: "Pending",

            status: "Pending",

            startDate: "2026-10-12",

            renewalDate: "2026-11-12",

            autoRenew: false,

            benefits: [
                "Event reminders"
            ],

            adminNote: "Waiting for payment confirmation.",

            createdAt: "2026-10-12T08:00:00"
        },

        {
            id: 16005,

            customerId: 5005,
            customerName: "Ahmad Saleh",

            plan: "Annual",

            amount: 120,

            paymentStatus: "Paid",

            status: "Cancelled",

            startDate: "2026-03-10",

            renewalDate: "2027-03-10",

            autoRenew: false,

            benefits: [
                "Smart event reminders",
                "Priority recommendations"
            ],

            adminNote: "Cancelled by customer.",

            createdAt: "2026-03-10T11:00:00"
        }
    ];


    function getSubscriptions(){return EventBoxMarketplace.subscriptions();}


    let subscriptions =
        getSubscriptions();


    function saveSubscriptions() {

        localStorage.setItem(
            "adminSubscriptions",
            JSON.stringify(
                subscriptions
            )
        );

    }


    function renderSubscriptions(
        data = subscriptions
    ) {

        subscriptionsTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (subscription) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <a
                            href="admin-subscription-details.html?id=${subscription.id}"
                            class="subscription-id"
                        >
                            #${subscription.id}
                        </a>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    subscription.customerName
                                    ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${
                                    subscription.customerId
                                        ? `#${subscription.customerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="plan-badge plan-${normalize(subscription.plan)}"
                        >
                            ${escapeHtml(
                                subscription.plan
                                ||
                                "-"
                            )}
                        </span>

                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                subscription.amount
                            )}
                        </strong>
                    </td>


                    <td>
                        ${formatDate(
                            subscription.startDate
                        )}
                    </td>


                    <td>
                        ${formatDate(
                            subscription.renewalDate
                        )}
                    </td>


                    <td>

                        <span
                            class="renew-badge ${
                                subscription.autoRenew
                                    ? "renew-yes"
                                    : "renew-no"
                            }"
                        >
                            ${
                                subscription.autoRenew
                                    ? "Enabled"
                                    : "Disabled"
                            }
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(subscription.status)}"
                        >
                            ${escapeHtml(
                                subscription.status
                                ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-subscription-details.html?id=${subscription.id}"
                                class="action-btn"
                                title="View Subscription"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            <button
                                type="button"
                                class="action-btn edit-btn"
                                data-id="${subscription.id}"
                                title="Update Subscription"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                        </div>

                    </td>

                `;


                subscriptionsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".edit-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }


    function openStatusModal(id){EventBoxPopup.navigate('admin-subscription-details.html?id='+encodeURIComponent(id));}


    function closeStatusModal() {

        selectedSubscriptionId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveSubscription(){showToast('Subscription activation requires a successful demo checkout.');}


    function filterSubscriptions() {

        const search =
            subscriptionSearch
                .value
                .trim()
                .toLowerCase();


        const plan =
            planFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            subscriptions.filter(
                function (subscription) {

                    const matchesSearch =

                        String(
                            subscription.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            subscription.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            subscription.customerId || ""
                        )
                            .includes(search)

                        ||

                        String(
                            subscription.plan || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesPlan =

                        plan ===
                        "All"

                        ||

                        subscription.plan ===
                        plan;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        subscription.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesPlan
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortSubscriptions(
                filtered
            );


        renderSubscriptions(
            filtered
        );

    }


    function sortSubscriptions(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.createdAt)
                            -
                            new Date(b.createdAt)
                        );

                    }
                );

                break;


            case "Expiring":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.renewalDate)
                            -
                            new Date(b.renewalDate)
                        );

                    }
                );

                break;


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.amount || 0
                            )
                            -
                            Number(
                                a.amount || 0
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalSubscriptions"
        ).textContent =
            subscriptions.length;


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


        const today =
            new Date();


        const nextThirtyDays =
            new Date();


        nextThirtyDays.setDate(
            today.getDate() + 30
        );


        const expiring =
            subscriptions.filter(
                function (subscription) {

                    if (
                        subscription.status !==
                        "Active"

                        ||

                        !subscription.renewalDate
                    ) {

                        return false;

                    }


                    const renewal =
                        new Date(
                            `${subscription.renewalDate}T00:00:00`
                        );


                    return (
                        renewal >= today
                        &&
                        renewal <= nextThirtyDays
                    );

                }
            ).length;


        document.getElementById(
            "expiringSoon"
        ).textContent =
            expiring;


        const revenue =
            subscriptions
                .filter(
                    function (subscription) {

                        return (
                            subscription.paymentStatus ===
                            "Paid"

                            &&

                            subscription.status !==
                            "Cancelled"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        subscription
                    ) {

                        return (
                            total
                            +
                            Number(
                                subscription.amount || 0
                            )
                        );

                    },
                    0
                );


        document.getElementById(
            "subscriptionRevenue"
        ).textContent =
            formatMoney(
                revenue
            );

    }


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

    }


    function formatMoney(value){return value==null||value===''?'Not recorded':'JOD '+Number(value).toFixed(2);}


    function formatDate(value) {

        if (!value) {

            return "-";

        }


        const raw =
            String(value).includes("T")
                ? value
                : `${value}T00:00:00`;


        const date =
            new Date(raw);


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


    subscriptionSearch.addEventListener(
        "input",
        filterSubscriptions
    );


    planFilter.addEventListener(
        "change",
        filterSubscriptions
    );


    statusFilter.addEventListener(
        "change",
        filterSubscriptions
    );


    sortFilter.addEventListener(
        "change",
        filterSubscriptions
    );


    document.getElementById(
        "closeStatusModal"
    ).addEventListener(
        "click",
        closeStatusModal
    );


    document.getElementById(
        "saveSubscriptionBtn"
    ).addEventListener(
        "click",
        saveSubscription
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


    function refreshSubscriptions(){subscriptions=getSubscriptions();updateStatistics();filterSubscriptions();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshSubscriptions);
    loadAdminInfo();

    updateStatistics();

    filterSubscriptions();

});
