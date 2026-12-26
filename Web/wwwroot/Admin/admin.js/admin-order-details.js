
/* ==========================================
   EVENT BOX - ADMIN ORDER DETAILS
   FRONTEND DEMO - FIXED VERSION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const orderContent = document.getElementById("orderContent");
    const notFound = document.getElementById("notFound");
    const statusModal = document.getElementById("statusModal");
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    let currentOrder = null;

    /* ======================================
       HELPERS
    ====================================== */

    function $(id) {
        return document.getElementById(id);
    }

    function setText(id, value) {
        const element = $(id);
        if (element) element.textContent = String(value ?? "-");
    }

    function readOrders(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Error reading " + key, error);
            return [];
        }
    }

    function getOrders(){return EventBoxMarketplace.orders();}

    function getOrderId() {
        const params = new URLSearchParams(window.location.search);
        return params.get("id");
    }

    function sameOrderId(order, id) {
        return String(
            order.id ?? order.orderNumber ?? ""
        ) === String(id);
    }

    function findOrder(){const id=getOrderId(),matches=id?getOrders().filter(o=>String(o.id)===String(id)):[];return matches.length===1?matches[0]:null;}

    function formatMoney(value) {
        const number = Number(value);
        return "JOD " + (
            Number.isFinite(number) ? number : 0
        ).toFixed(2);
    }

    function formatDate(value) {
        if (!value) return "-";

        const raw = String(value);
        const date = new Date(
            raw.includes("T") ? raw : raw + "T00:00:00"
        );

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function calculateSubtotal(order) {
        if (order.subtotal !== undefined &&
            order.subtotal !== null) {
            return Number(order.subtotal) || 0;
        }

        if (!Array.isArray(order.items)) {
            return Number(order.total) || 0;
        }

        return order.items.reduce(function (total, item) {
            return total +
                (Number(item.price) || 0) *
                (Number(item.quantity) || 1);
        }, 0);
    }

    function getDeliveryFee(order) {
        return Number(
            order.deliveryFee ??
            order.deliveryPrice ??
            0
        ) || 0;
    }

    function calculateTotal(order) {
        if (order.total !== undefined &&
            order.total !== null) {
            return Number(order.total) || 0;
        }

        return calculateSubtotal(order) + getDeliveryFee(order);
    }

    function getItemCount(order) {
        if (!Array.isArray(order.items)) return 0;

        return order.items.reduce(function (total, item) {
            return total + (Number(item.quantity) || 1);
        }, 0);
    }

    function getStatusClass(status) {
        return "status-" +
            String(status || "Pending")
                .toLowerCase()
                .replace(/\s+/g, "-");
    }

    function getPaymentClass(status) {
        return "payment-" +
            String(status || "Pending")
                .toLowerCase()
                .replace(/\s+/g, "-");
    }

    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = String(value ?? "");
        return div.innerHTML;
    }

    function getCustomerById(id){const rows=EventBoxMarketplace.customers().filter(c=>String(c.id)===String(id));return rows.length===1?rows[0]:null;}

    /* ======================================
       RENDER CUSTOMER
    ====================================== */

    function renderCustomer(order) {
        const customer = getCustomerById(order.customerId);

        setText(
            "customerName",
            order.customerName ||
            order.customer?.fullName ||
            order.customer?.name ||
            customer?.name ||
            "-"
        );

        setText(
            "customerId",
            order.customerId ? "#" + order.customerId : "-"
        );

        setText(
            "customerPhone",
            order.phone ||
            order.customer?.phone ||
            customer?.phone ||
            "-"
        );

        setText(
            "customerEmail",
            order.customerEmail ||
            order.customer?.email ||
            customer?.email ||
            "-"
        );

        const link = $("customerDetailsLink");

        if (link) {
            link.href = order.customerId
                ? "admin-customer-details.html?id=" +
                  encodeURIComponent(order.customerId)
                : "admin-customers.html";
        }
    }

    /* ======================================
       RENDER PROVIDER
    ====================================== */

    function renderProvider(order) {
        setText(
            "providerName",
            order.providerName ||
            order.items?.[0]?.providerName ||
            "-"
        );

        setText(
            "providerId",
            order.providerId ? "#" + order.providerId : "-"
        );

        setText("providerItems", getItemCount(order));

        const link = $("providerDetailsLink");

        if (link) {
            link.href = order.providerId
                ? "admin-provider-details.html?id=" +
                  encodeURIComponent(order.providerId)
                : "admin-providers.html";
        }
    }

    /* ======================================
       RENDER ORDER ITEMS
    ====================================== */

    function renderItems(order) {
        const body = $("itemsTableBody");
        if (!body) return;

        body.innerHTML = "";

        const items = Array.isArray(order.items)
            ? order.items
            : [];

        if (items.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.textContent = "No products found for this order.";

            row.appendChild(cell);
            body.appendChild(row);
            return;
        }

        items.forEach(function (item) {
            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;
            const productId = item.productId ?? item.id;

            const row = document.createElement("tr");

            const productCell = document.createElement("td");
            const productWrapper = document.createElement("div");
            productWrapper.className = "product-cell";

            const productIcon = document.createElement("div");
            productIcon.className = "product-icon";

            const icon = document.createElement("i");
            icon.className = "fa-solid fa-gift";
            productIcon.appendChild(icon);

            const productName = document.createElement("strong");
            productName.textContent = item.name || "Product";

            productWrapper.append(productIcon, productName);
            productCell.appendChild(productWrapper);

            const idCell = document.createElement("td");
            idCell.textContent = productId
                ? "#" + productId
                : "-";

            const priceCell = document.createElement("td");
            priceCell.textContent = formatMoney(price);

            const quantityCell = document.createElement("td");
            quantityCell.textContent = quantity;

            const totalCell = document.createElement("td");
            const totalStrong = document.createElement("strong");
            totalStrong.textContent = formatMoney(price * quantity);
            totalCell.appendChild(totalStrong);

            const actionCell = document.createElement("td");

            if (productId) {
                const link = document.createElement("a");
                link.href =
                    "admin-product-details.html?id=" +
                    encodeURIComponent(productId);
                link.className = "action-link";
                link.setAttribute("aria-label", "View product");

                const eye = document.createElement("i");
                eye.className = "fa-solid fa-eye";

                link.appendChild(eye);
                actionCell.appendChild(link);
            } else {
                actionCell.textContent = "-";
            }

            row.append(
                productCell,
                idCell,
                priceCell,
                quantityCell,
                totalCell,
                actionCell
            );

            body.appendChild(row);
        });
    }

    /* ======================================
       RENDER PAYMENT
    ====================================== */

    function renderPayment(order) {
        setText(
            "detailPaymentStatus",
            order.paymentStatus || "Pending"
        );

        setText(
            "paymentMethod",
            order.paymentMethod || order.payment || "-"
        );

        setText(
            "detailSubtotal",
            formatMoney(calculateSubtotal(order))
        );

        setText(
            "detailDeliveryFee",
            formatMoney(getDeliveryFee(order))
        );

        setText(
            "detailTotal",
            formatMoney(calculateTotal(order))
        );
    }

    /* ======================================
       RENDER DELIVERY
    ====================================== */

    function renderDelivery(order) {
        const delivery = order.delivery || {};

        setText(
            "trackingNumber",
            order.trackingNumber || "Not assigned"
        );

        setText(
            "deliveryAddress",
            order.deliveryAddress ||
            order.address ||
            delivery.address ||
            "-"
        );

        setText(
            "deliveryCity",
            order.deliveryCity ||
            order.city ||
            delivery.city ||
            "-"
        );

        setText(
            "detailOrderStatus",
            order.status || "Pending"
        );
    }

    /* ======================================
       RENDER FULL ORDER
    ====================================== */

    function renderOrder(order) {
        setText(
            "orderTitle",
            "Order #" + (order.orderNumber ?? order.id)
        );

        setText(
            "orderDate",
            "Placed on " +
            formatDate(order.date || order.createdAt)
        );

        const statusBadge = $("orderStatus");

        if (statusBadge) {
            statusBadge.textContent = order.status || "Pending";
            statusBadge.className =
                "status-badge " + getStatusClass(order.status);
        }

        const paymentBadge = $("paymentStatus");

        if (paymentBadge) {
            paymentBadge.textContent =
                order.paymentStatus || "Pending";

            paymentBadge.className =
                "payment-badge " +
                getPaymentClass(order.paymentStatus);
        }

        setText("totalItems", getItemCount(order));

        setText(
            "subtotalValue",
            formatMoney(calculateSubtotal(order))
        );

        setText(
            "deliveryFeeValue",
            formatMoney(getDeliveryFee(order))
        );

        setText(
            "orderTotalValue",
            formatMoney(calculateTotal(order))
        );

        renderCustomer(order);
        renderProvider(order);
        renderItems(order);
        renderPayment(order);
        renderDelivery(order);

        setText(
            "orderNote",
            order.statusNote ||
            order.note ||
            order.delivery?.notes ||
            "No notes available."
        );

        const trackingBtn = $("trackingBtn");

        if (trackingBtn) {
            trackingBtn.href =
                "admin-order-tracking.html?id=" +
                encodeURIComponent(
                    order.id ?? order.orderNumber
                );
        }
    }

    /* ======================================
       STATUS MODAL
    ====================================== */

    function openStatusModal(){if(!currentOrder||!statusModal)return;EventBoxTransactions.prepareOrderStatus($('newStatus'),currentOrder,statusModal);if($('editTrackingNumber'))$('editTrackingNumber').value=currentOrder.trackingNumber||'';if($('editStatusNote'))$('editStatusNote').value='';statusModal.classList.add('show');}

    function closeStatusModal() {
        if (statusModal) {
            statusModal.classList.remove("show");
        }
    }

    /* ======================================
       SAVE STATUS IN ALL ORDER RECORDS
    ====================================== */

    function saveStatus(){if(!currentOrder)return;const result=EventBoxTransactions.transitionOrder(currentOrder.id,$('newStatus').value,$('editStatusNote')?.value.trim()||'',$('newStatus')._storeSelect?.value,$('editTrackingNumber')?.value.trim()||'');if(!result.ok){alert(result.message);return;}currentOrder=findOrder();closeStatusModal();renderOrder(currentOrder);showToast('Order fulfillment updated.');}

    /* ======================================
       TOAST MESSAGE
    ====================================== */

    function showToast(message) {
        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.classList.add("show");

        setTimeout(function () {
            toast.classList.remove("show");
        }, 2000);
    }

    /* ======================================
       ADMIN PROFILE
    ====================================== */

    function loadAdminInfo() {
        const profile = localStorage.getItem("adminProfile");
        const currentUser = EventBoxAuth.sessionData.getItem("currentUser");

        let admin = null;

        try {
            if (profile) {
                admin = JSON.parse(profile);
            } else if (currentUser) {
                admin = JSON.parse(currentUser);
            }
        } catch (error) {
            admin = null;
        }

        if (admin) {
            setText(
                "headerAdminName",
                admin.name || "Administrator"
            );
        }
    }

    /* ======================================
       BUTTON EVENTS
    ====================================== */

    const updateStatusBtn = $("updateStatusBtn");
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener(
            "click",
            openStatusModal
        );
    }

    const closeStatusBtn = $("closeStatusModal");
    if (closeStatusBtn) {
        closeStatusBtn.addEventListener(
            "click",
            closeStatusModal
        );
    }

    const saveStatusBtn = $("saveStatusBtn");
    if (saveStatusBtn) {
        saveStatusBtn.addEventListener(
            "click",
            saveStatus
        );
    }

    if (statusModal) {
        statusModal.addEventListener("click", function (event) {
            if (event.target === statusModal) {
                closeStatusModal();
            }
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeStatusModal();
        }
    });

    const logoutBtn = $("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            EventBoxAuth.sessionData.removeItem("currentUser");
            window.location.href = "admin-login.html";
        });
    }

    /* ======================================
       INITIALIZE
    ====================================== */

    function refreshOrder(){try{const updated=findOrder();if(updated){currentOrder=updated;renderOrder(currentOrder);}}catch(error){showToast(error.message);}}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshOrder);
    loadAdminInfo();

    currentOrder = findOrder();

    if (!currentOrder) {
        if (orderContent) {
            orderContent.style.display = "none";
        }

        if (notFound) {
            notFound.classList.add("show");
        }

        console.warn(
            "Order not found:",
            getOrderId()
        );

        return;
    }

    if (notFound) {
        notFound.classList.remove("show");
    }

    if (orderContent) {
        orderContent.style.display = "";
    }

    renderOrder(currentOrder);

});
