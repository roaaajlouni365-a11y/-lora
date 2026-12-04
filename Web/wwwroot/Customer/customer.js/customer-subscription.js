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


        const subscribeModal =
            document.getElementById(
                "subscribeModal"
            );

        const cancelModal =
            document.getElementById(
                "cancelModal"
            );

        const managementSection =
            document.getElementById(
                "managementSection"
            );

        const autoRenewToggle =
            document.getElementById(
                "autoRenewToggle"
            );


        // =========================
        // STORAGE
        // =========================

        function getSubscription() {
            const raw=localStorage.getItem('customerSubscription'); let data;
            try { data=raw===null?[]:JSON.parse(raw); } catch (_) { throw new Error('Saved subscription data needs review. No records were changed.'); }
            const rows=Array.isArray(data)?data:data&&typeof data==='object'?[data]:[];
            const own=rows.filter(row=>EventBoxCustomerRecords.owns(row,currentCustomer));
            const record=own.at(-1); if(!record)return null;
            return record.endDate&&Date.parse(record.endDate)<=Date.now()?{...record,status:'Expired'}:record;
        }


        function saveSubscription(subscription) {
            if(!EventBoxAuth.customerLoggedIn()||String(EventBoxAuth.current().id)!==String(currentCustomer.id))throw new Error('Your active account changed. Reload before saving.');
            const raw=localStorage.getItem('customerSubscription');let data;try{data=raw===null?[]:JSON.parse(raw);}catch(_){throw new Error('Saved subscription data needs review.');}
            if(data!==null&&typeof data!=='object')throw new Error('Saved subscription data needs review.');
            const rows=Array.isArray(data)?data:data?[data]:[],matches=rows.filter(row=>String(row.id)===String(subscription.id));
            if(matches.length>1||matches.length===1&&!EventBoxCustomerRecords.owns(matches[0],currentCustomer))throw new Error('Subscription identity needs review.');
            if(matches.length)Object.assign(matches[0],subscription);else rows.push({...subscription,customerId:currentCustomer.id});
            if(!EventBoxAuth.write('customerSubscription',rows))throw new Error('Subscription could not be saved.');
            window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:{key:'customerSubscription'}}));
        }


        function getPaymentMethods() {

            try {

                const methods =
                    JSON.parse(
                        localStorage.getItem(
                            "paymentMethods"
                        )
                    );


                return Array.isArray(methods)
                    ? methods
                    : [];

            } catch (error) {

                return [];

            }

        }


        // =========================
        // DATE
        // =========================

        function formatDate(value) {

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
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );

        }


        function addOneYear(date) {

            const result =
                new Date(date);


            result.setFullYear(
                result.getFullYear() + 1
            );


            return result;

        }


        // =========================
        // RENDER
        // =========================

        function renderSubscription() {

            const subscription =
                getSubscription();


            const currentPlanName =
                document.getElementById(
                    "currentPlanName"
                );

            const currentPlanDescription =
                document.getElementById(
                    "currentPlanDescription"
                );

            const subscriptionStatus =
                document.getElementById(
                    "subscriptionStatus"
                );

            const startDate =
                document.getElementById(
                    "subscriptionStartDate"
                );

            const renewalDate =
                document.getElementById(
                    "subscriptionRenewalDate"
                );

            const renewalInfo =
                document.getElementById(
                    "renewalInfo"
                );


            document
                .querySelectorAll(
                    ".plan-button"
                )
                .forEach(
                    function (button) {

                        button.classList.remove(
                            "current"
                        );

                        button.disabled =
                            false;

                    }
                );


            // =========================
            // FREE / NO SUBSCRIPTION
            // =========================

            if (
                !subscription ||
                subscription.plan ===
                    "Free" ||
                subscription.status ===
                    "Expired"
            ) {

                currentPlanName.textContent =
                    "Free Plan";


                currentPlanDescription.textContent =
                    "You are currently using the free Event Box plan.";


                subscriptionStatus.textContent =
                    "Active";


                startDate.textContent =
                    subscription?.startedAt
                        ? formatDate(
                            subscription.startedAt
                        )
                        : "—";


                renewalInfo.style.display =
                    "none";


                managementSection.style.display =
                    "none";


                const freeButton =
                    document.querySelector(
                        '[data-select-plan="Free"]'
                    );


                if (freeButton) {

                    freeButton.textContent =
                        "Current Plan";

                    freeButton.classList.add(
                        "current"
                    );

                    freeButton.disabled =
                        true;

                }


                return;

            }


            // =========================
            // PLUS
            // =========================

            currentPlanName.textContent =
                "Event Box Plus";


            currentPlanDescription.textContent =
                subscription.status ===
                "Cancelled"
                    ? "Your subscription will remain active until the end of the current term."
                    : subscription.status === "Pending" ? "Your payment has not been completed yet. Subscribe again to finish paying by card." : "Your Élora Plus membership is active.";


            subscriptionStatus.textContent =
                subscription.status ||
                "Active";


            startDate.textContent =
                formatDate(
                    subscription.startedAt
                );


            renewalInfo.style.display =
                "block";


            renewalDate.textContent =
                formatDate(
                    subscription.renewalDate ||
                    subscription.endDate
                );


            autoRenewToggle.checked =
                subscription.autoRenew ===
                true;


            managementSection.style.display =
                "block";


            const plusButton =
                document.querySelector(
                    '[data-select-plan="Plus"]'
                );


            if (plusButton && subscription.status === "Pending") {

                // Not paid yet: keep the button so the customer can finish paying.
                plusButton.textContent =
                    "Complete Payment";

            } else if (plusButton) {

                plusButton.textContent =
                    "Current Plan";

                plusButton.classList.add(
                    "current"
                );

                plusButton.disabled =
                    true;

            }

        }


        // =========================
        // PLAN SELECT
        // =========================

        document
            .querySelectorAll(
                "[data-select-plan]"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const plan =
                                button.dataset.selectPlan;


                            if (
                                plan ===
                                "Free"
                            ) {

                                return;

                            }


                            subscribeModal.classList.add(
                                "show"
                            );

                        }
                    );

                }
            );


        // =========================
        // CONTINUE SUBSCRIPTION
        // =========================

        document.getElementById(
            "continueSubscriptionBtn"
        ).addEventListener(
            "click",
            function () {

                try { activateSubscription(); } catch(error) { showToast(error.message); }


            }
        );


        // =========================
        // ACTIVATE
        // =========================

        async function activateSubscription() {
            const existing=getSubscription();if(existing&&existing.status==='Active'){showToast('Your membership is already active.');return;}
            showToast('Opening the secure payment page...');
            const res=await window.EventBoxPayments.startSubscriptionCheckout('plus');
            if(res.ok&&res.url){location.href=res.url;return;}
            subscribeModal.classList.remove('show');showToast(res.message||'The payment page could not be opened. Please try again.');
        }


        // =========================
        // AUTO RENEW
        // =========================

        autoRenewToggle.addEventListener(
            "change",
            function () {

                const subscription =
                    getSubscription();


                if (!subscription) {
                    return;
                }


                subscription.autoRenew =
                    autoRenewToggle.checked;


                subscription.updatedAt =
                    new Date()
                        .toISOString();


                saveSubscription(
                    subscription
                );


                showToast(
                    subscription.autoRenew
                        ? "Renewal preference saved. No automatic payment is scheduled."
                        : "Automatic renewal disabled."
                );

            }
        );


        // =========================
        // CANCEL
        // =========================

        document.getElementById(
            "cancelSubscriptionBtn"
        ).addEventListener(
            "click",
            function () {

                cancelModal.classList.add(
                    "show"
                );

            }
        );


        document.getElementById(
            "confirmCancellationBtn"
        ).addEventListener(
            "click",
            function () {

                const subscription =
                    getSubscription();


                if (!subscription) {
                    return;
                }


                /*
                    Cancellation does NOT immediately
                    remove access.

                    The customer keeps Plus until
                    endDate.
                */

                subscription.status = "Cancelled";


                subscription.autoRenew =
                    false;


                subscription.cancelledAt =
                    new Date()
                        .toISOString();


                subscription.updatedAt =
                    new Date()
                        .toISOString();


                saveSubscription(
                    subscription
                );


                cancelModal.classList.remove(
                    "show"
                );


                addNotification(
                    "Subscription Cancelled",
                    "Your subscription cancellation was saved. Recorded end date: " +
                    formatDate(
                        subscription.endDate
                    ) +
                    "."
                );


                renderSubscription();


                showToast(
                    "Subscription cancellation saved."
                );

            }
        );


        // =========================
        // MODAL CLOSE
        // =========================

        document.getElementById(
            "closeSubscribeModal"
        ).addEventListener(
            "click",
            function () {

                subscribeModal.classList.remove(
                    "show"
                );

            }
        );


        document.getElementById(
            "keepSubscriptionBtn"
        ).addEventListener(
            "click",
            function () {

                cancelModal.classList.remove(
                    "show"
                );

            }
        );


        [
            subscribeModal,
            cancelModal
        ].forEach(
            function (modal) {

                modal.addEventListener(
                    "click",
                    function (event) {

                        if (
                            event.target ===
                            modal
                        ) {

                            modal.classList.remove(
                                "show"
                            );

                        }

                    }
                );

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

                notifications = [];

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
                        "Subscription",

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

        renderSubscription();
        window.addEventListener("eventbox:data-changed", renderSubscription);
    }
);