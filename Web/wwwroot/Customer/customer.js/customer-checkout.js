
/* ==========================================
   EVENT BOX - CUSTOMER CHECKOUT
   Frontend Demo
========================================== */

document.addEventListener("DOMContentLoaded", async function () {

    const form = document.getElementById("checkoutForm");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    const checkoutItems = document.getElementById("checkoutItems");
    const subtotalElement = document.getElementById("checkoutSubtotal");
    const deliveryElement = document.getElementById("checkoutDelivery");
    const totalElement = document.getElementById("checkoutTotal");

    const deliveryFee = 3;
    let placingOrder = false;
    const checkoutCustomer = window.EventBoxAuth?.current();
    if (!window.EventBoxAuth?.customerLoggedIn()) { window.location.href = 'customer-login.html'; return; }
    function checkoutCart() { return window.EloraCommerce?.snapshot?.items || EventBoxAuth.getCart(checkoutCustomer.id); }

    if (!form || !placeOrderBtn || !checkoutItems) {
        console.error("Checkout HTML elements are missing.");
        return;
    }

    // Use the same server-priced snapshot and fee as Cart before enabling checkout.
    if (window.EloraCommerce) {
        form.addEventListener('submit', event => event.preventDefault());
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Loading cart…';
        const snapshot = await window.EloraCommerce.ready;
        if (!snapshot) {
            checkoutItems.textContent = 'Your cart could not be loaded. Return to Cart or refresh the page.';
            placeOrderBtn.textContent = 'Place Order';
            return;
        }
        placeOrderBtn.textContent = 'Place Order';
    }
    const feedback = document.createElement('p');
    feedback.id = 'checkoutFeedback';
    feedback.className = 'checkout-feedback';
    feedback.setAttribute('role', 'alert');
    feedback.hidden = true;
    placeOrderBtn.before(feedback);
    form.addEventListener('input', event => {
        event.target.removeAttribute('aria-invalid');
        feedback.hidden = true;
    });
    // Populate only empty fields from the authenticated customer's existing profile.
    for (const [id, value] of Object.entries({fullName: checkoutCustomer.fullName || checkoutCustomer.name, phone: checkoutCustomer.phone || checkoutCustomer.phoneNumber, email: checkoutCustomer.email})) {
        const input = document.getElementById(id);
        if (input && !input.value && value) input.value = value;
    }
    function updatePaymentDetails() {
        form.querySelectorAll('.payment-option').forEach(option => {
            const input = option.querySelector('input');
            const note = option.querySelector('span');
            if (note) note.hidden = !input.checked && !input.disabled;
        });
    }
    form.querySelectorAll('input[name="paymentMethod"]').forEach(input => input.addEventListener('change', updatePaymentDetails));
    updatePaymentDetails();

    // Use our custom validation so the button can
    // display clear messages for missing fields.
    form.noValidate = true;

    /* ======================================
       HELPERS
    ====================================== */

    function readArray(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function getValue(id) {
        const element = document.getElementById(id);
        return element ? element.value.trim() : "";
    }

    function showError(message, field = null) {
        const feedback = document.getElementById('checkoutFeedback');
        feedback.textContent = message;
        feedback.hidden = false;
        form.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
        if (field) field.setAttribute('aria-invalid', 'true');

        if (field) {
            field.focus();
            field.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }

    function safePrice(value) {
        const price = Number(value);
        return Number.isFinite(price) && price > 0 ? price : 0;
    }

    function safeQuantity(value) {
        const quantity = Math.floor(Number(value));
        return Number.isFinite(quantity) && quantity > 0
            ? quantity
            : 1;
    }

    function calculateTotals(cart) {
        const snapshot = window.EloraCommerce?.snapshot;
        if (snapshot) return { subtotal: Number(snapshot.subtotal), delivery: Number(snapshot.delivery), total: Number(snapshot.total) };
        let subtotal = 0;

        cart.forEach(item => {
            subtotal +=
                safePrice(item.price) *
                safeQuantity(item.quantity);
        });

        const delivery = cart.length ? deliveryFee : 0;

        return {
            subtotal,
            delivery,
            total: subtotal + delivery
        };
    }

    /* ======================================
       PRODUCT IMAGE
    ====================================== */

    function getImageUrl(value) {
        if (typeof value !== "string") return "";

        const match = value.match(
            /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i
        );

        return match ? match[1] : value;
    }

    /* ======================================
       RENDER ORDER SUMMARY
    ====================================== */

    function renderOrderSummary() {

        const cart = checkoutCart();

        checkoutItems.innerHTML = "";

        placeOrderBtn.disabled = cart.length === 0 || cart.some(item => item.available === false || (item.stock != null && Number(item.quantity) > Number(item.stock)));
        if (cart.some(item => item.available === false || (item.stock != null && Number(item.quantity) > Number(item.stock)))) showError("Review unavailable items or quantities in Cart before checkout.");

        if (cart.length === 0) {
            checkoutItems.textContent = "Your cart is empty.";
        }

        cart.forEach(item => {

            const itemBox = document.createElement("div");
            itemBox.className = "checkout-item";

            const imageBox = document.createElement("div");
            imageBox.className = "checkout-item-image";

            const imageUrl = getImageUrl(item.image);

            if (imageUrl) {
                const img = document.createElement("img");

                img.src = imageUrl;
                img.alt = String(item.name || "Product");

                img.style.width = "100%";
                img.style.height = "100%";
                img.style.objectFit = "cover";

                imageBox.appendChild(img);
            }

            const info = document.createElement("div");
            info.className = "checkout-item-info";

            const title = document.createElement("h3");
            title.textContent = item.name || "Product";

            const quantity = document.createElement("span");
            quantity.textContent =
                "Quantity: " + safeQuantity(item.quantity);

            info.append(title);
            if (item.options?.packageId) {
                const packageLabel = document.createElement('small');
                packageLabel.className = 'checkout-package-label';
                packageLabel.textContent = `${item.options.packageName || 'Ready Package'} · ${item.options.packagePart || 'Item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}${item.options.giftMessage ? ' · Gift message: ' + item.options.giftMessage : ''}`;
                info.append(packageLabel);
            }
            info.append(quantity);

            const price = document.createElement("strong");
            price.className = "checkout-item-price";

            const itemTotal =
                safePrice(item.price) *
                safeQuantity(item.quantity);

            price.textContent = itemTotal.toFixed(2) + " JOD";

            itemBox.append(imageBox, info, price);
            checkoutItems.appendChild(itemBox);
        });

        const totals = calculateTotals(cart);

        if (subtotalElement) {
            subtotalElement.textContent =
                totals.subtotal.toFixed(2) + " JOD";
        }

        if (deliveryElement) {
            deliveryElement.textContent =
                totals.delivery.toFixed(2) + " JOD";
        }

        if (totalElement) {
            totalElement.textContent =
                totals.total.toFixed(2) + " JOD";
        }
    }

    /* ======================================
       PLACE ORDER BUTTON
    ====================================== */

    placeOrderBtn.addEventListener("click", function (event) {

        event.preventDefault();

        // Submit using our own validation
        form.requestSubmit();
    });

    /* ======================================
       CHECKOUT SUBMISSION
    ====================================== */

    form.addEventListener("submit", async function (event) {

        event.preventDefault();
        if (placingOrder) return;
        feedback.hidden = true;
        const active = EventBoxAuth.current();
        if (!EventBoxAuth.customerLoggedIn() || String(active?.id) !== String(checkoutCustomer.id)) { showError('Your account session changed. Reload checkout before placing an order.'); return; }
        const cart = checkoutCart();

        if (cart.length === 0) {
            showError("Your cart is empty.");
            return;
        }

        if (cart.some(item => item.available === false || (item.stock != null && Number(item.quantity) > Number(item.stock)))) { showError("Review unavailable items or quantities in Cart before checkout."); return; }
        const requiredFields = [
            ["fullName", "Full Name"],
            ["phone", "Phone Number"],
            ["email", "Email Address"],
            ["city", "City"],
            ["area", "Area"],
            ["address", "Full Address"]
        ];

        for (const [id, label] of requiredFields) {

            const field = document.getElementById(id);

            if (!field || !field.value.trim()) {
                showError(
                    "Please complete: " + label,
                    field
                );
                return;
            }
        }

        /* EMAIL VALIDATION */

        const email = getValue("email");

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            showError(
                "Please enter a valid email address.",
                document.getElementById("email")
            );
            return;
        }

        /* PHONE VALIDATION */

        const phone = getValue("phone");

        const phonePattern = /^[+\d\s()\-]{7,20}$/;

        if (!phonePattern.test(phone)) {
            showError(
                "Please enter a valid phone number.",
                document.getElementById("phone")
            );
            return;
        }

        /* PAYMENT VALIDATION */

        const paymentMethod = form.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!paymentMethod) {
            showError("Please select a payment method.");
            return;
        }

        if (paymentMethod.value === "Card" && !cardPaymentEnabled) {
            showError(
                "Card payment is not available yet. " +
                "Please select Cash on Delivery."
            );
            return;
        }

        /* ==================================
           CREATE ORDER
        ================================== */

        const totals = calculateTotals(cart);

        const orderId = "EV-" + Date.now();

        const order = {
            id: orderId,
            orderNumber: orderId,

            customer: {
                fullName: getValue("fullName"),
                phone: phone,
                email: email
            },

            delivery: {
                city: getValue("city"),
                area: getValue("area"),
                address: getValue("address"),
                notes: getValue("deliveryNotes")
            },

            paymentMethod: paymentMethod.value,

            items: cart.map(item => ({
    ...item,
    image:
        typeof item.image === "string" &&
        item.image.startsWith("data:")
            ? ""
            : item.image
})),

            subtotal: totals.subtotal,
            deliveryPrice: totals.delivery,
            total: totals.total,

            status: "Pending",

            createdAt: new Date().toISOString()
        };

        placingOrder = true;
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = "Processing…";
        let result;
        try {
            const signature=JSON.stringify(cart);let intent;try{intent=JSON.parse(sessionStorage.getItem('eb.checkoutIntent.v1'));}catch(_){}if(!intent||intent.customerId!==checkoutCustomer.id||intent.signature!==signature){intent={customerId:checkoutCustomer.id,signature,id:EventBoxAuth.id('checkout')};sessionStorage.setItem('eb.checkoutIntent.v1',JSON.stringify(intent));}
            result = await EventBoxTransactions.placeOrder({requestId:intent.id,
                items: order.items,
                delivery: { ...order.delivery, fullName: order.customer.fullName, phone, email },
                paymentMethod: order.paymentMethod,
                subtotal: order.subtotal, deliveryPrice: order.deliveryPrice, total: order.total
            });
        } catch (error) {
            placingOrder = false;
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = "Place Order";
            showError('Could not save the order. Your cart has not been intentionally cleared. Please reload and check My Orders before retrying.');
            return;
        }
        if (!result?.ok) {
            placingOrder = false;
            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = "Place Order";
            // Show the current prices and stock, so the customer sees what changed and can order again.
            try { await window.EloraCommerce.refresh(); renderOrderSummary(); } catch (_) {}
            showError(result?.message || 'Could not save the order. Please try again.');
            return;
        }
        // The backend confirmed this intent. A later, identical purchase needs a new key;
        // failed/unknown responses retain the key so retries still resolve to the same order.
        try { sessionStorage.removeItem('eb.checkoutIntent.v1'); } catch (_) {}
        // A confirmation-page convenience pointer; failure here must not create another order.
        try { localStorage.setItem('lastOrder', JSON.stringify(result.order)); } catch (_) {}
        if ((result.order.paymentMethod || order.paymentMethod) === "Card") {
            // The order is saved as unpaid; the customer pays on Stripe's secure page.
            const pay = await window.EventBoxPayments.startOrderCheckout(result.order.id);
            if (pay.ok && pay.url) { window.location.href = pay.url; return; }
            window.location.href = 'customer-order-confirmation.html?id=' + encodeURIComponent(result.order.id) + '&payment=failed';
            return;
        }
        window.location.href = 'customer-order-confirmation.html?id=' + encodeURIComponent(result.order.id);
    });

    /* ======================================
       CARD PAYMENT AVAILABILITY
    ====================================== */
    let cardPaymentEnabled = false;
    window.EventBoxPayments.config().then(function (config) {
        cardPaymentEnabled = !!config.cardEnabled;
        const cardInput = form.querySelector('input[name="paymentMethod"][value="Card"]');
        const note = cardInput && cardInput.closest("label") && cardInput.closest("label").querySelector("span");
        if (note) {
            const inUsd = config.currency && config.currency !== "JOD";
            const total = calculateTotals(checkoutCart()).total;
            note.textContent = !cardPaymentEnabled ? "Card payment is not available yet."
                : inUsd ? `Pay securely by card on Stripe's page. Charged in ${config.currency}: ${total} JOD ≈ ${(total * Number(config.jodRate || 1)).toFixed(2)} ${config.currency} (1 JOD = ${config.jodRate} ${config.currency}).`
                : "Pay securely by card on Stripe's payment page.";
        }
        if (cardInput) cardInput.disabled = !cardPaymentEnabled;
        updatePaymentDetails();
    }).catch(function () {
        const cardInput = form.querySelector('input[name="paymentMethod"][value="Card"]');
        if (cardInput) {
            cardInput.disabled = true;
            const note = cardInput.closest("label").querySelector("span");
            if (note) note.textContent = "Card payment could not be loaded. Please try again later.";
        }
        updatePaymentDetails();
    });

    /* ======================================
       START
    ====================================== */

    renderOrderSummary();

});



