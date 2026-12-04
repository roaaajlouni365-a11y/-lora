document.addEventListener("DOMContentLoaded", function () {

    const messagesTableBody =
        document.getElementById(
            "messagesTableBody"
        );

    const messageSearch =
        document.getElementById(
            "messageSearch"
        );

    const categoryFilter =
        document.getElementById(
            "categoryFilter"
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

    const messageModal =
        document.getElementById(
            "messageModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedMessageId =
        null;


    let deletingMessageId =
        null;


    const defaultMessages = [
        {
            id: 25001,

            customerId: 5001,

            name: "Sarah Ahmad",

            email: "sarah@example.com",

            phone: "0790000001",

            subject: "Question about birthday gift delivery",

            category: "General",

            message:
                "Can I schedule a gift to be delivered on a specific birthday date?",

            status: "Unread",

            adminReply: "",

            createdAt:
                "2026-10-12T13:30:00"
        },

        {
            id: 25002,

            customerId: 5002,

            name: "Omar Ali",

            email: "omar@example.com",

            phone: "0790000002",

            subject: "Booking support",

            category: "Support",

            message:
                "I need help changing the time of my existing booking.",

            status: "Read",

            adminReply: "",

            createdAt:
                "2026-10-12T11:10:00"
        },

        {
            id: 25003,

            customerId: null,

            name: "Hassan Saleh",

            email: "hassan.business@example.com",

            phone: "0780001122",

            subject: "Interested in becoming a provider",

            category: "Business",

            message:
                "I own a gift shop and would like to know how I can join Event Box as a provider.",

            status: "Replied",

            adminReply:
                "Thank you for your interest. You can register as a provider and submit your business information for verification.",

            repliedAt:
                "2026-10-11T15:00:00",

            createdAt:
                "2026-10-11T10:40:00"
        },

        {
            id: 25004,

            customerId: 5003,

            name: "Lina Mohammad",

            email: "lina@example.com",

            phone: "0790000003",

            subject: "Website issue during checkout",

            category: "Technical",

            message:
                "The checkout page briefly stopped responding when I tried to place an order.",

            status: "Resolved",

            adminReply:
                "The issue was reviewed and the checkout page is currently working normally.",

            repliedAt:
                "2026-10-10T14:30:00",

            resolvedAt:
                "2026-10-10T15:00:00",

            createdAt:
                "2026-10-10T09:20:00"
        },

        {
            id: 25005,

            customerId: null,

            name: "Maya Khaled",

            email: "maya@example.com",

            phone: "",

            subject: "General inquiry",

            category: "Other",

            message:
                "Do you currently support event planning services outside Amman?",

            status: "Unread",

            adminReply: "",

            createdAt:
                "2026-10-09T16:45:00"
        }
    ];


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


    function getMessages() {

        const stored =
            localStorage.getItem(
                "adminContactMessages"
            );


        if (!stored) {

            localStorage.setItem(
                "adminContactMessages",
                JSON.stringify(
                    defaultMessages
                )
            );


            return [
                ...defaultMessages
            ];

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let messages =
        getMessages();


    function saveMessages() {

        localStorage.setItem(
            "adminContactMessages",
            JSON.stringify(
                messages
            )
        );

    }


    function renderMessages(
        data = messages
    ) {

        messagesTableBody.innerHTML =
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
            function (message) {

                const row =
                    document.createElement(
                        "tr"
                    );


                if (
                    message.status ===
                    "Unread"
                ) {

                    row.classList.add(
                        "unread-row"
                    );

                }


                row.innerHTML = `

                    <td>

                        <div class="sender-cell">

                            <strong>
                                ${escapeHtml(
                                    message.name
                                    ||
                                    "Unknown"
                                )}
                            </strong>

                            <span>
                                ${escapeHtml(
                                    message.email
                                    ||
                                    "-"
                                )}
                            </span>

                        </div>

                    </td>


                    <td>

                        <div class="subject-cell">

                            <strong>
                                ${escapeHtml(
                                    message.subject
                                    ||
                                    "-"
                                )}
                            </strong>

                            <span class="message-preview">
                                ${escapeHtml(
                                    message.message
                                    ||
                                    ""
                                )}
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="category-badge category-${normalize(
                                message.category
                            )}"
                        >
                            ${escapeHtml(
                                message.category
                                ||
                                "General"
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(
                                message.status
                            )}"
                        >
                            ${escapeHtml(
                                message.status
                                ||
                                "Unread"
                            )}
                        </span>

                    </td>


                    <td>
                        ${formatDateTime(
                            message.createdAt
                        )}
                    </td>


                    <td>

                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn view-btn"
                                data-id="${message.id}"
                                title="View Message"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn read-btn"
                                data-id="${message.id}"
                                title="Mark Read"
                            >
                                <i class="fa-solid fa-envelope-open"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${message.id}"
                                title="Delete Message"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </td>

                `;


                messagesTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openMessageModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".read-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            markMessageRead(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".delete-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDeleteModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openMessageModal(id) {

        const message =
            messages.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!message) {

            return;

        }


        selectedMessageId =
            message.id;


        if (
            message.status ===
            "Unread"
        ) {

            message.status =
                "Read";


            message.readAt =
                new Date()
                    .toISOString();


            saveMessages();

        }


        document.getElementById(
            "modalMessageId"
        ).textContent =
            `Message #${message.id}`;


        document.getElementById(
            "modalSender"
        ).textContent =
            message.name
            ||
            "-";


        document.getElementById(
            "modalEmail"
        ).textContent =
            message.email
            ||
            "-";


        document.getElementById(
            "modalPhone"
        ).textContent =
            message.phone
            ||
            "No phone provided";


        document.getElementById(
            "modalCategory"
        ).textContent =
            message.category
            ||
            "-";


        document.getElementById(
            "modalStatus"
        ).textContent =
            message.status
            ||
            "-";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                message.createdAt
            );


        document.getElementById(
            "modalCustomerReference"
        ).textContent =
            message.customerId
                ? `#${message.customerId}`
                : "Guest";


        document.getElementById(
            "modalSubject"
        ).textContent =
            message.subject
            ||
            "-";


        document.getElementById(
            "modalMessageText"
        ).textContent =
            message.message
            ||
            "-";


        document.getElementById(
            "messageStatus"
        ).value =
            message.status
            ||
            "Read";


        document.getElementById(
            "adminReply"
        ).value =
            message.adminReply
            ||
            "";


        const previousReplyBox =
            document.getElementById(
                "previousReplyBox"
            );


        if (
            message.adminReply
        ) {

            previousReplyBox.style.display =
                "block";


            document.getElementById(
                "previousReplyText"
            ).textContent =
                message.adminReply;

        } else {

            previousReplyBox.style.display =
                "none";

        }


        const customerButton =
            document.getElementById(
                "viewCustomerBtn"
            );


        if (
            message.customerId
        ) {

            customerButton.href =
                `admin-customer-details.html?id=${message.customerId}`;


            customerButton.style.display =
                "flex";

        } else {

            customerButton.style.display =
                "none";

        }


        updateStatistics();

        filterMessages();


        messageModal.classList.add(
            "show"
        );

    }


    function closeMessageModal() {

        selectedMessageId =
            null;


        messageModal.classList.remove(
            "show"
        );

    }


    function saveMessageChanges() {

        if (
            selectedMessageId ===
            null
        ) {

            return;

        }


        const index =
            messages.findIndex(
                function (message) {

                    return (
                        Number(message.id) ===
                        Number(selectedMessageId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        const status =
            document.getElementById(
                "messageStatus"
            ).value;


        const reply =
            document.getElementById(
                "adminReply"
            )
                .value
                .trim();


        messages[index].status =
            status;


        messages[index].adminReply =
            reply;


        messages[index].updatedAt =
            new Date()
                .toISOString();


        if (
            reply
            &&
            (
                status ===
                "Read"

                ||

                status ===
                "Unread"
            )
        ) {

            messages[index].status =
                "Replied";

        }


        if (
            messages[index].status ===
            "Replied"
        ) {

            messages[index].repliedAt =
                new Date()
                    .toISOString();

        }


        if (
            messages[index].status ===
            "Resolved"
        ) {

            messages[index].resolvedAt =
                new Date()
                    .toISOString();

        }


        saveMessages();


        closeMessageModal();


        updateStatistics();

        filterMessages();


        showToast(
            "Contact message updated successfully."
        );

    }


    function markMessageRead(id) {

        const index =
            messages.findIndex(
                function (message) {

                    return (
                        Number(message.id) ===
                        Number(id)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        if (
            messages[index].status ===
            "Unread"
        ) {

            messages[index].status =
                "Read";


            messages[index].readAt =
                new Date()
                    .toISOString();


            saveMessages();


            updateStatistics();

            filterMessages();


            showToast(
                "Message marked as read."
            );

        } else {

            showToast(
                "Message is already read."
            );

        }

    }


    function markAllRead() {

        const hasUnread =
            messages.some(
                function (message) {

                    return (
                        message.status ===
                        "Unread"
                    );

                }
            );


        if (!hasUnread) {

            showToast(
                "All messages are already read."
            );


            return;

        }


        const now =
            new Date()
                .toISOString();


        messages.forEach(
            function (message) {

                if (
                    message.status ===
                    "Unread"
                ) {

                    message.status =
                        "Read";


                    message.readAt =
                        now;

                }

            }
        );


        saveMessages();


        updateStatistics();

        filterMessages();


        showToast(
            "All messages marked as read."
        );

    }


    function openDeleteModal(id) {

        deletingMessageId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingMessageId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingMessageId ===
            null
        ) {

            return;

        }


        messages =
            messages.filter(
                function (message) {

                    return (
                        Number(message.id) !==
                        Number(deletingMessageId)
                    );

                }
            );


        saveMessages();


        closeDeleteModal();


        updateStatistics();

        filterMessages();


        showToast(
            "Contact message deleted successfully."
        );

    }


    function filterMessages() {

        const search =
            messageSearch
                .value
                .trim()
                .toLowerCase();


        const category =
            categoryFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            messages.filter(
                function (message) {

                    const matchesSearch =

                        String(
                            message.name || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            message.email || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            message.subject || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            message.message || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesCategory =

                        category ===
                        "All"

                        ||

                        message.category ===
                        category;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        message.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesCategory
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortMessages(
                filtered
            );


        renderMessages(
            filtered
        );

    }


    function sortMessages(data) {

        const sorted =
            [...data];


        if (
            sortFilter.value ===
            "Oldest"
        ) {

            sorted.sort(
                function (a, b) {

                    return (
                        new Date(a.createdAt)
                        -
                        new Date(b.createdAt)
                    );

                }
            );

        } else {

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
            "totalMessages"
        ).textContent =
            messages.length;


        document.getElementById(
            "unreadMessages"
        ).textContent =
            messages.filter(
                function (message) {

                    return (
                        message.status ===
                        "Unread"
                    );

                }
            ).length;


        document.getElementById(
            "repliedMessages"
        ).textContent =
            messages.filter(
                function (message) {

                    return (
                        message.status ===
                        "Replied"
                    );

                }
            ).length;


        document.getElementById(
            "resolvedMessages"
        ).textContent =
            messages.filter(
                function (message) {

                    return (
                        message.status ===
                        "Resolved"
                    );

                }
            ).length;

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


    function formatDateTime(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replace(/\s+/g, "-");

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


    messageSearch.addEventListener(
        "input",
        filterMessages
    );


    categoryFilter.addEventListener(
        "change",
        filterMessages
    );


    statusFilter.addEventListener(
        "change",
        filterMessages
    );


    sortFilter.addEventListener(
        "change",
        filterMessages
    );


    document.getElementById(
        "markAllReadBtn"
    ).addEventListener(
        "click",
        markAllRead
    );


    document.getElementById(
        "closeMessageModal"
    ).addEventListener(
        "click",
        closeMessageModal
    );


    document.getElementById(
        "saveMessageBtn"
    ).addEventListener(
        "click",
        saveMessageChanges
    );


    document.getElementById(
        "cancelDeleteBtn"
    ).addEventListener(
        "click",
        closeDeleteModal
    );


    document.getElementById(
        "confirmDeleteBtn"
    ).addEventListener(
        "click",
        confirmDelete
    );


    messageModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                messageModal
            ) {

                closeMessageModal();

            }

        }
    );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                closeDeleteModal();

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

    updateStatistics();

    filterMessages();

});
