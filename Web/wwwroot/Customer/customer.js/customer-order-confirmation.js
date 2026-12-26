const orderNumber =
    document.getElementById("orderNumber");

const customerName =
    document.getElementById("pageCustomerName");

const paymentMethod =
    document.getElementById("paymentMethod");

const deliveryCity =
    document.getElementById("deliveryCity");

const orderStatus =
    document.getElementById("orderStatus");

const confirmationItems =
    document.getElementById("confirmationItems");

const confirmationSubtotal =
    document.getElementById("confirmationSubtotal");

const confirmationDelivery =
    document.getElementById("confirmationDelivery");

const confirmationTotal =
    document.getElementById("confirmationTotal");

const deliveryAddress =
    document.getElementById("deliveryAddress");

const trackOrderBtn =
    document.getElementById("trackOrderBtn");


// Get Last Order
const requestedId = new URLSearchParams(location.search).get('id');
const ownedOrders = window.EventBoxCustomerRecords.orders();
let lastOrderId = null;
try { lastOrderId = JSON.parse(localStorage.getItem('lastOrder'))?.id; } catch (_) {}
const order = ownedOrders.find(item => String(item.id) === String(requestedId || lastOrderId));
const savedOrder = order ? JSON.stringify(order) : null;
if (order) {
    trackOrderBtn.href =
        "customer-order-tracking.html?id=" +
        encodeURIComponent(order.id);
    trackOrderBtn.hidden = false;

    // Basic Information
    orderNumber.textContent =
        order.orderNumber;

    customerName.textContent =
        order.delivery?.fullName ||
        order.customer?.fullName ||
        order.customerName ||
        [order.customer?.firstName, order.customer?.lastName].filter(Boolean).join(" ") ||
        "Name not provided";

    paymentMethod.textContent =
        order.paymentMethod;

    deliveryCity.textContent =
        order.delivery.city;

    orderStatus.textContent =
        order.status;


    // Prices
    confirmationSubtotal.textContent =
        Number(order.subtotal).toFixed(2) + " JOD";

    confirmationDelivery.textContent =
        Number(order.deliveryPrice).toFixed(2) + " JOD";

    confirmationTotal.textContent =
        Number(order.total).toFixed(2) + " JOD";


    // Address
    deliveryAddress.textContent =
        order.delivery.city +
        ", " +
        order.delivery.area +
        ", " +
        order.delivery.address;


    // Products
    confirmationItems.innerHTML = "";


    order.items.forEach(function (item) {

        const product =
            document.createElement("div");

        product.classList.add(
            "confirmation-item"
        );


        const thumbnail = document.createElement('div');
        thumbnail.className = 'confirmation-item-image';
        const rawImage = typeof item.image === 'string' ? item.image.trim() : '';
        // Older item snapshots may contain an img tag; current snapshots contain a URL.
        const legacyImage = rawImage.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
        const imagePath = legacyImage ? legacyImage[1] : rawImage;
        if (imagePath) {
            try {
                const resolved = new URL(imagePath, window.location.href);
                if (['http:', 'https:', 'blob:'].includes(resolved.protocol) || /^data:image\//i.test(imagePath)) {
                    const image = document.createElement('img');
                    image.src = imagePath;
                    image.alt = String(item.name || item.productName || 'Product');
                    image.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit';
                    image.addEventListener('error', () => { image.hidden = true; }, { once:true });
                    thumbnail.appendChild(image);
                }
            } catch (_) { /* Keep the existing empty thumbnail for an invalid image URL. */ }
        }
        const info = document.createElement('div');
        info.className = 'confirmation-item-info';
        const title = document.createElement('h3');
        title.textContent = item.name || item.productName || 'Product';
        const quantity = document.createElement('span');
        quantity.textContent = 'Quantity: ' + item.quantity;
        info.append(title);
        if (item.options?.packageId) {
            const label = document.createElement('small');
            label.className = 'confirmation-package-label';
            label.textContent = `${item.options.packageName || 'Ready Package'} · ${item.options.packagePart || 'Item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}${item.options.giftMessage ? ' · Gift message: ' + item.options.giftMessage : ''}`;
            info.append(label);
        }
        info.append(quantity);
        const price = document.createElement('strong');
        price.className = 'confirmation-item-price';
        price.textContent = (item.price * item.quantity).toFixed(2) + ' JOD';
        product.append(thumbnail, info, price);

        confirmationItems.appendChild(
            product
        );

    });

} else {

    // If page opened without an order
    document.querySelector(
        ".confirmation-message"
    ).textContent =
        "No recent order was found.";

    orderNumber.textContent =
        "-";

}

