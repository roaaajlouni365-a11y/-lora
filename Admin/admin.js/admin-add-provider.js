document.addEventListener("DOMContentLoaded", function () {

    const providerForm =
        document.getElementById(
            "providerForm"
        );

    const businessName =
        document.getElementById(
            "businessName"
        );

    const businessType =
        document.getElementById(
            "businessType"
        );

    const category =
        document.getElementById(
            "category"
        );

    const city =
        document.getElementById(
            "city"
        );

    const address =
        document.getElementById(
            "address"
        );

    const description =
        document.getElementById(
            "description"
        );

    const descriptionCount =
        document.getElementById(
            "descriptionCount"
        );

    const ownerName =
        document.getElementById(
            "ownerName"
        );

    const email =
        document.getElementById(
            "email"
        );

    const phone =
        document.getElementById(
            "phone"
        );

    const secondaryPhone =
        document.getElementById(
            "secondaryPhone"
        );

    const status =
        document.getElementById(
            "status"
        );

    const verification =
        document.getElementById(
            "verification"
        );

    const temporaryPassword =
        document.getElementById(
            "temporaryPassword"
        );

    const commission =
        document.getElementById(
            "commission"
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


    function getProviders() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminProviders"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function saveProviders(providers) {

        localStorage.setItem(
            "adminProviders",
            JSON.stringify(
                providers
            )
        );

    }


    function generateProviderId(
        providers
    ) {

        if (
            providers.length === 0
        ) {

            return 6001;

        }


        const ids =
            providers.map(
                function (provider) {

                    return Number(
                        provider.id || 0
                    );

                }
            );


        return (
            Math.max(...ids) + 1
        );

    }


    function generatePassword() {

        const chars =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#";


        let password =
            "";


        for (
            let i = 0;
            i < 10;
            i++
        ) {

            password +=
                chars.charAt(
                    Math.floor(
                        Math.random() *
                        chars.length
                    )
                );

        }


        temporaryPassword.value =
            password;

    }


    function isValidEmail(value) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            value
        );

    }


    function validateForm() {

        if (
            !businessName
                .value
                .trim()
        ) {

            return "Please enter the business name.";

        }


        if (
            !businessType.value
        ) {

            return "Please select the business type.";

        }


        if (
            !ownerName
                .value
                .trim()
        ) {

            return "Please enter the owner name.";

        }


        if (
            !email
                .value
                .trim()
        ) {

            return "Please enter the email address.";

        }


        if (
            !isValidEmail(
                email.value.trim()
            )
        ) {

            return "Please enter a valid email address.";

        }


        if (
            !phone
                .value
                .trim()
        ) {

            return "Please enter the phone number.";

        }


        if (
            !temporaryPassword
                .value
                .trim()
        ) {

            return "Please generate or enter a temporary password.";

        }


        const commissionValue =
            Number(
                commission.value
            );


        if (
            commissionValue < 0
            ||
            commissionValue > 100
        ) {

            return "Commission must be between 0 and 100.";

        }


        return "";

    }


    function providerEmailExists(
        providers,
        emailValue
    ) {

        return providers.some(
            function (provider) {

                return (
                    String(
                        provider.email || ""
                    )
                        .toLowerCase()
                    ===
                    emailValue.toLowerCase()
                );

            }
        );

    }


    function createProvider() {

        const providers =
            getProviders();


        const emailValue =
            email
                .value
                .trim()
                .toLowerCase();


        if (
            providerEmailExists(
                providers,
                emailValue
            )
        ) {

            showError(
                "A provider with this email already exists."
            );

            return;

        }


        const provider = {

            id:
                generateProviderId(
                    providers
                ),

            businessName:
                businessName
                    .value
                    .trim(),

            businessType:
                businessType.value,

            category:
                category
                    .value
                    .trim(),

            city:
                city
                    .value
                    .trim(),

            address:
                address
                    .value
                    .trim(),

            description:
                description
                    .value
                    .trim(),

            ownerName:
                ownerName
                    .value
                    .trim(),

            email:
                emailValue,

            phone:
                phone
                    .value
                    .trim(),

            secondaryPhone:
                secondaryPhone
                    .value
                    .trim(),

            status:
                status.value,

            verification:
                verification.value,

            commission:
                Number(
                    commission.value || 0
                ),

            temporaryPassword:
                temporaryPassword
                    .value
                    .trim(),

            products:
                0,

            services:
                0,

            orders:
                0,

            bookings:
                0,

            totalRevenue:
                0,

            joinedAt:
                new Date()
                    .toISOString()
                    .split("T")[0],

            createdAt:
                new Date()
                    .toISOString()
        };


        providers.push(
            provider
        );


        saveProviders(
            providers
        );


        localStorage.setItem(
            "lastAddedProvider",
            JSON.stringify(
                provider
            )
        );


        showToast(
            "Shop Owner added successfully."
        );


        setTimeout(
            function () {

                EventBoxPopup.navigate(
                    `admin-provider-details.html?id=${provider.id}`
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


    function updateDescriptionCount() {

        descriptionCount.textContent =
            `${description.value.length} / 500`;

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
            "generatePasswordBtn"
        )
        .addEventListener(
            "click",
            generatePassword
        );


    description.addEventListener(
        "input",
        updateDescriptionCount
    );


    providerForm.addEventListener(
        "input",
        clearError
    );


    providerForm.addEventListener(
        "change",
        clearError
    );


    providerForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            clearError();


            const error =
                validateForm();


            if (error) {

                showError(
                    error
                );

                return;

            }


            createProvider();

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

    updateDescriptionCount();

});
