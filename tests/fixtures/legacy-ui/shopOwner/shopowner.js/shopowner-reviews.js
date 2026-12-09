document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentShopOwner"
                )
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const reviewsList =
            document.getElementById(
                "reviewsList"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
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


        const replyModal =
            document.getElementById(
                "replyModal"
            );


        let selectedReviewId =
            null;


        // =========================
        // STORAGE
        // =========================

        function getReviews() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "reviews"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveReviews(
            reviews
        ) {

            localStorage.setItem(
                "reviews",
                JSON.stringify(
                    reviews
                )
            );

        }


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        function getOwnerName() {

            return (
                currentShopOwner.businessName ||
                currentShopOwner.shopName ||
                currentShopOwner.name ||
                "Provider"
            );

        }


        // =========================
        // OWNERSHIP
        // =========================

        function belongsToOwner(
            review
        ) {

            const reviewProviderId =
                review.providerId ??
                review.shopOwnerId ??
                review.provider?.id;


            if (
                reviewProviderId != null
            ) {

                return (
                    String(
                        reviewProviderId
                    ) ===
                    String(
                        getOwnerId()
                    )
                );

            }


            /*
                Prototype compatibility
                if only provider name was saved.
            */

            if (
                review.providerName
            ) {

                return (
                    String(
                        review.providerName
                    ).toLowerCase() ===
                    String(
                        getOwnerName()
                    ).toLowerCase()
                );

            }


            return false;

        }


        // =========================
        // HELPERS
        // =========================

        function formatDate(
            value
        ) {

            if (!value) {
                return "—";
            }


            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "—";

            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        function getReviewType(
            review
        ) {

            return (
                review.type ||
                "Provider"
            );

        }


        function getTargetName(
            review
        ) {

            return (
                review.targetName ||
                review.productName ||
                review.serviceName ||
                review.providerName ||
                "Event Box"
            );

        }


        function getCustomerName(
            review
        ) {

            return (
                review.customerName ||
                review.userName ||
                "Event Box Customer"
            );

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            reviews
        ) {

            const total =
                reviews.length;


            const average =
                total > 0
                    ? reviews.reduce(
                        (
                            sum,
                            review
                        ) =>
                            sum +
                            (
                                Number(
                                    review.rating
                                ) || 0
                            ),
                        0
                    ) / total
                    : null;


            const fiveStar =
                reviews.filter(
                    review =>
                        Number(
                            review.rating
                        ) === 5
                ).length;


            const awaitingReply =
                reviews.filter(
                    review =>
                        !review.providerReply
                ).length;


            document.getElementById(
                "totalReviews"
            ).textContent =
                total;


            document.getElementById(
                "averageRating"
            ).textContent =
                average === null
                    ? "—"
                    : average.toFixed(1) +
                      " / 5";


            document.getElementById(
                "fiveStarReviews"
            ).textContent =
                fiveStar;


            document.getElementById(
                "awaitingReply"
            ).textContent =
                awaitingReply;

        }


        // =========================
        // RENDER
        // =========================

        function renderReviews() {

            const allReviews =
                getReviews()
                    .filter(
                        belongsToOwner
                    )
                    .filter(review => !review.isDemo && ["Published", "Approved"].includes(String(review.status || "Published")));


            updateStats(
                allReviews
            );


            const query =
                reviewSearch.value
                    .trim()
                    .toLowerCase();


            const type =
                typeFilter.value;


            const rating =
                ratingFilter.value;


            const filtered =
                allReviews
                    .filter(
                        function (review) {

                            const searchable =
                                [
                                    getCustomerName(
                                        review
                                    ),
                                    getTargetName(
                                        review
                                    ),
                                    review.title,
                                    review.comment
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                    .toLowerCase();


                            const matchesSearch =
                                !query ||
                                searchable.includes(
                                    query
                                );


                            const matchesType =
                                type === "all" ||
                                getReviewType(
                                    review
                                ) ===
                                    type;


                            const matchesRating =
                                rating === "all" ||
                                Number(
                                    review.rating
                                ) ===
                                    Number(
                                        rating
                                    );


                            return (
                                matchesSearch &&
                                matchesType &&
                                matchesRating
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.createdAt ||
                                0
                            )
                    );


            reviewsList.innerHTML =
                "";


            if (
                filtered.length === 0
            ) {

                reviewsList.style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            reviewsList.style.display =
                "grid";


            emptyState.style.display =
                "none";


            filtered.forEach(
                function (review) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "review-card";


                    const header =
                        document.createElement(
                            "div"
                        );


                    header.className =
                        "review-header";


                    const customer =
                        document.createElement(
                            "div"
                        );


                    customer.className =
                        "customer-info";


                    const name =
                        document.createElement(
                            "h3"
                        );


                    name.textContent =
                        getCustomerName(
                            review
                        );


                    const meta =
                        document.createElement(
                            "span"
                        );


                    meta.className =
                        "review-meta";


                    meta.textContent =
                        formatDate(
                            review.createdAt
                        );


                    customer.appendChild(
                        name
                    );


                    customer.appendChild(
                        meta
                    );


                    const ratingBadge =
                        document.createElement(
                            "span"
                        );


                    ratingBadge.className =
                        "rating-badge";


                    ratingBadge.textContent =
                        (
                            Number(
                                review.rating
                            ) || 0
                        ) +
                        " / 5";


                    header.appendChild(
                        customer
                    );


                    header.appendChild(
                        ratingBadge
                    );


                    const target =
                        document.createElement(
                            "div"
                        );


                    target.className =
                        "review-target";


                    target.textContent =
                        getReviewType(
                            review
                        ) +
                        " · " +
                        getTargetName(
                            review
                        );


                    const title =
                        document.createElement(
                            "h4"
                        );


                    title.className =
                        "review-title";


                    title.textContent =
                        review.title ||
                        "Customer Review";


                    const text =
                        document.createElement(
                            "p"
                        );


                    text.className =
                        "review-text";


                    text.textContent =
                        review.comment ||
                        review.message ||
                        "No written review.";


                    card.appendChild(
                        header
                    );


                    card.appendChild(
                        target
                    );


                    card.appendChild(
                        title
                    );


                    card.appendChild(
                        text
                    );


                    if (
                        review.providerReply
                    ) {

                        const replyBox =
                            document.createElement(
                                "div"
                            );


                        replyBox.className =
                            "provider-reply";


                        const label =
                            document.createElement(
                                "span"
                            );


                        label.textContent =
                            "Your Response";


                        const replyText =
                            document.createElement(
                                "p"
                            );


                        replyText.textContent =
                            review.providerReply;


                        replyBox.appendChild(
                            label
                        );


                        replyBox.appendChild(
                            replyText
                        );


                        card.appendChild(
                            replyBox
                        );

                    }


                    const actions =
                        document.createElement(
                            "div"
                        );


                    actions.className =
                        "review-actions";


                    const replyBtn =
                        document.createElement(
                            "button"
                        );


                    replyBtn.type =
                        "button";


                    replyBtn.className =
                        "reply-btn";


                    replyBtn.textContent =
                        review.providerReply
                            ? "Edit Reply"
                            : "Reply";


                    replyBtn.dataset.reply =
                        review.id;


                    actions.appendChild(
                        replyBtn
                    );


                    card.appendChild(
                        actions
                    );


                    reviewsList.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // REPLY MODAL
        // =========================

        function openReplyModal(
            review
        ) {

            selectedReviewId =
                review.id;


            document.getElementById(
                "replyCustomerName"
            ).textContent =
                getCustomerName(
                    review
                );


            document.getElementById(
                "replyRating"
            ).textContent =
                (
                    Number(
                        review.rating
                    ) || 0
                ) +
                " / 5";


            document.getElementById(
                "replyReviewText"
            ).textContent =
                review.comment ||
                review.message ||
                "No written review.";


            document.getElementById(
                "providerReply"
            ).value =
                review.providerReply ||
                "";


            document.getElementById(
                "replyError"
            ).textContent =
                "";


            replyModal.classList.add(
                "show"
            );

        }


        function closeReplyModal() {

            replyModal.classList.remove(
                "show"
            );


            selectedReviewId =
                null;

        }


        reviewsList.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-reply]"
                    );


                if (!button) {
                    return;
                }


                const review =
                    getReviews().find(
                        item =>
                            String(
                                item.id
                            ) ===
                            String(
                                button.dataset.reply
                            ) &&
                            belongsToOwner(
                                item
                            )
                    );


                if (review) {

                    openReplyModal(
                        review
                    );

                }

            }
        );


        document.getElementById(
            "saveReplyBtn"
        ).addEventListener(
            "click",
            function () {

                const reply =
                    document.getElementById(
                        "providerReply"
                    ).value.trim();


                const error =
                    document.getElementById(
                        "replyError"
                    );


                error.textContent =
                    "";


                if (
                    reply.length < 3
                ) {

                    error.textContent =
                        "Please enter a reply.";


                    return;

                }


                const reviews =
                    getReviews();


                const index =
                    reviews.findIndex(
                        review =>
                            String(
                                review.id
                            ) ===
                            String(
                                selectedReviewId
                            ) &&
                            belongsToOwner(
                                review
                            )
                    );


                if (
                    index === -1
                ) {

                    return;

                }


                reviews[index].providerReply =
                    reply;


                reviews[index].providerReplyAt =
                    new Date()
                        .toISOString();


                reviews[index].providerReplyBy =
                    getOwnerName();


                reviews[index].updatedAt =
                    new Date()
                        .toISOString();


                saveReviews(
                    reviews
                );


                closeReplyModal();


                renderReviews();


                showToast(
                    "Reply saved."
                );

            }
        );


        document.getElementById(
            "closeReplyModal"
        ).addEventListener(
            "click",
            closeReplyModal
        );


        document.getElementById(
            "cancelReplyBtn"
        ).addEventListener(
            "click",
            closeReplyModal
        );


        replyModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    replyModal
                ) {

                    closeReplyModal();

                }

            }
        );


        // =========================
        // FILTERS
        // =========================

        reviewSearch.addEventListener(
            "input",
            renderReviews
        );


        typeFilter.addEventListener(
            "change",
            renderReviews
        );


        ratingFilter.addEventListener(
            "change",
            renderReviews
        );


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentShopOwner"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(
            message
        ) {

            clearTimeout(
                toastTimer
            );


            toast.textContent =
                message;


            toast.classList.add(
                "show"
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2200
                );

        }


        // =========================
        // INITIAL
        // =========================

        window.addEventListener("storage", function (event) {
            if (!event.key || event.key === "reviews" || event.key === "adminReviews") {
                renderReviews();
            }
        });

        window.addEventListener("focus", renderReviews);

        renderReviews();

    }
);