// Card payment result shown after returning from Stripe (the server already recorded the real status).
document.addEventListener("DOMContentLoaded", function () {
    let state = new URLSearchParams(location.search).get("payment");
    const card = document.querySelector(".confirmation-card");
    if (!state || !card) return;
    const orderId = new URLSearchParams(location.search).get("id") || "";
    const actual = window.EventBoxCustomerRecords?.orders().find(o=>String(o.id)===String(orderId));
    if(state==='success' && actual?.paymentStatus!=='Paid')state='pending';
    // An old link: the order was paid, changed to cash or closed after this address was made.
    if(state!=='success' && actual){
        if(actual.paymentStatus==='Paid')state='success';
        else if(actual.paymentMethod!=='Card'||['Cancelled','Rejected'].includes(actual.status))return;
    }
    const box = document.createElement("div");
    box.className = "payment-result payment-" + state;
    box.setAttribute("role", "status");
    const text = { pending: "Payment is awaiting confirmation. Your order is saved.", success: "Payment received. Thank you!", cancelled: "Payment was cancelled. Your order is saved and not paid yet.", failed: "The payment page could not be opened. Your order is saved and not paid yet." }[state];
    if (!text) return;
    if (state !== "success" && actual) {
        card.querySelector(".success-icon").hidden = true;
        card.querySelector(".section-label").textContent = "ORDER SAVED";
        card.querySelector("h1").textContent = "Complete Your Payment";
        card.querySelector(".confirmation-message").textContent = "Your order is saved. The shop starts preparing it after payment.";
    }
    box.innerHTML = '<i class="fa-solid ' + (state === "success" ? "fa-circle-check" : "fa-circle-exclamation") + '" aria-hidden="true"></i><span></span>';
    box.querySelector("span").textContent = text;
    if (state !== "success" && actual?.paymentMethod === "Card" && !["Cancelled","Rejected"].includes(actual.status) && orderId && window.EventBoxPayments) {
        const btn = document.createElement("button");
        btn.type = "button"; btn.className = "pay-again-btn"; btn.textContent = "Pay now";
        btn.addEventListener("click", async function () {
            btn.disabled = cash.disabled = true;
            const r = await window.EventBoxPayments.startOrderCheckout(orderId);
            if (r.ok && r.url) { location.href = r.url; return; }
            fail(r);
        });
        const cash = document.createElement("button");
        cash.type = "button"; cash.className = "pay-again-btn pay-cash-btn"; cash.textContent = "Pay on delivery instead";
        cash.addEventListener("click", async function () {
            btn.disabled = cash.disabled = true;
            const r = await window.EventBoxPayments.payOnDelivery(orderId);
            if (r.ok) { location.replace("customer-order-confirmation.html?id=" + encodeURIComponent(orderId)); return; }
            fail(r);
        });
        const fail = function (r) {
            box.querySelector("span").textContent = r.message || "The payment page could not be opened. Please try again.";
            btn.disabled = cash.disabled = false;
        };
        box.append(btn, cash);
    }
    card.prepend(box);
});

// Presentation controls keep the existing verified order/payment flow intact.
if (order) {
 document.getElementById('deliveryPreview').textContent = [order.delivery?.city, order.delivery?.area].filter(Boolean).join(', ');
 document.getElementById('copyOrderNumber').addEventListener('click', async function () {
 const feedback=document.getElementById('copyOrderFeedback');
 try { await navigator.clipboard.writeText(String(order.orderNumber)); feedback.textContent='Copied'; }
 catch (_) { feedback.textContent='Select the order number to copy it.'; }
 });
} else {
 document.querySelector('.section-label').textContent='Order details';
 document.querySelector('.confirmation-card h1').textContent='Order not found';
 document.querySelector('.success-icon').hidden=true;
 document.querySelector('.confirmation-purchase').hidden=true;
 document.querySelector('.delivery-info').hidden=true;
 document.querySelector('.order-info-grid').hidden=true;
 document.getElementById('copyOrderNumber').hidden=true;
}
