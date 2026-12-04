
document.addEventListener("DOMContentLoaded", function () {

    const defaultSettings = {
        general: {
            platformName: "Event Box",

            supportEmail:
                "support@eventbox.com",

            supportPhone:
                "0790000000",

            currency:
                "JOD",

            timezone:
                "Asia/Amman",

            defaultLanguage:
                "English",

            platformDescription:
                "Event Box is a marketplace for gifts, event services, bookings and special occasion planning."
        },

        business: {
            defaultCommission: 10,

            deliveryFee: 3,

            minimumOrder: 0,

            refundDays: 7,

            providerApproval:
                "Manual",

            productApproval:
                "Manual",

            guestBrowsing: true,

            couponsEnabled: true,

            subscriptionsEnabled: true
        },

        notifications: {
            newOrders: true,

            newBookings: true,

            complaints: true,

            verification: true,

            payments: true,

            emailNotifications: false
        },

        system: {
            maintenanceMode: false,

            maintenanceMessage:
                "Event Box is currently undergoing scheduled maintenance. Please check back soon.",

            sessionTimeout: 120,

            recordsPerPage: 20
        },

        updatedAt:
            new Date()
                .toISOString()
    };


    function cloneDefaults() {

        return JSON.parse(
            JSON.stringify(
                defaultSettings
            )
        );

    }


    function getSettings() {

        const stored =
            localStorage.getItem(
                "adminSettings"
            );


        if (!stored) {

            const defaults =
                cloneDefaults();


            localStorage.setItem(
                "adminSettings",
                JSON.stringify(
                    defaults
                )
            );


            return defaults;

        }


        try {

            const parsed =
                JSON.parse(
                    stored
                );


            return {
                ...cloneDefaults(),

                ...parsed,

                general: {
                    ...defaultSettings.general,
                    ...(parsed.general || {})
                },

                business: {
                    ...defaultSettings.business,
                    ...(parsed.business || {})
                },

                notifications: {
                    ...defaultSettings.notifications,
                    ...(parsed.notifications || {})
                },

                system: {
                    ...defaultSettings.system,
                    ...(parsed.system || {})
                }
            };

        } catch (error) {

            return cloneDefaults();

        }

    }


    let settings =
        getSettings();


    function saveSettings() {

        settings.updatedAt =
            new Date()
                .toISOString();


        localStorage.setItem(
            "adminSettings",
            JSON.stringify(
                settings
            )
        );

    }


    /* TABS */

    document
        .querySelectorAll(
            ".settings-tab"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        document
                            .querySelectorAll(
                                ".settings-tab"
                            )
                            .forEach(
                                function (item) {

                                    item.classList.remove(
                                        "active"
                                    );

                                }
                            );


                        document
                            .querySelectorAll(
                                ".tab-content"
                            )
                            .forEach(
                                function (item) {

                                    item.classList.remove(
                                        "active"
                                    );

                                }
                            );


                        this.classList.add(
                            "active"
                        );


                        document.getElementById(
                            `${this.dataset.tab}Tab`
                        ).classList.add(
                            "active"
                        );

                    }
                );

            }
        );


    /* LOAD */

    function loadGeneral() {

        document.getElementById(
            "platformName"
        ).value =
            settings.general.platformName;


        document.getElementById(
            "supportEmail"
        ).value =
            settings.general.supportEmail;


        document.getElementById(
            "supportPhone"
        ).value =
            settings.general.supportPhone;


        document.getElementById(
            "currency"
        ).value =
            settings.general.currency;


        document.getElementById(
            "timezone"
        ).value =
            settings.general.timezone;


        document.getElementById(
            "defaultLanguage"
        ).value =
            settings.general.defaultLanguage;


        document.getElementById(
            "platformDescription"
        ).value =
            settings.general.platformDescription;

    }


    function loadBusiness() {

        document.getElementById(
            "defaultCommission"
        ).value =
            settings.business.defaultCommission;


        document.getElementById(
            "deliveryFee"
        ).value =
            settings.business.deliveryFee;


        document.getElementById(
            "minimumOrder"
        ).value =
            settings.business.minimumOrder;


        document.getElementById(
            "refundDays"
        ).value =
            settings.business.refundDays;


        document.getElementById(
            "providerApproval"
        ).value =
            settings.business.providerApproval;


        document.getElementById(
            "productApproval"
        ).value =
            settings.business.productApproval;


        document.getElementById(
            "guestBrowsing"
        ).checked =
            Boolean(
                settings.business.guestBrowsing
            );


        document.getElementById(
            "couponsEnabled"
        ).checked =
            Boolean(
                settings.business.couponsEnabled
            );


        document.getElementById(
            "subscriptionsEnabled"
        ).checked =
            Boolean(
                settings.business.subscriptionsEnabled
            );

    }


    function loadNotificationSettings() {

        document.getElementById(
            "notifyNewOrders"
        ).checked =
            Boolean(
                settings.notifications.newOrders
            );


        document.getElementById(
            "notifyNewBookings"
        ).checked =
            Boolean(
                settings.notifications.newBookings
            );


        document.getElementById(
            "notifyComplaints"
        ).checked =
            Boolean(
                settings.notifications.complaints
            );


        document.getElementById(
            "notifyVerification"
        ).checked =
            Boolean(
                settings.notifications.verification
            );


        document.getElementById(
            "notifyPayments"
        ).checked =
            Boolean(
                settings.notifications.payments
            );


        document.getElementById(
            "emailNotifications"
        ).checked =
            Boolean(
                settings.notifications.emailNotifications
            );

    }


    function loadSystem() {

        document.getElementById(
            "maintenanceMode"
        ).checked =
            Boolean(
                settings.system.maintenanceMode
            );


        document.getElementById(
            "maintenanceMessage"
        ).value =
            settings.system.maintenanceMessage;


        document.getElementById(
            "sessionTimeout"
        ).value =
            settings.system.sessionTimeout;


        document.getElementById(
            "recordsPerPage"
        ).value =
            String(
                settings.system.recordsPerPage
            );

    }


    function loadAllSettings() {

        loadGeneral();

        loadBusiness();

        loadNotificationSettings();

        loadSystem();

    }


    /* GENERAL SAVE */

    function saveGeneral() {

        const platformName =
            document.getElementById(
                "platformName"
            )
                .value
                .trim();


        const email =
            document.getElementById(
                "supportEmail"
            )
                .value
                .trim();


        if (!platformName) {

            showToast(
                "Platform name is required.",
                true
            );


            return;

        }


        if (
            email
            &&
            !isValidEmail(
                email
            )
        ) {

            showToast(
                "Please enter a valid support email.",
                true
            );


            return;

        }


        settings.general = {
            platformName,

            supportEmail: email,

            supportPhone:
                document.getElementById(
                    "supportPhone"
                ).value.trim(),

            currency:
                document.getElementById(
                    "currency"
                ).value,

            timezone:
                document.getElementById(
                    "timezone"
                ).value,

            defaultLanguage:
                document.getElementById(
                    "defaultLanguage"
                ).value,

            platformDescription:
                document.getElementById(
                    "platformDescription"
                ).value.trim()
        };


        saveSettings();


        showToast(
            "General settings saved successfully."
        );

    }


    /* BUSINESS SAVE */

    function saveBusiness() {

        const commission =
            Number(
                document.getElementById(
                    "defaultCommission"
                ).value
            );


        const deliveryFee =
            Number(
                document.getElementById(
                    "deliveryFee"
                ).value
            );


        const minimumOrder =
            Number(
                document.getElementById(
                    "minimumOrder"
                ).value
            );


        const refundDays =
            Number(
                document.getElementById(
                    "refundDays"
                ).value
            );


        if (
            commission < 0
            ||
            commission > 100
        ) {

            showToast(
                "Commission must be between 0 and 100.",
                true
            );


            return;

        }


        if (
            deliveryFee < 0
            ||
            minimumOrder < 0
            ||
            refundDays < 0
        ) {

            showToast(
                "Business values cannot be negative.",
                true
            );


            return;

        }


        settings.business = {
            defaultCommission:
                commission,

            deliveryFee,

            minimumOrder,

            refundDays,

            providerApproval:
                document.getElementById(
                    "providerApproval"
                ).value,

            productApproval:
                document.getElementById(
                    "productApproval"
                ).value,

            guestBrowsing:
                document.getElementById(
                    "guestBrowsing"
                ).checked,

            couponsEnabled:
                document.getElementById(
                    "couponsEnabled"
                ).checked,

            subscriptionsEnabled:
                document.getElementById(
                    "subscriptionsEnabled"
                ).checked
        };


        saveSettings();


        showToast(
            "Business settings saved successfully."
        );

    }


    /* NOTIFICATION SAVE */

    function saveNotificationSettings() {

        settings.notifications = {
            newOrders:
                document.getElementById(
                    "notifyNewOrders"
                ).checked,

            newBookings:
                document.getElementById(
                    "notifyNewBookings"
                ).checked,

            complaints:
                document.getElementById(
                    "notifyComplaints"
                ).checked,

            verification:
                document.getElementById(
                    "notifyVerification"
                ).checked,

            payments:
                document.getElementById(
                    "notifyPayments"
                ).checked,

            emailNotifications:
                document.getElementById(
                    "emailNotifications"
                ).checked
        };


        saveSettings();


        showToast(
            "Notification settings saved successfully."
        );

    }


    /* SYSTEM SAVE */

    function saveSystem() {

        const timeout =
            Number(
                document.getElementById(
                    "sessionTimeout"
                ).value
            );


        if (
            timeout < 5
            ||
            timeout > 1440
        ) {

            showToast(
                "Session timeout must be between 5 and 1440 minutes.",
                true
            );


            return;

        }


        settings.system = {
            maintenanceMode:
                document.getElementById(
                    "maintenanceMode"
                ).checked,

            maintenanceMessage:
                document.getElementById(
                    "maintenanceMessage"
                ).value.trim(),

            sessionTimeout:
                timeout,

            recordsPerPage:
                Number(
                    document.getElementById(
                        "recordsPerPage"
                    ).value
                )
        };


        saveSettings();


        showToast(
            "System settings saved successfully."
        );

    }


    /* RESET */

    function openResetModal() {

        document.getElementById(
            "resetModal"
        ).classList.add(
            "show"
        );

    }


    function closeResetModal() {

        document.getElementById(
            "resetModal"
        ).classList.remove(
            "show"
        );

    }


    function resetSettings() {

        settings =
            cloneDefaults();


        saveSettings();


        loadAllSettings();


        closeResetModal();


        showToast(
            "Settings restored to defaults."
        );

    }


    /* UTILITIES */

    function isValidEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            .test(
                email
            );

    }


    function getArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function updateNotificationBadge() {

        const notifications =
            getArray(
                "adminNotifications"
            );


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;

    }


    function getAdminName() {

        try {

            const profile =
                JSON.parse(
                    localStorage.getItem(
                        "adminProfile"
                    ) || "null"
                );


            if (
                profile?.name
            ) {

                return profile.name;

            }


            const currentUser =
                JSON.parse(
                    EventBoxAuth.sessionData.getItem(
                        "currentUser"
                    ) || "null"
                );


            return (
                currentUser?.name
                ||
                "Administrator"
            );

        } catch (error) {

            return "Administrator";

        }

    }


    function loadAdminInfo() {

        document.getElementById(
            "headerAdminName"
        ).textContent =
            getAdminName();

    }


    function showToast(
        message,
        isError = false
    ) {

        const toast =
            document.getElementById(
                "toast"
            );


        document.getElementById(
            "toastMessage"
        ).textContent =
            message;


        toast.style.background =
            isError
                ? "var(--danger)"
                : "var(--success)";


        toast.classList.add(
            "show"
        );


        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2200
        );

    }


    /* EVENTS */

    document.getElementById(
        "saveGeneralBtn"
    ).addEventListener(
        "click",
        saveGeneral
    );


    document.getElementById(
        "saveBusinessBtn"
    ).addEventListener(
        "click",
        saveBusiness
    );


    document.getElementById(
        "saveNotificationsBtn"
    ).addEventListener(
        "click",
        saveNotificationSettings
    );


    document.getElementById(
        "saveSystemBtn"
    ).addEventListener(
        "click",
        saveSystem
    );


    document.getElementById(
        "resetSettingsBtn"
    ).addEventListener(
        "click",
        openResetModal
    );


    document.getElementById(
        "cancelResetBtn"
    ).addEventListener(
        "click",
        closeResetModal
    );


    document.getElementById(
        "confirmResetBtn"
    ).addEventListener(
        "click",
        resetSettings
    );


    document.getElementById(
        "resetModal"
    ).addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                this
            ) {

                closeResetModal();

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


    loadAllSettings();

    updateNotificationBadge();

    loadAdminInfo();

});