document.addEventListener("DOMContentLoaded", function () {

    const servicesGrid =
        document.getElementById(
            "servicesGrid"
        );

    const serviceSearch =
        document.getElementById(
            "serviceSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const statusModal =
        document.getElementById(
            "statusModal"
        );

    const newStatus =
        document.getElementById(
            "newStatus"
        );

    const adminNote =
        document.getElementById(
            "adminNote"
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


    let selectedServiceId =
        null;

    let deletingServiceId =
        null;


    const defaultServices = [
        {
            id: 9001,
            name: "Birthday Photography",
            providerId: 6004,
            providerName: "Memory Studio",
            category: "Photography",
            price: 70,
            duration: 120,
            bookings: 14,
            status: "Active",
            description: "Professional birthday photography session.",
            image: "",
            createdAt: "2026-09-15",
            adminNote: ""
        },

        {
            id: 9002,
            name: "Wedding Photography",
            providerId: 6004,
            providerName: "Memory Studio",
            category: "Photography",
            price: 150,
            duration: 240,
            bookings: 9,
            status: "Active",
            description: "Complete photography coverage for wedding events.",
            image: "",
            createdAt: "2026-09-18",
            adminNote: ""
        },

        {
            id: 9003,
            name: "Birthday Decoration",
            providerId: 6005,
            providerName: "Party House",
            category: "Decoration",
            price: 100,
            duration: 180,
            bookings: 11,
            status: "Active",
            description: "Birthday venue decoration and event setup.",
            image: "",
            createdAt: "2026-09-22",
            adminNote: ""
        },

        {
            id: 9004,
            name: "Custom Gift Service",
            providerId: 6003,
            providerName: "Craft Corner",
            category: "Custom Gifts",
            price: 45,
            duration: 60,
            bookings: 18,
            status: "Active",
            description: "Personalized custom gift preparation service.",
            image: "",
            createdAt: "2026-10-01",
            adminNote: ""
        },

        {
            id: 9005,
            name: "Event Coordination",
            providerId: 6006,
            providerName: "Elegant Events",
            category: "Event Planning",
            price: 200,
            duration: 300,
            bookings: 4,
            status: "Draft",
            description: "Full event planning and coordination package.",
            image: "",
            createdAt: "2026-10-10",
            adminNote: ""
        }
    ];


    function getServices(){
        const bookings=EventBoxMarketplace.bookings();
        return EventBoxMarketplace.services().map(service=>({...service,bookings:bookings.filter(booking=>String(booking.serviceId)===String(service.id)).length}));
    }


    let services =
        getServices();


    function saveServices(){try{EventBoxMarketplace.saveServiceViews(services);}catch(error){showToast(error.message);throw error;}}


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function formatDuration(value) {

        const minutes =
            Number(
                value || 0
            );


        if (
            minutes <= 0
        ) {

            return "-";

        }


        if (
            minutes < 60
        ) {

            return `${minutes} min`;

        }


        const hours =
            Math.floor(
                minutes / 60
            );


        const remaining =
            minutes % 60;


        if (
            remaining === 0
        ) {

            return `${hours} hr`;

        }


        return `${hours} hr ${remaining} min`;

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Active"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function populateCategoryFilter() {

        const selected =
            categoryFilter.value;


        const categories =
            [
                ...new Set(
                    services
                        .map(
                            function (service) {

                                return service.category;

                            }
                        )
                        .filter(Boolean)
                )
            ].sort();


        categoryFilter.innerHTML =
            '<option value="All">All Categories</option>';


        categories.forEach(
            function (category) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    category;


                option.textContent =
                    category;


                categoryFilter.appendChild(
                    option
                );

            }
        );


        if (
            categories.includes(
                selected
            )
        ) {

            categoryFilter.value =
                selected;

        }

    }


    function renderServices(
        data = services
    ) {

        servicesGrid.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            servicesGrid.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        servicesGrid.style.display =
            "grid";


        emptyState.style.display =
            "none";


        data.forEach(
            function (service) {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "service-card";


                const imageHtml =
                    service.image
                        ? `
                            <img
                                src="${escapeAttribute(service.image)}"
                                alt="${escapeAttribute(service.name)}"
                            >
                        `
                        : `
                            <i class="fa-solid fa-bell-concierge"></i>
                        `;


                card.innerHTML = `

                    <div class="service-image">
                        ${imageHtml}
                    </div>


                    <div class="service-body">

                        <div class="service-top">

                            <div>

                                <h3>
                                    ${escapeHtml(
                                        service.name
                                    )}
                                </h3>

                                <span class="service-id">
                                    #${service.id}
                                </span>

                            </div>


                            <span
                                class="status-badge ${getStatusClass(service.status)}"
                            >
                                ${escapeHtml(
                                    service.status ||
                                    "Active"
                                )}
                            </span>

                        </div>


                        <p class="service-description">
                            ${escapeHtml(
                                service.description ||
                                "No description available."
                            )}
                        </p>


                        <div class="provider-line">

                            <i class="fa-solid fa-store"></i>

                            <span>
                                ${escapeHtml(
                                    service.providerName ||
                                    "Unknown Shop Owner"
                                )}
                            </span>

                        </div>


                        <div class="service-meta">

                            <div class="meta-box">

                                <span>Category</span>

                                <strong>
                                    ${escapeHtml(
                                        service.category ||
                                        "Other"
                                    )}
                                </strong>

                            </div>


                            <div class="meta-box">

                                <span>Duration</span>

                                <strong>
                                    ${formatDuration(
                                        service.duration || service.durationMinutes
                                    )}
                                </strong>

                            </div>


                            <div class="meta-box">

                                <span>Bookings</span>

                                <strong>
                                    ${Number(
                                        service.bookings || 0
                                    )}
                                </strong>

                            </div>


                            <div class="meta-box">

                                <span>Shop Owner ID</span>

                                <strong>
                                    ${
                                        service.providerId
                                            ? `#${service.providerId}`
                                            : "-"
                                    }
                                </strong>

                            </div>

                        </div>


                        <div class="service-footer">

                            <div class="service-price">

                                <strong>
                                    ${formatMoney(service.price ?? service.startingPrice)}
                                </strong>

                            </div>


                            <div class="service-actions">

                                <a
                                    href="admin-service-details.html?id=${service.id}"
                                    class="action-btn"
                                    title="View Service"
                                >
                                    <i class="fa-solid fa-eye"></i>
                                </a>


                                <button
                                    type="button"
                                    class="action-btn status-action status-btn"
                                    data-id="${service.id}"
                                    title="Update Status"
                                >
                                    <i class="fa-solid fa-pen"></i>
                                </button>


                                <button
                                    type="button"
                                    class="action-btn delete-action delete-btn"
                                    data-id="${service.id}"
                                    title="Delete Service"
                                >
                                    <i class="fa-solid fa-trash"></i>
                                </button>

                            </div>

                        </div>

                    </div>

                `;


                servicesGrid.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".status-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(
                                String(this.dataset.id)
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

                            deletingServiceId =
                                String(this.dataset.id);


                            deleteModal.classList.add(
                                "show"
                            );

                        }
                    );

                }
            );

    }


    function openStatusModal(id) {

        const service =
            services.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
                    );

                }
            );


        if (!service) {
            return;
        }


        selectedServiceId =
            service.id;


        document.getElementById(
            "modalServiceName"
        ).textContent =
            service.name;


        newStatus.value =
            service.status ||
            "Active";


        adminNote.value =
            service.adminNote ||
            "";


        statusModal.classList.add(
            "show"
        );

    }


    function closeStatusModal() {

        selectedServiceId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveServiceStatus() {

        if (
            selectedServiceId ===
            null
        ) {

            return;

        }


        const index =
            services.findIndex(
                function (service) {

                    return (
                        String(service.id) ===
                        String(selectedServiceId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        services[index].status =
            newStatus.value;


        services[index].adminNote =
            adminNote
                .value
                .trim();


        services[index].updatedAt =
            new Date()
                .toISOString();


        saveServices();

        closeStatusModal();

        updateStatistics();

        filterServices();


        showToast(
            "Service status updated successfully."
        );

    }


    function deleteService(){const rows=EventBoxMarketplace.services().filter(s=>String(s.id)===String(deletingServiceId));if(rows.length!==1){showToast('Service identity needs review.');return;}try{EventBoxMarketplace.saveService(rows[0].id,{status:'Archived'},rows[0].__source);services=getServices();deleteModal.classList.remove('show');populateCategoryFilter();updateStatistics();filterServices();showToast('Service archived.');}catch(error){showToast(error.message);}}


    function filterServices() {

        const search =
            serviceSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedCategory =
            categoryFilter.value;


        let filtered =
            services.filter(
                function (service) {

                    const matchesSearch =

                        String(
                            service.name || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            service.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            service.category || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            service.id || ""
                        )
                            .includes(search);


                    const matchesStatus =

                        // "All" leaves archived services out; the Archived choice lists them.
                        (selectedStatus === "All" && service.status !== "Archived")

                        ||

                        service.status ===
                        selectedStatus;


                    const matchesCategory =

                        selectedCategory ===
                        "All"

                        ||

                        service.category ===
                        selectedCategory;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesCategory
                    );

                }
            );


        filtered =
            sortServices(
                filtered
            );


        renderServices(
            filtered
        );

    }


    function sortServices(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "PriceHigh":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number((b.price ?? b.startingPrice) || 0)
                            -
                            Number((a.price ?? a.startingPrice) || 0)
                        );

                    }
                );

                break;


            case "PriceLow":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number((a.price ?? a.startingPrice) || 0)
                            -
                            Number((b.price ?? b.startingPrice) || 0)
                        );

                    }
                );

                break;


            case "Bookings":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(b.bookings || 0)
                            -
                            Number(a.bookings || 0)
                        );

                    }
                );

                break;


            case "Name":

                sorted.sort(
                    function (a, b) {

                        return String(
                            a.name
                        ).localeCompare(
                            String(
                                b.name
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(
                                b.createdAt || 0
                            )
                            -
                            new Date(
                                a.createdAt || 0
                            )
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalServices"
        ).textContent =
            services.filter(service => service.status !== "Archived").length;


        document.getElementById(
            "activeServices"
        ).textContent =
            services.filter(
                function (service) {

                    return (
                        service.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "inactiveServices"
        ).textContent =
            services.filter(
                function (service) {

                    return (
                        service.status ===
                        "Inactive"
                    );

                }
            ).length;


        document.getElementById(
            "totalBookings"
        ).textContent =
            services.reduce(
                function (
                    total,
                    service
                ) {

                    return (
                        total
                        +
                        Number(
                            service.bookings || 0
                        )
                    );

                },
                0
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


    function escapeAttribute(value) {

        return String(
            value || ""
        )
            .replaceAll("&", "&amp;")
            .replaceAll('"', "&quot;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;");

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
                admin.name ||
                "Administrator";

        }

    }


    serviceSearch.addEventListener(
        "input",
        filterServices
    );


    statusFilter.addEventListener(
        "change",
        filterServices
    );


    categoryFilter.addEventListener(
        "change",
        filterServices
    );


    sortFilter.addEventListener(
        "change",
        filterServices
    );


    document
        .getElementById(
            "closeStatusModal"
        )
        .addEventListener(
            "click",
            closeStatusModal
        );


    document
        .getElementById(
            "saveStatusBtn"
        )
        .addEventListener(
            "click",
            saveServiceStatus
        );


    statusModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                statusModal
            ) {

                closeStatusModal();

            }

        }
    );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            function () {

                deletingServiceId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


    document
        .getElementById(
            "confirmDeleteBtn"
        )
        .addEventListener(
            "click",
            deleteService
        );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                deletingServiceId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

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
                    "admin-login.html";

            }
        );


    function refreshServices(){services=getServices();populateCategoryFilter();updateStatistics();filterServices();}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshServices);
    loadAdminInfo();

    populateCategoryFilter();

    updateStatistics();

    filterServices();

});