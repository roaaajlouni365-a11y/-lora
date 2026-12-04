
/* ==========================================
   EVENT BOX - CUSTOMER CHECKOUT
   Frontend Demo
========================================== */

document.addEventListener("DOMContentLoaded", function () {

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
    function checkoutCart() { return EventBoxAuth.getCart(checkoutCustomer.id); }

    if (!form || !placeOrderBtn || !checkoutItems) {
        console.error("Checkout HTML elements are missing.");
        return;
    }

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
        alert(message);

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

        placeOrderBtn.disabled = cart.length === 0;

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
                packageLabel.textContent = `${item.options.packageName || 'Ready Package'} · ${item.options.packagePart || 'Item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}`;
                info.append(packageLabel);
            }
            info.append(quantity);

            const price = document.createElement("strong");
            price.className = "checkout-item-price";

            const itemTotal =
                safePrice(item.price) *
                safeQuantity(item.quantity);

            price.textContent = itemTotal + " JD";

            itemBox.append(imageBox, info, price);
            checkoutItems.appendChild(itemBox);
        });

        const totals = calculateTotals(cart);

        if (subtotalElement) {
            subtotalElement.textContent =
                totals.subtotal + " JD";
        }

        if (deliveryElement) {
            deliveryElement.textContent =
                totals.delivery + " JD";
        }

        if (totalElement) {
            totalElement.textContent =
                totals.total + " JD";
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
        const active = EventBoxAuth.current();
        if (!EventBoxAuth.customerLoggedIn() || String(active?.id) !== String(checkoutCustomer.id)) { showError('Your account session changed. Reload checkout before placing an order.'); return; }
        const cart = checkoutCart();

        if (cart.length === 0) {
            showError("Your cart is empty.");
            return;
        }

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
            showError('Could not save the order. Your cart has not been intentionally cleared. Please reload and check My Orders before retrying.');
            return;
        }
        if (!result?.ok) {
            placingOrder = false;
            placeOrderBtn.disabled = false;
            showError(result?.message || 'Could not save the order. Please try again.');
            return;
        }
        // A confirmation-page convenience pointer; failure here must not create another order.
        try { localStorage.setItem('lastOrder', JSON.stringify(result.order)); } catch (_) {}
        if (order.paymentMethod === "Card") {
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
                : inUsd ? `Pay securely by card on Stripe's page. Charged in ${config.currency}: ${total} JD ≈ ${(total * Number(config.jodRate || 1)).toFixed(2)} ${config.currency} (1 JD = ${config.jodRate} ${config.currency}).`
                : "Pay securely by card on Stripe's payment page.";
        }
        if (cardInput) cardInput.disabled = !cardPaymentEnabled;
    });

    /* ======================================
       START
    ====================================== */

    renderOrderSummary();

});



