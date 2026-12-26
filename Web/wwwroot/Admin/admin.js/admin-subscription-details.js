document.addEventListener("DOMContentLoaded", function () {

    const subscriptionContent =
        document.getElementById(
            "subscriptionContent"
        );

    const notFound =
        document.getElementById(
            "notFound"
        );

    const editModal =
        document.getElementById(
            "editModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let currentSubscription =
        null;


    function getSubscriptions(){return EventBoxMarketplace.subscriptions();}


    function saveSubscriptions(
        subscriptions
    ) {

        localStorage.setItem(
            "adminSubscriptions",
            JSON.stringify(
                subscriptions
            )
        );

    }


    function getSubscriptionId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get(
            "id"
        );

    }


    function findSubscription() {

        const subscriptions =
            getSubscriptions();


        const id =
            getSubscriptionId();


        if (!id) {

            return subscriptions.length
                ? subscriptions[0]
                : null;

        }


        return subscriptions.find(
            function (subscription) {

                return (
                    String(subscription.id)
                    ===
                    String(id)
                );

            }
        ) || null;

    }


    function getCustomerById(id) {

        try {

            const customers =
                JSON.parse(
                    localStorage.getItem(
                        "adminCustomers"
                    ) || "[]"
                );


            return customers.find(
                function (customer) {

                    return (
                        String(customer.id)
                        ===
                        String(id)
                    );

                }
            ) || null;

        } catch (error) {

            return null;

        }

    }


    function renderSubscription(
        subscription
    ) {

        document.getElementById(
            "subscriptionTitle"
        ).textContent =
            `Subscription #${subscription.id}`;


        document.getElementById(
            "subscriptionCreated"
        ).textContent =
            `Created on ${formatDate(
                subscription.createdAt
                ||
                subscription.startDate
            )}`;


        const planBadge =
            document.getElementById(
                "planBadge"
            );


        planBadge.textContent =
            subscription.plan
            ||
            "-";


        planBadge.className =
            `plan-badge plan-${normalize(
                subscription.plan
            )}`;


        const statusBadge =
            document.getElementById(
                "statusBadge"
            );


        statusBadge.textContent =
            subscription.status
            ||
            "Pending";


        statusBadge.className =
            `status-badge status-${normalize(
                subscription.status
            )}`;


        document.getElementById(
            "statAmount"
        ).textContent =
            formatMoney(
                subscription.amount
            );


        document.getElementById(
            "statStartDate"
        ).textContent =
            formatDate(
                subscription.startDate
            );


        document.getElementById(
            "statRenewalDate"
        ).textContent =
            formatDate(
                subscription.renewalDate
            );


        document.getElementById(
            "statAutoRenew"
        ).textContent =
            subscription.autoRenew
                ? "Enabled"
                : "Disabled";


        renderCustomer(
            subscription
        );


        renderPlan(
            subscription
        );


        renderPeriod(
            subscription
        );


        renderBenefits(
            subscription
        );


        renderAdministration(
            subscription
        );

    }


    function renderCustomer(
        subscription
    ) {

        const customer =
            getCustomerById(
                subscription.customerId
            );


        document.getElementById(
            "customerName"
        ).textContent =
            subscription.customerName
            ||
            customer?.name
            ||
            "-";


        document.getElementById(
            "customerId"
        ).textContent =
            subscription.customerId
                ? `#${subscription.customerId}`
                : "-";


        document.getElementById(
            "customerEmail"
        ).textContent =
            subscription.customerEmail
            ||
            customer?.email
            ||
            "-";


        document.getElementById(
            "customerPhone"
        ).textContent =
            subscription.customerPhone
            ||
            customer?.phone
            ||
            "-";


        document.getElementById(
            "customerDetailsLink"
        ).href =
            subscription.customerId
                ? subscription.ownerId?`admin-provider-details.html?id=${encodeURIComponent(subscription.ownerId)}&view=shop-owners`:`admin-customer-details.html?id=${encodeURIComponent(subscription.customerId)}`
                : "admin-customers.html";

    }


    function renderPlan(
        subscription
    ) {

        document.getElementById(
            "planName"
        ).textContent =
            subscription.plan
            ||
            "-";


        document.getElementById(
            "planAmount"
        ).textContent =
            formatMoney(
                subscription.amount
            );


        document.getElementById(
            "paymentStatus"
        ).textContent =
            subscription.paymentStatus
            ||
            "Pending";


        document.getElementById(
            "subscriptionStatus"
        ).textContent =
            subscription.status
            ||
            "Pending";

    }


    function renderPeriod(
        subscription
    ) {

        document.getElementById(
            "startDate"
        ).textContent =
            formatDate(
                subscription.startDate
            );


        document.getElementById(
            "renewalDateDisplay"
        ).textContent =
            formatDate(
                subscription.renewalDate
            );


        document.getElementById(
            "autoRenewDisplay"
        ).textContent =
            subscription.autoRenew
                ? "Enabled"
                : "Disabled";

    }


    function renderBenefits(
        subscription
    ) {

        const benefitsList =
            document.getElementById(
                "benefitsList"
            );


        const emptyBenefits =
            document.getElementById(
                "emptyBenefits"
            );


        benefitsList.innerHTML =
            "";


        const benefits =
            Array.isArray(
                subscription.benefits
            )
                ? subscription.benefits
                : [];


        if (
            benefits.length === 0
        ) {

            benefitsList.style.display =
                "none";


            emptyBenefits.style.display =
                "block";


            return;

        }


        benefitsList.style.display =
            "flex";


        emptyBenefits.style.display =
            "none";


        benefits.forEach(
            function (benefit) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "benefit-item";


                const icon =
                    document.createElement(
                        "i"
                    );


                icon.className =
                    "fa-solid fa-circle-check";


                const text =
                    document.createElement(
                        "span"
                    );


                text.textContent =
                    benefit;


                item.appendChild(
                    icon
                );


                item.appendChild(
                    text
                );


                benefitsList.appendChild(
                    item
                );

            }
        );

    }


    function renderAdministration(
        subscription
    ) {

        document.getElementById(
            "createdDate"
        ).textContent =
            formatDateTime(
                subscription.createdAt
            );


        document.getElementById(
            "updatedDate"
        ).textContent =
            formatDateTime(
                subscription.updatedAt
            );


        document.getElementById(
            "activatedDate"
        ).textContent =
            formatDateTime(
                subscription.activatedAt
            );


        document.getElementById(
            "cancelledDate"
        ).textContent =
            formatDateTime(
                subscription.cancelledAt
            );


        document.getElementById(
            "adminNoteDisplay"
        ).textContent =
            subscription.adminNote
            ||
            "No admin note.";

    }


    function openEditModal() {

        if (!currentSubscription) {

            return;

        }


        document.getElementById(
            "modalSubscriptionId"
        ).textContent =
            `Subscription #${currentSubscription.id}`;


        document.getElementById(
            "editStatus"
        ).value =
            currentSubscription.status
            ||
            "Active";


        document.getElementById(
            "editPaymentStatus"
        ).value =
            currentSubscription.paymentStatus
            ||
            "Pending";


        document.getElementById(
            "editRenewalDate"
        ).value =
            currentSubscription.renewalDate
            ||
            "";


        document.getElementById(
            "editAutoRenew"
        ).checked =
            Boolean(
                currentSubscription.autoRenew
            );


        document.getElementById(
            "editAdminNote"
        ).value =
            currentSubscription.adminNote
            ||
            "";


        editModal.classList.add(
            "show"
        );

    }


    function closeEditModal() {

        editModal.classList.remove(
            "show"
        );

    }


    function saveChanges(){alert('Subscription status is derived from its saved demo checkout and expiration dates. No payment confirmation or activation was fabricated.');}


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

    }


    function formatMoney(value){return value==null||value===''?'Not recorded':'JOD '+Number(value).toFixed(2);}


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


    function formatDateTime(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            }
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


    document.getElementById(
        "editSubscriptionBtn"
    ).addEventListener(
        "click",
        openEditModal
    );


    document.getElementById(
        "closeEditModal"
    ).addEventListener(
        "click",
        closeEditModal
    );


    document.getElementById(
        "saveChangesBtn"
    ).addEventListener(
        "click",
        saveChanges
    );


    editModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                editModal
            ) {

                closeEditModal();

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


    loadAdminInfo();


    currentSubscription =
        findSubscription();


    if (!currentSubscription) {

        subscriptionContent.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    renderSubscription(
        currentSubscription
    );

});