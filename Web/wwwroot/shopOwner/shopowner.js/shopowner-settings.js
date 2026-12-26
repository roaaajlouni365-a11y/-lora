document.addEventListener(
    "DOMContentLoaded",
    function () {

        let currentShopOwner =
            readObject(
                "currentShopOwner"
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const settingsForm =
            document.getElementById(
                "settingsForm"
            );


        // =========================
        // STORAGE HELPERS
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


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        // =========================
        // DEFAULT SETTINGS
        // =========================

        function getDefaultSettings() {

            return {

                providerId:
                    getOwnerId(),

                newOrderNotifications:
                    true,

                newBookingNotifications:
                    true,

                reviewNotifications:
                    true,

                subscriptionNotifications:
                    true,

                transactionEmails:
                    true,

                announcementEmails:
                    true,

                marketingEmails:
                    false,

                defaultCurrency:
                    "JOD",

                defaultOrderStatus:
                    "all"

            };

        }


        // =========================
        // GET OWNER SETTINGS
        // =========================

        function getSettings() {

            const settings =
                readArray(
                    "shopOwnerSettings"
                );


            const existing =
                settings.find(
                    item =>
                        String(
                            item.providerId
                        ) ===
                        String(
                            getOwnerId()
                        )
                );


            return {

                ...getDefaultSettings(),
                ...existing

            };

        }


        // =========================
        // LOAD
        // =========================

        function loadSettings() {

            const settings =
                getSettings();


            document.getElementById(
                "newOrderNotifications"
            ).checked =
                settings
                    .newOrderNotifications;


            document.getElementById(
                "newBookingNotifications"
            ).checked =
                settings
                    .newBookingNotifications;


            document.getElementById(
                "reviewNotifications"
            ).checked =
                settings
                    .reviewNotifications;


            document.getElementById(
                "subscriptionNotifications"
            ).checked =
                settings
                    .subscriptionNotifications;


            document.getElementById(
                "transactionEmails"
            ).checked =
                settings
                    .transactionEmails;


            document.getElementById(
                "announcementEmails"
            ).checked =
                settings
                    .announcementEmails;


            document.getElementById(
                "marketingEmails"
            ).checked =
                settings
                    .marketingEmails;


            document.getElementById(
                "defaultCurrency"
            ).value =
                settings.defaultCurrency ||
                "JOD";


            document.getElementById(
                "defaultOrderStatus"
            ).value =
                settings.defaultOrderStatus ||
                "all";

        }


        // =========================
        // SAVE SETTINGS
        // =========================

        settingsForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const settings =
                    readArray(
                        "shopOwnerSettings"
                    );


                const index =
                    settings.findIndex(
                        item =>
                            String(
                                item.providerId
                            ) ===
                            String(
                                getOwnerId()
                            )
                    );


                const record = {

                    providerId:
                        getOwnerId(),

                    shopOwnerId:
                        getOwnerId(),

                    newOrderNotifications:
                        document.getElementById(
                            "newOrderNotifications"
                        ).checked,

                    newBookingNotifications:
                        document.getElementById(
                            "newBookingNotifications"
                        ).checked,

                    reviewNotifications:
                        document.getElementById(
                            "reviewNotifications"
                        ).checked,

                    subscriptionNotifications:
                        document.getElementById(
                            "subscriptionNotifications"
                        ).checked,

                    transactionEmails:
                        document.getElementById(
                            "transactionEmails"
                        ).checked,

                    announcementEmails:
                        document.getElementById(
                            "announcementEmails"
                        ).checked,

                    marketingEmails:
                        document.getElementById(
                            "marketingEmails"
                        ).checked,

                    defaultCurrency:
                        document.getElementById(
                            "defaultCurrency"
                        ).value,

                    defaultOrderStatus:
                        document.getElementById(
                            "defaultOrderStatus"
                        ).value,

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                if (
                    index !== -1
                ) {

                    record.id =
                        settings[index].id;


                    record.createdAt =
                        settings[index].createdAt;


                    settings[index] =
                        record;

                } else {

                    record.id =
                        "SET-" +
                        Date.now();


                    record.createdAt =
                        new Date()
                            .toISOString();


                    settings.push(
                        record
                    );

                }


                localStorage.setItem(
                    "shopOwnerSettings",
                    JSON.stringify(
                        settings
                    )
                );


                showToast(
                    "Settings saved."
                );

            }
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

        loadSettings();

    }
);