document.addEventListener(
    "DOMContentLoaded",
    function () {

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


        const recipientsGrid =
            document.getElementById(
                "recipientsGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const recipientModal =
            document.getElementById(
                "recipientModal"
            );

        const deleteModal =
            document.getElementById(
                "deleteModal"
            );

        const recipientForm =
            document.getElementById(
                "recipientForm"
            );

        const recipientSearch =
            document.getElementById(
                "recipientSearch"
            );

        const relationshipFilter =
            document.getElementById(
                "relationshipFilter"
            );


        const recipientName =
            document.getElementById(
                "recipientName"
            );

        const relationship =
            document.getElementById(
                "relationship"
            );

        const birthday =
            document.getElementById(
                "birthday"
            );

        const gender =
            document.getElementById(
                "gender"
            );

        const age =
            document.getElementById(
                "age"
            );

        const interests =
            document.getElementById(
                "interests"
            );

        const recipientNotes =
            document.getElementById(
                "recipientNotes"
            );


        let editingId =
            null;

        let deletingId =
            null;


        // =========================
        // STORAGE
        // =========================

        function getRecipients() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "customerRecipients"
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


        function belongsToCustomer(record) { return EventBoxCustomerRecords.owns(record, currentCustomer); }


        // =========================
        // HELPERS
        // =========================

        function initials(name) {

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
                "R";

        }


        function formatBirthday(value) {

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
                    day: "2-digit",
                    month: "long"
                }
            );

        }


        function getInterestList(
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
                        item =>
                            item.trim()
                    )
                    .filter(Boolean);

            }


            return [];

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            recipients
        ) {

            const birthdays =
                recipients.filter(
                    recipient =>
                        Boolean(
                            recipient.birthday
                        )
                );


            const withInterests =
                recipients.filter(
                    recipient =>
                        getInterestList(
                            recipient
                        ).length > 0
                );


            document.getElementById(
                "totalRecipients"
            ).textContent =
                recipients.length;


            document.getElementById(
                "birthdayCount"
            ).textContent =
                birthdays.length;


            document.getElementById(
                "interestCount"
            ).textContent =
                withInterests.length;

        }


        // =========================
        // RENDER
        // =========================

        function renderRecipients() {

            const allRecipients =
                getRecipients()
                    .filter(
                        belongsToCustomer
                    );


            const query =
                recipientSearch.value
                    .trim()
                    .toLowerCase();


            const selectedRelationship =
                relationshipFilter.value;


            const filtered =
                allRecipients.filter(
                    function (recipient) {

                        const name =
                            String(
                                recipient.name ||
                                recipient.fullName ||
                                ""
                            ).toLowerCase();


                        const relation =
                            String(
                                recipient.relationship ||
                                ""
                            );


                        const matchesSearch =
                            !query ||
                            name.includes(
                                query
                            ) ||
                            relation
                                .toLowerCase()
                                .includes(
                                    query
                                );


                        const matchesRelationship =
                            selectedRelationship ===
                                "all" ||
                            relation ===
                                selectedRelationship;


                        return (
                            matchesSearch &&
                            matchesRelationship
                        );

                    }
                );


            recipientsGrid.innerHTML =
                "";


            document.getElementById(
                "recipientSummary"
            ).textContent =
                allRecipients.length === 1
                    ? "1 recipient"
                    : allRecipients.length +
                      " recipients";


            updateStats(
                allRecipients
            );


            if (
                filtered.length === 0
            ) {

                recipientsGrid.style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            recipientsGrid.style.display =
                "grid";


            emptyState.style.display =
                "none";


            filtered.forEach(
                function (recipient) {

                    const name =
                        recipient.name ||
                        recipient.fullName ||
                        "Recipient";


                    const interestList =
                        getInterestList(
                            recipient
                        );


                    const interestText =
                        interestList.length > 0
                            ? interestList
                                .slice(
                                    0,
                                    4
                                )
                                .join(", ")
                            : "No interests saved yet.";


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "recipient-card";


                    card.innerHTML = `
                        <div class="recipient-avatar">
                            ${initials(name)}
                        </div>

                        <h3>
                            ${name}
                        </h3>

                        <span class="relationship">
                            ${recipient.relationship || "Other"}
                        </span>


                        <div class="recipient-info">

                            <div>

                                <span>
                                    Birthday
                                </span>

                                <strong>
                                    ${formatBirthday(recipient.birthday)}
                                </strong>

                            </div>


                        </div>


                        <p class="interests">
                            ${interestText}
                        </p>


                        <div class="card-actions">

                            <a
                                href="customer-recipient-details.html?id=${encodeURIComponent(recipient.id)}"
                                class="card-btn details-btn"
                            >
                                View Details
                            </a>

                            <button
                                type="button"
                                class="card-btn"
                                data-reminder="${recipient.id}"
                            >
                                Create Reminder
                            </button>

                            <button
                                type="button"
                                class="card-btn"
                                data-edit="${recipient.id}"
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                class="card-btn delete-btn"
                                data-delete="${recipient.id}"
                            >
                                Delete
                            </button>

                        </div>
                    `;


                    recipientsGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // OPEN MODAL
        // =========================

        function openRecipientModal(
            recipient = null
        ) {

            recipientForm.reset();


            clearErrors();


            editingId =
                null;


            document.getElementById(
                "modalTitle"
            ).textContent =
                "Add Recipient";


            if (recipient) {

                editingId =
                    recipient.id;


                document.getElementById(
                    "modalTitle"
                ).textContent =
                    "Edit Recipient";


                recipientName.value =
                    recipient.name ||
                    recipient.fullName ||
                    "";


                relationship.value =
                    recipient.relationship ||
                    "";


                birthday.value =
                    recipient.birthday ||
                    "";


                gender.value =
                    recipient.gender ||
                    "";


                age.value =
                    recipient.age ||
                    "";


                interests.value =
                    getInterestList(
                        recipient
                    ).join(", ");


                recipientNotes.value =
                    recipient.notes ||
                    "";

            }


            recipientModal.classList.add(
                "show"
            );

        }


        function closeRecipientModal() {

            recipientModal.classList.remove(
                "show"
            );

        }


        // =========================
        // VALIDATION
        // =========================

        function clearErrors() {

            document.getElementById(
                "nameError"
            ).textContent =
                "";


            document.getElementById(
                "relationshipError"
            ).textContent =
                "";

        }


        // =========================
        // SAVE RECIPIENT
        // =========================

        recipientForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                clearErrors();


                const name =
                    recipientName.value
                        .trim();


                const relation =
                    relationship.value;


                let valid =
                    true;


                if (
                    name.length < 2
                ) {

                    document.getElementById(
                        "nameError"
                    ).textContent =
                        "Please enter a recipient name.";


                    valid =
                        false;

                }


                if (!relation) {

                    document.getElementById(
                        "relationshipError"
                    ).textContent =
                        "Please select a relationship.";


                    valid =
                        false;

                }


                if (!valid) {
                    return;
                }


                const interestArray =
                    interests.value
                        .split(",")
                        .map(
                            item =>
                                item.trim()
                        )
                        .filter(Boolean);


                const recipientData = {

                    name:
                        name,

                    fullName:
                        name,

                    relationship:
                        relation,

                    birthday:
                        birthday.value ||
                        null,

                    gender:
                        gender.value ||
                        null,

                    age:
                        Number(
                            age.value
                        ) || null,

                    interests:
                        interestArray,

                    notes:
                        recipientNotes.value
                            .trim(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                const recipients =
                    getRecipients();


                if (editingId) {

                    const index =
                        recipients.findIndex(
                            recipient =>
                                String(
                                    recipient.id
                                ) ===
                                String(
                                    editingId
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        recipients[index] = {

                            ...recipients[index],

                            ...recipientData

                        };
                        delete recipients[index].budget;
                        delete recipients[index].giftBudget;

                    }

                } else {

                    recipientData.id =
                        "REC-" +
                        Date.now();


                    recipientData.createdAt =
                        new Date()
                            .toISOString();


                    recipients.push(
                        recipientData
                    );

                }


                saveRecipients(
                    recipients
                );


                closeRecipientModal();


                renderRecipients();


                showToast(
                    editingId
                        ? "Recipient updated."
                        : "Recipient added."
                );

            }
        );


        // =========================
        // CARD ACTIONS
        // =========================

        recipientsGrid.addEventListener(
            "click",
            function (event) {

                const editBtn =
                    event.target.closest(
                        "[data-edit]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                const reminderBtn =
                    event.target.closest(
                        "[data-reminder]"
                    );


                const recipients =
                    getRecipients();


                if (editBtn) {

                    const recipient =
                        recipients.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    editBtn.dataset.edit
                                )
                        );


                    if (
                        recipient &&
                        belongsToCustomer(
                            recipient
                        )
                    ) {

                        openRecipientModal(
                            recipient
                        );

                    }


                    return;

                }


                if (deleteBtn) {

                    deletingId =
                        deleteBtn.dataset.delete;


                    deleteModal.classList.add(
                        "show"
                    );


                    return;

                }


                if (reminderBtn) {

                    const recipient =
                        recipients.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    reminderBtn.dataset.reminder
                                )
                        );


                    if (!recipient) {
                        return;
                    }


                    window.location.href =
                        "customer-reminders.html?action=add&recipientId=" +
                        encodeURIComponent(
                            recipient.id
                        );

                }

            }
        );


        // =========================
        // DELETE
        // =========================

        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                let recipients =
                    getRecipients();


                recipients =
                    recipients.filter(
                        recipient =>
                            String(
                                recipient.id
                            ) !==
                            String(
                                deletingId
                            )
                    );


                saveRecipients(
                    recipients
                );


                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );


                renderRecipients();


                showToast(
                    "Recipient deleted."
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
        // BUTTONS
        // =========================

        document.getElementById(
            "addRecipientBtn"
        ).addEventListener(
            "click",
            function () {

                openRecipientModal();

            }
        );


        document.getElementById(
            "emptyAddRecipientBtn"
        ).addEventListener(
            "click",
            function () {

                openRecipientModal();

            }
        );


        document.getElementById(
            "closeRecipientModal"
        ).addEventListener(
            "click",
            closeRecipientModal
        );


        document.getElementById(
            "cancelRecipientBtn"
        ).addEventListener(
            "click",
            closeRecipientModal
        );


        recipientModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    recipientModal
                ) {

                    closeRecipientModal();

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
        // SEARCH / FILTER
        // =========================

        recipientSearch.addEventListener(
            "input",
            renderRecipients
        );


        relationshipFilter.addEventListener(
            "change",
            renderRecipients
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

        renderRecipients();

    }
);
