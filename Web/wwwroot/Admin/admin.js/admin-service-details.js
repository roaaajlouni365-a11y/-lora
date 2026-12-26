document.addEventListener("DOMContentLoaded", function () {

    const serviceContent =
        document.getElementById(
            "serviceContent"
        );

    const notFound =
        document.getElementById(
            "notFound"
        );

    const editModal =
        document.getElementById(
            "editModal"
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


    let currentService =
        null;


    function getServices(){return EventBoxMarketplace.services();}


    function saveServices(rows){EventBoxMarketplace.saveServiceViews(rows);}


    function getServiceId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get(
            "id"
        );

    }


    function findService(){const id=getServiceId(),rows=id?getServices().filter(s=>String(s.id)===String(id)):[];return rows.length===1?rows[0]:null;}


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        const raw =
            String(value).includes("T")
                ? value
                : `${value}T00:00:00`;


        const date =
            new Date(raw);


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


        return remaining
            ? `${hours} hr ${remaining} min`
            : `${hours} hr`;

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


    function renderService(service) {

        document.getElementById(
            "serviceName"
        ).textContent =
            service.name ||
            "Service";


        document.getElementById(
            "serviceId"
        ).textContent =
            `Service #${service.id}`;


        document.getElementById(
            "serviceProvider"
        ).textContent =
            service.providerName ||
            "Unknown Shop Owner";


        document.getElementById(
            "serviceDuration"
        ).textContent =
            formatDuration(
                service.duration
            );


        document.getElementById(
            "serviceBookings"
        ).textContent =
            Number(
                service.bookings || 0
            );


        document.getElementById(
            "serviceCreated"
        ).textContent =
            formatDate(
                service.createdAt
            );


        document.getElementById(
            "servicePrice"
        ).textContent =
            formatMoney(
                service.price
            );


        document.getElementById(
            "serviceDescription"
        ).textContent =
            service.description ||
            "No description available.";


        document.getElementById(
            "serviceCategoryBadge"
        ).textContent =
            service.category ||
            "Other";


        const statusBadge =
            document.getElementById(
                "serviceStatus"
            );


        statusBadge.textContent =
            service.status ||
            "Active";


        statusBadge.className =
            `status-badge ${getStatusClass(service.status)}`;


        document.getElementById(
            "detailName"
        ).textContent =
            service.name || "-";


        document.getElementById(
            "detailProvider"
        ).textContent =
            service.providerName || "-";


        document.getElementById(
            "detailProviderId"
        ).textContent =
            service.providerId
                ? `#${service.providerId}`
                : "-";


        document.getElementById(
            "detailCategory"
        ).textContent =
            service.category || "-";


        document.getElementById(
            "detailPrice"
        ).textContent =
            formatMoney(
                service.price
            );


        document.getElementById(
            "detailDuration"
        ).textContent =
            formatDuration(
                service.duration
            );


        document.getElementById(
            "detailStatus"
        ).textContent =
            service.status || "Active";


        document.getElementById(
            "detailCreated"
        ).textContent =
            formatDate(
                service.createdAt
            );


        renderImage(
            service.image
        );


        renderStatus(
            service
        );


        renderBookingStatistics(
            service
        );


        renderBookings(
            service
        );

    }


    function renderImage(imageUrl) {

        const image =
            document.getElementById(
                "serviceImage"
            );

        const placeholder =
            document.getElementById(
                "imagePlaceholder"
            );


        if (!imageUrl) {

            image.classList.remove(
                "show"
            );


            placeholder.classList.remove(
                "hide"
            );


            return;

        }


        image.src =
            imageUrl;


        image.onload =
            function () {

                image.classList.add(
                    "show"
                );


                placeholder.classList.add(
                    "hide"
                );

            };


        image.onerror =
            function () {

                image.classList.remove(
                    "show"
                );


                placeholder.classList.remove(
                    "hide"
                );

            };

    }


    function renderStatus(service) {

        const icon =
            document.getElementById(
                "statusIcon"
            );

        const title =
            document.getElementById(
                "statusTitle"
            );

        const description =
            document.getElementById(
                "statusDescription"
            );

        const adminNoteBox =
            document.getElementById(
                "adminNoteBox"
            );

        const adminNoteText =
            document.getElementById(
                "adminNoteText"
            );


        icon.className =
            "large-status-icon";


        if (
            service.status ===
            "Inactive"
        ) {

            icon.classList.add(
                "inactive"
            );


            icon.innerHTML =
                '<i class="fa-solid fa-ban"></i>';


            title.textContent =
                "Inactive Service";


            description.textContent =
                "This service is currently unavailable for booking.";

        } else if (
            service.status ===
            "Draft"
        ) {

            icon.classList.add(
                "draft"
            );


            icon.innerHTML =
                '<i class="fa-solid fa-file-pen"></i>';


            title.textContent =
                "Draft Service";


            description.textContent =
                "This service has not been published yet.";

        } else {

            icon.innerHTML =
                '<i class="fa-solid fa-circle-check"></i>';


            title.textContent =
                "Active Service";


            description.textContent =
                "This service is currently available for booking.";

        }


        if (
            service.adminNote
        ) {

            adminNoteBox.classList.add(
                "show"
            );


            adminNoteText.textContent =
                service.adminNote;

        } else {

            adminNoteBox.classList.remove(
                "show"
            );

        }

    }


    function getBookings(){return EventBoxMarketplace.bookings();}


    function getServiceBookings(service){return getBookings().filter(b=>String(b.serviceId)===String(service.id)&&String(EventBoxMarketplace.ownerFor(b)?.id)===String(EventBoxMarketplace.ownerFor(service)?.id));}


    function renderBookingStatistics(service) {

        const bookings =
            getServiceBookings(
                service
            );


        const bookingCount =
            bookings.length > 0
                ? bookings.length
                : Number(
                    service.bookings || 0
                );


        document.getElementById(
            "totalBookings"
        ).textContent =
            bookingCount;


        const completed =
            bookings.filter(
                function (booking) {

                    return (
                        booking.status ===
                        "Completed"
                    );

                }
            );


        document.getElementById(
            "completedBookings"
        ).textContent =
            completed.length;


        const revenue =
            completed.reduce(
                function (total, booking) {

                    return (
                        total
                        +
                        Number(
                            booking.amount
                            ||
                            booking.price
                            ||
                            service.price
                            ||
                            0
                        )
                    );

                },
                0
            );


        document.getElementById(
            "totalRevenue"
        ).textContent =
            formatMoney(
                revenue
            );


        document.getElementById(
            "serviceRating"
        ).textContent =
            getServiceRating(
                service
            );

    }


    function getServiceRating(service) {

        let reviews = [];


        try {

            reviews =
                JSON.parse(
                    localStorage.getItem(
                        "adminReviews"
                    )
                    ||
                    localStorage.getItem(
                        "shopOwnerReviews"
                    )
                    ||
                    "[]"
                );

        } catch (error) {

            reviews = [];

        }


        const serviceReviews =
            reviews.filter(
                function (review) {

                    return (

                        Number(
                            review.serviceId
                            ||
                            review.targetId
                        )
                        ===
                        String(service.id)

                        ||

                        String(
                            review.targetName || ""
                        )
                            .toLowerCase()
                        ===
                        String(
                            service.name || ""
                        )
                            .toLowerCase()

                    );

                }
            );


        if (
            serviceReviews.length === 0
        ) {

            return "0.0";

        }


        const total =
            serviceReviews.reduce(
                function (sum, review) {

                    return (
                        sum
                        +
                        Number(
                            review.rating || 0
                        )
                    );

                },
                0
            );


        return (
            total /
            serviceReviews.length
        ).toFixed(1);

    }


    function renderBookings(service) {

        const bookings =
            getServiceBookings(
                service
            );


        const body =
            document.getElementById(
                "bookingsTableBody"
            );

        const wrapper =
            document.querySelector(
                ".bookings-card .table-wrapper"
            );

        const empty =
            document.getElementById(
                "emptyBookings"
            );


        body.innerHTML =
            "";


        if (
            bookings.length === 0
        ) {

            wrapper.style.display =
                "none";


            empty.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        empty.style.display =
            "none";


        bookings
            .slice()
            .reverse()
            .slice(0, 5)
            .forEach(
                function (booking) {

                    const status =
                        booking.status ||
                        "Pending";


                    const row =
                        document.createElement(
                            "tr"
                        );


                    row.innerHTML = `

                        <td>

                            <a
                                href="admin-booking-details.html?id=${booking.id}"
                                class="table-link"
                            >
                                #${booking.id}
                            </a>

                        </td>


                        <td>
                            ${escapeHtml(
                                booking.customerName ||
                                "-"
                            )}
                        </td>


                        <td>
                            ${formatDate(
                                booking.date
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                booking.time ||
                                "-"
                            )}
                        </td>


                        <td>
                            ${formatMoney(
                                booking.amount
                                ||
                                booking.price
                                ||
                                service.price
                                ||
                                0
                            )}
                        </td>


                        <td>

                            <span
                                class="status-badge ${getStatusClass(status)}"
                            >
                                ${escapeHtml(status)}
                            </span>

                        </td>


                        <td>

                            <a
                                href="admin-booking-details.html?id=${booking.id}"
                                class="action-link"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>

                        </td>

                    `;


                    body.appendChild(
                        row
                    );

                }
            );

    }


    function openEditModal() {

        if (!currentService) {
            return;
        }


        document.getElementById(
            "editName"
        ).value =
            currentService.name || "";


        document.getElementById(
            "editProvider"
        ).value =
            currentService.providerName || "";


        document.getElementById(
            "editCategory"
        ).value =
            currentService.category || "";


        document.getElementById(
            "editPrice"
        ).value =
            currentService.price || 0;


        document.getElementById(
            "editDuration"
        ).value =
            currentService.duration || 60;


        document.getElementById(
            "editStatus"
        ).value =
            currentService.status ||
            "Active";


        document.getElementById(
            "editDescription"
        ).value =
            currentService.description || "";


        document.getElementById(
            "editAdminNote"
        ).value =
            currentService.adminNote || "";


        editModal.classList.add(
            "show"
        );

    }


    function saveServiceChanges() {

        const name =
            document.getElementById(
                "editName"
            )
                .value
                .trim();


        const price =
            Number(
                document.getElementById(
                    "editPrice"
                ).value
            );


        const duration =
            Number(
                document.getElementById(
                    "editDuration"
                ).value
            );


        if (!name) {

            alert(
                "Please enter the service name."
            );

            return;

        }


        if (
            price < 0
        ) {

            alert(
                "Service price cannot be negative."
            );

            return;

        }


        if (
            duration <= 0
        ) {

            alert(
                "Service duration must be greater than zero."
            );

            return;

        }


        const services =
            getServices();


        const index =
            services.findIndex(
                function (service) {

                    return (
                        String(service.id) ===
                        String(currentService.id)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        services[index] = {

            ...services[index],

            name:
                name,

            providerName:
                document.getElementById(
                    "editProvider"
                )
                    .value
                    .trim(),

            category:
                document.getElementById(
                    "editCategory"
                )
                    .value
                    .trim(),

            price:
                price,

            duration:
                duration,

            status:
                document.getElementById(
                    "editStatus"
                ).value,

            description:
                document.getElementById(
                    "editDescription"
                )
                    .value
                    .trim(),

            adminNote:
                document.getElementById(
                    "editAdminNote"
                )
                    .value
                    .trim(),

            updatedAt:
                new Date()
                    .toISOString()

        };


        saveServices(
            services
        );


        currentService =
            services[index];


        editModal.classList.remove(
            "show"
        );


        renderService(
            currentService
        );


        showToast(
            "Service updated successfully."
        );

    }


    function deleteService(){if(!currentService)return;try{EventBoxMarketplace.saveService(currentService.id,{status:'Archived'},currentService.__source);location.href='admin-services.html';}catch(error){alert(error.message);}}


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
                admin.name ||
                "Administrator";

        }

    }


    document
        .getElementById(
            "editBtn"
        )
        .addEventListener(
            "click",
            openEditModal
        );


    document
        .getElementById(
            "closeEditModal"
        )
        .addEventListener(
            "click",
            function () {

                editModal.classList.remove(
                    "show"
                );

            }
        );


    document
        .getElementById(
            "saveServiceBtn"
        )
        .addEventListener(
            "click",
            saveServiceChanges
        );


    document
        .getElementById(
            "deleteBtn"
        )
        .addEventListener(
            "click",
            function () {

                deleteModal.classList.add(
                    "show"
                );

            }
        );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            function () {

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


    editModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                editModal
            ) {

                editModal.classList.remove(
                    "show"
                );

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


    loadAdminInfo();


    currentService =
        findService();


    if (!currentService) {

        serviceContent.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    renderService(
        currentService
    );

});