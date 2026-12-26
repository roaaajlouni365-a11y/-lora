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


    function readFeedbackRows(key) {

        try {
            const rows = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(rows) ? rows : [];
        } catch (error) {
            return [];
        }

    }


    // Only what customers really sent, from the database.
    function getFeedback() {
        return readFeedbackRows("customerFeedback");
    }


    let feedback =
        getFeedback();


    // False when the server refused; the server's message is already shown and the page returns to the saved data.
    function saveFeedback() {
        try {
            localStorage.setItem("customerFeedback", JSON.stringify(feedback));
        } catch (_) {
            feedback = getFeedback();
            return false;
        }
        feedback = getFeedback();
        return true;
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
                                    Feedback #${escapeHtml(item.id)}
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
                                data-id="${escapeHtml(item.id)}"
                                title="View Feedback"
                            >
                                <i class="fa-solid fa-eye"></i>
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
                                String(this.dataset.id)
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
                        String(feedbackItem.id)
                        ===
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


        if (!saveFeedback()) return;

        closeFeedbackModal();


        updateStatistics();

        filterFeedback();


        showToast(
            "Feedback updated successfully."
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
