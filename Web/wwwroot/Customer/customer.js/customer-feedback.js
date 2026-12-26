document.addEventListener(
    "DOMContentLoaded",
    function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        // =========================
        // PROTECT PAGE
        // =========================

        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const feedbackForm =
            document.getElementById(
                "feedbackForm"
            );


        const feedbackType =
            document.getElementById(
                "feedbackType"
            );

        const feedbackSubject =
            document.getElementById(
                "feedbackSubject"
            );

        const feedbackMessage =
            document.getElementById(
                "feedbackMessage"
            );


        const feedbackTypeError =
            document.getElementById(
                "feedbackTypeError"
            );

        const feedbackSubjectError =
            document.getElementById(
                "feedbackSubjectError"
            );

        const feedbackMessageError =
            document.getElementById(
                "feedbackMessageError"
            );

        const ratingError =
            document.getElementById(
                "ratingError"
            );


        const subjectCount =
            document.getElementById(
                "subjectCount"
            );

        const messageCount =
            document.getElementById(
                "messageCount"
            );


        const feedbackHistory =
            document.getElementById(
                "feedbackHistory"
            );

        const historyEmpty =
            document.getElementById(
                "historyEmpty"
            );

        const feedbackCount =
            document.getElementById(
                "feedbackCount"
            );


        let selectedRating = 0;


        // =========================
        // CUSTOMER INFO
        // =========================

        const customerName =
            currentCustomer.name ||
            [
                currentCustomer.firstName,
                currentCustomer.lastName
            ]
                .filter(Boolean)
                .join(" ") ||
            "Customer";


        document.getElementById(
            "pageCustomerName"
        ).textContent =
            customerName;


        document.getElementById(
            "customerEmail"
        ).textContent =
            currentCustomer.email ||
            "";


        // =========================
        // CHARACTER COUNT
        // =========================

        feedbackSubject.addEventListener(
            "input",
            function () {

                subjectCount.textContent =
                    feedbackSubject.value.length +
                    " / 100";

            }
        );


        feedbackMessage.addEventListener(
            "input",
            function () {

                messageCount.textContent =
                    feedbackMessage.value.length +
                    " / 1000";

            }
        );


        // =========================
        // RATING
        // =========================

        const ratingButtons =
            document.querySelectorAll(
                ".rating-btn"
            );


        ratingButtons.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        selectedRating =
                            Number(
                                button.dataset.rating
                            );


                        ratingButtons.forEach(
                            function (ratingButton) {

                                ratingButton.classList.remove(
                                    "selected"
                                );

                            }
                        );


                        button.classList.add(
                            "selected"
                        );


                        ratingError.textContent =
                            "";

                    }
                );

            }
        );


        // =========================
        // STORAGE
        // =========================

        function getFeedback() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "customerFeedback"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveFeedback(data) {

            localStorage.setItem(
                "customerFeedback",
                JSON.stringify(data)
            );

        }


        function belongsToCurrentCustomer(
            feedback
        ) {

            if (
                currentCustomer.id != null &&
                feedback.customerId != null
            ) {

                return (
                    String(
                        feedback.customerId
                    ) ===
                    String(
                        currentCustomer.id
                    )
                );

            }


            if (
                currentCustomer.email &&
                feedback.customerEmail
            ) {

                return (
                    currentCustomer.email
                        .toLowerCase() ===
                    feedback.customerEmail
                        .toLowerCase()
                );

            }


            return false;

        }


        // =========================
        // HISTORY
        // =========================

        function formatDate(value) {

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
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );

        }


        function renderHistory() {

            const allFeedback =
                getFeedback();


            const myFeedback =
                allFeedback
                    .filter(
                            feedback => !feedback.isDemo && belongsToCurrentCustomer(feedback)
                    )
                    .sort(
                        function (a, b) {

                            return (
                                new Date(
                                    b.createdAt
                                ) -
                                new Date(
                                    a.createdAt
                                )
                            );

                        }
                    );


            feedbackHistory.innerHTML =
                "";


            feedbackCount.textContent =
                myFeedback.length === 1
                    ? "1 submission"
                    : myFeedback.length +
                      " submissions";


            if (
                myFeedback.length === 0
            ) {

                feedbackHistory.style.display =
                    "none";

                historyEmpty.style.display =
                    "block";

                return;

            }


            feedbackHistory.style.display =
                "grid";

            historyEmpty.style.display =
                "none";


            myFeedback.forEach(
                function (feedback) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "history-card";


                    card.innerHTML = `
                        <div class="history-top">

                            <h3>
                                ${safeHtml(feedback.subject)}
                            </h3>

                            <span class="history-date">
                                ${formatDate(feedback.createdAt)}
                            </span>

                        </div>

                        <div class="history-meta">

                            <span>
                                ${safeHtml(feedback.type)}
                            </span>

                            <span>
                                Rating: ${feedback.rating}/5
                            </span>

                            <span>
                                ${safeHtml(feedback.status)}
                            </span>

                        </div>

                        <p class="history-message">
                            ${safeHtml(feedback.message)}
                        </p>
                    `;

                    if (feedback.adminResponse) {
                        const response = document.createElement("p");
                        response.className = "history-response";
                        response.textContent = "Élora response: " + feedback.adminResponse;
                        card.appendChild(response);
                    }


                    feedbackHistory.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // CLEAR ERRORS
        // =========================

        function clearErrors() {

            feedbackTypeError.textContent =
                "";

            feedbackSubjectError.textContent =
                "";

            feedbackMessageError.textContent =
                "";

            ratingError.textContent =
                "";


            feedbackType.classList.remove(
                "field-error"
            );

            feedbackSubject.classList.remove(
                "field-error"
            );

            feedbackMessage.classList.remove(
                "field-error"
            );

        }


        // =========================
        // SUBMIT
        // =========================

        feedbackForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                clearErrors();


                const type =
                    feedbackType.value;


                const subject =
                    feedbackSubject.value
                        .trim();


                const message =
                    feedbackMessage.value
                        .trim();


                const recommendInput =
                    document.querySelector(
                        'input[name="recommend"]:checked'
                    );


                const recommend =
                    recommendInput
                        ? recommendInput.value
                        : null;


                let valid = true;


                if (!type) {

                    feedbackTypeError.textContent =
                        "Please select a feedback type.";

                    feedbackType.classList.add(
                        "field-error"
                    );

                    valid = false;

                }


                if (
                    subject.length < 3
                ) {

                    feedbackSubjectError.textContent =
                        "Please enter a subject.";

                    feedbackSubject.classList.add(
                        "field-error"
                    );

                    valid = false;

                }


                if (
                    message.length < 10
                ) {

                    feedbackMessageError.textContent =
                        "Please provide a little more detail.";

                    feedbackMessage.classList.add(
                        "field-error"
                    );

                    valid = false;

                }


                if (
                    selectedRating < 1 ||
                    selectedRating > 5
                ) {

                    ratingError.textContent =
                        "Please rate your overall experience.";

                    valid = false;

                }


                if (!valid) {
                    return;
                }


                const feedbackList =
                    getFeedback();


                const feedback = {

                    id:
                        "FB-" +
                        Date.now(),

                    customerId:
                        currentCustomer.id,

                    customerName:
                        customerName,

                    customerEmail:
                        currentCustomer.email,

                    type:
                        type,

                    subject:
                        subject,

                    message:
                        message,

                    rating:
                        selectedRating,

                    recommend:
                        recommend,

                    status:
                        "New",

                    createdAt:
                        new Date()
                            .toISOString(),

                    reviewedAt:
                        null,

                    adminResponse:
                        null

                };


                feedbackList.unshift(
                    feedback
                );


                saveFeedback(
                    feedbackList
                );


                // =========================
                // RESET
                // =========================

                feedbackForm.reset();


                selectedRating = 0;


                ratingButtons.forEach(
                    function (button) {

                        button.classList.remove(
                            "selected"
                        );

                    }
                );


                subjectCount.textContent =
                    "0 / 100";


                messageCount.textContent =
                    "0 / 1000";


                renderHistory();


                openSuccessModal();

            }
        );


        // =========================
        // SUCCESS MODAL
        // =========================

        const successModal =
            document.getElementById(
                "successModal"
            );


        const closeSuccessBtn =
            document.getElementById(
                "closeSuccessBtn"
            );


        function openSuccessModal() {

            successModal.classList.add(
                "show"
            );

        }


        function closeSuccessModal() {

            successModal.classList.remove(
                "show"
            );

        }


        closeSuccessBtn.addEventListener(
            "click",
            closeSuccessModal
        );


        successModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    successModal
                ) {

                    closeSuccessModal();

                }

            }
        );


        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key ===
                    "Escape"
                ) {

                    closeSuccessModal();

                }

            }
        );


        // =========================
        // INITIAL
        // =========================

        renderHistory();

        window.addEventListener("storage", function (event) {
            if (!event.key || event.key === "customerFeedback" || event.key === "adminFeedback") {
                renderHistory();
            }
        });

        window.addEventListener("focus", renderHistory);

    }
);
