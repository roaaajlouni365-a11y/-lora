document.addEventListener("DOMContentLoaded", function () {

    const complaintsTableBody =
        document.getElementById(
            "complaintsTableBody"
        );

    const complaintSearch =
        document.getElementById(
            "complaintSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const priorityFilter =
        document.getElementById(
            "priorityFilter"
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

    const complaintModal =
        document.getElementById(
            "complaintModal"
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


    let selectedComplaintId =
        null;

    let deletingComplaintId =
        null;


    const defaultComplaints = [
        {
            id: 21001,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            type: "Order",

            referenceId: 10001,

            providerId: 6001,
            providerName: "Happy Gifts",

            subject: "Order delivery delay",

            message:
                "My order is still processing and I need it before the event date.",

            priority: "High",

            status: "Open",

            resolutionNote: "",

            createdAt:
                "2026-10-12T09:15:00"
        },

        {
            id: 21002,

            customerId: 5002,
            customerName: "Omar Ali",

            type: "Booking",

            referenceId: 12002,

            providerId: 6005,
            providerName: "Party House",

            subject: "Booking confirmation delay",

            message:
                "The booking is still pending and I have not received confirmation from the provider.",

            priority: "Medium",

            status: "In Progress",

            resolutionNote:
                "Shop Owner contacted for confirmation.",

            createdAt:
                "2026-10-11T14:30:00"
        },

        {
            id: 21003,

            customerId: 5003,
            customerName: "Lina Mohammad",

            type: "Shop Owner",

            referenceId: 6003,

            providerId: 6003,
            providerName: "Craft Corner",

            subject: "Shop Owner communication",

            message:
                "I had difficulty getting a response about customization details.",

            priority: "Medium",

            status: "Resolved",

            resolutionNote:
                "Shop Owner followed up with customer and clarified the request.",

            createdAt:
                "2026-10-10T10:45:00"
        },

        {
            id: 21004,

            customerId: 5004,
            customerName: "Noor Khaled",

            type: "Payment",

            referenceId: 10005,

            providerId: 6001,
            providerName: "Happy Gifts",

            subject: "Refund not visible",

            message:
                "My cancelled order shows refunded but I have not seen the amount yet.",

            priority: "Urgent",

            status: "In Progress",

            resolutionNote:
                "Payment transaction is being reviewed.",

            createdAt:
                "2026-10-09T16:20:00"
        },

        {
            id: 21005,

            customerId: 5001,
            customerName: "Sarah Ahmad",

            type: "Other",

            referenceId: null,

            providerId: null,
            providerName: "",

            subject: "Account notification problem",

            message:
                "Some platform notifications are appearing twice.",

            priority: "Low",

            status: "Closed",

            resolutionNote:
                "Issue logged and duplicate notification setting corrected.",

            createdAt:
                "2026-10-07T12:00:00"
        }
    ];


    function getComplaints() {

        const stored =
            localStorage.getItem(
                "adminComplaints"
            );


        if (!stored) {

            localStorage.setItem(
                "adminComplaints",
                JSON.stringify(
                    defaultComplaints
                )
            );


            return [
                ...defaultComplaints
            ];

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let complaints =
        getComplaints();


    function saveComplaints() {

        localStorage.setItem(
            "adminComplaints",
            JSON.stringify(
                complaints
            )
        );

    }


    function renderComplaints(
        data = complaints
    ) {

        complaintsTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (complaint) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <span class="complaint-id">
                            #${complaint.id}
                        </span>

                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${escapeHtml(
                                    complaint.customerName
                                    ||
                                    "Customer"
                                )}
                            </strong>

                            <span>
                                ${
                                    complaint.customerId
                                        ? `#${complaint.customerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="type-badge type-${normalize(
                                complaint.type
                            )}"
                        >
                            ${escapeHtml(
                                complaint.type
                                ||
                                "Other"
                            )}
                        </span>

                    </td>


                    <td>
                        ${
                            complaint.referenceId
                                ? `#${complaint.referenceId}`
                                : "-"
                        }
                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    complaint.providerName
                                    ||
                                    "-"
                                )}
                            </strong>

                            <span>
                                ${
                                    complaint.providerId
                                        ? `#${complaint.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>

                        <span
                            class="priority-badge priority-${normalize(
                                complaint.priority
                            )}"
                        >
                            ${escapeHtml(
                                complaint.priority
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(
                                complaint.status
                            )}"
                        >
                            ${escapeHtml(
                                complaint.status
                            )}
                        </span>

                    </td>


                    <td>
                        ${formatDate(
                            complaint.createdAt
                        )}
                    </td>


                    <td>

                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn view-btn"
                                data-id="${complaint.id}"
                                title="View Complaint"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${complaint.id}"
                                title="Delete Complaint"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </td>

                `;


                complaintsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openComplaintModal(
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


    function openComplaintModal(id) {

        const complaint =
            complaints.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!complaint) {

            return;

        }


        selectedComplaintId =
            complaint.id;


        document.getElementById(
            "modalComplaintId"
        ).textContent =
            `Complaint #${complaint.id}`;


        document.getElementById(
            "modalCustomer"
        ).textContent =
            complaint.customerName
            ||
            "-";


        document.getElementById(
            "modalType"
        ).textContent =
            complaint.type
            ||
            "-";


        document.getElementById(
            "modalProvider"
        ).textContent =
            complaint.providerName
            ||
            "-";


        document.getElementById(
            "modalReference"
        ).textContent =
            complaint.referenceId
                ? `#${complaint.referenceId}`
                : "-";


        document.getElementById(
            "modalPriority"
        ).textContent =
            complaint.priority
            ||
            "-";


        document.getElementById(
            "modalDate"
        ).textContent =
            formatDateTime(
                complaint.createdAt
            );


        document.getElementById(
            "modalSubject"
        ).textContent =
            complaint.subject
            ||
            "-";


        document.getElementById(
            "modalMessage"
        ).textContent =
            complaint.message
            ||
            "-";


        document.getElementById(
            "newStatus"
        ).value =
            complaint.status
            ||
            "Open";


        document.getElementById(
            "newPriority"
        ).value =
            complaint.priority
            ||
            "Medium";


        document.getElementById(
            "resolutionNote"
        ).value =
            complaint.resolutionNote
            ||
            "";


        const referenceButton =
            document.getElementById(
                "viewReferenceBtn"
            );


        const referenceUrl =
            getReferenceUrl(
                complaint
            );


        referenceButton.href =
            referenceUrl;


        referenceButton.style.display =
            referenceUrl === "#"
                ? "none"
                : "flex";


        complaintModal.classList.add(
            "show"
        );

    }


    function getReferenceUrl(
        complaint
    ) {

        if (
            !complaint.referenceId
        ) {

            return "#";

        }


        switch (
            complaint.type
        ) {

            case "Order":

                return `admin-order-details.html?id=${complaint.referenceId}`;


            case "Booking":

                return `admin-booking-details.html?id=${complaint.referenceId}`;


            case "Shop Owner":

                return `admin-provider-details.html?id=${complaint.providerId || complaint.referenceId}`;


            case "Payment":

                return "admin-payments.html";


            default:

                return "#";

        }

    }


    function closeComplaintModal() {

        selectedComplaintId =
            null;


        complaintModal.classList.remove(
            "show"
        );

    }


    function saveComplaintChanges() {

        if (
            selectedComplaintId ===
            null
        ) {

            return;

        }


        const index =
            complaints.findIndex(
                function (complaint) {

                    return (
                        Number(complaint.id) ===
                        Number(selectedComplaintId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        complaints[index].status =
            document.getElementById(
                "newStatus"
            ).value;


        complaints[index].priority =
            document.getElementById(
                "newPriority"
            ).value;


        complaints[index].resolutionNote =
            document.getElementById(
                "resolutionNote"
            )
                .value
                .trim();


        complaints[index].updatedAt =
            new Date()
                .toISOString();


        if (
            complaints[index].status ===
            "Resolved"
        ) {

            complaints[index].resolvedAt =
                new Date()
                    .toISOString();

        }


        if (
            complaints[index].status ===
            "Closed"
        ) {

            complaints[index].closedAt =
                new Date()
                    .toISOString();

        }


        saveComplaints();


        closeComplaintModal();


        updateStatistics();

        filterComplaints();


        showToast(
            "Complaint updated successfully."
        );

    }


    function openDeleteModal(id) {

        deletingComplaintId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingComplaintId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingComplaintId ===
            null
        ) {

            return;

        }


        complaints =
            complaints.filter(
                function (complaint) {

                    return (
                        Number(complaint.id) !==
                        Number(deletingComplaintId)
                    );

                }
            );


        saveComplaints();


        closeDeleteModal();


        updateStatistics();

        filterComplaints();


        showToast(
            "Complaint deleted successfully."
        );

    }


    function filterComplaints() {

        const search =
            complaintSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const priority =
            priorityFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            complaints.filter(
                function (complaint) {

                    const matchesSearch =

                        String(
                            complaint.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            complaint.customerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            complaint.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            complaint.subject || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            complaint.message || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        complaint.type ===
                        type;


                    const matchesPriority =

                        priority ===
                        "All"

                        ||

                        complaint.priority ===
                        priority;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        complaint.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesPriority
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortComplaints(
                filtered
            );


        renderComplaints(
            filtered
        );

    }


    function sortComplaints(data) {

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


            case "Priority":

                const priorityOrder = {
                    Urgent: 4,
                    High: 3,
                    Medium: 2,
                    Low: 1
                };


                sorted.sort(
                    function (a, b) {

                        return (
                            (
                                priorityOrder[b.priority]
                                ||
                                0
                            )
                            -
                            (
                                priorityOrder[a.priority]
                                ||
                                0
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
            "totalComplaints"
        ).textContent =
            complaints.length;


        document.getElementById(
            "openComplaints"
        ).textContent =
            complaints.filter(
                function (complaint) {

                    return (
                        complaint.status ===
                        "Open"
                    );

                }
            ).length;


        document.getElementById(
            "progressComplaints"
        ).textContent =
            complaints.filter(
                function (complaint) {

                    return (
                        complaint.status ===
                        "In Progress"
                    );

                }
            ).length;


        document.getElementById(
            "resolvedComplaints"
        ).textContent =
            complaints.filter(
                function (complaint) {

                    return (
                        complaint.status ===
                        "Resolved"
                    );

                }
            ).length;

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


    function formatDate(value) {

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


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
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


    complaintSearch.addEventListener(
        "input",
        filterComplaints
    );


    typeFilter.addEventListener(
        "change",
        filterComplaints
    );


    priorityFilter.addEventListener(
        "change",
        filterComplaints
    );


    statusFilter.addEventListener(
        "change",
        filterComplaints
    );


    sortFilter.addEventListener(
        "change",
        filterComplaints
    );


    document.getElementById(
        "closeComplaintModal"
    ).addEventListener(
        "click",
        closeComplaintModal
    );


    document.getElementById(
        "saveComplaintBtn"
    ).addEventListener(
        "click",
        saveComplaintChanges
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


    complaintModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                complaintModal
            ) {

                closeComplaintModal();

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


    loadAdminInfo();

    updateStatistics();

    filterComplaints();

});