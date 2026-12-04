document.addEventListener("DOMContentLoaded", function () {

    const helpSearch =
        document.getElementById(
            "helpSearch"
        );

    const faqList =
        document.getElementById(
            "faqList"
        );

    const faqEmpty =
        document.getElementById(
            "faqEmpty"
        );

    const supportModal =
        document.getElementById(
            "supportModal"
        );

    const formError =
        document.getElementById(
            "formError"
        );


    const helpTopics = [
        {
            id: 1,

            category: "Orders",

            question:
                "How do I update an order status?",

            answer:
                "Open Orders, select the required order, then use the status controls on the order details page. You can also open the tracking page for shipment progress."
        },

        {
            id: 2,

            category: "Bookings",

            question:
                "How do I create a booking manually?",

            answer:
                "Open the Bookings page and use Create Booking. Select the customer, service, provider, date and time, then save the booking."
        },

        {
            id: 3,

            category: "Shop Owners",

            question:
                "How do I verify a new provider?",

            answer:
                "Go to Shop Owner Verification, review the submitted business information and documents, then approve or reject the verification request."
        },

        {
            id: 4,

            category: "Products",

            question:
                "How do I add a new product?",

            answer:
                "Open Products and choose Add Product. Enter the provider, category, product information, pricing, inventory and status, then save."
        },

        {
            id: 5,

            category: "Services",

            question:
                "How do I manage service availability?",

            answer:
                "Open the service details or add-service page and manage the service schedule, price, provider and availability settings."
        },

        {
            id: 6,

            category: "Payments",

            question:
                "Where can I review payments and refunds?",

            answer:
                "Use the Payments page to review payment records and the Returns & Refunds page to manage refund requests."
        },

        {
            id: 7,

            category: "Notifications",

            question:
                "How do I send a notification?",

            answer:
                "Open Notifications and select Send Notification. Choose the audience, type, priority and message, then send it."
        },

        {
            id: 8,

            category: "Content",

            question:
                "How do I update homepage content?",

            answer:
                "Open Content Management. From there you can update the homepage hero, additional sections, About content, FAQs and policies."
        },

        {
            id: 9,

            category: "Settings",

            question:
                "How do I change platform fees?",

            answer:
                "Open Settings and select the Business tab. You can update provider commission, delivery fees, minimum order values and refund settings."
        },

        {
            id: 10,

            category: "Permissions",

            question:
                "How do I create an admin role?",

            answer:
                "Open Roles & Permissions, select Add Role, choose an access level and select the required permissions before saving."
        },

        {
            id: 11,

            category: "Analytics",

            question:
                "Where can I see platform performance?",

            answer:
                "Open Analytics to review revenue, orders, bookings, provider performance, popular services and other key indicators."
        },

        {
            id: 12,

            category: "Account",

            question:
                "How do I update my admin profile?",

            answer:
                "Open Profile from the admin menu. You can update your name, email, phone, bio and password from there."
        }
    ];


    function renderFaq(
        topics = helpTopics
    ) {

        faqList.innerHTML =
            "";


        if (
            topics.length ===
            0
        ) {

            faqList.style.display =
                "none";


            faqEmpty.style.display =
                "block";


            return;

        }


        faqList.style.display =
            "flex";


        faqEmpty.style.display =
            "none";


        topics.forEach(
            function (topic) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "faq-item";


                item.innerHTML = `

                    <button
                        type="button"
                        class="faq-question"
                    >
                        <span>
                            ${escapeHtml(
                                topic.question
                            )}
                        </span>

                        <i class="fa-solid fa-chevron-down"></i>
                    </button>


                    <div class="faq-answer">

                        <p>
                            ${escapeHtml(
                                topic.answer
                            )}
                        </p>

                        <span class="faq-category">
                            ${escapeHtml(
                                topic.category
                            )}
                        </span>

                    </div>

                `;


                item
                    .querySelector(
                        ".faq-question"
                    )
                    .addEventListener(
                        "click",
                        function () {

                            item.classList.toggle(
                                "open"
                            );

                        }
                    );


                faqList.appendChild(
                    item
                );

            }
        );

    }


    function filterFaq() {

        const search =
            helpSearch
                .value
                .trim()
                .toLowerCase();


        const filtered =
            helpTopics.filter(
                function (topic) {

                    return (
                        topic.question
                            .toLowerCase()
                            .includes(search)

                        ||

                        topic.answer
                            .toLowerCase()
                            .includes(search)

                        ||

                        topic.category
                            .toLowerCase()
                            .includes(search)
                    );

                }
            );


        renderFaq(
            filtered
        );

    }


    function openSupportModal() {

        clearSupportForm();


        supportModal.classList.add(
            "show"
        );

    }


    function closeSupportModal() {

        supportModal.classList.remove(
            "show"
        );

    }


    function clearSupportForm() {

        document.getElementById(
            "supportCategory"
        ).value =
            "General";


        document.getElementById(
            "supportPriority"
        ).value =
            "Medium";


        document.getElementById(
            "supportSubject"
        ).value =
            "";


        document.getElementById(
            "supportMessage"
        ).value =
            "";


        formError.textContent =
            "";


        formError.classList.remove(
            "show"
        );

    }


    function submitSupportRequest() {

        const subject =
            document.getElementById(
                "supportSubject"
            )
                .value
                .trim();


        const message =
            document.getElementById(
                "supportMessage"
            )
                .value
                .trim();


        if (!subject) {

            showError(
                "Please enter a subject."
            );


            return;

        }


        if (!message) {

            showError(
                "Please describe the issue or question."
            );


            return;

        }


        const tickets =
            getArray(
                "adminHelpTickets"
            );


        const now =
            new Date()
                .toISOString();


        tickets.unshift(
            {
                id:
                    generateTicketId(
                        tickets
                    ),

                category:
                    document.getElementById(
                        "supportCategory"
                    ).value,

                priority:
                    document.getElementById(
                        "supportPriority"
                    ).value,

                subject,

                message,

                status:
                    "Open",

                submittedBy:
                    getAdminName(),

                createdAt:
                    now
            }
        );


        localStorage.setItem(
            "adminHelpTickets",
            JSON.stringify(
                tickets
            )
        );


        closeSupportModal();


        showToast(
            "Support request submitted successfully."
        );

    }


    function generateTicketId(
        tickets
    ) {

        if (
            tickets.length ===
            0
        ) {

            return 29001;

        }


        return (
            Math.max(
                ...tickets.map(
                    function (ticket) {

                        return Number(
                            ticket.id || 0
                        );

                    }
                ),
                29000
            )
            +
            1
        );

    }


    function getArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function updateNotificationBadge() {

        const notifications =
            getArray(
                "adminNotifications"
            );


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;

    }


    function getAdminName() {

        try {

            const profile =
                JSON.parse(
                    localStorage.getItem(
                        "adminProfile"
                    ) || "null"
                );


            if (
                profile?.name
            ) {

                return profile.name;

            }


            const currentUser =
                JSON.parse(
                    EventBoxAuth.sessionData.getItem(
                        "currentUser"
                    ) || "null"
                );


            return (
                currentUser?.name
                ||
                "Administrator"
            );

        } catch (error) {

            return "Administrator";

        }

    }


    function loadAdminInfo() {

        document.getElementById(
            "headerAdminName"
        ).textContent =
            getAdminName();

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function showToast(message) {

        const toast =
            document.getElementById(
                "toast"
            );


        document.getElementById(
            "toastMessage"
        ).textContent =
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
            2200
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


    helpSearch.addEventListener(
        "input",
        filterFaq
    );


    document.getElementById(
        "openSupportBtn"
    ).addEventListener(
        "click",
        openSupportModal
    );


    document.getElementById(
        "closeSupportModal"
    ).addEventListener(
        "click",
        closeSupportModal
    );


    document.getElementById(
        "submitSupportBtn"
    ).addEventListener(
        "click",
        submitSupportRequest
    );


    supportModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                supportModal
            ) {

                closeSupportModal();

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


    loadAdminInfo();

    updateNotificationBadge();

    renderFaq();

});