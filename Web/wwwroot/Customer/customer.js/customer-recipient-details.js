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


        const requestedId =
            params.get("id");


        const recipientContent =
            document.getElementById(
                "recipientContent"
            );


        const recipientHeader =
            document.getElementById(
                "recipientHeader"
            );


        const notFound =
            document.getElementById(
                "notFound"
            );


        const editModal =
            document.getElementById(
                "editModal"
            );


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


        function saveRecipients(
            recipients
        ) {

            localStorage.setItem(
                "customerRecipients",
                JSON.stringify(
                    recipients
                )
            );

        }


        function belongsToCustomer(
            item
        ) {

            if (
                item.customerId != null &&
                currentCustomer.id != null
            ) {

                return (
                    String(
                        item.customerId
                    ) ===
                    String(
                        currentCustomer.id
                    )
                );

            }


            if (
                item.customerEmail &&
                currentCustomer.email
            ) {

                return (
                    String(
                        item.customerEmail
                    )
                        .toLowerCase() ===
                    String(
                        currentCustomer.email
                    )
                        .toLowerCase()
                );

            }


            return false;

        }


        let recipients =
            readArray(
                "customerRecipients"
            );


        let recipientIndex =
            recipients.findIndex(
                function (recipient) {

                    return (
                        String(
                            recipient.id
                        ) ===
                        String(
                            requestedId
                        ) &&
                        belongsToCustomer(
                            recipient
                        )
                    );

                }
            );


        if (
            recipientIndex === -1
        ) {

            recipientContent.style.display =
                "none";


            recipientHeader.style.display =
                "none";


            notFound.style.display =
                "block";


            return;

        }


        // =========================
        // HELPERS
        // =========================

        function getRecipient() {

            return recipients[
                recipientIndex
            ];

        }


        function getName(recipient) {

            return (
                recipient.name ||
                recipient.fullName ||
                "Recipient"
            );

        }


        function getInterests(
            recipient
        ) {

            if (
                Array.isArray(
                    recipient.interests
                )
            ) {

                return recipient.interests;

            }


            if (
                typeof recipient.interests ===
                "string"
            ) {

                return recipient.interests
                    .split(",")
                    .map(
                        value =>
                            value.trim()
                    )
                    .filter(Boolean);

            }


            return [];

        }


        function getInitials(name) {

            return String(
                name
            )
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(
                    word =>
                        word
                            .charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "R";

        }


        function formatBirthday(
            value
        ) {

            if (!value) {
                return "Not set";
            }


            const date =
                new Date(
                    value +
                    "T00:00:00"
                );


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "Not set";

            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "long",

                    year:
                        "numeric"
                }
            );

        }


        // =========================
        // RENDER
        // =========================

        function renderRecipient() {

            const recipient =
                getRecipient();


            const name =
                getName(
                    recipient
                );


            const interests =
                getInterests(
                    recipient
                );


            document.getElementById(
                "recipientAvatar"
            ).textContent =
                getInitials(
                    name
                );


            document.getElementById(
                "recipientName"
            ).textContent =
                name;


            document.getElementById(
                "recipientRelationship"
            ).textContent =
                recipient.relationship ||
                "Other";


            document.getElementById(
                "infoName"
            ).textContent =
                name;


            document.getElementById(
                "infoRelationship"
            ).textContent =
                recipient.relationship ||
                "Other";


            document.getElementById(
                "infoBirthday"
            ).textContent =
                formatBirthday(
                    recipient.birthday
                );


            document.getElementById(
                "infoAge"
            ).textContent =
                recipient.age ||
                "Not set";


            document.getElementById(
                "infoGender"
            ).textContent =
                recipient.gender ||
                "Not specified";


            document.getElementById(
                "recipientNotes"
            ).textContent =
                recipient.notes ||
                "No notes saved.";


            // =========================
            // INTERESTS
            // =========================

            const interestsList =
                document.getElementById(
                    "interestsList"
                );


            const noInterests =
                document.getElementById(
                    "noInterests"
                );


            interestsList.innerHTML =
                "";


            document.getElementById(
                "interestCount"
            ).textContent =
                interests.length;


            if (
                interests.length === 0
            ) {

                interestsList.style.display =
                    "none";


                noInterests.style.display =
                    "block";

            } else {

                interestsList.style.display =
                    "flex";


                noInterests.style.display =
                    "none";


                interests.forEach(
                    function (interest) {

                        const tag =
                            document.createElement(
                                "span"
                            );


                        tag.className =
                            "interest-tag";


                        tag.textContent =
                            interest;


                        interestsList.appendChild(
                            tag
                        );

                    }
                );

            }


            renderReminders();

        }


        // =========================
        // REMINDERS
        // =========================

        function renderReminders() {

            const recipient =
                getRecipient();


            const reminders =
                readArray(
                    "customerReminders"
                )
                    .filter(
                        belongsToCustomer
                    )
                    .filter(
                        function (reminder) {

                            return (
                                String(
                                    reminder.recipientId
                                ) ===
                                String(
                                    recipient.id
                                )
                            );

                        }
                    );


            const remindersList =
                document.getElementById(
                    "remindersList"
                );


            const reminderEmpty =
                document.getElementById(
                    "reminderEmpty"
                );


            document.getElementById(
                "reminderCount"
            ).textContent =
                reminders.length;


            remindersList.innerHTML =
                "";


            if (
                reminders.length ===
                0
            ) {

                remindersList.style.display =
                    "none";


                reminderEmpty.style.display =
                    "block";


                return;

            }


            remindersList.style.display =
                "grid";


            reminderEmpty.style.display =
                "none";


            reminders.forEach(
                function (reminder) {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "reminder-item";


                    const left =
                        document.createElement(
                            "div"
                        );


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        reminder.occasion ||
                        "Occasion";


                    const date =
                        document.createElement(
                            "p"
                        );


                    date.textContent =
                        formatBirthday(
                            reminder.date
                        );


                    left.appendChild(
                        title
                    );


                    left.appendChild(
                        date
                    );


                    const status =
                        document.createElement(
                            "span"
                        );


                    status.className =
                        "reminder-status";


                    status.textContent =
                        reminder.status ||
                        "Active";


                    item.appendChild(
                        left
                    );


                    item.appendChild(
                        status
                    );


                    remindersList.appendChild(
                        item
                    );

                }
            );

        }


        // =========================
        // CREATE REMINDER
        // =========================

        function createReminder() {

            const recipient =
                getRecipient();


            localStorage.setItem(
                "reminderRecipientDraft",
                JSON.stringify(
                    {
                        recipientId:
                            recipient.id,

                        recipientName:
                            getName(
                                recipient
                            ),

                        birthday:
                            recipient.birthday ||
                            null
                    }
                )
            );


            window.location.href =
                "customer-reminders.html?action=add&recipientId=" +
                encodeURIComponent(
                    recipient.id
                );

        }


        document.getElementById(
            "createReminderBtn"
        ).addEventListener(
            "click",
            createReminder
        );


        document.getElementById(
            "addReminderInsideBtn"
        ).addEventListener(
            "click",
            createReminder
        );


        // =========================
        // AI SUGGESTIONS
        // =========================

        document.getElementById(
            "aiSuggestionsBtn"
        ).addEventListener(
            "click",
            function () {

                const recipient =
                    getRecipient();


                const context = {

                    recipientId:
                        recipient.id,

                    recipientName:
                        getName(
                            recipient
                        ),

                    relationship:
                        recipient.relationship ||
                        null,

                    age:
                        recipient.age ||
                        null,

                    gender:
                        recipient.gender ||
                        null,

                    interests:
                        getInterests(
                            recipient
                        ),

                    birthday:
                        recipient.birthday ||
                        null

                };


                localStorage.setItem(
                    "giftRecipientContext",
                    JSON.stringify(
                        context
                    )
                );


                window.location.href =
                    "customer-ai-recommendation.html?source=recipient&recipientId=" +
                    encodeURIComponent(
                        recipient.id
                    );

            }
        );


        // =========================
        // EDIT
        // =========================

        const editName =
            document.getElementById(
                "editName"
            );


        const editRelationship =
            document.getElementById(
                "editRelationship"
            );


        const editBirthday =
            document.getElementById(
                "editBirthday"
            );


        const editGender =
            document.getElementById(
                "editGender"
            );


        const editAge =
            document.getElementById(
                "editAge"
            );


        const editInterests =
            document.getElementById(
                "editInterests"
            );


        const editNotes =
            document.getElementById(
                "editNotes"
            );


        function openEditModal() {

            const recipient =
                getRecipient();


            editName.value =
                getName(
                    recipient
                );


            editRelationship.value =
                recipient.relationship ||
                "Other";


            editBirthday.value =
                recipient.birthday ||
                "";


            editGender.value =
                recipient.gender ||
                "";


            editAge.value =
                recipient.age ||
                "";


            editInterests.value =
                getInterests(
                    recipient
                ).join(", ");


            editNotes.value =
                recipient.notes ||
                "";


            document.getElementById(
                "editNameError"
            ).textContent =
                "";


            editModal.classList.add(
                "show"
            );

        }


        function closeEditModal() {

            editModal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "editRecipientBtn"
        ).addEventListener(
            "click",
            openEditModal
        );


        document.getElementById(
            "closeEditModal"
        ).addEventListener(
            "click",
            closeEditModal
        );


        document.getElementById(
            "cancelEditBtn"
        ).addEventListener(
            "click",
            closeEditModal
        );


        editModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    editModal
                ) {

                    closeEditModal();

                }

            }
        );


        // =========================
        // SAVE EDIT
        // =========================

        document.getElementById(
            "editRecipientForm"
        ).addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const name =
                    editName.value
                        .trim();


                if (
                    name.length < 2
                ) {

                    document.getElementById(
                        "editNameError"
                    ).textContent =
                        "Please enter a recipient name.";


                    return;

                }


                const interests =
                    editInterests.value
                        .split(",")
                        .map(
                            value =>
                                value.trim()
                        )
                        .filter(Boolean);


                recipients[
                    recipientIndex
                ] = {

                    ...recipients[
                        recipientIndex
                    ],

                    name:
                        name,

                    fullName:
                        name,

                    relationship:
                        editRelationship.value,

                    birthday:
                        editBirthday.value ||
                        null,

                    gender:
                        editGender.value ||
                        null,

                    age:
                        Number(
                            editAge.value
                        ) || null,

                    interests:
                        interests,

                    notes:
                        editNotes.value
                            .trim(),

                    updatedAt:
                        new Date()
                            .toISOString()

                };

                delete recipients[recipientIndex].budget;
                delete recipients[recipientIndex].giftBudget;


                saveRecipients(
                    recipients
                );


                closeEditModal();


                renderRecipient();


                showToast(
                    "Recipient updated."
                );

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

        renderRecipient();

    }
);
