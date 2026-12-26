document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const ordersTableBody =
        document.getElementById("ordersTableBody");

    const emptyState =
        document.getElementById("emptyState");

    const orderSearch =
        document.getElementById("orderSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const orderModal =
        document.getElementById("orderModal");

    const modalOrderId =
        document.getElementById("modalOrderId");

    const modalCustomer =
        document.getElementById("modalCustomer");

    const modalPhone =
        document.getElementById("modalPhone");

    const modalAddress =
        document.getElementById("modalAddress");

    const modalDate =
        document.getElementById("modalDate");

    const modalPayment =
        document.getElementById("modalPayment");

    const modalItems =
        document.getElementById("modalItems");

    const modalTotal =
        document.getElementById("modalTotal");

    const modalStatus =
        document.getElementById("modalStatus");

    let selectedOrderId = null;


    const repo=window.EventBoxShopOrders;
    let ownerId;
    try{ownerId=EventBoxShopProducts.account().id;}catch(error){alert(error.message);return;}
    function getOrders(){try{return repo.list(ownerId);}catch(error){alert(error.message);return [];}}

    let orders =
        getOrders();




    function calculateTotal(order) {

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


    function getTotalItems(order) {

        return order.items.reduce(
            function (total, item) {

                return total +
                    Number(item.quantity);

            },
            0
        );

    }


    function formatDate(date) { return repo.date(date); }


    function getStatusClass(status) {

        return (
            "status-" +
            status
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    let renderedOrdersSignature = null;
    function renderOrders(data = orders) {
        const signature = JSON.stringify(data);
        if (signature === renderedOrdersSignature) return;
        renderedOrdersSignature = signature;

        ordersTableBody.innerHTML = "";


        if (data.length === 0) {

            document.querySelector(
                ".table-wrapper"
            ).style.display = "none";


            emptyState.style.display =
                "block";


            return;

        }


        document.querySelector(
            ".table-wrapper"
        ).style.display = "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (order) {

                const row =
                    document.createElement("tr");


                const total =
                    calculateTotal(order);


                const itemsCount =
                    getTotalItems(order);


                const paymentClass =
                    order.payment === "Paid"
                        ? "payment-paid"
                        : "payment-pending";


                row.innerHTML = `

                    <td>
                        <span class="order-id">
                            #${order.orderNumber}
                        </span>
                    </td>


                    <td>

                        <div class="customer-info">

                            <strong>
                                ${safeHtml(order.customerName)}
                            </strong>

                            <span>
                                ${safeHtml(order.phone)}
                            </span>

                        </div>

                    </td>


                    <td>
                        ${formatDate(order.date)}
                    </td>


                    <td>
                        ${itemsCount} item${itemsCount !== 1 ? "s" : ""}
                    </td>


                    <td>
                        JOD ${total.toFixed(2)}
                    </td>


                    <td>

                        <span class="${paymentClass}">
                            ${order.payment}
                        </span>

                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(order.status)}"
                        >
                            ${order.status}
                        </span>

                    </td>


                    <td>

                        <button
                            class="view-order-btn"
                            data-id="${order.id}"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                    </td>

                `;


                ordersTableBody.appendChild(
                    row
                );

            }
        );


        attachViewButtons();

    }


    function updateStatistics() {

        document.getElementById(
            "totalOrders"
        ).textContent =
            orders.length;


        document.getElementById(
            "pendingOrders"
        ).textContent =
            orders.filter(
                order =>
                    order.status === "Pending"
            ).length;


        document.getElementById(
            "processingOrders"
        ).textContent =
            orders.filter(
                order =>
                    ["Confirmed","Preparing","Ready","Out for Delivery"].includes(order.status)
            ).length;


        document.getElementById(
            "completedOrders"
        ).textContent =
            orders.filter(
                order =>
                    order.status === "Delivered"
            ).length;

    }


    function openOrderModal(id) {

      const order = orders.find(function (item) {
    return String(item.id) === String(id);
});

        if (!order) {
            return;
        }


        selectedOrderId =
            order.id;


        modalOrderId.textContent =
            `Order #${order.orderNumber}`;


        modalCustomer.textContent =
            order.customerName;


        modalPhone.textContent =
            order.phone;


        modalAddress.textContent =
            order.address;


        modalDate.textContent =
            formatDate(order.date);


        modalPayment.textContent =
            order.payment;


        repo.options(modalStatus,order.status);


        modalItems.innerHTML = "";


        order.items.forEach(
            function (item) {

                const itemElement =
                    document.createElement("div");


                itemElement.className =
                    "modal-item";


                itemElement.innerHTML = `

                    <div>

                        <strong>
                            ${safeHtml(item.name)}
                        </strong>

                        <span>
                            Qty: ${item.quantity}
                        </span>

                    </div>


                    <strong>

                        JOD ${(
                            item.price *
                            item.quantity
                        ).toFixed(2)}

                    </strong>

                `;

                if (item.options?.packageId) {
                    const packageLabel = document.createElement('small');
                    packageLabel.className = 'order-package-label';
                    packageLabel.textContent = `${item.options.packageName || 'Ready Package'} · ${item.options.packagePart || 'Item'}${item.options.variantName ? ' · ' + item.options.variantName : ''}${item.options.preferredColor ? ' · Preferred color: ' + item.options.preferredColor + ' (request)' : ''}${item.options.giftMessage ? ' · Gift message: ' + item.options.giftMessage : ''}`;
                    itemElement.querySelector('div')?.appendChild(packageLabel);
                }


                modalItems.appendChild(
                    itemElement
                );

            }
        );


        modalTotal.textContent =
            `JOD ${calculateTotal(order).toFixed(2)}`;


        orderModal.classList.add(
            "show"
        );

    }


    function closeOrderModal() {

        orderModal.classList.remove(
            "show"
        );

        selectedOrderId = null;

    }


    function saveOrderStatus() {
        if(!selectedOrderId)return;
        const reason=modalStatus.value==='Rejected'?prompt('Reason for rejecting this store order:'):'';
        if(reason===null)return;
        try{repo.transition(selectedOrderId,modalStatus.value,reason,ownerId);orders=getOrders();filterOrders();updateStatistics();closeOrderModal();}catch(error){alert(error.message);}
    }


    function attachViewButtons() {

        document
            .querySelectorAll(
                ".view-order-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openOrderModal(
                                this.dataset.id
                            );

                        }
                    );

                }
            );

    }


    function filterOrders() {

        const searchValue =
            orderSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const filtered =
            orders.filter(
                function (order) {

                    const matchesSearch =

                        `${order.orderNumber} ${order.id}`.toLowerCase()
                            .includes(searchValue)

                        ||

                        order.customerName
                            .toLowerCase()
                            .includes(searchValue)

                        ||

                        order.phone
                            .toLowerCase()
                            .includes(searchValue);


                    const matchesStatus =

                        selectedStatus === "All"

                        ||

                        order.status ===
                        selectedStatus;


                    return (
                        matchesSearch &&
                        matchesStatus
                    );

                }
            );


        renderOrders(filtered);

    }


    orderSearch.addEventListener(
        "input",
        filterOrders
    );


    statusFilter.addEventListener(
        "change",
        filterOrders
    );


    document
        .getElementById(
            "closeOrderModal"
        )
        .addEventListener(
            "click",
            closeOrderModal
        );


    document
        .getElementById(
            "saveStatusBtn"
        )
        .addEventListener(
            "click",
            saveOrderStatus
        );


    orderModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                orderModal
            ) {

                closeOrderModal();

            }

        }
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


    statusFilter.replaceChildren();
    ['All',...repo.states].forEach(value=>{const option=document.createElement('option');option.value=value;option.textContent=value;statusFilter.appendChild(option);});
    function refresh(){orders=getOrders();filterOrders();updateStatistics();}
    window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('focus',refresh);
    loadOwnerInfo();

    renderOrders();

    updateStatistics();

});


