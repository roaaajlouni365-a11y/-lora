document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const orderNumber =
        document.getElementById("orderNumber");

    const orderDate =
        document.getElementById("orderDate");

    const orderStatus =
        document.getElementById("orderStatus");

    const statusSelect =
        document.getElementById("statusSelect");

    const orderItems =
        document.getElementById("orderItems");

    const subtotal =
        document.getElementById("subtotal");

    const deliveryFee =
        document.getElementById("deliveryFee");

    const orderTotal =
        document.getElementById("orderTotal");

    const customerName =
        document.getElementById("customerName");

    const customerPhone =
        document.getElementById("customerPhone");

    const customerEmail =
        document.getElementById("customerEmail");

    const addressName =
        document.getElementById("addressName");

    const addressText =
        document.getElementById("addressText");

    const addressPhone =
        document.getElementById("addressPhone");

    const paymentMethod =
        document.getElementById("paymentMethod");

    const paymentStatus =
        document.getElementById("paymentStatus");

    const customerNotes =
        document.getElementById("customerNotes");

    const orderTimeline =
        document.getElementById("orderTimeline");

    const toast =
        document.getElementById("toast");

    const notFound =
        document.getElementById("notFound");

    const orderContainer =
        document.querySelector(".order-container");


    const repo=window.EventBoxShopOrders;
    let ownerId;
    try{ownerId=EventBoxShopProducts.account().id;}catch(error){alert(error.message);return;}
    let currentOrder = null;


    function getOrders() { try{return repo.list(ownerId);}catch(error){alert(error.message);return [];} }




    function getOrderId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findOrder() {

        const orders =
            getOrders();


        const id =
            getOrderId();


        if (!id) {

            if (orders.length > 0) {

                return orders[
                    orders.length - 1
                ];

            }


            return null;

        }


        return orders.find(
            function (order) {

                return (
                    String(order.id) === String(id)
                );

            }
        );

    }


    function formatDate(date) { return repo.date(date); }


    function getStatusClass(status) {

        return (
            "status-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function calculateSubtotal(order) {

        return order.items.reduce(
            function (total, item) {

                return total +
                    (
                        Number(item.price) *
                        Number(item.quantity)
                    );

            },
            0
        );

    }


    function renderItems(order) {

        orderItems.innerHTML = "";


        order.items.forEach(
            function (item) {

                const itemElement =
                    document.createElement("div");


                itemElement.className =
                    "order-item";


                const imageHtml =
                    item.image
                        ? `
                            <img
                                src="${safeHtml(item.image)}"
                                alt="${safeHtml(item.name)}"
                            >
                        `
                        : `
                            <i class="fa-solid fa-gift"></i>
                        `;


                itemElement.innerHTML = `

                    <div class="order-item-main">

                        <div class="item-image">
                            ${imageHtml}
                        </div>


                        <div class="item-info">

                            <h4>
                                ${safeHtml(item.name)}
                            </h4>

                            <p>
                                Quantity:
                                ${item.quantity}
                            </p>

                            <p>
                                JOD ${Number(
                                    item.price
                                ).toFixed(2)}
                                each
                            </p>

                            ${item.options?.giftMessage ? `<p>Gift message: ${safeHtml(item.options.giftMessage)}</p>` : ''}

                        </div>

                    </div>


                    <div class="item-price">

                        JOD ${(
                            Number(item.price) *
                            Number(item.quantity)
                        ).toFixed(2)}

                    </div>

                `;


                orderItems.appendChild(
                    itemElement
                );

            }
        );

    }


    function renderTimeline(order) {
        orderTimeline.replaceChildren();
        order.tracking.forEach(entry=>{const item=document.createElement('div');item.className='timeline-item';const content=document.createElement('div');content.className='timeline-content';const title=document.createElement('strong'),detail=document.createElement('span');title.textContent=entry.status;detail.textContent=repo.date(entry.date)+' — '+entry.note;content.append(title,detail);item.appendChild(content);orderTimeline.appendChild(item);});
    }


    function displayOrder(order) {

        orderNumber.textContent =
            `#${order.orderNumber}`;


        orderDate.textContent =
            `Placed on ${formatDate(order.date)}`;


        orderStatus.textContent =
            order.status;


        orderStatus.className =
            `status-badge ${getStatusClass(order.status)}`;


        repo.options(statusSelect,order.status);


        renderItems(order);


        const orderSubtotal =
            calculateSubtotal(order);


        const delivery =
            Number(
                order.deliveryFee || 0
            );


        subtotal.textContent =
            `JOD ${orderSubtotal.toFixed(2)}`;


        deliveryFee.textContent =
            `JOD ${delivery.toFixed(2)}`;


        orderTotal.textContent =
            `JOD ${(orderSubtotal + delivery).toFixed(2)}`;


        customerName.textContent =
            order.customerName || "-";


        customerPhone.textContent =
            order.phone || "-";


        customerEmail.textContent =
            order.email ||
            "Not provided";


        addressName.textContent =
            order.customerName ||
            "Customer";


        addressText.textContent =
            order.address ||
            "No address provided";


        addressPhone.textContent =
            order.phone || "-";


        paymentMethod.textContent =
            order.paymentMethod ||
            "Cash on Delivery";


        paymentStatus.textContent =
            order.payment ||
            "Pending";


        paymentStatus.className =
            order.payment === "Paid"
                ? "payment-status payment-paid"
                : "payment-status payment-pending";


        customerNotes.textContent =
            order.notes ||
            "No notes provided.";


        renderTimeline(order);

    }


    function showToast() {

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


    function updateOrderStatus() {
        if(!currentOrder)return;
        let reason='';
        if(statusSelect.value==='Rejected'&&!reason){reason=prompt('Reason for rejecting this store order:');if(reason===null)return;}
        try{currentOrder=repo.transition(currentOrder.id,statusSelect.value,reason,ownerId);displayOrder(currentOrder);showToast();}catch(error){alert(error.message);}
    }


    document
        .getElementById(
            "updateStatusBtn"
        )
        .addEventListener(
            "click",
            updateOrderStatus
        );


    function loadOwnerInfo() {

        const currentUser =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentUser"
                )
            );


        if (!currentUser) {
            return;
        }


        document.getElementById(
            "ownerName"
        ).textContent =
            currentUser.name ||
            currentUser.businessName ||
            "Shop Owner";

    }


    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.logout();


                window.location.href =
                    "shopowner-login.html";

            }
        );


    function refresh(){currentOrder=findOrder();if(currentOrder)displayOrder(currentOrder);}
    window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('focus',refresh);
    currentOrder=findOrder();


    if (!currentOrder) {

        orderContainer.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        return;

    }


    loadOwnerInfo();

    displayOrder(
        currentOrder
    );

});
