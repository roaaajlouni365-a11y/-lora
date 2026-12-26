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


        const settingsForm =
            document.getElementById(
                "settingsForm"
            );


        const languageSelect =
            document.getElementById(
                "languageSelect"
            );


        const themeSelect =
            document.getElementById(
                "themeSelect"
            );


        const emailNotifications =
            document.getElementById(
                "emailNotifications"
            );


        const orderUpdates =
            document.getElementById(
                "orderUpdates"
            );


        const bookingUpdates =
            document.getElementById(
                "bookingUpdates"
            );


        const reminderUpdates =
            document.getElementById(
                "reminderUpdates"
            );


        const subscriptionUpdates =
            document.getElementById(
                "subscriptionUpdates"
            );


        const marketingMessages =
            document.getElementById(
                "marketingMessages"
            );


        const personalizedRecommendations =
            document.getElementById(
                "personalizedRecommendations"
            );


        const resetModal =
            document.getElementById(
                "resetModal"
            );


        // =========================
        // DEFAULT SETTINGS
        // =========================

        function getDefaultSettings() {

            return {

                language:
                    "English",

                theme:
                    "Light",

                emailNotifications:
                    true,

                orderUpdates:
                    true,

                bookingUpdates:
                    true,

                reminderUpdates:
                    true,

                subscriptionUpdates:
                    true,

                marketingMessages:
                    false,

                personalizedRecommendations:
                    true

            };

        }


        // =========================
        // STORAGE
        // =========================

        function getAllSettings() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "customerSettings"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveAllSettings(
            settings
        ) {

            localStorage.setItem(
                "customerSettings",
                JSON.stringify(
                    settings
                )
            );

        }


        function matchesCustomer(
            settings
        ) {

            if (
                settings.customerId != null &&
                currentCustomer.id != null
            ) {

                return (
                    String(
                        settings.customerId
                    ) ===
                    String(
                        currentCustomer.id
                    )
                );

            }


            if (
                settings.customerEmail &&
                currentCustomer.email
            ) {

                return (
                    settings.customerEmail
                        .toLowerCase() ===
                    currentCustomer.email
                        .toLowerCase()
                );

            }


            return false;

        }


        function getCustomerSettings() {

            const allSettings =
                getAllSettings();


            const saved =
                allSettings.find(
                    matchesCustomer
                );


            if (!saved) {

                return {
                    ...getDefaultSettings(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email
                };

            }


            return {
                ...getDefaultSettings(),
                ...saved
            };

        }


        function saveCustomerSettings(
            values
        ) {

            const allSettings =
                getAllSettings();


            const index =
                allSettings.findIndex(
                    matchesCustomer
                );


            const settings = {

                ...values,

                customerId:
                    currentCustomer.id,

                customerEmail:
                    currentCustomer.email,

                updatedAt:
                    new Date()
                        .toISOString()

            };


            if (
                index === -1
            ) {

                settings.createdAt =
                    new Date()
                        .toISOString();


                allSettings.push(
                    settings
                );

            } else {

                allSettings[index] = {
                    ...allSettings[index],
                    ...settings
                };

            }


            saveAllSettings(
                allSettings
            );

        }


        // =========================
        // LOAD FORM
        // =========================

        function loadSettings() {

            const settings =
                getCustomerSettings();


            languageSelect.value =
                settings.language;


            themeSelect.value =
                settings.theme;


            emailNotifications.checked =
                settings.emailNotifications;


            orderUpdates.checked =
                settings.orderUpdates;


            bookingUpdates.checked =
                settings.bookingUpdates;


            reminderUpdates.checked =
                settings.reminderUpdates;


            subscriptionUpdates.checked =
                settings.subscriptionUpdates;


            marketingMessages.checked =
                settings.marketingMessages;


            personalizedRecommendations.checked =
                settings.personalizedRecommendations;

            // The floating buttons change the same two preferences, so show what is really active.
            try {
                languageSelect.value = localStorage.getItem("eb-lang") === "ar" ? "Arabic" : "English";
                const savedTheme = localStorage.getItem("eb-theme");
                if (settings.theme !== "System" || savedTheme) {
                    themeSelect.value = window.EloraTheme?.get() === "dark" ? "Dark" : "Light";
                }
            } catch (_) { }

        }


        // =========================
        // SAVE
        // =========================

        function applyPreferences(settings) {

            const dark = settings.theme === "Dark" ||
                (settings.theme === "System" && window.matchMedia("(prefers-color-scheme: dark)").matches);

            window.EloraTheme?.set(dark ? "dark" : "light");

            const arabic = localStorage.getItem("eb-lang") === "ar";

            // The shared language button stores the choice and reloads the page.
            if ((settings.language === "Arabic") !== arabic) {
                setTimeout(() => document.querySelector(".eb-lang-toggle")?.click(), 900);
            }

        }


        settingsForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const settings = {

                    language:
                        languageSelect.value,

                    theme:
                        themeSelect.value,

                    emailNotifications:
                        emailNotifications.checked,

                    orderUpdates:
                        orderUpdates.checked,

                    bookingUpdates:
                        bookingUpdates.checked,

                    reminderUpdates:
                        reminderUpdates.checked,

                    subscriptionUpdates:
                        subscriptionUpdates.checked,

                    marketingMessages:
                        marketingMessages.checked,

                    personalizedRecommendations:
                        personalizedRecommendations.checked

                };


                saveCustomerSettings(
                    settings
                );


                addNotification(
                    "Settings Updated",
                    "Your Élora account settings were updated successfully."
                );


                showToast(
                    "Settings saved successfully."
                );

                applyPreferences(settings);

            }
        );


        // =========================
        // RESET
        // =========================

        document.getElementById(
            "resetSettingsBtn"
        ).addEventListener(
            "click",
            function () {

                resetModal.classList.add(
                    "show"
                );

            }
        );


        document.getElementById(
            "cancelResetBtn"
        ).addEventListener(
            "click",
            function () {

                resetModal.classList.remove(
                    "show"
                );

            }
        );


        document.getElementById(
            "confirmResetBtn"
        ).addEventListener(
            "click",
            function () {

                saveCustomerSettings(
                    getDefaultSettings()
                );


                loadSettings();


                resetModal.classList.remove(
                    "show"
                );


                showToast(
                    "Settings reset to default."
                );

            }
        );


        resetModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    resetModal
                ) {

                    resetModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // NOTIFICATION
        // =========================

        function addNotification(
            title,
            message
        ) {

            let notifications = [];


            try {

                const stored =
                    JSON.parse(
                        localStorage.getItem(
                            "customerNotifications"
                        )
                    );


                notifications =
                    Array.isArray(stored)
                        ? stored
                        : [];

            } catch (error) {

                notifications =
                    [];

            }


            notifications.unshift(
                {
                    id:
                        "NOT-" +
                        Date.now(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    title:
                        title,

                    message:
                        message,

                    type:
                        "Account",

                    read:
                        false,

                    createdAt:
                        new Date()
                            .toISOString()
                }
            );


            localStorage.setItem(
                "customerNotifications",
                JSON.stringify(
                    notifications
                )
            );

        }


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

        loadSettings();

    }
);