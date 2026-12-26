document.addEventListener("DOMContentLoaded", function () {

    const orderNumber =
        document.getElementById("orderNumber");

    const customerName =
        document.getElementById("customerName");

    const currentStatus =
        document.getElementById("currentStatus");

    const orderTotal =
        document.getElementById("orderTotal");

    const trackingTimeline =
        document.getElementById("trackingTimeline");

    const trackingStatus =
        document.getElementById("trackingStatus");

    const trackingNote =
        document.getElementById("trackingNote");

    const detailCustomer =
        document.getElementById("detailCustomer");

    const detailPhone =
        document.getElementById("detailPhone");

    const detailAddress =
        document.getElementById("detailAddress");

    const detailDate =
        document.getElementById("detailDate");

    const toast =
        document.getElementById("toast");

    const notFound =
        document.getElementById("notFound");

    const trackingContainer =
        document.querySelector(".tracking-container");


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

            return orders.length
                ? orders[orders.length - 1]
                : null;

        }


        return orders.find(
            function (order) {

                return String(order.id) === String(id);

            }
        );

    }


    function calculateTotal(order) {

        const subtotal =
            order.items.reduce(
                function (total, item) {

                    return total +
                        Number(item.price) *
                        Number(item.quantity);

                },
                0
            );


        return (
            subtotal +
            Number(order.deliveryFee || 0)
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


    function createDefaultTracking(order) { return order.tracking||[]; }


    function renderTimeline(order) {

        trackingTimeline.innerHTML = "";


        const tracking =
            createDefaultTracking(order);


        tracking.forEach(
            function (entry) {

                const item =
                    document.createElement("div");


                item.className =
                    "timeline-item";


                item.innerHTML = `

                    <div class="timeline-icon">
                        <i class="fa-solid fa-check"></i>
                    </div>


                    <div class="timeline-content">

                        <strong>
                            
                        </strong>

                        <p>
                            
                        </p>

                        <span>
                            ${formatDate(entry.date)}
                        </span>

                    </div>

                `;


                // Notes can be written by the customer, so they are added as text, never as HTML.
                item.querySelector('strong').textContent = entry.status;
                item.querySelector('p').textContent = entry.note && entry.note !== 'Not provided' ? entry.note : 'Status updated.';

                trackingTimeline.appendChild(
                    item
                );

            }
        );

    }


    function displayOrder(order) {

        orderNumber.textContent =
            `#${order.orderNumber}`;


        customerName.textContent =
            order.customerName ||
            "Customer";


        currentStatus.textContent =
            order.status ||
            "Processing";


        currentStatus.className =
            `status-badge ${getStatusClass(order.status || "Processing")}`;


        orderTotal.textContent =
            `JOD ${calculateTotal(order).toFixed(2)}`;


        repo.options(trackingStatus,order.status);


        detailCustomer.textContent =
            order.customerName || "-";


        detailPhone.textContent =
            order.phone || "-";


        detailAddress.textContent =
            order.address || "-";


        detailDate.textContent =
            formatDate(order.date);


        renderTimeline(order);

    }


    function showToast() {

        toast.classList.add("show");


        setTimeout(
            function () {

                toast.classList.remove("show");

            },
            2000
        );

    }


    function updateTracking() {
        if(!currentOrder)return;
        let reason=trackingNote.value.trim();
        if(trackingStatus.value==='Rejected'&&!reason){reason=prompt('Reason for rejecting this store order:');if(reason===null)return;}
        try{currentOrder=repo.transition(currentOrder.id,trackingStatus.value,reason,ownerId);trackingNote.value='';displayOrder(currentOrder);showToast();}catch(error){alert(error.message);}
    }


    document
        .getElementById(
            "updateTrackingBtn"
        )
        .addEventListener(
            "click",
            updateTracking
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

        trackingContainer.style.display =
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