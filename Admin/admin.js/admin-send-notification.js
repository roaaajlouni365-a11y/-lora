document.addEventListener("DOMContentLoaded", function () {

    const audienceType =
        document.getElementById(
            "audienceType"
        );

    const recipientGroup =
        document.getElementById(
            "recipientGroup"
        );

    const recipientSelect =
        document.getElementById(
            "recipientSelect"
        );

    const notificationType =
        document.getElementById(
            "notificationType"
        );

    const priority =
        document.getElementById(
            "priority"
        );

    const notificationTitle =
        document.getElementById(
            "notificationTitle"
        );

    const notificationMessage =
        document.getElementById(
            "notificationMessage"
        );

    const referenceType =
        document.getElementById(
            "referenceType"
        );

    const referenceId =
        document.getElementById(
            "referenceId"
        );

    const referenceIdGroup =
        document.getElementById(
            "referenceIdGroup"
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


    const customers =
        getLocalArray(
            "adminCustomers"
        );


    const providers =
        getLocalArray(
            "adminProviders"
        );


    function getLocalArray(key) {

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


    function getNotifications() {

        return getLocalArray(
            "adminNotifications"
        );

    }


    function saveNotifications(
        notifications
    ) {

        localStorage.setItem(
            "adminNotifications",
            JSON.stringify(
                notifications
            )
        );

    }


    function handleAudienceChange() {

        const audience =
            audienceType.value;


        recipientSelect.innerHTML = `
            <option value="">
                Select recipient
            </option>
        `;


        if (
            audience ===
            "Customer"
        ) {

            recipientGroup.classList.remove(
                "hidden"
            );


            customers.forEach(
                function (customer) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        customer.id;


                    option.textContent =
                        `${
                            customer.name
                            ||
                            "Customer"
                        } (#${customer.id})`;


                    recipientSelect.appendChild(
                        option
                    );

                }
            );

        } else if (
            audience ===
            "Shop Owner"
        ) {

            recipientGroup.classList.remove(
                "hidden"
            );


            providers.forEach(
                function (provider) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        provider.id;


                    option.textContent =
                        `${
                            provider.businessName
                            ||
                            provider.name
                            ||
                            "Shop Owner"
                        } (#${provider.id})`;


                    recipientSelect.appendChild(
                        option
                    );

                }
            );

        } else {

            recipientGroup.classList.add(
                "hidden"
            );


            recipientSelect.value =
                "";

        }


        updateSummary();

    }


    function handleReferenceChange() {

        if (
            referenceType.value
        ) {

            referenceIdGroup.style.display =
                "block";

        } else {

            referenceIdGroup.style.display =
                "none";


            referenceId.value =
                "";

        }

    }


    function updatePreview() {

        document.getElementById(
            "previewTitle"
        ).textContent =
            notificationTitle.value.trim()
            ||
            "Notification title";


        document.getElementById(
            "previewMessage"
        ).textContent =
            notificationMessage.value.trim()
            ||
            "Your notification message will appear here.";


        document.getElementById(
            "previewType"
        ).textContent =
            notificationType.value;


        const previewPriority =
            document.getElementById(
                "previewPriority"
            );


        previewPriority.textContent =
            priority.value;


        previewPriority.className =
            `priority-badge ${priority.value.toLowerCase()}`;


        document.getElementById(
            "previewIcon"
        ).innerHTML =
            `<i class="${getTypeIcon(
                notificationType.value
            )}"></i>`;


        document.getElementById(
            "titleCount"
        ).textContent =
            notificationTitle.value.length;


        document.getElementById(
            "messageCount"
        ).textContent =
            notificationMessage.value.length;


        updateSummary();

    }


    function updateSummary() {

        document.getElementById(
            "summaryAudience"
        ).textContent =
            audienceType.value;


        document.getElementById(
            "summaryType"
        ).textContent =
            notificationType.value;


        document.getElementById(
            "summaryPriority"
        ).textContent =
            priority.value;


        let recipients =
            0;


        if (
            audienceType.value ===
            "All Customers"
        ) {

            recipients =
                customers.length;

        } else if (
            audienceType.value ===
            "All Shop Owners"
        ) {

            recipients =
                providers.length;

        } else if (
            recipientSelect.value
        ) {

            recipients =
                1;

        }


        document.getElementById(
            "summaryRecipients"
        ).textContent =
            recipients;

    }


    function sendNotification() {

        clearError();


        const audience =
            audienceType.value;


        const title =
            notificationTitle
                .value
                .trim();


        const message =
            notificationMessage
                .value
                .trim();


        if (!title) {

            showError(
                "Please enter a notification title."
            );


            return;

        }


        if (!message) {

            showError(
                "Please enter a notification message."
            );


            return;

        }


        if (
            (
                audience ===
                "Customer"

                ||

                audience ===
                "Shop Owner"
            )
            &&
            !recipientSelect.value
        ) {

            showError(
                "Please select a recipient."
            );


            return;

        }


        if (
            referenceType.value
            &&
            !referenceId.value
        ) {

            showError(
                "Please enter the related reference ID."
            );


            return;

        }


        const notifications =
            getNotifications();


        const notification = {

            id:
                generateNotificationId(
                    notifications
                ),

            type:
                notificationType.value,

            title,

            message,

            priority:
                priority.value,

            isRead:
                false,

            audience,

            recipientId:
                recipientSelect.value
                    ? Number(
                        recipientSelect.value
                    )
                    : null,

            recipientName:
                getRecipientName(),

            referenceId:
                referenceId.value
                    ? Number(
                        referenceId.value
                    )
                    : null,

            referenceType:
                referenceType.value
                ||
                "",

            source:
                "Admin",

            sentBy:
                getAdminName(),

            createdAt:
                new Date()
                    .toISOString()
        };


        notifications.unshift(
            notification
        );


        saveNotifications(
            notifications
        );


        saveSentHistory(
            notification
        );


        updateHeaderUnreadCount();


        showToast(
            "Notification sent successfully."
        );


        setTimeout(
            function () {

                window.location.href =
                    "admin-notifications.html";

            },
            700
        );

    }


    function saveSentHistory(
        notification
    ) {

        const history =
            getLocalArray(
                "adminSentNotifications"
            );


        history.unshift(
            {
                ...notification,

                deliveryStatus:
                    "Sent",

                sentAt:
                    notification.createdAt
            }
        );


        localStorage.setItem(
            "adminSentNotifications",
            JSON.stringify(
                history
            )
        );

    }


    function getRecipientName() {

        const id =
            Number(
                recipientSelect.value
            );


        if (
            audienceType.value ===
            "Customer"
        ) {

            const customer =
                customers.find(
                    function (item) {

                        return (
                            Number(
                                item.id
                            )
                            ===
                            id
                        );

                    }
                );


            return customer
                ? customer.name
                : "";

        }


        if (
            audienceType.value ===
            "Shop Owner"
        ) {

            const provider =
                providers.find(
                    function (item) {

                        return (
                            Number(
                                item.id
                            )
                            ===
                            id
                        );

                    }
                );


            return provider
                ? (
                    provider.businessName
                    ||
                    provider.name
                    ||
                    ""
                )
                : "";

        }


        return audienceType.value;

    }


    function generateNotificationId(
        notifications
    ) {

        if (
            notifications.length ===
            0
        ) {

            return 22001;

        }


        return (
            Math.max(
                ...notifications.map(
                    function (notification) {

                        return Number(
                            notification.id || 0
                        );

                    }
                ),
                22000
            )
            +
            1
        );

    }


    function getTypeIcon(type) {

        switch (type) {

            case "Order":

                return "fa-solid fa-cart-shopping";


            case "Booking":

                return "fa-solid fa-calendar-check";


            case "Payment":

                return "fa-solid fa-credit-card";


            case "Shop Owner":

                return "fa-solid fa-store";


            default:

                return "fa-solid fa-bell";

        }

    }


    function updateHeaderUnreadCount() {

        const notifications =
            getNotifications();


        const unread =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            unread;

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


            const user =
                JSON.parse(
                    EventBoxAuth.sessionData.getItem(
                        "currentUser"
                    ) || "null"
                );


            return user?.name
                ||
                "Administrator";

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


    audienceType.addEventListener(
        "change",
        handleAudienceChange
    );


    recipientSelect.addEventListener(
        "change",
        updateSummary
    );


    notificationType.addEventListener(
        "change",
        updatePreview
    );


    priority.addEventListener(
        "change",
        updatePreview
    );


    notificationTitle.addEventListener(
        "input",
        updatePreview
    );


    notificationMessage.addEventListener(
        "input",
        updatePreview
    );


    referenceType.addEventListener(
        "change",
        handleReferenceChange
    );


    document.getElementById(
        "sendNotificationBtn"
    ).addEventListener(
        "click",
        sendNotification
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

    updateHeaderUnreadCount();

    handleAudienceChange();

    handleReferenceChange();

    updatePreview();

});