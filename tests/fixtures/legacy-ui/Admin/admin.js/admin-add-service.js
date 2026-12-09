document.addEventListener("DOMContentLoaded", function () {

    const serviceForm =
        document.getElementById(
            "serviceForm"
        );

    const serviceName =
        document.getElementById(
            "serviceName"
        );

    const provider =
        document.getElementById(
            "provider"
        );

    const category =
        document.getElementById(
            "category"
        );

    const price =
        document.getElementById(
            "price"
        );

    const duration =
        document.getElementById(
            "duration"
        );

    const status =
        document.getElementById(
            "status"
        );

    const maxBookings =
        document.getElementById(
            "maxBookings"
        );

    const description =
        document.getElementById(
            "description"
        );

    const descriptionCount =
        document.getElementById(
            "descriptionCount"
        );

    const availableFrom =
        document.getElementById(
            "availableFrom"
        );

    const availableTo =
        document.getElementById(
            "availableTo"
        );

    const imageUrl =
        document.getElementById(
            "imageUrl"
        );

    const previewImage =
        document.getElementById(
            "previewImage"
        );

    const previewPlaceholder =
        document.getElementById(
            "previewPlaceholder"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    function getServices(){return EventBoxMarketplace.services();}


    function saveServices(services) {

        localStorage.setItem(
            "adminServices",
            JSON.stringify(
                services
            )
        );

    }


    function getProviders(){return EventBoxMarketplace.shops(true);}


    function populateProviders() {

        const providers =
            getProviders();


        provider.innerHTML =
            '<option value="">Select provider</option>';


        if (
            providers.length === 0
        ) {

            const defaults = [];


            defaults.forEach(
                addProviderOption
            );


            return;

        }


        providers
            .filter(
                function (item) {

                    return (
                        item.status !== "Suspended"
                        &&
                        item.verification !== "Rejected"
                    );

                }
            )
            .forEach(
                addProviderOption
            );

    }


    function addProviderOption(item) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            item.id;


        option.textContent =
            item.businessName
            ||
            item.name
            ||
            `Shop Owner #${item.id}`;


        option.dataset.name =
            item.businessName
            ||
            item.name
            ||
            `Shop Owner #${item.id}`;


        provider.appendChild(
            option
        );

    }


    function generateServiceId(services) {

        if (
            services.length === 0
        ) {

            return 9001;

        }


        return (
            Math.max(
                ...services.map(
                    function (service) {

                        return Number(
                            service.id || 0
                        );

                    }
                )
            )
            +
            1
        );

    }


    function getSelectedDays() {

        return Array.from(
            document.querySelectorAll(
                ".available-day:checked"
            )
        ).map(
            function (checkbox) {

                return checkbox.value;

            }
        );

    }


    function updateDescriptionCount() {

        descriptionCount.textContent =
            `${description.value.length} / 500`;

    }


    function previewServiceImage() {

        const url =
            imageUrl
                .value
                .trim();


        if (!url) {

            previewImage.src =
                "";


            previewImage.classList.remove(
                "show"
            );


            previewPlaceholder.classList.remove(
                "hide"
            );


            return;

        }


        previewImage.src =
            url;


        previewImage.onload =
            function () {

                previewImage.classList.add(
                    "show"
                );


                previewPlaceholder.classList.add(
                    "hide"
                );

            };


        previewImage.onerror =
            function () {

                previewImage.classList.remove(
                    "show"
                );


                previewPlaceholder.classList.remove(
                    "hide"
                );

            };

    }


    function validateService(
        draftMode
    ) {

        if (
            !serviceName
                .value
                .trim()
        ) {

            return "Please enter the service name.";

        }


        if (
            !provider.value
        ) {

            return "Please select a provider.";

        }


        if (
            !draftMode
            &&
            !category.value
        ) {

            return "Please select a service category.";

        }


        if (
            !draftMode
            &&
            (
                price.value === ""
                ||
                Number(price.value) < 0
            )
        ) {

            return "Please enter a valid service price.";

        }


        if (
            !draftMode
            &&
            (
                duration.value === ""
                ||
                Number(duration.value) <= 0
            )
        ) {

            return "Please enter a valid service duration.";

        }


        if (
            !draftMode
            &&
            getSelectedDays().length === 0
        ) {

            return "Please select at least one available day.";

        }


        if (
            !draftMode
            &&
            availableFrom.value
            &&
            availableTo.value
            &&
            availableFrom.value >= availableTo.value
        ) {

            return "Available end time must be after the start time.";

        }


        if (
            maxBookings.value
            &&
            Number(
                maxBookings.value
            ) <= 0
        ) {

            return "Daily booking limit must be greater than zero.";

        }


        return "";

    }


    function createService(
        draftMode = false
    ) {

        clearError();


        const error =
            validateService(
                draftMode
            );


        if (error) {

            showError(
                error
            );

            return;

        }


        const services =
            getServices();


        const selectedProvider =
            provider.options[
                provider.selectedIndex
            ];


        const service = {

            id:
                generateServiceId(
                    services
                ),

            name:
                serviceName
                    .value
                    .trim(),

            providerId:provider.value,

            providerName:
                selectedProvider
                    ?.dataset
                    .name
                ||
                selectedProvider
                    ?.textContent
                ||
                "Shop Owner",

            category:
                category.value
                ||
                "Other",

            price:
                Number(
                    price.value || 0
                ),

            duration:
                Number(
                    duration.value || 60
                ),

            status:
                draftMode
                    ? "Draft"
                    : status.value,

            maxBookingsPerDay:
                maxBookings.value
                    ? Number(
                        maxBookings.value
                    )
                    : null,

            description:
                description
                    .value
                    .trim(),

            availableDays:
                getSelectedDays(),

            availableFrom:
                availableFrom.value
                ||
                "09:00",

            availableTo:
                availableTo.value
                ||
                "18:00",

            image:
                imageUrl
                    .value
                    .trim(),

            bookings:
                0,

            createdAt:
                new Date()
                    .toISOString()
                    .split("T")[0],

            updatedAt:
                new Date()
                    .toISOString(),

            adminNote:
                ""
        };


        try{Object.assign(service,EventBoxMarketplace.saveService(null,service));}catch(error){showError(error.message);return;}


        showToast(
            draftMode
                ? "Service saved as draft."
                : "Service added successfully."
        );


        setTimeout(
            function () {

                EventBoxPopup.navigate(
                    `admin-service-details.html?id=${service.id}`
                );

            },
            700
        );

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function clearError() {

        formError.textContent =
            "";


        formError.classList.remove(
            "show"
        );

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


    document
        .getElementById(
            "saveDraftBtn"
        )
        .addEventListener(
            "click",
            function () {

                createService(
                    true
                );

            }
        );


    description.addEventListener(
        "input",
        updateDescriptionCount
    );


    imageUrl.addEventListener(
        "input",
        previewServiceImage
    );


    serviceForm.addEventListener(
        "input",
        clearError
    );


    serviceForm.addEventListener(
        "change",
        clearError
    );


    serviceForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            createService(
                false
            );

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

    populateProviders();

    updateDescriptionCount();

});
