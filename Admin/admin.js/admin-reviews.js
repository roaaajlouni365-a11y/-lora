document.addEventListener("DOMContentLoaded", function () {

    const reviewsList =
        document.getElementById(
            "reviewsList"
        );

    const reviewSearch =
        document.getElementById(
            "reviewSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const ratingFilter =
        document.getElementById(
            "ratingFilter"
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

    const reviewModal =
        document.getElementById(
            "reviewModal"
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


    let selectedReviewId =
        null;


    let deletingReviewId =
        null;


    const defaultReviews = [
        {
            id: 19001,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            targetType: "Product",
            targetId: 7001,
            targetName: "Birthday Gift Box",

            providerId: 6001,
            providerName: "Happy Gifts",

            rating: 5,

            comment:
                "Beautiful packaging and the gift arrived exactly as expected.",

            status: "Published",

            adminNote: "",

            createdAt:
                "2026-10-12T09:30:00"
        },

        {
            id: 19002,

            customerId: 5002,
            customerName: "Omar Ali",

            targetType: "Service",
            targetId: 9003,
            targetName: "Birthday Decoration",

            providerId: 6005,
            providerName: "Party House",

            rating: 4,

            comment:
                "The decoration was very nice and the team arrived on time.",

            status: "Published",

            adminNote: "",

            createdAt:
                "2026-10-11T15:20:00"
        },

        {
            id: 19003,

            customerId: 5003,
            customerName: "Lina Mohammad",

            targetType: "Service",
            targetId: 9001,
            targetName: "Birthday Photography",

            providerId: 6004,
            providerName: "Memory Studio",

            rating: 5,

            comment:
                "Excellent photography quality and very professional service.",

            status: "Pending",

            adminNote: "",

            createdAt:
                "2026-10-11T11:00:00"
        },

        {
            id: 19004,

            customerId: 5004,
            customerName: "Noor Khaled",

            targetType: "Product",
            targetId: 7003,
            targetName: "Flower Bouquet",

            providerId: 6002,
            providerName: "Bloom House",

            rating: 2,

            comment:
                "The flowers were nice but the delivery was later than expected.",

            status: "Reported",

            adminNote:
                "Review flagged for moderation.",

            createdAt:
                "2026-10-10T16:40:00"
        },

        {
            id: 19005,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            targetType: "Service",
            targetId: 9004,
            targetName: "Custom Gift Service",

            providerId: 6003,
            providerName: "Craft Corner",

            rating: 3,

            comment:
                "The result was good, but communication could be improved.",

            status: "Hidden",

            adminNote:
                "Temporarily hidden while provider response is reviewed.",

            createdAt:
                "2026-10-08T13:10:00"
        }
    ];


    function readReviewRows(key) {

        try {
            const rows = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(rows) ? rows : [];
        } catch (error) {
            return [];
        }

    }


    function getReviews() {

        const migrationKey = "eb.reviewMigration.v1";
        let reviews = readReviewRows("reviews");

        if (localStorage.getItem(migrationKey) !== "1") {
            const legacy = readReviewRows("adminReviews");
            const byId = new Map();

            reviews.forEach(review => {
                const key = review?.id == null ? "row:" + JSON.stringify(review) : String(review.id);
                byId.set(key, {
                    ...review,
                    type: review.type || review.targetType || "Provider",
                    targetType: review.targetType || review.type || "Provider"
                });
            });

            legacy.forEach(review => {
                const key = review?.id == null ? "row:" + JSON.stringify(review) : String(review.id);
                if (!byId.has(key)) byId.set(key, {
                    ...review,
                    type: review.type || review.targetType || "Provider",
                    targetType: review.targetType || review.type || "Provider",
                    isDemo: review.isDemo === true || [19001, 19002, 19003, 19004, 19005].includes(Number(review.id))
                });
            });

            if (!byId.size) {
                defaultReviews.forEach(review => byId.set(String(review.id), {
                    ...review,
                    type: review.type || review.targetType || "Provider",
                    targetType: review.targetType || review.type || "Provider",
                    isDemo: true
                }));
            }

            reviews = [...byId.values()];
            localStorage.setItem("reviews", JSON.stringify(reviews));
            localStorage.setItem("adminReviews", JSON.stringify(reviews));
            localStorage.setItem(migrationKey, "1");
            return reviews;
        }

        if (!reviews.length && localStorage.getItem("reviews") === null) {
            reviews = readReviewRows("adminReviews");
        }

        return reviews;

    }


    let reviews =
        getReviews();


    function saveReviews() {

        localStorage.setItem(
            "reviews",
            JSON.stringify(
                reviews
            )
        );

        localStorage.setItem("adminReviews", JSON.stringify(reviews));
        localStorage.setItem("eb.reviewMigration.v1", "1");

    }


    function renderReviews(
        data = reviews
    ) {

        reviewsList.innerHTML =
            "";


        if (
            data.length ===
            0
        ) {

            reviewsList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        reviewsList.style.display =
            "flex";


        emptyState.style.display =
            "none";


        data.forEach(
            function (review) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "review-card";


                card.innerHTML = `

                    <div class="review-card-top">

                        <div class="customer-info">

                            <div class="customer-avatar">
                                <i class="fa-solid fa-user"></i>
                            </div>

                            <div>

                                <h3>
                                    ${escapeHtml(
                                        review.customerName
                                        ||
                                        "Customer"
                                    )}
                                </h3>

                                <p>
                                    Customer #${
                                        review.customerId
                                        ||
                                        "-"
                                    }
                                </p>

                            </div>

                        </div>


                        <div class="review-meta">

                            <span
                                class="type-badge type-${normalize(review.targetType)}"
                            >
                                ${escapeHtml(
                                    review.targetType
                                    ||
                                    "-"
                                )}
                            </span>


                            <span
                                class="status-badge status-${normalize(review.status)}"
                            >
                                ${escapeHtml(
                                    review.status
                                    ||
                                    "Pending"
                                )}
                            </span>

                        </div>

                    </div>


                    <div class="rating">

                        ${renderStars(
                            review.rating
                        )}

                        <span>
                            ${Number(
                                review.rating || 0
                            ).toFixed(1)}
                        </span>

                    </div>


                    <p class="review-comment">
                        ${escapeHtml(
                            review.comment
                            ||
                            "No comment provided."
                        )}
                    </p>


                    <div class="review-target">

                        <div>

                            <span>
                                Reviewed Item
                            </span>

                            <strong>
                                ${escapeHtml(
                                    review.targetName
                                    ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Shop Owner
                            </span>

                            <strong>
                                ${escapeHtml(
                                    review.providerName
                                    ||
                                    "-"
                                )}
                            </strong>

                        </div>


                        <div>

                            <span>
                                Review ID
                            </span>

                            <strong>
                                #${review.id}
                            </strong>

                        </div>

                    </div>


                    <div class="review-footer">

                        <span class="review-date">
                            ${formatDateTime(
                                review.createdAt
                            )}
                        </span>


                        <div class="review-actions">

                            <button
                                type="button"
                                class="action-btn view-btn"
                                data-id="${review.id}"
                                title="View Review"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${review.id}"
                                title="Delete Review"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </div>

                `;


                reviewsList.appendChild(
                    card
                );

            }
        );


        attachReviewEvents();

    }


    function attachReviewEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openReviewModal(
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


    function openReviewModal(id) {

        const review =
            reviews.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!review) {

            return;

        }


        selectedReviewId =
            review.id;


        document.getElementById(
            "modalReviewId"
        ).textContent =
            `Review #${review.id}`;


        document.getElementById(
            "modalCustomer"
        ).textContent =
            review.customerName
            ||
            "-";


        document.getElementById(
            "modalTarget"
        ).textContent =
            review.targetName
            ||
            "-";


        document.getElementById(
            "modalProvider"
        ).textContent =
            review.providerName
            ||
            "-";


        document.getElementById(
            "modalRating"
        ).textContent =
            `${Number(
                review.rating || 0
            ).toFixed(1)} / 5`;


        document.getElementById(
            "modalStatus"
        ).textContent =
            review.status
            ||
            "Pending";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                review.createdAt
            );


        document.getElementById(
            "modalComment"
        ).textContent =
            review.comment
            ||
            "No comment provided.";


        document.getElementById(
            "newStatus"
        ).value =
            review.status
            ||
            "Pending";


        document.getElementById(
            "adminNote"
        ).value =
            review.adminNote
            ||
            "";


        const targetButton =
            document.getElementById(
                "viewTargetBtn"
            );


        if (review.targetType === "Product") {

            targetButton.href =
                `admin-product-details.html?id=${review.targetId}`;

        } else if (review.targetType === "Provider") {

            targetButton.href = "admin-providers.html?view=shop-owners";

        } else {

            targetButton.href =
                `admin-service-details.html?id=${review.targetId}`;

        }


        reviewModal.classList.add(
            "show"
        );

    }


    function closeReviewModal() {

        selectedReviewId =
            null;


        reviewModal.classList.remove(
            "show"
        );

    }


    function saveReviewChanges() {

        if (
            selectedReviewId ===
            null
        ) {

            return;

        }


        const index =
            reviews.findIndex(
                function (review) {

                    return (
                        String(review.id) ===
                        String(selectedReviewId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        const previousStatus = reviews[index].status;
        reviews[index].status =
            document.getElementById(
                "newStatus"
            ).value;


        reviews[index].adminNote =
            document.getElementById(
                "adminNote"
            )
                .value
                .trim();


        reviews[index].updatedAt =
            new Date()
                .toISOString();


        saveReviews();

        if (
            ["Published", "Approved"].includes(reviews[index].status) &&
            !["Published", "Approved"].includes(previousStatus) &&
            !reviews[index].isDemo &&
            window.EventBoxAuth
        ) {
            const review = reviews[index];
            const coordinators = EventBoxAuth.users().filter(function (user) {
                return user.role === "EventCoordinator" &&
                    user.accountApprovalStatus === "Approved" &&
                    user.accountAccessStatus === "Active" &&
                    !user.deletedAt &&
                    [user.id, user.providerId].some(function (id) {
                        return String(id) === String(review.providerId || "");
                    });
            });
            coordinators.forEach(function (coordinator) {
                const exists = EventBoxAuth.notifications(coordinator.id).some(function (item) {
                    return item.type === "NEW_REVIEW" &&
                        String(item.relatedEntityId) === String(review.id);
                });
                if (!exists) {
                    EventBoxAuth.notify(
                        coordinator.id,
                        "EventCoordinator",
                        "NEW_REVIEW",
                        "New customer review",
                        (review.targetName || review.providerName || "Your service") + " received a published review.",
                        review.id
                    );
                }
            });
        }


        closeReviewModal();


        updateStatistics();

        filterReviews();


        showToast(
            "Review updated successfully."
        );

    }


    function openDeleteModal(id) {

        deletingReviewId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingReviewId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingReviewId ===
            null
        ) {

            return;

        }


        reviews =
            reviews.filter(
                function (review) {

                    return (
                        String(review.id) !==
                        String(deletingReviewId)
                    );

                }
            );


        saveReviews();


        closeDeleteModal();


        updateStatistics();

        filterReviews();


        showToast(
            "Review deleted successfully."
        );

    }


    function filterReviews() {

        const search =
            reviewSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const rating =
            ratingFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            reviews.filter(
                function (review) {

                    const matchesSearch =

                        String(
                            review.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            review.targetName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            review.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            review.comment || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            review.id || ""
                        )
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        review.targetType ===
                        type;


                    const matchesRating =

                        rating ===
                        "All"

                        ||

                        Number(
                            review.rating
                        )
                        ===
                        Number(
                            rating
                        );


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        review.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesRating
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortReviews(
                filtered
            );


        renderReviews(
            filtered
        );

    }


    function sortReviews(data) {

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
            "totalReviews"
        ).textContent =
            reviews.length;


        const publishedReviews =
            reviews.filter(
                function (review) {

                    return (
                        review.status ===
                        "Published"
                    );

                }
            );


        const average =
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
            "averageRating"
        ).textContent =
            average.toFixed(
                1
            );


        document.getElementById(
            "pendingReviews"
        ).textContent =
            reviews.filter(
                function (review) {

                    return (
                        review.status ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "reportedReviews"
        ).textContent =
            reviews.filter(
                function (review) {

                    return (
                        review.status ===
                        "Reported"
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


    reviewSearch.addEventListener(
        "input",
        filterReviews
    );


    typeFilter.addEventListener(
        "change",
        filterReviews
    );


    ratingFilter.addEventListener(
        "change",
        filterReviews
    );


    statusFilter.addEventListener(
        "change",
        filterReviews
    );


    sortFilter.addEventListener(
        "change",
        filterReviews
    );


    document.getElementById(
        "closeReviewModal"
    ).addEventListener(
        "click",
        closeReviewModal
    );


    document.getElementById(
        "saveReviewBtn"
    ).addEventListener(
        "click",
        saveReviewChanges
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


    reviewModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                reviewModal
            ) {

                closeReviewModal();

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
        if (!event.key || event.key === "reviews" || event.key === "adminReviews") {
            reviews = readReviewRows("reviews");
            updateStatistics();
            filterReviews();
        }
    });

    window.addEventListener("focus", function () {
        reviews = readReviewRows("reviews");
        updateStatistics();
        filterReviews();
    });

    loadAdminInfo();

    updateStatistics();

    filterReviews();

});
