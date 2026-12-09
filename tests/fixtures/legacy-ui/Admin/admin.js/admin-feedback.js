document.addEventListener("DOMContentLoaded", function () {

    const feedbackList =
        document.getElementById(
            "feedbackList"
        );

    const feedbackSearch =
        document.getElementById(
            "feedbackSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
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

    const feedbackModal =
        document.getElementById(
            "feedbackModal"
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


    let selectedFeedbackId =
        null;


    let deletingFeedbackId =
        null;


    const defaultFeedback = [
        {
            id: 20001,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            type: "Suggestion",

            subject: "Gift reminder improvements",

            message:
                "It would be useful if reminders could be sent earlier and allow me to choose how many days before the occasion.",

            rating: 5,

            status: "New",

            adminResponse: "",

            createdAt:
                "2026-10-12T10:20:00"
        },

        {
            id: 20002,

            customerId: 5002,
            customerName: "Omar Ali",

            type: "Compliment",

            subject: "Great booking experience",

            message:
                "The service booking process was simple and the provider information was very clear.",

            rating: 5,

            status: "Reviewed",

            adminResponse:
                "Thank you for sharing your experience.",

            createdAt:
                "2026-10-11T15:40:00"
        },

        {
            id: 20003,

            customerId: 5003,
            customerName: "Lina Mohammad",

            type: "Experience",

            subject: "Search results",

            message:
                "Search works well, but I would like more filters for price and location.",

            rating: 4,

            status: "In Progress",

            adminResponse:
                "Sent to the product team for review.",

            createdAt:
                "2026-10-10T12:15:00"
        },

        {
            id: 20004,

            customerId: 5004,
            customerName: "Noor Khaled",

            type: "Issue",

            subject: "Notification arrived late",

            message:
                "The booking reminder arrived after the time I expected.",

            rating: 2,

            status: "Resolved",

            adminResponse:
                "Notification timing was reviewed and the case was resolved.",

            createdAt:
                "2026-10-09T17:25:00"
        },

        {
            id: 20005,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            type: "Suggestion",

            subject: "Favorite providers",

            message:
                "Please add an option to save favorite providers so they are easier to find again.",

            rating: 4,

            status: "New",

            adminResponse: "",

            createdAt:
                "2026-10-08T09:50:00"
        }
    ];


    function readFeedbackRows(key) {

        try {
            const rows = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(rows) ? rows : [];
        } catch (error) {
            return [];
        }

    }


    function getFeedback() {

        const migrationKey = "eb.feedbackMigration.v1";
        let feedback = readFeedbackRows("customerFeedback");

        if (localStorage.getItem(migrationKey) !== "1") {
            const legacy = readFeedbackRows("adminFeedback");
            const byId = new Map();

            feedback.forEach(item => {
                const key = item?.id == null ? "row:" + JSON.stringify(item) : String(item.id);
                byId.set(key, item);
            });

            legacy.forEach(item => {
                const key = item?.id == null ? "row:" + JSON.stringify(item) : String(item.id);
                if (!byId.has(key)) byId.set(key, {
                    ...item,
                    adminResponse: item.adminResponse || item.response || "",
                    isDemo: item.isDemo === true || [20001, 20002, 20003, 20004, 20005].includes(Number(item.id))
                });
            });

            if (!byId.size) {
                defaultFeedback.forEach(item => byId.set(String(item.id), {...item, isDemo:true}));
            }

            feedback = [...byId.values()];
            localStorage.setItem("customerFeedback", JSON.stringify(feedback));
            localStorage.setItem("adminFeedback", JSON.stringify(feedback));
            localStorage.setItem(migrationKey, "1");
            return feedback;
        }

        if (!feedback.length && localStorage.getItem("customerFeedback") === null) {
            feedback = readFeedbackRows("adminFeedback");
        }

        return feedback;

    }


    let feedback =
        getFeedback();


    function saveFeedback() {

        localStorage.setItem(
            "customerFeedback",
            JSON.stringify(
                feedback
            )
        );

        localStorage.setItem("adminFeedback", JSON.stringify(feedback));
        localStorage.setItem("eb.feedbackMigration.v1", "1");

    }


    function renderFeedback(
        data = feedback
    ) {

        feedbackList.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            feedbackList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        feedbackList.style.display =
            "grid";


        emptyState.style.display =
            "none";


        data.forEach(
            function (item) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "feedback-card";


                card.innerHTML = `

                    <div class="feedback-card-top">

                        <div class="customer-box">

                            <div class="customer-avatar">
                                <i class="fa-solid fa-user"></i>
                            </div>

                            <div>

                                <h3>
                                    ${escapeHtml(
                                        item.customerName
                                        ||
                                        "Customer"
                                    )}
                                </h3>

                                <p>
                                    Feedback #${item.id}
                                </p>

                            </div>

                        </div>


                        <div>

                            <span
                                class="type-badge type-${normalize(
                                    item.type
                                )}"
                            >
                                ${escapeHtml(
                                    item.type
                                    ||
                                    "-"
                                )}
                            </span>

                            <span
                                class="status-badge status-${normalize(
                                    item.status
                                )}"
                            >
                                ${escapeHtml(
                                    item.status
                                    ||
                                    "New"
                                )}
                            </span>

                        </div>

                    </div>


                    <h4>
                        ${escapeHtml(
                            item.subject
                            ||
                            "Feedback"
                        )}
                    </h4>


                    <p class="feedback-message">
                        ${escapeHtml(
                            item.message
                            ||
                            "No message provided."
                        )}
                    </p>


                    <div class="rating-row">

                        ${renderStars(
                            item.rating
                        )}

                        <span>
                            ${Number(
                                item.rating || 0
                            ).toFixed(1)}
                        </span>

                    </div>


                    <div class="feedback-footer">

                        <span class="feedback-date">
                            ${formatDateTime(
                                item.createdAt
                            )}
                        </span>


                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn view-btn"
                                data-id="${item.id}"
                                title="View Feedback"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${item.id}"
                                title="Delete Feedback"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </div>

                `;


                feedbackList.appendChild(
                    card
                );

            }
        );


        attachFeedbackEvents();

    }


    function attachFeedbackEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openFeedbackModal(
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


    function openFeedbackModal(id) {

        const item =
            feedback.find(
                function (feedbackItem) {

                    return (
                        Number(
                            feedbackItem.id
                        )
                        ===
                        Number(
                            id
                        )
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
            "modalCustomer"
        ).textContent =
            item.customerName
            ||
            "-";


        document.getElementById(
            "modalType"
        ).textContent =
            item.type
            ||
            "-";


        document.getElementById(
            "modalRating"
        ).textContent =
            `${Number(
                item.rating || 0
            ).toFixed(1)} / 5`;


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                item.createdAt
            );


        document.getElementById(
            "modalSubject"
        ).textContent =
            item.subject
            ||
            "-";


        document.getElementById(
            "modalMessage"
        ).textContent =
            item.message
            ||
            "No message provided.";


        document.getElementById(
            "newStatus"
        ).value =
            item.status
            ||
            "New";


        document.getElementById(
            "adminResponse"
        ).value =
            item.adminResponse
            ||
            "";


        document.getElementById(
            "viewCustomerBtn"
        ).href =
            item.customerId
                ? `admin-customer-details.html?id=${item.customerId}`
                : "admin-customers.html";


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


    function saveFeedbackChanges() {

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


        if (
            index === -1
        ) {

            return;

        }


        feedback[index].status =
            document.getElementById(
                "newStatus"
            ).value;


        feedback[index].adminResponse =
            document.getElementById(
                "adminResponse"
            )
                .value
                .trim();


        feedback[index].updatedAt =
            new Date()
                .toISOString();


        if (
            feedback[index].status ===
            "Resolved"
        ) {

            feedback[index].resolvedAt =
                new Date()
                    .toISOString();

        }


        saveFeedback();


        closeFeedbackModal();


        updateStatistics();

        filterFeedback();


        showToast(
            "Feedback updated successfully."
        );

    }


    function openDeleteModal(id) {

        deletingFeedbackId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingFeedbackId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingFeedbackId ===
            null
        ) {

            return;

        }


        feedback =
            feedback.filter(
                function (item) {

                    return (
                        String(item.id) !==
                        String(deletingFeedbackId)
                    );

                }
            );


        saveFeedback();


        closeDeleteModal();


        updateStatistics();

        filterFeedback();


        showToast(
            "Feedback deleted successfully."
        );

    }


    function filterFeedback() {

        const search =
            feedbackSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            feedback.filter(
                function (item) {

                    const matchesSearch =

                        String(
                            item.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            item.subject || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            item.message || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            item.id || ""
                        )
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        item.type ===
                        type;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        item.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortFeedback(
                filtered
            );


        renderFeedback(
            filtered
        );

    }


    function sortFeedback(data) {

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


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.rating || 0
                            )
                            -
                            Number(
                                a.rating || 0
                            )
                        );

                    }
                );

                break;


            case "Lowest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                a.rating || 0
                            )
                            -
                            Number(
                                b.rating || 0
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
            "totalFeedback"
        ).textContent =
            feedback.length;


        document.getElementById(
            "newFeedback"
        ).textContent =
            feedback.filter(
                function (item) {

                    return (
                        item.status ===
                        "New"
                    );

                }
            ).length;


        document.getElementById(
            "progressFeedback"
        ).textContent =
            feedback.filter(
                function (item) {

                    return (
                        item.status ===
                        "In Progress"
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


    function renderStars(rating) {

        const value =
            Math.max(
                0,
                Math.min(
                    5,
                    Number(
                        rating || 0
                    )
                )
            );


        let stars =
            "";


        for (
            let index = 1;
            index <= 5;
            index++
        ) {

            stars +=
                `<i class="${
                    index <= value
                        ? "fa-solid"
                        : "fa-regular"
                } fa-star"></i>`;

        }


        return stars;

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


    sortFilter.addEventListener(
        "change",
        filterFeedback
    );


    document.getElementById(
        "closeFeedbackModal"
    ).addEventListener(
        "click",
        closeFeedbackModal
    );


    document.getElementById(
        "saveFeedbackBtn"
    ).addEventListener(
        "click",
        saveFeedbackChanges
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


    window.addEventListener("storage", function (event) {
        if (!event.key || event.key === "customerFeedback" || event.key === "adminFeedback") {
            feedback = readFeedbackRows("customerFeedback");
            updateStatistics();
            filterFeedback();
        }
    });

    window.addEventListener("focus", function () {
        feedback = readFeedbackRows("customerFeedback");
        updateStatistics();
        filterFeedback();
    });

    loadAdminInfo();

    updateStatistics();

    filterFeedback();

});
