document.addEventListener("DOMContentLoaded", function () {

    const contactForm =
        document.getElementById("contactForm");

    const contactName =
        document.getElementById("contactName");

    const contactEmail =
        document.getElementById("contactEmail");

    const contactType =
        document.getElementById("contactType");

    const contactPriority =
        document.getElementById("contactPriority");

    const contactSubject =
        document.getElementById("contactSubject");

    const contactMessage =
        document.getElementById("contactMessage");

    const messageCount =
        document.getElementById("messageCount");

    const formError =
        document.getElementById("formError");

    const requestsList =
        document.getElementById("requestsList");

    const emptyState =
        document.getElementById("emptyState");

    const detailsModal =
        document.getElementById("detailsModal");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    function getRequests() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "shopOwnerContactRequests"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    let requests =
        getRequests();


    function saveRequests() {

        localStorage.setItem(
            "shopOwnerContactRequests",
            JSON.stringify(requests)
        );

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        const date =
            new Date(value);


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function getPriorityClass(priority) {

        return (
            "priority-" +
            String(priority || "Normal")
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(status || "Open")
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderRequests() {

        requestsList.innerHTML =
            "";


        if (requests.length === 0) {

            requestsList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        requestsList.style.display =
            "flex";


        emptyState.style.display =
            "none";


        requests
            .slice()
            .reverse()
            .forEach(
                function (request) {

                    const item =
                        document.createElement(
                            "div"
                        );


                    item.className =
                        "request-item";


                    item.innerHTML = `

                        <div class="request-icon">
                            <i class="fa-regular fa-envelope"></i>
                        </div>


                        <div class="request-info">

                            <h3>
                                ${escapeHtml(request.subject)}
                            </h3>

                            <p>
                                ${escapeHtml(request.type)}
                            </p>


                            <div class="request-meta">

                                <span
                                    class="priority-badge ${getPriorityClass(request.priority)}"
                                >
                                    ${request.priority}
                                </span>

                                <span
                                    class="status-badge ${getStatusClass(request.status)}"
                                >
                                    ${request.status}
                                </span>

                                <span class="meta-text">
                                    <i class="fa-regular fa-calendar"></i>
                                    ${formatDate(request.date)}
                                </span>

                            </div>

                        </div>


                        <button
                            type="button"
                            class="view-btn"
                            data-id="${request.id}"
                            title="View Request"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                    `;


                    requestsList.appendChild(
                        item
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

                            openRequestDetails(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openRequestDetails(id) {

        const request =
            requests.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!request) {
            return;
        }


        document.getElementById(
            "modalRequestId"
        ).textContent =
            `Request #${request.id}`;


        document.getElementById(
            "modalType"
        ).textContent =
            request.type;


        document.getElementById(
            "modalPriority"
        ).textContent =
            request.priority;


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDate(
                request.date
            );


        document.getElementById(
            "modalStatus"
        ).textContent =
            request.status;


        document.getElementById(
            "modalSubject"
        ).textContent =
            request.subject;


        document.getElementById(
            "modalMessage"
        ).textContent =
            request.message;


        detailsModal.classList.add(
            "show"
        );

    }


    function closeModal() {

        detailsModal.classList.remove(
            "show"
        );

    }


    function validateForm() {

        const name =
            contactName.value.trim();


        const email =
            contactEmail.value.trim();


        const type =
            contactType.value;


        const subject =
            contactSubject.value.trim();


        const message =
            contactMessage.value.trim();


        if (!name) {

            return "Please enter your name.";

        }


        if (!email) {

            return "Please enter your email address.";

        }


        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (
            !emailPattern.test(email)
        ) {

            return "Please enter a valid email address.";

        }


        if (!type) {

            return "Please select a support type.";

        }


        if (!subject) {

            return "Please enter a subject.";

        }


        if (message.length < 10) {

            return "Please enter more details about your issue.";

        }


        return "";

    }


    function submitContactForm(event) {

        event.preventDefault();


        const error =
            validateForm();


        if (error) {

            formError.textContent =
                error;


            formError.classList.add(
                "show"
            );


            return;

        }


        formError.classList.remove(
            "show"
        );


        const request = {

            id:
                Date.now(),

            name:
                contactName.value.trim(),

            email:
                contactEmail.value.trim(),

            type:
                contactType.value,

            priority:
                contactPriority.value,

            subject:
                contactSubject.value.trim(),

            message:
                contactMessage.value.trim(),

            date:
                new Date().toISOString(),

            status:
                "Open"
        };


        requests.push(
            request
        );


        saveRequests();


        renderRequests();


        contactForm.reset();


        messageCount.textContent =
            "0 / 1000";


        loadOwnerIntoForm();


        showToast(
            "Support request sent successfully."
        );

    }


    function loadOwnerIntoForm() {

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


            if (
                !contactName.value
            ) {

                contactName.value =
                    currentUser.name
                    ||
                    currentUser.businessName
                    ||
                    "";

            }


            if (
                !contactEmail.value
            ) {

                contactEmail.value =
                    currentUser.email
                    ||
                    "";

            }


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


    function escapeHtml(text) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(text || "");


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


    contactMessage.addEventListener(
        "input",
        function () {

            messageCount.textContent =
                `${contactMessage.value.length} / 1000`;

        }
    );


    contactForm.addEventListener(
        "submit",
        submitContactForm
    );


    document
        .getElementById(
            "closeModalBtn"
        )
        .addEventListener(
            "click",
            closeModal
        );


    detailsModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                detailsModal
            ) {

                closeModal();

            }

        }
    );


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


    loadOwnerIntoForm();

    renderRequests();

});