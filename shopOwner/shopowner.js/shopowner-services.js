document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentShopOwner"
                )
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const servicesGrid =
            document.getElementById(
                "servicesGrid"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const serviceModal =
            document.getElementById(
                "serviceModal"
            );


        const deleteModal =
            document.getElementById(
                "deleteModal"
            );


        const serviceForm =
            document.getElementById(
                "serviceForm"
            );


        const serviceSearch =
            document.getElementById(
                "serviceSearch"
            );


        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        let editingId =
            null;


        let deletingId =
            null;


        // =========================
        // STORAGE
        // =========================

        function getServices(){return window.EventBoxShopServices.list();}


        function saveServices(services){window.EventBoxShopServices.save(services);}


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        function belongsToOwner(
            service
        ) {
            return window.EventBoxShopServices.belongs(service);
        }


        // =========================
        // RENDER
        // =========================

        function renderServices() {

            const allServices =
                getServices()
                    .filter(
                        belongsToOwner
                    );


            const query =
                serviceSearch.value
                    .trim()
                    .toLowerCase();


            const status =
                statusFilter.value;


            const filtered =
                allServices.filter(
                    function (service) {

                        const matchesSearch =
                            !query ||
                            String(
                                service.name ||
                                service.serviceName ||
                                ""
                            )
                                .toLowerCase()
                                .includes(
                                    query
                                ) ||
                            String(
                                service.category ||
                                ""
                            )
                                .toLowerCase()
                                .includes(
                                    query
                                );


                        const matchesStatus =
                            status === "all" ||
                            service.status ===
                                status;


                        return (
                            matchesSearch &&
                            matchesStatus
                        );

                    }
                );


            const active =
                allServices.filter(
                    service =>
                        service.status ===
                        "Active"
                ).length;


            document.getElementById(
                "totalServices"
            ).textContent =
                allServices.length;


            document.getElementById(
                "activeServices"
            ).textContent =
                active;


            document.getElementById(
                "inactiveServices"
            ).textContent =
                allServices.length -
                active;


            servicesGrid.innerHTML =
                "";


            if (
                filtered.length === 0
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


            filtered.forEach(
                function (service) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "service-card";


                    const top =
                        document.createElement(
                            "div"
                        );


                    top.className =
                        "service-top";


                    const titleArea =
                        document.createElement(
                            "div"
                        );


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        service.name;


                    const category =
                        document.createElement(
                            "span"
                        );


                    category.className =
                        "service-category";


                    category.textContent =
                        service.category;


                    titleArea.appendChild(
                        title
                    );


                    titleArea.appendChild(
                        category
                    );


                    const badge =
                        document.createElement(
                            "span"
                        );


                    badge.className =
                        "status-badge";


                    if (
                        service.status ===
                        "Inactive"
                    ) {

                        badge.classList.add(
                            "inactive"
                        );

                    }


                    badge.textContent =
                        service.status;


                    top.appendChild(
                        titleArea
                    );


                    top.appendChild(
                        badge
                    );


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.className =
                        "service-description";


                    description.textContent =
                        service.description ||
                        "No description provided.";


                    const info =
                        document.createElement(
                            "div"
                        );


                    info.className =
                        "service-info";


                    const priceBox =
                        document.createElement(
                            "div"
                        );


                    const priceLabel =
                        document.createElement(
                            "span"
                        );


                    priceLabel.textContent =
                        "Starting Price";


                    const priceValue =
                        document.createElement(
                            "strong"
                        );


                    priceValue.textContent = service.priceType === 'Custom' ? 'On request' :
                        Number(
                            service.price ??
                            0
                        ).toFixed(2) +
                        " JD";


                    priceBox.appendChild(
                        priceLabel
                    );


                    priceBox.appendChild(
                        priceValue
                    );


                    const durationBox =
                        document.createElement(
                            "div"
                        );


                    const durationLabel =
                        document.createElement(
                            "span"
                        );


                    durationLabel.textContent =
                        "Duration";


                    const durationValue =
                        document.createElement(
                            "strong"
                        );


                    durationValue.textContent = service.duration ? service.duration + ' ' + (service.durationUnit || '') : 'Not specified';


                    durationBox.appendChild(
                        durationLabel
                    );


                    durationBox.appendChild(
                        durationValue
                    );


                    info.appendChild(
                        priceBox
                    );


                    info.appendChild(
                        durationBox
                    );


                    const actions =
                        document.createElement(
                            "div"
                        );


                    actions.className =
                        "card-actions";


                    const editBtn =
                        document.createElement(
                            "button"
                        );


                    editBtn.type =
                        "button";


                    editBtn.className =
                        "card-action-btn";


                    editBtn.textContent =
                        "Edit";


                    editBtn.dataset.edit =
                        service.id;


                    const toggleBtn =
                        document.createElement(
                            "button"
                        );


                    toggleBtn.type =
                        "button";


                    toggleBtn.className =
                        "card-action-btn";


                    toggleBtn.textContent =
                        service.status ===
                        "Active"
                            ? "Deactivate"
                            : "Activate";


                    toggleBtn.dataset.toggle =
                        service.id;


                    const deleteBtn =
                        document.createElement(
                            "button"
                        );


                    deleteBtn.type =
                        "button";


                    deleteBtn.className =
                        "card-action-btn delete-btn";


                    deleteBtn.textContent =
                        "Delete";


                    deleteBtn.dataset.delete =
                        service.id;


                    const detailsLink=document.createElement('a');
                    detailsLink.className='card-action-btn';detailsLink.textContent='Details';
                    detailsLink.href='shopowner-service-details.html?id='+encodeURIComponent(service.id);
                    actions.appendChild(detailsLink);
                    actions.appendChild(editBtn);


                    actions.appendChild(
                        toggleBtn
                    );


                    actions.appendChild(
                        deleteBtn
                    );


                    card.appendChild(
                        top
                    );


                    card.appendChild(
                        description
                    );


                    card.appendChild(
                        info
                    );


                    card.appendChild(
                        actions
                    );


                    servicesGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // MODAL
        // =========================

        function openServiceModal(
            service = null
        ) {

            serviceForm.reset();


            editingId =
                null;


            clearErrors();


            document.getElementById(
                "modalTitle"
            ).textContent =
                "Add Service";


            document.getElementById(
                "serviceStatus"
            ).value =
                "Active";


            if (service) {

                editingId =
                    service.id;


                document.getElementById(
                    "modalTitle"
                ).textContent =
                    "Edit Service";


                document.getElementById(
                    "serviceName"
                ).value =
                    service.name ||
                    "";


                document.getElementById(
                    "serviceCategory"
                ).value =
                    service.category ||
                    "";


                document.getElementById(
                    "servicePrice"
                ).value =
                    service.price ||
                    "";


                document.getElementById(
                    "serviceDuration"
                ).value =
                    service.duration ||
                    "";


                document.getElementById(
                    "serviceStatus"
                ).value =
                    service.status ||
                    "Active";


                document.getElementById(
                    "serviceDescription"
                ).value =
                    service.description ||
                    "";

            }


            serviceModal.classList.add(
                "show"
            );

        }


        function closeServiceModal() {

            serviceModal.classList.remove(
                "show"
            );

        }


        function clearErrors() {

            document.getElementById(
                "nameError"
            ).textContent =
                "";


            document.getElementById(
                "categoryError"
            ).textContent =
                "";


            document.getElementById(
                "priceError"
            ).textContent =
                "";


            document.getElementById(
                "descriptionError"
            ).textContent =
                "";

        }


        // =========================
        // SAVE
        // =========================

        serviceForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                clearErrors();


                const name =
                    document.getElementById(
                        "serviceName"
                    ).value.trim();


                const category =
                    document.getElementById(
                        "serviceCategory"
                    ).value;


                const price =
                    Number(
                        document.getElementById(
                            "servicePrice"
                        ).value
                    );


                const description =
                    document.getElementById(
                        "serviceDescription"
                    ).value.trim();


                let valid =
                    true;


                if (
                    name.length < 2
                ) {

                    document.getElementById(
                        "nameError"
                    ).textContent =
                        "Enter a service name.";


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
                    Number.isNaN(price) ||
                    price < 0
                ) {

                    document.getElementById(
                        "priceError"
                    ).textContent =
                        "Enter a valid price.";


                    valid =
                        false;

                }


                if (
                    description.length < 5
                ) {

                    document.getElementById(
                        "descriptionError"
                    ).textContent =
                        "Add a short description.";


                    valid =
                        false;

                }


                if (!valid) {
                    return;
                }


                const services =
                    getServices();


                const data = {

                    name:
                        name,

                    serviceName:
                        name,

                    category:
                        category,

                    price:
                        price,

                    duration:
                        document.getElementById(
                            "serviceDuration"
                        ).value.trim(),

                    status:
                        document.getElementById(
                            "serviceStatus"
                        ).value,

                    description:
                        description,

                    providerId:
                        getOwnerId(),

                    shopOwnerId:
                        getOwnerId(),

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                if (editingId) {

                    const index =
                        services.findIndex(
                            service =>
                                String(
                                    service.id
                                ) ===
                                String(
                                    editingId
                                ) &&
                                belongsToOwner(
                                    service
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        services[index] = {

                            ...services[index],
                            ...data

                        };

                    }

                } else {

                    data.id =
                        "SER-" +
                        Date.now();


                    data.createdAt =
                        new Date()
                            .toISOString();


                    services.push(
                        data
                    );

                }


                saveServices(
                    services
                );


                closeServiceModal();


                renderServices();


                showToast(
                    editingId
                        ? "Service updated."
                        : "Service added."
                );

            }
        );


        // =========================
        // ACTIONS
        // =========================

        servicesGrid.addEventListener(
            "click",
            function (event) {

                const editBtn =
                    event.target.closest(
                        "[data-edit]"
                    );


                const toggleBtn =
                    event.target.closest(
                        "[data-toggle]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                const services =
                    getServices();


                if (editBtn) {

                    const service =
                        services.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    editBtn.dataset.edit
                                ) &&
                                belongsToOwner(
                                    item
                                )
                        );


                    if (service) {

                        EventBoxPopup.navigate('shopowner-add-service.html?id='+encodeURIComponent(service.id));

                    }


                    return;

                }


                if (toggleBtn) {

                    const index =
                        services.findIndex(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    toggleBtn.dataset.toggle
                                ) &&
                                belongsToOwner(
                                    item
                                )
                        );


                    if (
                        index !== -1
                    ) {

                        services[index].status =
                            services[index].status ===
                            "Active"
                                ? "Inactive"
                                : "Active";


                        services[index].updatedAt =
                            new Date()
                                .toISOString();


                        saveServices(
                            services
                        );


                        renderServices();


                        showToast(
                            "Service status updated."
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


                const services =
                    getServices()
                        .filter(
                            service => {

                                if (
                                    String(
                                        service.id
                                    ) !==
                                    String(
                                        deletingId
                                    )
                                ) {

                                    return true;

                                }


                                return !belongsToOwner(
                                    service
                                );

                            }
                        );


                saveServices(
                    services
                );


                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );


                renderServices();


                showToast(
                    "Service archived."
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
            "addServiceBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxPopup.navigate('shopowner-add-service.html');

            }
        );


        document.getElementById(
            "emptyAddServiceBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxPopup.navigate('shopowner-add-service.html');

            }
        );


        document.getElementById(
            "closeModalBtn"
        ).addEventListener(
            "click",
            closeServiceModal
        );


        document.getElementById(
            "cancelServiceBtn"
        ).addEventListener(
            "click",
            closeServiceModal
        );


        // =========================
        // FILTERS
        // =========================

        serviceSearch.addEventListener(
            "input",
            renderServices
        );


        statusFilter.addEventListener(
            "change",
            renderServices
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

        for (const event of ['storage', 'focus', 'eventbox:data-changed']) {
            window.addEventListener(event, renderServices);
        }
        renderServices();

    }
);
