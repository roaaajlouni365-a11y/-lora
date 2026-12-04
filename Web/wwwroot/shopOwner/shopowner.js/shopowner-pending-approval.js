document.addEventListener(
    "DOMContentLoaded",
    function () {

        let currentShopOwner = window.EventBoxAuth?.current();


        if (!currentShopOwner || currentShopOwner.role!=='ShopOwner' || currentShopOwner.accountAccessStatus!=='Active' || currentShopOwner.deletedAt) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        // =========================
        // STORAGE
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


        function getOwnerId(
            owner = currentShopOwner
        ) {

            return (
                owner.id ||
                owner.providerId ||
                owner.shopOwnerId ||
                owner.email
            );

        }


        function getRecordId(
            record
        ) {

            return (
                record.id ||
                record.providerId ||
                record.shopOwnerId ||
                record.email
            );

        }


        // =========================
        // FIND LATEST ADMIN RECORD
        // =========================

        function findProviderRecord() {

            const ownerId =
                getOwnerId();


            const providers =
                readArray(
                    "providers"
                );


            const shopOwners =
                readArray(
                    "shopOwners"
                );


            const provider =
                providers.find(
                    item =>
                        String(
                            getRecordId(
                                item
                            )
                        ) ===
                        String(
                            ownerId
                        )
                );


            if (provider) {

                return provider;

            }


            return shopOwners.find(
                item =>
                    String(
                        getRecordId(
                            item
                        )
                    ) ===
                    String(
                        ownerId
                    )
            ) || null;

        }


        // =========================
        // NORMALIZE STATUS
        // =========================

        function getApprovalStatus(
            owner
        ) {

            const value =
                String(
                    owner.approvalStatus ||
                    owner.accountStatus ||
                    owner.status ||
                    "Pending"
                )
                    .trim()
                    .toLowerCase()
                    .replace(
                        /[_-]+/g,
                        " "
                    );


            if (
                value === "approved" ||
                value ===
                    "subscription required"
            ) {

                return "Approved";

            }


            if (
                value === "rejected"
            ) {

                return "Rejected";

            }


            if (
                value === "active"
            ) {

                return "Active";

            }


            if (
                value === "payment pending"
            ) {

                return "Payment Pending";

            }


            return "Pending";

        }


        // =========================
        // SYNC CURRENT OWNER
        // =========================

        function syncCurrentOwner() {
            const canonical=window.EventBoxAuth?.current();
            if(canonical?.role==='ShopOwner'){
                currentShopOwner={...canonical,approvalStatus:canonical.accountApprovalStatus,accountStatus:canonical.accountApprovalStatus==='Approved'?'APPROVED':'PENDING_APPROVAL'};
                return;
            }


            const latest =
                findProviderRecord();


            if (!latest) {

                return currentShopOwner;

            }


            currentShopOwner = {

                ...currentShopOwner,
                ...latest

            };


            EventBoxAuth.sessionData.setItem(
                "currentShopOwner",
                JSON.stringify(
                    currentShopOwner
                )
            );


            return currentShopOwner;

        }


        // =========================
        // FORMAT
        // =========================

        function formatDate(
            value
        ) {

            if (!value) {

                return "—";

            }


            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "—";

            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        // =========================
        // SUMMARY
        // =========================

        function renderSummary() {

            document.getElementById(
                "businessName"
            ).textContent =
                currentShopOwner.businessName ||
                currentShopOwner.shopName ||
                currentShopOwner.name ||
                "—";


            document.getElementById(
                "businessCategory"
            ).textContent =
                currentShopOwner.category ||
                currentShopOwner.businessCategory ||
                "—";


            document.getElementById(
                "businessCity"
            ).textContent =
                currentShopOwner.city ||
                currentShopOwner.location ||
                "—";


            document.getElementById(
                "businessEmail"
            ).textContent =
                currentShopOwner.businessEmail ||
                currentShopOwner.email ||
                "—";


            document.getElementById(
                "submittedDate"
            ).textContent =
                formatDate(
                    currentShopOwner
                        .onboardingCompletedAt ||
                    currentShopOwner
                        .submittedAt ||
                    currentShopOwner
                        .updatedAt
                );

        }


        // =========================
        // STATUS VIEW
        // =========================

        function renderStatus() {

            const status =
                getApprovalStatus(
                    currentShopOwner
                );


            const title =
                document.getElementById(
                    "statusTitle"
                );


            const description =
                document.getElementById(
                    "statusDescription"
                );


            const badge =
                document.getElementById(
                    "statusBadge"
                );


            const summaryStatus =
                document.getElementById(
                    "summaryStatus"
                );


            const rejectionCard =
                document.getElementById(
                    "rejectionCard"
                );


            const approvedCard =
                document.getElementById(
                    "approvedCard"
                );


            const reviewStep =
                document.getElementById(
                    "reviewStep"
                );


            const approvalStep =
                document.getElementById(
                    "approvalStep"
                );


            rejectionCard.style.display =
                "none";


            approvedCard.style.display =
                "none";


            reviewStep.className =
                "process-item active";


            approvalStep.className =
                "process-item";


            badge.className =
                "status-badge pending";


            // PENDING

            if (
                status === "Pending"
            ) {

                title.textContent =
                    "Application Under Review";


                description.textContent =
                    "Your Event Box provider application has been submitted successfully and is waiting for administrator review.";


                badge.textContent =
                    "Pending Approval";


                summaryStatus.textContent =
                    "Pending Approval";


                return;

            }


            // APPROVED

            if (
                status === "Approved"
            ) {

                title.textContent =
                    "Application Approved";


                description.textContent =
                    "Your provider application has been approved. Continue to your provider subscription to activate your store.";


                badge.textContent =
                    "Approved";


                badge.className =
                    "status-badge approved";


                summaryStatus.textContent =
                    "Approved";


                reviewStep.className =
                    "process-item completed";


                approvalStep.className =
                    "process-item completed";


                approvedCard.style.display =
                    "block";


                return;

            }


            // REJECTED

            if (
                status === "Rejected"
            ) {

                title.textContent =
                    "Application Requires Attention";


                description.textContent =
                    "Your provider application was not approved in its current form. Review the administrator feedback before submitting again.";


                badge.textContent =
                    "Rejected";


                badge.className =
                    "status-badge rejected";


                summaryStatus.textContent =
                    "Rejected";


                reviewStep.className =
                    "process-item completed";


                const reason =
                    currentShopOwner.rejectionReason ||
                    currentShopOwner.adminNote ||
                    currentShopOwner.reviewNote ||
                    "The Event Box administration team has requested changes to your application.";


                document.getElementById(
                    "rejectionReason"
                ).textContent =
                    reason;


                rejectionCard.style.display =
                    "block";


                return;

            }


            // ACTIVE

            if (
                status === "Active"
            ) {

                window.location.href =
                    "shopowner-dashboard.html";


                return;

            }


            // PAYMENT PENDING

            if (
                status ===
                "Payment Pending"
            ) {

                window.location.href =
                    "shopowner-payment.html";

            }

        }


        // =========================
        // CHECK STATUS
        // =========================

        document.getElementById(
            "checkStatusBtn"
        ).addEventListener(
            "click",
            function () {

                syncCurrentOwner();


                renderSummary();


                renderStatus();


                document.getElementById(
                    "lastChecked"
                ).textContent =
                    "Last checked: " +
                    new Date()
                        .toLocaleTimeString(
                            "en-GB",
                            {
                                hour:
                                    "2-digit",

                                minute:
                                    "2-digit"
                            }
                        );


                showToast(
                    "Application status updated."
                );

            }
        );


        // =========================
        // ROUTE EXISTING STATUS
        // =========================

        function routeExistingState() {

            const status =
                String(
                    currentShopOwner.accountStatus ||
                    ""
                ).toUpperCase();


            if (
                status === "ACTIVE"
            ) {

                window.location.href =
                    "shopowner-dashboard.html";


                return true;

            }


            if (
                status ===
                "SUBSCRIPTION_REQUIRED"
            ) {

                /*
                    Keep the approved page visible
                    so the provider can intentionally
                    continue to subscription.
                */

                return false;

            }


            if (
                status ===
                "PAYMENT_PENDING"
            ) {

                window.location.href =
                    "shopowner-payment.html";


                return true;

            }


            return false;

        }


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.logout();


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

        syncCurrentOwner();


        if (
            routeExistingState()
        ) {

            return;

        }


        renderSummary();


        renderStatus();

    }
);