document.addEventListener("DOMContentLoaded", function () {

    const reviewContainer =
        document.getElementById("reviewContainer");

    const notFound =
        document.getElementById("notFound");

    const customerName =
        document.getElementById("customerName");

    const reviewDate =
        document.getElementById("reviewDate");

    const reviewStars =
        document.getElementById("reviewStars");

    const ratingValue =
        document.getElementById("ratingValue");

    const targetName =
        document.getElementById("targetName");

    const targetType =
        document.getElementById("targetType");

    const reviewText =
        document.getElementById("reviewText");

    const reviewId =
        document.getElementById("reviewId");

    const reviewStatus =
        document.getElementById("reviewStatus");

    const existingReply =
        document.getElementById("existingReply");

    const existingReplyText =
        document.getElementById("existingReplyText");

    const replyFormContainer =
        document.getElementById("replyFormContainer");

    const replyText =
        document.getElementById("replyText");

    const characterCount =
        document.getElementById("characterCount");

    const deleteModal =
        document.getElementById("deleteModal");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let currentReview = null;


    const defaultReviews = [
        {
            id: 3001,
            customerName: "Lina Ahmad",
            rating: 5,
            date: "2026-10-09",
            targetName: "Birthday Gift Box",
            targetType: "Product",
            text: "Amazing quality and beautiful packaging. The gift arrived exactly as expected.",
            status: "Published",
            reply: ""
        },

        {
            id: 3002,
            customerName: "Omar Khaled",
            rating: 4,
            date: "2026-10-10",
            targetName: "Event Photography",
            targetType: "Service",
            text: "Very professional service and good communication. I am happy with the final photos.",
            status: "Published",
            reply: "Thank you for your kind feedback. We are happy you enjoyed the service."
        },

        {
            id: 3003,
            customerName: "Sara Mohammad",
            rating: 3,
            date: "2026-10-11",
            targetName: "Flower Arrangement",
            targetType: "Product",
            text: "The flowers were nice, but the delivery was slightly late.",
            status: "Published",
            reply: ""
        }
    ];


    function getReviews() {

        const stored =
            localStorage.getItem(
                "shopOwnerReviews"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerReviews",
                JSON.stringify(defaultReviews)
            );


            return defaultReviews;

        }


        try {

            return JSON.parse(stored);

        } catch (error) {

            return [];

        }

    }


    function saveReviews(reviews) {

        localStorage.setItem(
            "shopOwnerReviews",
            JSON.stringify(reviews)
        );

    }


    function getReviewId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findReview() {

        const reviews =
            getReviews();


        const id =
            getReviewId();


        if (!id) {

            return reviews.length
                ? reviews[
                    reviews.length - 1
                ]
                : null;

        }


        return reviews.find(
            function (review) {

                return (
                    Number(review.id) ===
                    Number(id)
                );

            }
        );

    }


    function formatDate(date) {

        if (!date) {
            return "-";
        }


        return new Date(
            `${date}T00:00:00`
        ).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );

    }


    function renderStars(rating) {

        reviewStars.innerHTML = "";


        for (
            let i = 1;
            i <= 5;
            i++
        ) {

            const star =
                document.createElement("i");


            if (i <= rating) {

                star.className =
                    "fa-solid fa-star";

            } else {

                star.className =
                    "fa-regular fa-star";

            }


            reviewStars.appendChild(
                star
            );

        }

    }


    function displayReview(review) {

        customerName.textContent =
            review.customerName ||
            "Customer";


        reviewDate.textContent =
            formatDate(
                review.date
            );


        renderStars(
            Number(review.rating || 0)
        );


        ratingValue.textContent =
            Number(
                review.rating || 0
            ).toFixed(1);


        targetName.textContent =
            review.targetName ||
            "Unknown";


        targetType.textContent =
            review.targetType ||
            "Product";


        reviewText.textContent =
            review.text ||
            "No review available.";


        reviewId.textContent =
            `#${review.id}`;


        reviewStatus.textContent =
            review.status ||
            "Published";


        renderReply(
            review.reply || ""
        );

    }


    function renderReply(reply) {

        if (reply) {

            existingReply.classList.add(
                "show"
            );


            existingReplyText.textContent =
                reply;


            replyFormContainer.style.display =
                "none";

        } else {

            existingReply.classList.remove(
                "show"
            );


            replyFormContainer.style.display =
                "block";


            replyText.value = "";


            updateCharacterCount();

        }

    }


    function updateCharacterCount() {

        characterCount.textContent =
            `${replyText.value.length} / 500`;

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


    function saveReply() {

        const value =
            replyText.value.trim();


        if (!value) {

            alert(
                "Please write a response first."
            );

            return;

        }


        const reviews =
            getReviews();


        const index =
            reviews.findIndex(
                function (review) {

                    return (
                        Number(review.id) ===
                        Number(currentReview.id)
                    );

                }
            );


        if (index === -1) {
            return;
        }


        reviews[index].reply =
            value;


        saveReviews(
            reviews
        );


        currentReview =
            reviews[index];


        renderReply(
            currentReview.reply
        );


        showToast(
            "Response sent successfully."
        );

    }


    function editReply() {

        replyFormContainer.style.display =
            "block";


        existingReply.classList.remove(
            "show"
        );


        replyText.value =
            currentReview.reply || "";


        updateCharacterCount();


        replyText.focus();

    }


    function deleteReply() {

        const reviews =
            getReviews();


        const index =
            reviews.findIndex(
                function (review) {

                    return (
                        Number(review.id) ===
                        Number(currentReview.id)
                    );

                }
            );


        if (index === -1) {
            return;
        }


        reviews[index].reply = "";


        saveReviews(
            reviews
        );


        currentReview =
            reviews[index];


        renderReply("");


        closeDeleteModal();


        showToast(
            "Response deleted."
        );

    }


    function openDeleteModal() {

        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deleteModal.classList.remove(
            "show"
        );

    }


    replyText.addEventListener(
        "input",
        updateCharacterCount
    );


    document
        .getElementById(
            "submitReplyBtn"
        )
        .addEventListener(
            "click",
            saveReply
        );


    document
        .getElementById(
            "editReplyBtn"
        )
        .addEventListener(
            "click",
            editReply
        );


    document
        .getElementById(
            "deleteReplyBtn"
        )
        .addEventListener(
            "click",
            openDeleteModal
        );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            closeDeleteModal
        );


    document
        .getElementById(
            "confirmDeleteBtn"
        )
        .addEventListener(
            "click",
            deleteReply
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


    function loadOwnerInfo() {

        const storedUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (!storedUser) {
            return;
        }


        try {

            const currentUser =
                JSON.parse(
                    storedUser
                );


            document.getElementById(
                "ownerName"
            ).textContent =
                currentUser.name ||
                currentUser.businessName ||
                "Shop Owner";

        } catch (error) {

            console.log(
                "Could not load user."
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


    currentReview =
        findReview();


    if (!currentReview) {

        reviewContainer.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    loadOwnerInfo();

    displayReview(
        currentReview
    );

});