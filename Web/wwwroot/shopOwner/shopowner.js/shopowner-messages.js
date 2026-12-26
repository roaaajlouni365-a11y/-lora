document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const conversationList =
        document.getElementById("conversationList");

    const conversationSearch =
        document.getElementById("conversationSearch");

    const conversationCount =
        document.getElementById("conversationCount");

    const emptyChat =
        document.getElementById("emptyChat");

    const chatContent =
        document.getElementById("chatContent");

    const chatAvatar =
        document.getElementById("chatAvatar");

    const chatCustomerName =
        document.getElementById("chatCustomerName");

    const messagesArea =
        document.getElementById("messagesArea");

    const messageInput =
        document.getElementById("messageInput");

    const viewCustomerBtn =
        document.getElementById("viewCustomerBtn");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let selectedConversationId = null;


    const defaultConversations = [
        {
            id: 7001,
            customerId: 6001,
            customerName: "Sarah Ahmad",
            unread: 2,
            messages: [
                {
                    id: 1,
                    sender: "customer",
                    text: "Hi, I wanted to ask about my birthday gift order.",
                    date: "2026-10-12T10:15:00"
                },
                {
                    id: 2,
                    sender: "owner",
                    text: "Hello Sarah, sure. How can I help you?",
                    date: "2026-10-12T10:17:00"
                },
                {
                    id: 3,
                    sender: "customer",
                    text: "Can I change the wrapping color to pink?",
                    date: "2026-10-12T10:20:00"
                }
            ]
        },

        {
            id: 7002,
            customerId: 6002,
            customerName: "Omar Ali",
            unread: 0,
            messages: [
                {
                    id: 1,
                    sender: "customer",
                    text: "Is the photography booking confirmed?",
                    date: "2026-10-11T14:30:00"
                },
                {
                    id: 2,
                    sender: "owner",
                    text: "Yes, your booking is confirmed.",
                    date: "2026-10-11T14:35:00"
                }
            ]
        },

        {
            id: 7003,
            customerId: 6003,
            customerName: "Lina Mohammad",
            unread: 1,
            messages: [
                {
                    id: 1,
                    sender: "customer",
                    text: "When will my custom gift box be ready?",
                    date: "2026-10-10T17:10:00"
                }
            ]
        },

        {
            id: 7004,
            customerId: 6004,
            customerName: "Noor Khaled",
            unread: 0,
            messages: [
                {
                    id: 1,
                    sender: "owner",
                    text: "Your booking details have been updated.",
                    date: "2026-10-09T13:00:00"
                }
            ]
        }
    ];


    function getConversations() {

        const stored =
            localStorage.getItem(
                "shopOwnerMessages"
            );


        if (!stored) {
            return []; // real conversations come from the server; no sample data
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
        getConversations();


    function saveConversations() {

        localStorage.setItem(
            "shopOwnerMessages",
            JSON.stringify(
                conversations
            )
        );

    }


    function getInitials(name) {

        return String(name || "?")
            .split(" ")
            .slice(0, 2)
            .map(function (part) {

                return part.charAt(0);

            })
            .join("")
            .toUpperCase();

    }


    function getLastMessage(conversation) {

        if (
            !conversation.messages ||
            conversation.messages.length === 0
        ) {

            return null;

        }


        return conversation.messages[
            conversation.messages.length - 1
        ];

    }


    function formatConversationTime(dateValue) {

        if (!dateValue) {
            return "";
        }


        const date =
            new Date(dateValue);


        return date.toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    function formatMessageTime(dateValue) {

        return new Date(
            dateValue
        ).toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    function renderConversations(
        data = conversations
    ) {

        conversationList.innerHTML =
            "";


        conversationCount.textContent =
            `${data.length} conversations`;


        if (data.length === 0) {

            conversationList.innerHTML = `
                <div style="
                    padding: 35px 20px;
                    text-align: center;
                    color: #8f8279;
                    font-size: 12px;
                ">
                    No conversations found.
                </div>
            `;


            return;

        }


        data.forEach(
            function (conversation) {

                const lastMessage =
                    getLastMessage(
                        conversation
                    );


                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    String(
                        selectedConversationId
                    ) ===
                    String(
                        conversation.id
                    )
                        ? "conversation-item active"
                        : "conversation-item";


                item.dataset.id =
                    conversation.id;


                item.innerHTML = `

                    <div class="conversation-avatar">
                        ${getInitials(conversation.customerName)}
                    </div>


                    <div class="conversation-body">

                        <div class="conversation-top">

                            <h3>
                                ${safeHtml(conversation.customerName)}
                            </h3>

                            <span>
                                ${
                                    lastMessage
                                        ? formatConversationTime(
                                            lastMessage.date
                                        )
                                        : ""
                                }
                            </span>

                        </div>


                        <div class="conversation-bottom">

                            <p>
                                ${
                                    lastMessage
                                        ? lastMessage.text
                                        : "No messages yet"
                                }
                            </p>

                            ${
                                conversation.unread > 0
                                    ? `
                                        <span class="unread-count">
                                            ${conversation.unread}
                                        </span>
                                    `
                                    : ""
                            }

                        </div>

                    </div>

                `;


                item.addEventListener(
                    "click",
                    function () {

                        openConversation(
                            conversation.id
                        );

                    }
                );


                conversationList.appendChild(
                    item
                );

            }
        );

    }


    function openConversation(id) {

        const conversation =
            conversations.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!conversation) {
            return;
        }


        selectedConversationId =
            conversation.id;


        conversation.unread = 0;


        saveConversations();


        chatAvatar.textContent =
            getInitials(
                conversation.customerName
            );


        chatCustomerName.textContent =
            conversation.customerName;


        viewCustomerBtn.href =
            `shopowner-customer-details.html?id=${conversation.customerId}`;


        emptyChat.style.display =
            "none";


        chatContent.classList.add(
            "show"
        );


        renderMessages(
            conversation
        );


        filterConversations();

    }


    function renderMessages(
        conversation
    ) {

        messagesArea.innerHTML = "";


        if (
            !conversation.messages ||
            conversation.messages.length === 0
        ) {

            messagesArea.innerHTML = `
                <div style="
                    text-align:center;
                    color:#8f8279;
                    padding:40px;
                    font-size:12px;
                ">
                    Start the conversation by sending a message.
                </div>
            `;


            return;

        }


        let previousDate = "";


        conversation.messages.forEach(
            function (message) {

                const messageDate =
                    new Date(
                        message.date
                    );


                const dateKey =
                    messageDate.toDateString();


                if (
                    dateKey !==
                    previousDate
                ) {

                    const divider =
                        document.createElement(
                            "div"
                        );


                    divider.className =
                        "date-divider";


                    divider.textContent =
                        messageDate.toLocaleDateString(
                            "en-GB",
                            {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            }
                        );


                    messagesArea.appendChild(
                        divider
                    );


                    previousDate =
                        dateKey;

                }


                const row =
                    document.createElement(
                        "div"
                    );


                row.className =
                    `message-row ${message.sender}`;


                row.innerHTML = `

                    <div class="message-bubble">

                        ${escapeHtml(message.text)}${window.EloraAttachmentMarkup?.(message.attachment)||""}

                        <span class="message-time">
                            ${formatMessageTime(message.date)}
                        </span>

                    </div>

                `;


                messagesArea.appendChild(
                    row
                );

            }
        );


        messagesArea.scrollTop =
            messagesArea.scrollHeight;

    }


    const ownerAttachment=document.createElement('input');ownerAttachment.type='file';ownerAttachment.accept='image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv';ownerAttachment.setAttribute('aria-label','Attach image or document');messageInput.before(ownerAttachment);
    let attachmentSending=false;
    async function sendMessage() {if(attachmentSending)return;

        const text =
            messageInput
                .value
                .trim();


        if (!text&&!ownerAttachment.files[0]) {
            return;
        }


        if (
            selectedConversationId ===
            null
        ) {

            return;
        }


        const conversation =
            conversations.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(
                            selectedConversationId
                        )
                    );

                }
            );


        if (!conversation) {
            return;
        }


        let attachment;const file=ownerAttachment.files[0];if(file){if(file.size>1024*1024||!['image/png','image/jpeg','image/webp','image/gif','application/pdf','text/plain','text/csv'].includes(file.type)){alert('Choose an image, PDF, text or CSV under 1 MB.');return;}attachmentSending=true;try{attachment=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,type:file.type,size:file.size,dataUrl:reader.result});reader.onerror=reject;reader.readAsDataURL(file)})}catch{alert('Could not read attachment.');attachmentSending=false;return;}}
        conversation.messages.push(
            {
                id: Date.now(),

                sender: "owner",
                attachment,
                text: text,

                date:
                    new Date()
                        .toISOString()
            }
        );


        ownerAttachment.value="";attachmentSending=false;
        messageInput.value = "";


        autoResizeInput();


        saveConversations();


        renderMessages(
            conversation
        );


        filterConversations();


        showToast(
            "Message sent."
        );

    }


    function filterConversations() {

        const search =
            conversationSearch
                .value
                .trim()
                .toLowerCase();


        const filtered =
            conversations.filter(
                function (conversation) {

                    return (
                        conversation.customerName
                            .toLowerCase()
                            .includes(search)
                    );

                }
            );


        renderConversations(
            filtered
        );

    }


    function openCustomerFromQuery() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        const customerId =
            params.get(
                "customer"
            );


        if (!customerId) {
            return;
        }


        let conversation =
            conversations.find(
                function (item) {

                    return (
                        String(
                            item.customerId
                        ) ===
                        String(
                            customerId
                        )
                    );

                }
            );


        if (!conversation) {

            const customers =
                JSON.parse(
                    localStorage.getItem(
                        "shopOwnerCustomers"
                    ) || "[]"
                );


            const customer =
                customers.find(
                    function (item) {

                        return (
                            String(item.id) ===
                            String(customerId)
                        );

                    }
                );


            if (!customer) {
                return;
            }


            conversation = {

                id: Date.now(),

                customerId:
                    customer.id,

                customerName:
                    customer.name,

                unread: 0,

                messages: []

            };


            conversations.push(
                conversation
            );


            saveConversations();

        }


        openConversation(
            conversation.id
        );

    }


    function autoResizeInput() {

        messageInput.style.height =
            "auto";


        messageInput.style.height =
            Math.min(
                messageInput.scrollHeight,
                120
            ) + "px";

    }


    function escapeHtml(text) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            text;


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
            1800
        );

    }


    document
        .getElementById(
            "sendMessageBtn"
        )
        .addEventListener(
            "click",
            sendMessage
        );


    messageInput.addEventListener(
        "input",
        autoResizeInput
    );


    messageInput.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
                &&
                !event.shiftKey
            ) {

                event.preventDefault();

                sendMessage();

            }

        }
    );


    conversationSearch.addEventListener(
        "input",
        filterConversations
    );


    document
        .getElementById(
            "attachmentBtn"
        )
        .addEventListener(
            "click",
            function () {

                ownerAttachment.click();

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

    renderConversations();

    openCustomerFromQuery();

});
