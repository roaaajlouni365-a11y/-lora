document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const params =
            new URLSearchParams(
                window.location.search
            );


        const providerId =
            params.get("providerId");


        const productId =
            params.get("productId");


        const bookingId =
            params.get("bookingId");


        const serviceId =
            params.get("serviceId");


        const orderId =
            params.get("orderId");


        const reviewModal =
            document.getElementById(
                "reviewModal"
            );


        const deleteModal =
            document.getElementById(
                "deleteModal"
            );


        const reviewsList =
            document.getElementById(
                "reviewsList"
            );


        let selectedRating =
            0;


        let deletingId =
            null;


        // =========================
        // STORAGE
        // =========================

        function readArray(key) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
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


        function belongsToCustomer(record) { return EventBoxCustomerRecords.owns(record, currentCustomer); }


        // =========================
        // PROVIDER
        // =========================

        function getProviders() {

            return [
                ...readArray(
                    "providers"
                ),
                ...readArray(
                    "shopOwners"
                )
            ];

        }


        function getProvider() {

            if (!providerId) {
                return null;
            }


            return getProviders().find(
                function (provider) {

                    const id =
                        provider.id ||
                        provider.providerId ||
                        provider.shopOwnerId;


                    return (
                        String(id) ===
                        String(providerId)
                    );

                }
            );

        }


        const provider =
            getProvider();


        function providerName(
            item
        ) {

            if (!item) {
                return "";
            }


            return (
                item.businessName ||
                item.shopName ||
                item.name ||
                "Event Box Provider"
            );

        }


        function getInitials(name) {

            return String(
                name || ""
            )
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(
                    word =>
                        word.charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "EB";

        }


        // =========================
        // PAGE MODE
        // =========================

        if (providerId) {

            document.getElementById(
                "pageTitle"
            ).textContent =
                "Provider Reviews";


            document.getElementById(
                "pageDescription"
            ).textContent =
                "Read customer experiences and share your review.";


            document.getElementById(
                "listTitle"
            ).textContent =
                "Customer Reviews";


            if (provider) {

                const name =
                    providerName(
                        provider
                    );


                document.getElementById(
                    "providerSummary"
                ).style.display =
                    "grid";


                document.getElementById(
                    "providerAvatar"
                ).textContent =
                    getInitials(
                        name
                    );


                document.getElementById(
                    "providerName"
                ).textContent =
                    name;


                document.getElementById(
                    "providerCategory"
                ).textContent =
                    provider.category ||
                    provider.businessCategory ||
                    provider.serviceType ||
                    "Event Services";

            }

        }


        // =========================
        // DATE
        // =========================

        function formatDate(value) {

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


        // =========================
        // REVIEWS
        // =========================

        function getPageReviews() {

            const reviews =
                readArray(
                    "reviews"
                );


            if (providerId) {

                return reviews.filter(
                    review => !review.isDemo &&
                        ["Published", "Approved"].includes(String(review.status || "Published")) &&
                        String(
                            review.providerId ||
                            ""
                        ) ===
                        String(
                            providerId
                        )
                );

            }


            return reviews.filter(
                review => !review.isDemo && belongsToCustomer(review)
            );

        }


        // =========================
        // STATS
        // =========================

        function calculateAverage(
            reviews
        ) {

            if (
                reviews.length === 0
            ) {

                return null;

            }


            const total =
                reviews.reduce(
                    (
                        sum,
                        review
                    ) => {

                        return (
                            sum +
                            (
                                Number(
                                    review.rating
                                ) || 0
                            )
                        );

                    },
                    0
                );


            return (
                total /
                reviews.length
            );

        }


        function updateStats(
            pageReviews
        ) {

            const allReviews =
                readArray(
                    "reviews"
                );


            const myReviews =
                allReviews.filter(
                    belongsToCustomer
                );


            const average =
                calculateAverage(
                    pageReviews
                );


            document.getElementById(
                "totalReviews"
            ).textContent =
                pageReviews.length;


            document.getElementById(
                "myReviewsCount"
            ).textContent =
                myReviews.length;


            document.getElementById(
                "ratingAverage"
            ).textContent =
                average === null
                    ? "—"
                    : average.toFixed(1) +
                      " / 5";


            if (providerId) {

                document.getElementById(
                    "averageRating"
                ).textContent =
                    average === null
                        ? "New"
                        : average.toFixed(1) +
                          " / 5";

            }

        }


        // =========================
        // RENDER
        // =========================

        function renderReviews() {

            let reviews =
                getPageReviews();


            const type =
                document.getElementById(
                    "typeFilter"
                ).value;


            const rating =
                document.getElementById(
                    "ratingFilter"
                ).value;


            updateStats(
                reviews
            );


            reviews =
                reviews.filter(
                    function (review) {

                        const typeMatch =
                            type === "all" ||
                            String(
                                review.type ||
                                "Provider"
                            ) === type;


                        const ratingMatch =
                            rating === "all" ||
                            Number(
                                review.rating
                            ) ===
                            Number(
                                rating
                            );


                        return (
                            typeMatch &&
                            ratingMatch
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


            document.getElementById(
                "reviewSummary"
            ).textContent =
                reviews.length === 1
                    ? "1 review"
                    : reviews.length +
                      " reviews";


            reviewsList.innerHTML =
                "";


            if (
                reviews.length === 0
            ) {

                reviewsList.style.display =
                    "none";


                document.getElementById(
                    "emptyState"
                ).style.display =
                    "block";


                return;

            }


            reviewsList.style.display =
                "grid";


            document.getElementById(
                "emptyState"
            ).style.display =
                "none";


            reviews.forEach(
                function (review) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "review-card";


                    const top =
                        document.createElement(
                            "div"
                        );


                    top.className =
                        "review-top";


                    const titleArea =
                        document.createElement(
                            "div"
                        );


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        review.title ||
                        "Customer Review";


                    const target =
                        document.createElement(
                            "span"
                        );


                    target.className =
                        "review-target";


                    target.textContent =
                        (
                            review.type ||
                            "Provider"
                        ) +
                        " · " +
                        (
                            review.targetName ||
                            "Event Box"
                        );


                    titleArea.appendChild(
                        title
                    );


                    titleArea.appendChild(
                        target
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


                    top.appendChild(
                        titleArea
                    );


                    top.appendChild(
                        ratingBadge
                    );


                    const comment =
                        document.createElement(
                            "p"
                        );


                    comment.className =
                        "review-comment";


                    comment.textContent =
                        review.comment ||
                        "No written review.";

                    const providerReply = document.createElement("p");
                    providerReply.className = "review-reply";
                    if (review.providerReply) {
                        providerReply.textContent = "Provider response: " + review.providerReply;
                    }


                    const footer =
                        document.createElement(
                            "div"
                        );


                    footer.className =
                        "review-footer";


                    const author =
                        document.createElement(
                            "span"
                        );


                    author.textContent =
                        (
                            review.customerName ||
                            "Event Box Customer"
                        ) +
                        " · " +
                        formatDate(
                            review.createdAt
                        );


                    footer.appendChild(
                        author
                    );


                    if (
                        belongsToCustomer(
                            review
                        )
                    ) {

                        const actions =
                            document.createElement(
                                "div"
                            );


                        actions.className =
                            "review-actions";


                        const deleteButton =
                            document.createElement(
                                "button"
                            );


                        deleteButton.type =
                            "button";


                        deleteButton.className =
                            "review-action delete-action";


                        deleteButton.textContent =
                            "Delete";


                        deleteButton.dataset.delete =
                            review.id;


                        actions.appendChild(
                            deleteButton
                        );


                        footer.appendChild(
                            actions
                        );

                    }


                    card.appendChild(
                        top
                    );


                    card.appendChild(
                        comment
                    );

                    if (review.providerReply) {
                        card.appendChild(providerReply);
                    }


                    card.appendChild(
                        footer
                    );


                    reviewsList.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // REVIEW MODAL
        // =========================

        const reviewType =
            document.getElementById(
                "reviewType"
            );


        const reviewTarget =
            document.getElementById(
                "reviewTarget"
            );


        function openReviewModal() {

            document.getElementById(
                "reviewForm"
            ).reset();


            selectedRating =
                0;


            document
                .querySelectorAll(
                    "#ratingSelector button"
                )
                .forEach(
                    button =>
                        button.classList.remove(
                            "selected"
                        )
                );


            clearErrors();


            if (providerId) {

                reviewType.value =
                    "Provider";


                reviewTarget.value =
                    provider
                        ? providerName(
                            provider
                        )
                        : "Provider";

            }


            reviewModal.classList.add(
                "show"
            );

        }


        function closeReviewModal() {

            reviewModal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "writeReviewBtn"
        ).addEventListener(
            "click",
            openReviewModal
        );


        document.getElementById(
            "emptyReviewBtn"
        ).addEventListener(
            "click",
            openReviewModal
        );


        document.getElementById(
            "closeReviewModal"
        ).addEventListener(
            "click",
            closeReviewModal
        );


        document.getElementById(
            "cancelReviewBtn"
        ).addEventListener(
            "click",
            closeReviewModal
        );


        // =========================
        // RATING
        // =========================

        document.getElementById(
            "ratingSelector"
        ).addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-rating]"
                    );


                if (!button) {
                    return;
                }


                selectedRating =
                    Number(
                        button.dataset.rating
                    );


                document
                    .querySelectorAll(
                        "#ratingSelector button"
                    )
                    .forEach(
                        item =>
                            item.classList.toggle(
                                "selected",
                                Number(
                                    item.dataset.rating
                                ) ===
                                selectedRating
                            )
                    );

            }
        );


        function clearErrors() {

            document.getElementById(
                "targetError"
            ).textContent =
                "";


            document.getElementById(
                "ratingError"
            ).textContent =
                "";


            document.getElementById(
                "commentError"
            ).textContent =
                "";

        }


        // =========================
        // SUBMIT
        // =========================

        document.getElementById(
            "reviewForm"
        ).addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                clearErrors();


                const target =
                    reviewTarget.value
                        .trim();


                const comment =
                    document.getElementById(
                        "reviewComment"
                    ).value.trim();


                let valid =
                    true;


                if (
                    target.length < 2
                ) {

                    document.getElementById(
                        "targetError"
                    ).textContent =
                        "Please enter what you are reviewing.";


                    valid =
                        false;

                }


                if (
                    selectedRating < 1 ||
                    selectedRating > 5
                ) {

                    document.getElementById(
                        "ratingError"
                    ).textContent =
                        "Please select a rating.";


                    valid =
                        false;

                }


                if (
                    comment.length < 5
                ) {

                    document.getElementById(
                        "commentError"
                    ).textContent =
                        "Please write a short review.";


                    valid =
                        false;

                }


                if (!valid) {
                    return;
                }


                const reviews =
                    readArray(
                        "reviews"
                    );


                const customerName =
                    currentCustomer.name ||
                    [
                        currentCustomer.firstName,
                        currentCustomer.lastName
                    ]
                        .filter(Boolean)
                        .join(" ") ||
                    "Event Box Customer";


                const selectedType = reviewType.value;
                const targetId = selectedType === "Product"
                    ? productId
                    : selectedType === "Service"
                        ? (serviceId || bookingId || orderId)
                        : providerId;

                // Coordinator ratings must be backed by one of this Customer's
                // completed bookings. Other review types keep their existing rules.
                const coordinatorService = serviceId && window.EventBoxMarketplace
                    ? window.EventBoxMarketplace.services(true).find(
                        service => String(service.id) === String(serviceId)
                    )
                    : null;
                const coordinator = window.EventBoxAuth?.users().find(user =>
                    user.role === "EventCoordinator" &&
                    [user.id, user.providerId].some(id => String(id) === String(providerId || ""))
                ) || (coordinatorService
                    ? window.EventBoxMarketplace.ownerFor(coordinatorService)
                    : null);

                if (coordinator && ["Service", "Provider"].includes(selectedType)) {
                    const bookings = window.EventBoxMarketplace?.bookings() || [];
                    const eligibleBooking = bookings.find(booking =>
                        String(booking.id) === String(bookingId || "") &&
                        booking.status === "Completed" &&
                        String(window.EventBoxMarketplace.ownerFor(booking)?.id || booking.coordinatorId) === String(coordinator.id) &&
                        (!serviceId || String(booking.serviceId) === String(serviceId))
                    );
                    const duplicate = reviews.some(existing =>
                        String(existing.customerId) === String(currentCustomer.id) &&
                        String(existing.bookingId || "") === String(bookingId || "") &&
                        !existing.isDemo &&
                        ["Service", "Provider"].includes(String(existing.type || existing.targetType))
                    );
                    if (!eligibleBooking) {
                        document.getElementById("targetError").textContent =
                            "Coordinator reviews are available only for your completed bookings.";
                        return;
                    }
                    if (duplicate) {
                        document.getElementById("targetError").textContent =
                            "You have already submitted a review for this completed booking.";
                        return;
                    }
                }

                const review = {

                    id:
                        "REV-" +
                        Date.now(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    customerName:
                        customerName,

                    type:
                        selectedType,

                    targetType:
                        selectedType,

                    targetId:
                        targetId || null,

                    targetName:
                        target,

                    providerName:
                        providerName(provider),

                    providerId:
                        providerId ||
                        (coordinator && (coordinator.providerId || coordinator.id)) ||
                        null,

                    productId:
                        productId ||
                        null,

                    bookingId:
                        bookingId ||
                        null,

                    orderId:
                        orderId ||
                        null,

                    title:
                        document.getElementById(
                            "reviewTitle"
                        ).value.trim(),

                    rating:
                        selectedRating,

                    comment:
                        comment,

                    status:
                        "Pending",

                    createdAt:
                        new Date()
                            .toISOString(),

                    updatedAt:
                        null

                };


                reviews.push(
                    review
                );


                saveReviews(
                    reviews
                );


                closeReviewModal();


                renderReviews();


                showToast(
                    "Review submitted. It will appear after Admin approval."
                );

            }
        );


        // =========================
        // DELETE
        // =========================

        reviewsList.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-delete]"
                    );


                if (!button) {
                    return;
                }


                deletingId =
                    button.dataset.delete;


                deleteModal.classList.add(
                    "show"
                );

            }
        );


        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                const reviews =
                    readArray(
                        "reviews"
                    ).filter(
                        review =>
                            String(
                                review.id
                            ) !==
                            String(
                                deletingId
                            ) ||
                            !belongsToCustomer(
                                review
                            )
                    );


                saveReviews(
                    reviews
                );


                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );


                renderReviews();


                showToast(
                    "Review deleted."
                );

            }
        );


        document.getElementById(
            "cancelDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


        // =========================
        // FILTERS
        // =========================

        document.getElementById(
            "typeFilter"
        ).addEventListener(
            "change",
            renderReviews
        );


        document.getElementById(
            "ratingFilter"
        ).addEventListener(
            "change",
            renderReviews
        );


        // =========================
        // BACKDROP
        // =========================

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

                    deletingId =
                        null;


                    deleteModal.classList.remove(
                        "show"
                    );

                }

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


        function showToast(message) {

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
