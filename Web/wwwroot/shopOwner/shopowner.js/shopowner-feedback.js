document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const feedbackList =
        document.getElementById("feedbackList");

    const emptyState =
        document.getElementById("emptyState");

    const feedbackSearch =
        document.getElementById("feedbackSearch");

    const typeFilter =
        document.getElementById("typeFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const feedbackModal =
        document.getElementById("feedbackModal");

    const feedbackStatus =
        document.getElementById("feedbackStatus");

    const feedbackResponse =
        document.getElementById("feedbackResponse");

    const responseCount =
        document.getElementById("responseCount");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let selectedFeedbackId = null;


    const defaultFeedback = [
        {
            id: 8001,

            customerName: "Sarah Ahmad",

            email: "sarah@email.com",

            type: "Suggestion",

            relatedTo: "Birthday Gift Box",

            message:
                "It would be great if you could add more wrapping colors and ribbon options.",

            date: "2026-10-08",

            status: "New",

            response: ""
        },

        {
            id: 8002,

            customerName: "Omar Ali",

            email: "omar@email.com",

            type: "Complaint",

            relatedTo: "Order #1002",

            message:
                "The delivery arrived later than the selected delivery time.",

            date: "2026-10-09",

            status: "In Progress",

            response:
                "Checking the delivery issue with the delivery provider."
        },

        {
            id: 8003,

            customerName: "Lina Mohammad",

            email: "lina@email.com",

            type: "General",

            relatedTo: "Event Photography",

            message:
                "The photographer was very professional and communication was excellent.",

            date: "2026-10-10",

            status: "Resolved",

            response:
                "Thank you for your feedback."
        },

        {
            id: 8004,

            customerName: "Noor Khaled",

            email: "noor@email.com",

            type: "Suggestion",

            relatedTo: "Booking System",

            message:
                "Please add more available evening booking slots.",

            date: "2026-10-11",

            status: "New",

            response: ""
        },

        {
            id: 8005,

            customerName: "Ahmad Sami",

            email: "ahmad@email.com",

            type: "Complaint",

            relatedTo: "Custom Gift Box",

            message:
                "The customized message was printed with the wrong spelling.",

            date: "2026-10-12",

            status: "New",

            response: ""
        }
    ];


    function getFeedback() {

        const stored =
            localStorage.getItem(
                "shopOwnerFeedback"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerFeedback",
                JSON.stringify(
                    defaultFeedback
                )
            );


            return defaultFeedback;

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let feedback =
        getFeedback();


    function saveFeedback() {

        localStorage.setItem(
            "shopOwnerFeedback",
            JSON.stringify(
                feedback
            )
        );

    }


    function getInitials(name) {

        return String(name || "?")
            .split(" ")
            .slice(0, 2)
            .map(
                function (part) {

                    return part.charAt(0);

                }
            )
            .join("")
            .toUpperCase();

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function getTypeIcon(type) {

        switch (type) {

            case "Suggestion":
                return "fa-solid fa-lightbulb";

            case "Complaint":
                return "fa-solid fa-triangle-exclamation";

            default:
                return "fa-solid fa-comment-dots";

        }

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


    function renderFeedback(
        data = feedback
    ) {

        feedbackList.innerHTML = "";


        if (data.length === 0) {

            feedbackList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        feedbackList.style.display =
            "flex";


        emptyState.style.display =
            "none";


        data
            .slice()
            .sort(
                function (a, b) {

                    return (
                        new Date(b.date) -
                        new Date(a.date)
                    );

                }
            )
            .forEach(
                function (item) {

                    const card =
                        document.createElement(
                            "div"
                        );


                    card.className =
                        "feedback-item";


                    card.innerHTML = `

                        <div class="feedback-icon">

                            <i class="${getTypeIcon(item.type)}"></i>

                        </div>


                        <div class="feedback-main">

                            <h3>
                                ${safeHtml(item.customerName)}
                            </h3>

                            <p>
                                ${safeHtml(item.message)}
                            </p>

                            <div class="feedback-meta">

                                <span
                                    class="type-badge ${getTypeClass(item.type)}"
                                >
                                    ${item.type}
                                </span>

                                <span
                                    class="status-badge ${getStatusClass(item.status)}"
                                >
                                    ${item.status}
                                </span>

                                <span class="meta-text">
                                    <i class="fa-regular fa-calendar"></i>
                                    ${formatDate(item.date)}
                                </span>

                                <span class="meta-text">
                                    <i class="fa-solid fa-link"></i>
                                    ${item.relatedTo}
                                </span>

                            </div>

                        </div>


                        <div class="feedback-actions">

                            <button
                                type="button"
                                class="view-btn"
                                data-id="${item.id}"
                                title="View Feedback"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </button>

                        </div>

                    `;


                    feedbackList.appendChild(
                        card
                    );

                }
            );


        attachViewButtons();

    }


    function attachViewButtons() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openFeedback(
                                this.dataset.id
                            );

                        }
                    );

                }
            );

    }


    function openFeedback(id) {

        const item =
            feedback.find(
                function (feedbackItem) {

                    return (
                        String(feedbackItem.id) ===
                        String(id)
                    );

                }
            );


        if (!item) {
            return;
        }


        selectedFeedbackId =
            item.id;


        document.getElementById(
            "modalFeedbackId"
        ).textContent =
            `Feedback #${item.id}`;


        document.getElementById(
            "modalAvatar"
        ).textContent =
            getInitials(
                item.customerName
            );


        document.getElementById(
            "modalCustomer"
        ).textContent =
            item.customerName;


        document.getElementById(
            "modalEmail"
        ).textContent =
            item.email;


        document.getElementById(
            "modalType"
        ).textContent =
            item.type;


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDate(
                item.date
            );


        document.getElementById(
            "modalRelated"
        ).textContent =
            item.relatedTo;


        document.getElementById(
            "modalCurrentStatus"
        ).textContent =
            item.status;


        document.getElementById(
            "modalMessage"
        ).textContent =
            item.message;


        feedbackStatus.value =
            item.status;


        feedbackResponse.value =
            item.response || "";


        updateResponseCount();


        feedbackModal.classList.add(
            "show"
        );

    }


    function closeFeedbackModal() {

        selectedFeedbackId =
            null;


        feedbackModal.classList.remove(
            "show"
        );

    }


    function filterFeedback() {

        const search =
            feedbackSearch
                .value
                .trim()
                .toLowerCase();


        const selectedType =
            typeFilter.value;


        const selectedStatus =
            statusFilter.value;


        const filtered =
            feedback.filter(
                function (item) {

                    const matchesSearch =

                        item.customerName
                            .toLowerCase()
                            .includes(search)

                        ||

                        item.message
                            .toLowerCase()
                            .includes(search)

                        ||

                        item.relatedTo
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(item.id)
                            .includes(search);


                    const matchesType =

                        selectedType === "All"

                        ||

                        item.type ===
                        selectedType;


                    const matchesStatus =

                        selectedStatus === "All"

                        ||

                        item.status ===
                        selectedStatus;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        renderFeedback(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalFeedback"
        ).textContent =
            feedback.length;


        document.getElementById(
            "suggestionFeedback"
        ).textContent =
            feedback.filter(
                function (item) {

                    return (
                        item.type ===
                        "Suggestion"
                    );

                }
            ).length;


        document.getElementById(
            "complaintFeedback"
        ).textContent =
            feedback.filter(
                function (item) {

                    return (
                        item.type ===
                        "Complaint"
                    );

                }
            ).length;


        document.getElementById(
            "resolvedFeedback"
        ).textContent =
            feedback.filter(
                function (item) {

                    return (
                        item.status ===
                        "Resolved"
                    );

                }
            ).length;

    }


    function updateResponseCount() {

        responseCount.textContent =
            `${feedbackResponse.value.length} / 500`;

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


    document
        .getElementById(
            "saveFeedbackBtn"
        )
        .addEventListener(
            "click",
            function () {

                if (
                    selectedFeedbackId ===
                    null
                ) {

                    return;

                }


                const index =
                    feedback.findIndex(
                        function (item) {

                            return (
                                String(item.id) ===
                                String(selectedFeedbackId)
                            );

                        }
                    );


                if (index === -1) {
                    return;
                }


                feedback[index].status =
                    feedbackStatus.value;


                feedback[index].response =
                    feedbackResponse
                        .value
                        .trim();


                saveFeedback();


                updateStatistics();

                filterFeedback();

                closeFeedbackModal();


                showToast(
                    "Feedback updated successfully."
                );

            }
        );


    document
        .getElementById(
            "closeFeedbackModal"
        )
        .addEventListener(
            "click",
            closeFeedbackModal
        );


    feedbackModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                feedbackModal
            ) {

                closeFeedbackModal();

            }

        }
    );


    feedbackResponse.addEventListener(
        "input",
        updateResponseCount
    );


    feedbackSearch.addEventListener(
        "input",
        filterFeedback
    );


    typeFilter.addEventListener(
        "change",
        filterFeedback
    );


    statusFilter.addEventListener(
        "change",
        filterFeedback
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


    loadOwnerInfo();

    updateStatistics();

    filterFeedback();

});