document.addEventListener("DOMContentLoaded", function () {

    const conversationsList =
        document.getElementById(
            "conversationsList"
        );

    const conversationSearch =
        document.getElementById(
            "conversationSearch"
        );

    const conversationFilter =
        document.getElementById(
            "conversationFilter"
        );

    const conversationEmpty =
        document.getElementById(
            "conversationEmpty"
        );

    const chatEmpty =
        document.getElementById(
            "chatEmpty"
        );

    const chatContent =
        document.getElementById(
            "chatContent"
        );

    const messagesArea =
        document.getElementById(
            "messagesArea"
        );

    const messageInput =
        document.getElementById(
            "messageInput"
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


    let selectedConversationId =
        null;


    const defaultMessages = [
        {
            id: 23001,

            participantType: "Customer",

            participantId: 5001,

            participantName: "Sarah Ahmad",

            subject: "Order update",

            unreadCount: 2,

            updatedAt: "2026-10-12T14:30:00",

            messages: [
                {
                    id: 1,
                    sender: "Customer",
                    text: "Hello, can you please check the status of my order?",
                    createdAt: "2026-10-12T14:20:00"
                },
                {
                    id: 2,
                    sender: "Customer",
                    text: "The order number is #10001.",
                    createdAt: "2026-10-12T14:22:00"
                }
            ]
        },

        {
            id: 23002,

            participantType: "Shop Owner",

            participantId: 6004,

            participantName: "Memory Studio",

            subject: "Booking clarification",

            unreadCount: 1,

            updatedAt: "2026-10-12T12:45:00",

            messages: [
                {
                    id: 1,
                    sender: "Shop Owner",
                    text: "We need confirmation regarding the location for booking #12001.",
                    createdAt: "2026-10-12T12:45:00"
                }
            ]
        },

        {
            id: 23003,

            participantType: "Customer",

            participantId: 5002,

            participantName: "Omar Ali",

            subject: "Booking confirmation",

            unreadCount: 0,

            updatedAt: "2026-10-11T17:10:00",

            messages: [
                {
                    id: 1,
                    sender: "Customer",
                    text: "When will my decoration booking be confirmed?",
                    createdAt: "2026-10-11T16:55:00"
                },
                {
                    id: 2,
                    sender: "Admin",
                    text: "We contacted the provider and your booking is currently being reviewed.",
                    createdAt: "2026-10-11T17:10:00"
                }
            ]
        },

        {
            id: 23004,

            participantType: "Shop Owner",

            participantId: 6003,

            participantName: "Craft Corner",

            subject: "Product listing",

            unreadCount: 0,

            updatedAt: "2026-10-10T11:25:00",

            messages: [
                {
                    id: 1,
                    sender: "Shop Owner",
                    text: "Can you confirm whether our latest custom gift product is visible?",
                    createdAt: "2026-10-10T11:10:00"
                },
                {
                    id: 2,
                    sender: "Admin",
                    text: "Yes, the product is currently active on the platform.",
                    createdAt: "2026-10-10T11:25:00"
                }
            ]
        },

        {
            id: 23005,

            participantType: "Customer",

            participantId: 5004,

            participantName: "Noor Khaled",

            subject: "Refund question",

            unreadCount: 1,

            updatedAt: "2026-10-09T18:30:00",

            messages: [
                {
                    id: 1,
                    sender: "Customer",
                    text: "My order was refunded. How long does it usually take to appear?",
                    createdAt: "2026-10-09T18:30:00"
                }
            ]
        }
    ];


    function getMessages() {

        const stored =
            localStorage.getItem(
                "adminMessages"
            );


        if (!stored) {

            localStorage.setItem(
                "adminMessages",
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


    let conversations =
        getMessages();


    function saveMessages() {

        localStorage.setItem(
            "adminMessages",
            JSON.stringify(
                conversations
            )
        );

    }


    function renderConversations(
        data = conversations
    ) {

        conversationsList.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            conversationsList.style.display =
                "none";


            conversationEmpty.style.display =
                "block";


            return;

        }


        conversationsList.style.display =
            "block";


        conversationEmpty.style.display =
            "none";


        data.forEach(
            function (conversation) {

                const button =
                    document.createElement(
                        "button"
                    );


                button.type =
                    "button";


                button.className =
                    `conversation-item ${
                        Number(conversation.id) ===
                        Number(selectedConversationId)
                            ? "active"
                            : ""
                    } ${
                        Number(conversation.unreadCount || 0) > 0
                            ? "unread"
                            : ""
                    }`;


                button.dataset.id =
                    conversation.id;


                const lastMessage =
                    getLastMessage(
                        conversation
                    );


                button.innerHTML = `

                    <div
                        class="avatar ${
                            conversation.participantType ===
                            "Shop Owner"
                                ? "provider"
                                : ""
                        }"
                    >
                        <i class="fa-solid ${
                            conversation.participantType ===
                            "Shop Owner"
                                ? "fa-store"
                                : "fa-user"
                        }"></i>
                    </div>


                    <div class="conversation-info">

                        <div class="conversation-top">

                            <strong>
                                ${escapeHtml(
                                    conversation.participantName
                                    ||
                                    "Unknown"
                                )}
                            </strong>

                            <span>
                                ${formatShortDate(
                                    conversation.updatedAt
                                )}
                            </span>

                        </div>


                        <div class="conversation-bottom">

                            <p>
                                ${escapeHtml(
                                    lastMessage
                                        ? lastMessage.text
                                        : conversation.subject
                                        || "No messages"
                                )}
                            </p>


                            ${
                                Number(
                                    conversation.unreadCount || 0
                                ) > 0
                                    ? `
                                        <span class="unread-count">
                                            ${conversation.unreadCount}
                                        </span>
                                    `
                                    : ""
                            }

                        </div>

                    </div>

                `;


                button.addEventListener(
                    "click",
                    function () {

                        openConversation(
                            Number(
                                this.dataset.id
                            )
                        );

                    }
                );


                conversationsList.appendChild(
                    button
                );

            }
        );

    }


    function openConversation(id) {

        const conversation =
            conversations.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!conversation) {

            return;

        }


        selectedConversationId =
            conversation.id;


        conversation.unreadCount =
            0;


        conversation.lastReadAt =
            new Date()
                .toISOString();


        saveMessages();


        document.getElementById(
            "chatName"
        ).textContent =
            conversation.participantName
            ||
            "-";


        document.getElementById(
            "chatMeta"
        ).textContent =
            `${conversation.participantType} • #${conversation.participantId}`;


        document.getElementById(
            "chatAvatar"
        ).innerHTML =
            `<i class="fa-solid ${
                conversation.participantType ===
                "Shop Owner"
                    ? "fa-store"
                    : "fa-user"
            }"></i>`;


        const profileBtn =
            document.getElementById(
                "profileBtn"
            );


        profileBtn.href =
            conversation.participantType ===
            "Shop Owner"
                ? `admin-provider-details.html?id=${conversation.participantId}`
                : `admin-customer-details.html?id=${conversation.participantId}`;


        chatEmpty.style.display =
            "none";


        chatContent.classList.add(
            "show"
        );


        renderChatMessages(
            conversation
        );


        renderConversations(
            filterConversationData()
        );


        updateStatistics();

    }


    function renderChatMessages(
        conversation
    ) {

        messagesArea.innerHTML =
            "";


        const messages =
            Array.isArray(
                conversation.messages
            )
                ? conversation.messages
                : [];


        messages.forEach(
            function (message) {

                const row =
                    document.createElement(
                        "div"
                    );


                row.className =
                    `message-row ${
                        message.sender ===
                        "Admin"
                            ? "admin"
                            : "other"
                    }`;


                const bubble =
                    document.createElement(
                        "div"
                    );


                bubble.className =
                    "message-bubble";


                const text =
                    document.createElement(
                        "p"
                    );


                text.textContent =
                    message.text
                    ||
                    "";


                const time =
                    document.createElement(
                        "span"
                    );


                time.className =
                    "message-time";


                time.textContent =
                    formatDateTime(
                        message.createdAt
                    );


                bubble.appendChild(
                    text
                );


                bubble.appendChild(
                    time
                );


                row.appendChild(
                    bubble
                );


                messagesArea.appendChild(
                    row
                );

            }
        );


        messagesArea.scrollTop =
            messagesArea.scrollHeight;

    }


    function sendMessage() {

        const text =
            messageInput
                .value
                .trim();


        if (
            !text
            ||
            selectedConversationId ===
            null
        ) {

            return;

        }


        const index =
            conversations.findIndex(
                function (conversation) {

                    return (
                        Number(conversation.id) ===
                        Number(selectedConversationId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        if (
            !Array.isArray(
                conversations[index].messages
            )
        ) {

            conversations[index].messages =
                [];

        }


        const now =
            new Date()
                .toISOString();


        conversations[index].messages.push(
            {
                id:
                    generateMessageId(
                        conversations[index]
                    ),

                sender:
                    "Admin",

                text,

                createdAt:
                    now
            }
        );


        conversations[index].updatedAt =
            now;


        conversations[index].unreadCount =
            0;


        saveMessages();


        messageInput.value =
            "";


        renderChatMessages(
            conversations[index]
        );


        filterConversations();


        updateStatistics();


        showToast(
            "Message sent successfully."
        );

    }


    function generateMessageId(
        conversation
    ) {

        const messages =
            Array.isArray(
                conversation.messages
            )
                ? conversation.messages
                : [];


        if (
            messages.length ===
            0
        ) {

            return 1;

        }


        return (
            Math.max(
                ...messages.map(
                    function (message) {

                        return Number(
                            message.id || 0
                        );

                    }
                )
            )
            +
            1
        );

    }


    function getLastMessage(
        conversation
    ) {

        if (
            !Array.isArray(
                conversation.messages
            )
            ||
            conversation.messages.length ===
            0
        ) {

            return null;

        }


        return conversation.messages[
            conversation.messages.length - 1
        ];

    }


    function filterConversationData() {

        const search =
            conversationSearch
                .value
                .trim()
                .toLowerCase();


        const filter =
            conversationFilter.value;


        return conversations
            .filter(
                function (conversation) {

                    const last =
                        getLastMessage(
                            conversation
                        );


                    const matchesSearch =

                        String(
                            conversation.participantName
                            ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            conversation.subject
                            ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            last?.text
                            ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesFilter =

                        filter ===
                        "All"

                        ||

                        (
                            filter ===
                            "Unread"

                            &&

                            Number(
                                conversation.unreadCount || 0
                            ) > 0
                        )

                        ||

                        (
                            filter ===
                            "Customer"

                            &&

                            conversation.participantType ===
                            "Customer"
                        )

                        ||

                        (
                            filter ===
                            "Shop Owner"

                            &&

                            conversation.participantType ===
                            "Shop Owner"
                        );


                    return (
                        matchesSearch
                        &&
                        matchesFilter
                    );

                }
            )
            .sort(
                function (a, b) {

                    return (
                        new Date(
                            b.updatedAt
                        )
                        -
                        new Date(
                            a.updatedAt
                        )
                    );

                }
            );

    }


    function filterConversations() {

        renderConversations(
            filterConversationData()
        );

    }


    function openDeleteModal() {

        if (
            selectedConversationId ===
            null
        ) {

            return;

        }


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deleteModal.classList.remove(
            "show"
        );

    }


    function deleteConversation() {

        if (
            selectedConversationId ===
            null
        ) {

            return;

        }


        conversations =
            conversations.filter(
                function (conversation) {

                    return (
                        Number(conversation.id) !==
                        Number(selectedConversationId)
                    );

                }
            );


        saveMessages();


        selectedConversationId =
            null;


        closeDeleteModal();


        chatContent.classList.remove(
            "show"
        );


        chatEmpty.style.display =
            "flex";


        filterConversations();

        updateStatistics();


        showToast(
            "Conversation deleted successfully."
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalConversations"
        ).textContent =
            conversations.length;


        const unread =
            conversations.filter(
                function (conversation) {

                    return (
                        Number(
                            conversation.unreadCount || 0
                        ) > 0
                    );

                }
            ).length;


        document.getElementById(
            "unreadConversations"
        ).textContent =
            unread;


        document.getElementById(
            "customerConversations"
        ).textContent =
            conversations.filter(
                function (conversation) {

                    return (
                        conversation.participantType ===
                        "Customer"
                    );

                }
            ).length;


        document.getElementById(
            "providerConversations"
        ).textContent =
            conversations.filter(
                function (conversation) {

                    return (
                        conversation.participantType ===
                        "Shop Owner"
                    );

                }
            ).length;


        updateNotificationBadge();

    }


    function updateNotificationBadge() {

        let notifications =
            [];


        try {

            notifications =
                JSON.parse(
                    localStorage.getItem(
                        "adminNotifications"
                    ) || "[]"
                );

        } catch (error) {

            notifications =
                [];

        }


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


    function formatShortDate(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(
                value
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        const today =
            new Date();


        if (
            date.toDateString()
            ===
            today.toDateString()
        ) {

            return date.toLocaleTimeString(
                "en-GB",
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            );

        }


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short"
            }
        );

    }


    function formatDateTime(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(
                value
            );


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
                hour: "2-digit",
                minute: "2-digit"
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


    conversationSearch.addEventListener(
        "input",
        filterConversations
    );


    conversationFilter.addEventListener(
        "change",
        filterConversations
    );


    document.getElementById(
        "sendMessageBtn"
    ).addEventListener(
        "click",
        sendMessage
    );


    messageInput.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key ===
                "Enter"

                &&

                !event.shiftKey
            ) {

                event.preventDefault();


                sendMessage();

            }

        }
    );


    document.getElementById(
        "deleteConversationBtn"
    ).addEventListener(
        "click",
        openDeleteModal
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
        deleteConversation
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

    updateStatistics();

    filterConversations();

});