// Keep checkout labels deterministic in RTL, including async Stripe and validation text.
(function () {
    if (localStorage.getItem('eb-lang') !== 'ar') return;
    document.addEventListener('DOMContentLoaded', () => {
        const main = document.querySelector('.checkout-page');
        main.dir = 'rtl'; main.lang = 'ar'; main.setAttribute('translate', 'no');
        const words = {'The product price changed. Review your cart before ordering.':'تغيّر سعر أحد المنتجات. راجع الإجمالي الجديد ثم أكّد الطلب.','Loading cart…':'جارٍ تحميل السلة…','Review unavailable items or quantities in Cart before checkout.':'راجع المنتجات غير المتاحة أو الكميات في السلة قبل إتمام الطلب.','Your cart could not be loaded. Return to Cart or refresh the page.':'تعذر تحميل السلة. عد إلى السلة أو أعد تحميل الصفحة.','Checkout':'إتمام الطلب','Review your details and place your order.':'راجع معلوماتك وأكمل طلبك.','Contact Information':'معلومات التواصل','Full Name':'الاسم الكامل','Phone Number':'رقم الهاتف','Email Address':'البريد الإلكتروني','Delivery Information':'معلومات التوصيل','City':'المدينة','Area':'المنطقة','Full Address':'العنوان الكامل','Delivery Notes':'ملاحظات التوصيل','(Optional)':'(اختياري)','Select City':'اختر المدينة','Amman':'عمّان','Irbid':'إربد','Zarqa':'الزرقاء','Other':'أخرى','Payment Method':'طريقة الدفع','Cash on Delivery':'الدفع عند الاستلام','Pay when your order arrives.':'ادفع عند استلام طلبك.','Card Payment (Stripe)':'الدفع بالبطاقة (Stripe)','Order Summary':'ملخص الطلب','Subtotal':'المجموع الفرعي','Delivery':'رسوم التوصيل','Total':'الإجمالي','Place Order':'تأكيد الطلب','Processing…':'جارٍ المعالجة…','← Back to Cart':'العودة إلى السلة →','Your cart is empty.':'سلتك فارغة.','Please enter a valid email address.':'يرجى إدخال بريد إلكتروني صحيح.','Please enter a valid phone number.':'يرجى إدخال رقم هاتف صحيح.','Please select a payment method.':'يرجى اختيار طريقة الدفع.','Card payment is not available yet.':'الدفع بالبطاقة غير متاح حالياً.','Pay securely by card on Stripe\'s payment page.':'ادفع بأمان على صفحة Stripe.','Enter your full name':'أدخل اسمك الكامل','Enter your area':'أدخل المنطقة','Street, building number...':'الشارع ورقم المبنى...','Any additional delivery instructions...':'أي تعليمات إضافية للتوصيل...'};
        function translate() {
            const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) {
                const node = walker.currentNode;
                if (node.parentElement.closest('script,textarea,.checkout-item-info h3')) continue;
                const value = node.nodeValue.trim(); let text = words[value];
                if (!text && value.startsWith('Insufficient stock for ')) text = 'الكمية المتوفرة لا تكفي: ' + value.slice(23);
                if (!text && value.startsWith('Quantity: ')) text = 'الكمية: ' + value.slice(10);
                if (!text && value.startsWith('Please complete: ')) text = 'يرجى إكمال: ' + (words[value.slice(17)] || value.slice(17));
                if (!text && value.startsWith("Pay securely by card on Stripe's page. Charged in ")) text = value.replace("Pay securely by card on Stripe's page. Charged in ", 'ادفع بأمان عبر Stripe. المبلغ بعملة ').replace('(1 JOD =', '(1 دينار =');
                if (text && text !== value) node.nodeValue = node.nodeValue.replace(value, text);
            }
            main.querySelectorAll('[placeholder]').forEach(el => {const value=el.getAttribute('placeholder');if(words[value])el.setAttribute('placeholder',words[value]);});
        }
        translate(); new MutationObserver(translate).observe(main, {childList:true,characterData:true,subtree:true});
    });
})();
