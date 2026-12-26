document.addEventListener(
    "DOMContentLoaded",
    function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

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


        const methodsGrid =
            document.getElementById(
                "methodsGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const paymentModal =
            document.getElementById(
                "paymentModal"
            );

        const deleteModal =
            document.getElementById(
                "deleteModal"
            );

        const paymentForm =
            document.getElementById(
                "paymentForm"
            );


        const cardholderName =
            document.getElementById(
                "cardholderName"
            );

        const cardNumber =
            document.getElementById(
                "cardNumber"
            );

        const expiryDate =
            document.getElementById(
                "expiryDate"
            );

        const cvv =
            document.getElementById(
                "cvv"
            );

        const makeDefault =
            document.getElementById(
                "makeDefault"
            );


        let deletingId = null;


        // =========================
        // SOURCE
        // =========================

        const params =
            new URLSearchParams(
                window.location.search
            );


        const source =
            params.get("source");


        const pendingSubscription =
            localStorage.getItem(
                "pendingSubscriptionPlan"
            );


        if (
            source === "subscription" ||
            pendingSubscription
        ) {

            document.getElementById(
                "subscriptionMessage"
            ).style.display =
                "flex";

        }


        // =========================
        // STORAGE
        // =========================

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


        function savePaymentMethods(
            methods
        ) {

            localStorage.setItem(
                "paymentMethods",
                JSON.stringify(
                    methods
                )
            );

        }


        function belongsToCustomer(record) { return EventBoxCustomerRecords.owns(record, currentCustomer); }


        // =========================
        // CARD BRAND
        // =========================

        function detectBrand(number) {

            const clean =
                number.replace(
                    /\D/g,
                    ""
                );


            if (
                /^4/.test(
                    clean
                )
            ) {

                return "Visa";

            }


            if (
                /^5[1-5]/.test(
                    clean
                ) ||
                /^2(2[2-9]|[3-6][0-9]|7[01])/.test(
                    clean
                )
            ) {

                return "Mastercard";

            }


            if (
                /^3[47]/.test(
                    clean
                )
            ) {

                return "American Express";

            }


            return "Card";

        }


        // =========================
        // FORMAT INPUT
        // =========================

        cardNumber.addEventListener(
            "input",
            function () {

                let value =
                    cardNumber.value
                        .replace(
                            /\D/g,
                            ""
                        )
                        .slice(
                            0,
                            16
                        );


                value =
                    value.replace(
                        /(.{4})/g,
                        "$1 "
                    ).trim();


                cardNumber.value =
                    value;

            }
        );


        function normalizeExpiry(value) {
            return String(value).trim()
                .replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x0660))
                .replace(/[\u06f0-\u06f9]/g, c => String(c.charCodeAt(0) - 0x06f0))
                .replace(/／/g, '/');
        }
        function parseExpiry(value) {
            const normalized = normalizeExpiry(value);
            const match = /^(\d{2})\s*\/\s*(\d{2}|\d{4})$/.exec(normalized);
            if (!match) return null;
            const month = Number(match[1]);
            const year = match[2].length === 4 ? Number(match[2]) : 2000 + Number(match[2]);
            if (month < 1 || month > 12 || year < 2000 || year > 2099) return null;
            return { month, year, display: match[1] + '/' + String(year).slice(-2) };
        }
        expiryDate.addEventListener('input', function () {
            const value = normalizeExpiry(expiryDate.value);
            if (/^\d{3,4}$/.test(value)) expiryDate.value = value.slice(0,2) + '/' + value.slice(2);
            else if (/^\d{6}$/.test(value)) expiryDate.value = value.slice(0,2) + '/' + value.slice(-2);
            else expiryDate.value = value;
        });

        cvv.addEventListener(
            "input",
            function () {

                cvv.value =
                    cvv.value
                        .replace(
                            /\D/g,
                            ""
                        )
                        .slice(
                            0,
                            4
                        );

            }
        );


        // =========================
        // VALIDATION
        // =========================

        function clearErrors() {

            document.getElementById(
                "cardholderError"
            ).textContent = "";


            document.getElementById(
                "cardNumberError"
            ).textContent = "";


            document.getElementById(
                "expiryError"
            ).textContent = "";


            document.getElementById(
                "cvvError"
            ).textContent = "";

        }


        function validateExpiry(value) {
            const parsed = parseExpiry(value);
            if (!parsed) return false;
            const today = new Date();
            return parsed.year > today.getFullYear() || (parsed.year === today.getFullYear() && parsed.month >= today.getMonth()+1);
        }

        // =========================
        // MODAL
        // =========================

        function openPaymentModal() {
            savingPaymentMethod = false;

            paymentForm.reset();

            clearErrors();

            paymentModal.classList.add(
                "show"
            );

        }


        function closePaymentModal() {

            paymentModal.classList.remove(
                "show"
            );

        }


        document.getElementById(
            "addPaymentBtn"
        ).addEventListener(
            "click",
            openPaymentModal
        );


        document.getElementById(
            "emptyAddPaymentBtn"
        ).addEventListener(
            "click",
            openPaymentModal
        );


        document.getElementById(
            "closePaymentModal"
        ).addEventListener(
            "click",
            closePaymentModal
        );


        document.getElementById(
            "cancelPaymentBtn"
        ).addEventListener(
            "click",
            closePaymentModal
        );


        // =========================
        // ADD PAYMENT METHOD
        // =========================

        let savingPaymentMethod=false;
        paymentForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                if(savingPaymentMethod)return;
                const activeCustomer = window.EventBoxAuth?.current();
                if (window.EventBoxAuth && (!activeCustomer || activeCustomer.role !== 'Customer' || String(activeCustomer.id) !== String(currentCustomer.id))) {
                    document.getElementById('cardholderError').textContent = 'Your account session changed. Reopen this section from your current account before saving.';
                    return;
                }
                clearErrors();


                const holder =
                    cardholderName.value
                        .trim();


                const cleanNumber =
                    cardNumber.value
                        .replace(
                            /\D/g,
                            ""
                        );


                const expiry =
                    normalizeExpiry(expiryDate.value);


                const securityCode =
                    cvv.value.trim();


                let valid =
                    true;


                if (
                    holder.length < 2
                ) {

                    document.getElementById(
                        "cardholderError"
                    ).textContent =
                        "Please enter the cardholder name.";


                    valid = false;

                }


                if (
                    cleanNumber.length < 13 ||
                    cleanNumber.length > 16
                ) {

                    document.getElementById(
                        "cardNumberError"
                    ).textContent =
                        "Please enter a valid card number.";


                    valid = false;

                }


                if (
                    !validateExpiry(
                        expiry
                    )
                ) {

                    document.getElementById(
                        "expiryError"
                    ).textContent =
                        (parseExpiry(expiry) ? 'This card expiry is in the past. Enter MM/YY.' : 'Enter a valid expiry in MM/YY format (month 01–12), for example 12/28.');


                    valid = false;

                }


                if (
                    !/^\d{3,4}$/.test(securityCode)
                ) {

                    document.getElementById(
                        "cvvError"
                    ).textContent =
                        "Please enter a valid CVV.";


                    valid = false;

                }


                if (!valid) {
                    return;
                }


                let methods =
                    getPaymentMethods();


                const myMethods =
                    methods.filter(
                        belongsToCustomer
                    );


                /*
                    If this is the first card,
                    make it default automatically.
                */

                const shouldBeDefault =
                    myMethods.length === 0 ||
                    makeDefault.checked;


                if (
                    shouldBeDefault
                ) {

                    methods =
                        methods.map(
                            function (method) {

                                if (
                                    belongsToCustomer(
                                        method
                                    )
                                ) {

                                    return {
                                        ...method,
                                        isDefault:
                                            false
                                    };

                                }


                                return method;

                            }
                        );

                }


                /*
                    IMPORTANT:
                    We do NOT save:
                    - full card number
                    - CVV

                    Only display-safe prototype data.
                */

                const paymentMethod = {

                    id:
                        "PM-" +
                        Date.now(),

                    customerId:
                        currentCustomer.id,

                    customerEmail:
                        currentCustomer.email,

                    cardholderName:
                        holder,

                    brand:
                        detectBrand(
                            cleanNumber
                        ),

                    last4:
                        cleanNumber.slice(
                            -4
                        ),

                    expiry:
                        parseExpiry(expiry).display,

                    isDefault:
                        shouldBeDefault,

                    createdAt:
                        new Date()
                            .toISOString()

                };


                methods.push(
                    paymentMethod
                );


                savingPaymentMethod=true;
                try { savePaymentMethods(methods); }
                catch(error){savingPaymentMethod=false;document.getElementById('cardholderError').textContent='Unable to save. Browser storage may be full. Your entries have been kept.';return;}



                /*
                    Clear sensitive form values
                    immediately after use.
                */

                cardNumber.value =
                    "";

                cvv.value =
                    "";


                closePaymentModal();


                renderPaymentMethods();


                try {
                    addNotification('Payment Method Added', paymentMethod.brand + ' ending in ' + paymentMethod.last4 + ' was added to your account.');
                } catch (error) {
                    // The method was already saved; an optional notification must not report save failure.
                    showToast('Payment method saved. The local notification could not be saved.');
                    return;
                }


                if (
                    pendingSubscription
                ) {

                    showToast(
                        "Payment method added. You can now continue your subscription."
                    );

                } else {

                    showToast(
                        "Payment method added."
                    );

                }

            }
        );


        // =========================
        // RENDER
        // =========================

        function renderPaymentMethods() {

            const methods =
                getPaymentMethods();


            const myMethods =
                methods.filter(
                    belongsToCustomer
                );


            methodsGrid.innerHTML =
                "";


            document.getElementById(
                "methodsSummary"
            ).textContent =
                myMethods.length === 1
                    ? "1 payment method"
                    : myMethods.length +
                      " payment methods";


            if (
                myMethods.length === 0
            ) {

                methodsGrid.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                return;

            }


            methodsGrid.style.display =
                "grid";

            emptyState.style.display =
                "none";


            myMethods.forEach(
                function (method) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "payment-card";


                    if (
                        method.isDefault
                    ) {

                        card.classList.add(
                            "default"
                        );

                    }


                    card.innerHTML = `
                        <div class="card-top">

                            <span class="card-brand">
                                ${safeHtml(method.brand || "Card")}
                            </span>

                            ${
                                method.isDefault
                                    ? `
                                        <span class="default-badge">
                                            DEFAULT
                                        </span>
                                    `
                                    : ""
                            }

                        </div>


                        <div class="card-number">
                            •••• •••• •••• ${safeHtml(method.last4)}
                        </div>


                        <div class="card-details">

                            <div>

                                <span>
                                    Cardholder
                                </span>

                                <strong>
                                    ${safeHtml(method.cardholderName)}
                                </strong>

                            </div>


                            <div>

                                <span>
                                    Expires
                                </span>

                                <strong>
                                    ${method.expiry}
                                </strong>

                            </div>

                        </div>


                        <div class="card-actions">

                            ${
                                !method.isDefault
                                    ? `
                                        <button
                                            type="button"
                                            class="card-action-btn"
                                            data-default="${method.id}"
                                        >
                                            Make Default
                                        </button>
                                    `
                                    : ""
                            }

                            <button
                                type="button"
                                class="card-action-btn remove-btn"
                                data-delete="${method.id}"
                            >
                                Remove
                            </button>

                        </div>
                    `;


                    methodsGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // CARD ACTIONS
        // =========================

        methodsGrid.addEventListener(
            "click",
            function (event) {

                const defaultBtn =
                    event.target.closest(
                        "[data-default]"
                    );


                const deleteBtn =
                    event.target.closest(
                        "[data-delete]"
                    );


                if (defaultBtn) {

                    const id =
                        defaultBtn.dataset.default;


                    const methods =
                        getPaymentMethods()
                            .map(
                                function (method) {

                                    if (
                                        belongsToCustomer(
                                            method
                                        )
                                    ) {

                                        method.isDefault =
                                            String(
                                                method.id
                                            ) ===
                                            String(
                                                id
                                            );

                                    }


                                    return method;

                                }
                            );


                    savePaymentMethods(
                        methods
                    );


                    renderPaymentMethods();


                    showToast(
                        "Default payment method updated."
                    );


                    return;

                }


                if (deleteBtn) {

                    deletingId =
                        deleteBtn.dataset.delete;


                    deleteModal.classList.add(
                        "show"
                    );

                }

            }
        );


        // =========================
        // DELETE
        // =========================

        document.getElementById(
            "confirmDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                if (!deletingId) {
                    return;
                }


                let methods =
                    getPaymentMethods();


                const deletingMethod =
                    methods.find(
                        method =>
                            String(
                                method.id
                            ) ===
                            String(
                                deletingId
                            )
                    );


                const wasDefault =
                    deletingMethod &&
                    deletingMethod.isDefault ===
                        true;


                methods =
                    methods.filter(
                        method =>
                            String(
                                method.id
                            ) !==
                            String(
                                deletingId
                            )
                    );


                /*
                    If default card was removed,
                    make another customer card default.
                */

                if (wasDefault) {

                    const replacementIndex =
                        methods.findIndex(
                            belongsToCustomer
                        );


                    if (
                        replacementIndex !== -1
                    ) {

                        methods[
                            replacementIndex
                        ].isDefault =
                            true;

                    }

                }


                savePaymentMethods(
                    methods
                );


                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );


                renderPaymentMethods();


                showToast(
                    "Payment method removed."
                );

            }
        );


        document.getElementById(
            "cancelDeleteBtn"
        ).addEventListener(
            "click",
            function () {

                deletingId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


        // =========================
        // MODAL BACKDROP
        // =========================

        paymentModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    paymentModal
                ) {

                    closePaymentModal();

                }

            }
        );


        deleteModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    deleteModal
                ) {

                    deletingId =
                        null;


                    deleteModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // NOTIFICATIONS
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
                    2400
                );

        }


        // =========================
        // INITIAL
        // =========================

        renderPaymentMethods();

    }
);