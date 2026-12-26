document.addEventListener("DOMContentLoaded", function () {

    const serviceImage =
        document.getElementById("serviceImage");

    const imagePlaceholder =
        document.getElementById("imagePlaceholder");

    const serviceStatus =
        document.getElementById("serviceStatus");

    const serviceCategory =
        document.getElementById("serviceCategory");

    const serviceName =
        document.getElementById("serviceName");

    const serviceDescription =
        document.getElementById("serviceDescription");

    const servicePrice =
        document.getElementById("servicePrice");

    const priceType =
        document.getElementById("priceType");

    const serviceDuration =
        document.getElementById("serviceDuration");

    const advanceBooking =
        document.getElementById("advanceBooking");

    const maxBookings =
        document.getElementById("maxBookings");

    const serviceLocation =
        document.getElementById("serviceLocation");

    const serviceCity =
        document.getElementById("serviceCity");

    const serviceArea =
        document.getElementById("serviceArea");

    const featuresList =
        document.getElementById("featuresList");

    const overviewStatus =
        document.getElementById("overviewStatus");

    const overviewPriceType =
        document.getElementById("overviewPriceType");

    const createdDate =
        document.getElementById("createdDate");

    const serviceId =
        document.getElementById("serviceId");

    const editServiceBtn =
        document.getElementById("editServiceBtn");

    const deleteServiceBtn =
        document.getElementById("deleteServiceBtn");

    const deleteModal =
        document.getElementById("deleteModal");

    const deleteServiceName =
        document.getElementById("deleteServiceName");

    const cancelDeleteBtn =
        document.getElementById("cancelDeleteBtn");

    const confirmDeleteBtn =
        document.getElementById("confirmDeleteBtn");

    const notFound =
        document.getElementById("notFound");


    let currentService = null;


    function getStoredServices(){return window.EventBoxShopServices.list().filter(service=>window.EventBoxShopServices.belongs(service));}


    function getServiceIdFromUrl() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findService(){const id=getServiceIdFromUrl();if(!id)return null;try{return window.EventBoxShopServices.get(id);}catch(_){return null;}}


    function displayImage(service) {

        if (service.image) {

            serviceImage.src =
                service.image;

            serviceImage.style.display =
                "block";

            imagePlaceholder.style.display =
                "none";

        } else {

            serviceImage.style.display =
                "none";

            imagePlaceholder.style.display =
                "flex";

        }

    }


    function displayStatus(status) {

        serviceStatus.textContent =
            status || "Active";


        serviceStatus.className =
            "status-badge";


        if (status === "Inactive") {

            serviceStatus.classList.add(
                "inactive"
            );

        } else if (status === "Draft") {

            serviceStatus.classList.add(
                "draft"
            );

        }

    }


    function displayPrice(service) {

        if (
            service.priceType === "Custom"
        ) {

            servicePrice.textContent =
                "Custom Quote";

        } else {

            servicePrice.textContent =
                `JOD ${Number(
                    service.price || 0
                ).toFixed(2)}`;

        }


        priceType.textContent =
            service.priceType ||
            "Fixed Price";

    }


    function displayDuration(service) {

        if (!service.duration) {

            serviceDuration.textContent =
                "Not specified";

            return;
        }


        serviceDuration.textContent =
            `${service.duration} ${
                service.durationUnit || ""
            }`;

    }


    function displayFeatures(features) {

        featuresList.innerHTML = "";


        if (
            !features ||
            features.length === 0
        ) {

            featuresList.innerHTML = `
                <p class="no-features">
                    No features added for this service.
                </p>
            `;

            return;
        }


        features.forEach(
            function (feature) {

                const item =
                    document.createElement("div");


                item.className =
                    "feature-item";


                const icon=document.createElement('i');icon.className='fa-solid fa-circle-check';
                const label=document.createElement('span');label.textContent=String(feature);
                item.append(icon,label);


                featuresList.appendChild(
                    item
                );

            }
        );

    }


    function formatDate(date) {

        if (!date) {
            return "-";
        }


        const parsedDate =
            new Date(date);


        return parsedDate.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function displayService(service) {

        serviceName.textContent =
            service.name ||
            "Unnamed Service";


        serviceCategory.textContent =
            service.category ||
            "Other";


        serviceDescription.textContent =
            service.description ||
            "No description available.";


        displayImage(service);

        displayStatus(
            service.status
        );

        displayPrice(service);

        displayDuration(service);


        advanceBooking.textContent =
            service.advanceBooking ||
            "Not specified";


        maxBookings.textContent =
            service.maxBookings
                ? `${service.maxBookings} per day`
                : "Not specified";


        serviceLocation.textContent =
            service.location ||
            "Not specified";


        serviceCity.textContent =
            service.city ||
            "Not specified";


        serviceArea.textContent =
            service.area ||
            "Not specified";


        displayFeatures(
            service.features
        );


        overviewStatus.textContent =
            service.status ||
            "Active";


        overviewPriceType.textContent =
            service.priceType ||
            "Fixed";


        createdDate.textContent =
            formatDate(
                service.createdAt
            );


        serviceId.textContent =
            service.id;


        deleteServiceName.textContent =
            service.name ||
            "this service";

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


    function deleteService(){if(!currentService)return;try{window.EventBoxShopServices.remove(currentService.id);location.href='shopowner-services.html';}catch(error){alert(error.message);}}


    editServiceBtn.addEventListener(
        "click",
        function () {

            if (!currentService) {
                return;
            }


            EventBoxPopup.navigate(
                `shopowner-add-service.html?id=${encodeURIComponent(currentService.id)}`
            );

        }
    );


    deleteServiceBtn.addEventListener(
        "click",
        openDeleteModal
    );


    cancelDeleteBtn.addEventListener(
        "click",
        closeDeleteModal
    );


    confirmDeleteBtn.addEventListener(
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

                closeDeleteModal();

            }

        }
    );


    function loadOwnerInfo() {

        const currentUser =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentUser"
                )
            );


        if (!currentUser) {
            return;
        }


        document.getElementById(
            "ownerName"
        ).textContent =
            currentUser.name ||
            currentUser.businessName ||
            "Shop Owner";

    }


    document
        .getElementById("logoutBtn")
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


    currentService =
        findService();


    if (!currentService) {

        notFound.classList.add(
            "show"
        );

        return;
    }


    loadOwnerInfo();

    displayService(
        currentService
    );

});
