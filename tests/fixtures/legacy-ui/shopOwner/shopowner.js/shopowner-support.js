document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            readObject(
                "currentShopOwner"
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const ticketModal =
            document.getElementById(
                "ticketModal"
            );


        const detailsModal =
            document.getElementById(
                "detailsModal"
            );


        const ticketForm =
            document.getElementById(
                "ticketForm"
            );


        const ticketsList =
            document.getElementById(
                "ticketsList"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const ticketSearch =
            document.getElementById(
                "ticketSearch"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        // =========================
        // STORAGE
        // =========================

        function readObject(
            key
        ) {

            try {

                return JSON.parse(
                    EventBoxAuth.storageFor(key).getItem(
                        key
                    )
                );

            } catch (error) {

                return null;

            }

        }


        function readArray(
            key
        ) {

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


        function saveTickets(
            tickets
        ) {

            localStorage.setItem(
                "shopSupportTickets",
                JSON.stringify(
                    tickets
                )
            );

        }


        // =========================
        // OWNER
        // =========================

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


        function belongsToOwner(
            ticket
        ) {

            return (
                String(
                    ticket.providerId
                ) ===
                String(
                    getOwnerId()
                )
            );

        }


        // =========================
        // FORMAT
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


            return date.toLocaleString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric",

                    hour:
                        "2-digit",

                    minute:
                        "2-digit"
                }
            );

        }


        function statusClass(
            status
        ) {

            if (
                status ===
                "Resolved"
            ) {

                return "status-resolved";

            }


            if (
                status ===
                "In Progress"
            ) {

                return "status-progress";

            }


            return "";

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            tickets
        ) {

            document.getElementById(
                "totalTickets"
            ).textContent =
                tickets.length;


            document.getElementById(
                "openTickets"
            ).textContent =
                tickets.filter(
                    ticket =>
                        ticket.status ===
                        "Open"
                ).length;


            document.getElementById(
                "progressTickets"
            ).textContent =
                tickets.filter(
                    ticket =>
                        ticket.status ===
                        "In Progress"
                ).length;


            document.getElementById(
                "resolvedTickets"
            ).textContent =
                tickets.filter(
                    ticket =>
                        ticket.status ===
                        "Resolved"
                ).length;

        }


        // =========================
        // RENDER
        // =========================

        function renderTickets() {

            const allTickets =
                readArray(
                    "shopSupportTickets"
                )
                    .filter(
                        belongsToOwner
                    );


            updateStats(
                allTickets
            );


            const query =
                ticketSearch.value
                    .trim()
                    .toLowerCase();


            const status =
                statusFilter.value;


            const filtered =
                allTickets
                    .filter(
                        function (ticket) {

                            const searchable =
                                [
                                    ticket.id,
                                    ticket.subject,
                                    ticket.category,
                                    ticket.message
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                    .toLowerCase();


                            const matchesSearch =
                                !query ||
                                searchable.includes(
                                    query
                                );


                            const matchesStatus =
                                status === "all" ||
                                ticket.status ===
                                    status;


                            return (
                                matchesSearch &&
                                matchesStatus
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.createdAt
                            ) -
                            new Date(
                                a.createdAt
                            )
                    );


            ticketsList.innerHTML =
                "";


            if (
                filtered.length === 0
            ) {

                ticketsList.style.display =
                    "none";


                emptyState.style.display =
                    "block";


                return;

            }


            ticketsList.style.display =
                "grid";


            emptyState.style.display =
                "none";


            filtered.forEach(
                function (ticket) {

                    const item =
                        document.createElement(
                            "article"
                        );


                    item.className =
                        "ticket-item";


                    const content =
                        document.createElement(
                            "div"
                        );


                    const id =
                        document.createElement(
                            "span"
                        );


                    id.className =
                        "ticket-id";


                    id.textContent =
                        ticket.id;


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        ticket.subject;


                    const meta =
                        document.createElement(
                            "div"
                        );


                    meta.className =
                        "ticket-meta";


                    [
                        ticket.category,
                        ticket.priority +
                            " Priority",
                        formatDate(
                            ticket.createdAt
                        )
                    ].forEach(
                        function (value) {

                            const span =
                                document.createElement(
                                    "span"
                                );


                            span.textContent =
                                value;


                            meta.appendChild(
                                span
                            );

                        }
                    );


                    content.appendChild(
                        id
                    );


                    content.appendChild(
                        title
                    );


                    content.appendChild(
                        meta
                    );


                    const actions =
                        document.createElement(
                            "div"
                        );


                    actions.className =
                        "ticket-actions";


                    const badge =
                        document.createElement(
                            "span"
                        );


                    badge.className =
                        "status-badge " +
                        statusClass(
                            ticket.status
                        );


                    badge.textContent =
                        ticket.status;


                    const viewBtn =
                        document.createElement(
                            "button"
                        );


                    viewBtn.type =
                        "button";


                    viewBtn.className =
                        "view-btn";


                    viewBtn.textContent =
                        "View";


                    viewBtn.dataset.ticket =
                        ticket.id;


                    actions.appendChild(
                        badge
                    );


                    actions.appendChild(
                        viewBtn
                    );


                    item.appendChild(
                        content
                    );


                    item.appendChild(
                        actions
                    );


                    ticketsList.appendChild(
                        item
                    );

                }
            );

        }


        // =========================
        // CREATE TICKET
        // =========================

        function openTicketModal() {

            ticketForm.reset();


            clearErrors();


            ticketModal.classList.add(
                "show"
            );

        }


        function closeTicketModal() {

            ticketModal.classList.remove(
                "show"
            );

        }


        function clearErrors() {

            document.getElementById(
                "subjectError"
            ).textContent =
                "";


            document.getElementById(
                "categoryError"
            ).textContent =
                "";


            document.getElementById(
                "messageError"
            ).textContent =
                "";

        }


        ticketForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                clearErrors();


                const subject =
                    document.getElementById(
                        "ticketSubject"
                    ).value.trim();


                const category =
                    document.getElementById(
                        "ticketCategory"
                    ).value;


                const priority =
                    document.getElementById(
                        "ticketPriority"
                    ).value;


                const message =
                    document.getElementById(
                        "ticketMessage"
                    ).value.trim();


                let valid =
                    true;


                if (
                    subject.length < 3
                ) {

                    document.getElementById(
                        "subjectError"
                    ).textContent =
                        "Enter a subject.";


                    valid =
                        false;

                }


                if (!category) {

                    document.getElementById(
                        "categoryError"
                    ).textContent =
                        "Select a category.";


                    valid =
                        false;

                }


                if (
                    message.length < 10
                ) {

                    document.getElementById(
                        "messageError"
                    ).textContent =
                        "Please provide more details.";


                    valid =
                        false;

                }


                if (!valid) {
                    return;
                }


                const tickets =
                    readArray(
                        "shopSupportTickets"
                    );


                tickets.push(
                    {

                        id:
                            "SUP-" +
                            Date.now(),

                        providerId:
                            getOwnerId(),

                        shopOwnerId:
                            getOwnerId(),

                        providerName:
                            getOwnerName(),

                        subject:
                            subject,

                        category:
                            category,

                        priority:
                            priority,

                        message:
                            message,

                        status:
                            "Open",

                        adminResponse:
                            "",

                        createdAt:
                            new Date()
                                .toISOString(),

                        updatedAt:
                            new Date()
                                .toISOString()

                    }
                );


                saveTickets(
                    tickets
                );


                closeTicketModal();


                renderTickets();


                showToast(
                    "Support request submitted."
                );

            }
        );


        // =========================
        // DETAILS
        // =========================

        function openDetails(
            id
        ) {

            const ticket =
                readArray(
                    "shopSupportTickets"
                )
                    .find(
                        item =>
                            String(
                                item.id
                            ) ===
                            String(id) &&
                            belongsToOwner(
                                item
                            )
                    );


            if (!ticket) {
                return;
            }


            document.getElementById(
                "detailsTicketId"
            ).textContent =
                ticket.id;


            document.getElementById(
                "detailsSubject"
            ).textContent =
                ticket.subject;


            document.getElementById(
                "detailsCategory"
            ).textContent =
                ticket.category;


            document.getElementById(
                "detailsPriority"
            ).textContent =
                ticket.priority;


            document.getElementById(
                "detailsStatus"
            ).textContent =
                ticket.status;


            document.getElementById(
                "detailsMessage"
            ).textContent =
                ticket.message;


            const responseBox =
                document.getElementById(
                    "responseBox"
                );


            if (
                ticket.adminResponse
            ) {

                responseBox.style.display =
                    "block";


                document.getElementById(
                    "detailsResponse"
                ).textContent =
                    ticket.adminResponse;

            } else {

                responseBox.style.display =
                    "none";

            }


            detailsModal.classList.add(
                "show"
            );

        }


        ticketsList.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-ticket]"
                    );


                if (!button) {
                    return;
                }


                openDetails(
                    button.dataset.ticket
                );

            }
        );


        // =========================
        // BUTTONS
        // =========================

        document.getElementById(
            "newTicketBtn"
        ).addEventListener(
            "click",
            openTicketModal
        );


        document.getElementById(
            "emptyNewTicketBtn"
        ).addEventListener(
            "click",
            openTicketModal
        );


        document.getElementById(
            "closeTicketModal"
        ).addEventListener(
            "click",
            closeTicketModal
        );


        document.getElementById(
            "cancelTicketBtn"
        ).addEventListener(
            "click",
            closeTicketModal
        );


        document.getElementById(
            "closeDetailsModal"
        ).addEventListener(
            "click",
            function () {

                detailsModal.classList.remove(
                    "show"
                );

            }
        );


        // =========================
        // FILTERS
        // =========================

        ticketSearch.addEventListener(
            "input",
            renderTickets
        );


        statusFilter.addEventListener(
            "change",
            renderTickets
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

        renderTickets();

    }
);