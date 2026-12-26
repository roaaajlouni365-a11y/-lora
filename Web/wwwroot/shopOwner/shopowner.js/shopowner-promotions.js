document.addEventListener("DOMContentLoaded", function () {

    const promotionGrid =
        document.getElementById("promotionGrid");

    const emptyState =
        document.getElementById("emptyState");

    const promotionSearch =
        document.getElementById("promotionSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const typeFilter =
        document.getElementById("typeFilter");

    const promotionModal =
        document.getElementById("promotionModal");

    const deleteModal =
        document.getElementById("deleteModal");

    const promotionName =
        document.getElementById("promotionName");

    const promotionType =
        document.getElementById("promotionType");

    const promotionValue =
        document.getElementById("promotionValue");

    const promotionTarget =
        document.getElementById("promotionTarget");

    const promotionStatus =
        document.getElementById("promotionStatus");

    const startDate =
        document.getElementById("startDate");

    const endDate =
        document.getElementById("endDate");

    const promotionDescription =
        document.getElementById("promotionDescription");

    const descriptionCount =
        document.getElementById("descriptionCount");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let editingPromotionId = null;
    let deletingPromotionId = null;


    const defaultPromotions = [
        {
            id: 9001,
            name: "Birthday Special",
            type: "Percentage",
            value: 15,
            target: "All Products",
            startDate: "2026-10-01",
            endDate: "2026-10-20",
            status: "Active",
            description:
                "Enjoy 15% off selected birthday gifts and celebration products."
        },

        {
            id: 9002,
            name: "Photography Weekend",
            type: "Fixed",
            value: 10,
            target: "Selected Services",
            startDate: "2026-10-15",
            endDate: "2026-10-31",
            status: "Scheduled",
            description:
                "Save JOD 10 on selected photography service bookings."
        },

        {
            id: 9003,
            name: "Free Delivery Week",
            type: "Free Delivery",
            value: 0,
            target: "All Products",
            startDate: "2026-09-10",
            endDate: "2026-09-17",
            status: "Expired",
            description:
                "Free delivery on all eligible products during promotion week."
        },

        {
            id: 9004,
            name: "Custom Gift Offer",
            type: "Percentage",
            value: 20,
            target: "Selected Products",
            startDate: "2026-10-05",
            endDate: "2026-10-25",
            status: "Paused",
            description:
                "Special discount on selected custom gift boxes."
        }
    ];


    function getPromotions() {

        const stored =
            localStorage.getItem(
                "shopOwnerPromotions"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerPromotions",
                JSON.stringify(
                    defaultPromotions
                )
            );


            return defaultPromotions;

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let promotions =
        getPromotions();


    function savePromotions() {

        localStorage.setItem(
            "shopOwnerPromotions",
            JSON.stringify(
                promotions
            )
        );

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        return new Date(
            `${value}T00:00:00`
        ).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function getDiscountText(promotion) {

        if (
            promotion.type ===
            "Percentage"
        ) {

            return `${promotion.value}% OFF`;

        }


        if (
            promotion.type ===
            "Fixed"
        ) {

            return `JOD ${Number(
                promotion.value
            ).toFixed(2)} OFF`;

        }


        return "FREE DELIVERY";

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function updateExpiredPromotions() {

        const today =
            new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );


        let changed = false;


        promotions.forEach(
            function (promotion) {

                if (!promotion.endDate) {
                    return;
                }


                const end =
                    new Date(
                        `${promotion.endDate}T00:00:00`
                    );


                if (
                    end < today
                    &&
                    promotion.status !==
                    "Expired"
                ) {

                    promotion.status =
                        "Expired";

                    changed = true;

                }

            }
        );


        if (changed) {
            savePromotions();
        }

    }


    function renderPromotions(
        data = promotions
    ) {

        promotionGrid.innerHTML =
            "";


        if (data.length === 0) {

            promotionGrid.style.display =
                "none";

            emptyState.style.display =
                "block";

            return;
        }


        promotionGrid.style.display =
            "grid";

        emptyState.style.display =
            "none";


        data.forEach(
            function (promotion) {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    `promotion-card ${promotion.status.toLowerCase()}`;


                card.innerHTML = `

                    <div class="promotion-card-header">

                        <div class="promotion-icon">
                            <i class="fa-solid fa-tags"></i>
                        </div>


                        <div class="card-menu">

                            <button
                                type="button"
                                class="menu-btn"
                                data-id="${promotion.id}"
                            >
                                <i class="fa-solid fa-ellipsis-vertical"></i>
                            </button>

                            <div
                                class="card-menu-options"
                                id="menu-${promotion.id}"
                            >

                                <button
                                    type="button"
                                    class="edit-promotion"
                                    data-id="${promotion.id}"
                                >
                                    <i class="fa-solid fa-pen"></i>
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    class="delete-option delete-promotion"
                                    data-id="${promotion.id}"
                                >
                                    <i class="fa-solid fa-trash"></i>
                                    Delete
                                </button>

                            </div>

                        </div>

                    </div>


                    <h3>
                        ${escapeHtml(promotion.name)}
                    </h3>


                    <p class="promotion-description">
                        ${escapeHtml(promotion.description || "No description.")}
                    </p>


                    <div class="discount-box">

                        <span>Promotion Offer</span>

                        <strong>
                            ${getDiscountText(promotion)}
                        </strong>

                    </div>


                    <div class="promotion-info">

                        <div class="info-row">

                            <span>Applies To</span>

                            <strong>
                                ${promotion.target}
                            </strong>

                        </div>


                        <div class="info-row">

                            <span>Start Date</span>

                            <strong>
                                ${formatDate(promotion.startDate)}
                            </strong>

                        </div>


                        <div class="info-row">

                            <span>End Date</span>

                            <strong>
                                ${formatDate(promotion.endDate)}
                            </strong>

                        </div>

                    </div>


                    <div class="status-row">

                        <span
                            class="status-badge ${getStatusClass(promotion.status)}"
                        >
                            ${promotion.status}
                        </span>

                        ${
                            promotion.status !== "Expired"
                                ? `
                                    <button
                                        type="button"
                                        class="toggle-btn"
                                        data-id="${promotion.id}"
                                    >
                                        ${
                                            promotion.status === "Paused"
                                                ? "Activate"
                                                : "Pause"
                                        }
                                    </button>
                                `
                                : ""
                        }

                    </div>

                `;


                promotionGrid.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".menu-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function (event) {

                            event.stopPropagation();


                            const id =
                                this.dataset.id;


                            document
                                .querySelectorAll(
                                    ".card-menu-options"
                                )
                                .forEach(
                                    function (menu) {

                                        if (
                                            menu.id !==
                                            `menu-${id}`
                                        ) {

                                            menu.classList.remove(
                                                "show"
                                            );

                                        }

                                    }
                                );


                            document
                                .getElementById(
                                    `menu-${id}`
                                )
                                .classList
                                .toggle(
                                    "show"
                                );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".edit-promotion"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditPromotion(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".delete-promotion"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            deletingPromotionId =
                                Number(
                                    this.dataset.id
                                );


                            deleteModal.classList.add(
                                "show"
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".toggle-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            togglePromotionStatus(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openCreatePromotion() {

        editingPromotionId =
            null;


        document.getElementById(
            "promotionModalTitle"
        ).textContent =
            "Create Promotion";


        promotionName.value =
            "";

        promotionType.value =
            "Percentage";

        promotionValue.value =
            "";

        promotionTarget.value =
            "All Products";

        promotionStatus.value =
            "Active";

        startDate.value =
            "";

        endDate.value =
            "";

        promotionDescription.value =
            "";


        updateDescriptionCount();


        updateValueField();


        promotionModal.classList.add(
            "show"
        );

    }


    function openEditPromotion(id) {

        const promotion =
            promotions.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!promotion) {
            return;
        }


        editingPromotionId =
            promotion.id;


        document.getElementById(
            "promotionModalTitle"
        ).textContent =
            "Edit Promotion";


        promotionName.value =
            promotion.name;

        promotionType.value =
            promotion.type;

        promotionValue.value =
            promotion.value;

        promotionTarget.value =
            promotion.target;

        promotionStatus.value =
            promotion.status === "Expired"
                ? "Paused"
                : promotion.status;

        startDate.value =
            promotion.startDate;

        endDate.value =
            promotion.endDate;

        promotionDescription.value =
            promotion.description || "";


        updateDescriptionCount();

        updateValueField();


        promotionModal.classList.add(
            "show"
        );

    }


    function closePromotionModal() {

        promotionModal.classList.remove(
            "show"
        );

        editingPromotionId =
            null;

    }


    function updateValueField() {

        if (
            promotionType.value ===
            "Free Delivery"
        ) {

            promotionValue.value =
                0;

            promotionValue.disabled =
                true;

            promotionValue.placeholder =
                "Not required";

        } else {

            promotionValue.disabled =
                false;

            promotionValue.placeholder =
                promotionType.value ===
                "Percentage"
                    ? "10"
                    : "5.00";

        }

    }


    function savePromotion() {

        const name =
            promotionName
                .value
                .trim();


        const type =
            promotionType.value;


        const value =
            Number(
                promotionValue.value || 0
            );


        const target =
            promotionTarget.value;


        const status =
            promotionStatus.value;


        const start =
            startDate.value;


        const end =
            endDate.value;


        const description =
            promotionDescription
                .value
                .trim();


        if (!name) {

            alert(
                "Please enter the promotion name."
            );

            return;

        }


        if (!start || !end) {

            alert(
                "Please select the start and end dates."
            );

            return;

        }


        if (
            new Date(end) <
            new Date(start)
        ) {

            alert(
                "End date cannot be before start date."
            );

            return;

        }


        if (
            type !== "Free Delivery"
            &&
            value <= 0
        ) {

            alert(
                "Please enter a valid discount value."
            );

            return;

        }


        if (
            type === "Percentage"
            &&
            value > 100
        ) {

            alert(
                "Percentage discount cannot exceed 100%."
            );

            return;

        }


        if (
            editingPromotionId ===
            null
        ) {

            promotions.push(
                {
                    id:
                        Date.now(),

                    name:
                        name,

                    type:
                        type,

                    value:
                        type === "Free Delivery"
                            ? 0
                            : value,

                    target:
                        target,

                    startDate:
                        start,

                    endDate:
                        end,

                    status:
                        status,

                    description:
                        description
                }
            );


            showToast(
                "Promotion created successfully."
            );

        } else {

            const index =
                promotions.findIndex(
                    function (item) {

                        return (
                            Number(item.id) ===
                            Number(
                                editingPromotionId
                            )
                        );

                    }
                );


            if (index === -1) {
                return;
            }


            promotions[index] = {
                ...promotions[index],

                name:
                    name,

                type:
                    type,

                value:
                    type === "Free Delivery"
                        ? 0
                        : value,

                target:
                    target,

                startDate:
                    start,

                endDate:
                    end,

                status:
                    status,

                description:
                    description
            };


            showToast(
                "Promotion updated successfully."
            );

        }


        savePromotions();

        closePromotionModal();

        updateStatistics();

        filterPromotions();

    }


    function togglePromotionStatus(id) {

        const promotion =
            promotions.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!promotion) {
            return;
        }


        if (
            promotion.status ===
            "Paused"
        ) {

            promotion.status =
                "Active";

        } else {

            promotion.status =
                "Paused";

        }


        savePromotions();

        updateStatistics();

        filterPromotions();


        showToast(
            `Promotion ${
                promotion.status === "Paused"
                    ? "paused"
                    : "activated"
            }.`
        );

    }


    function deletePromotion() {

        if (
            deletingPromotionId ===
            null
        ) {

            return;

        }


        promotions =
            promotions.filter(
                function (promotion) {

                    return (
                        Number(promotion.id) !==
                        Number(
                            deletingPromotionId
                        )
                    );

                }
            );


        savePromotions();


        deletingPromotionId =
            null;


        deleteModal.classList.remove(
            "show"
        );


        updateStatistics();

        filterPromotions();


        showToast(
            "Promotion deleted successfully."
        );

    }


    function filterPromotions() {

        const search =
            promotionSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedType =
            typeFilter.value;


        const filtered =
            promotions.filter(
                function (promotion) {

                    const matchesSearch =

                        promotion.name
                            .toLowerCase()
                            .includes(search)

                        ||

                        promotion.description
                            .toLowerCase()
                            .includes(search)

                        ||

                        promotion.target
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        promotion.status ===
                        selectedStatus;


                    const matchesType =

                        selectedType ===
                        "All"

                        ||

                        promotion.type ===
                        selectedType;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesType
                    );

                }
            );


        renderPromotions(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalPromotions"
        ).textContent =
            promotions.length;


        document.getElementById(
            "activePromotions"
        ).textContent =
            promotions.filter(
                function (promotion) {

                    return (
                        promotion.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "scheduledPromotions"
        ).textContent =
            promotions.filter(
                function (promotion) {

                    return (
                        promotion.status ===
                        "Scheduled"
                    );

                }
            ).length;


        document.getElementById(
            "expiredPromotions"
        ).textContent =
            promotions.filter(
                function (promotion) {

                    return (
                        promotion.status ===
                        "Expired"
                    );

                }
            ).length;

    }


    function updateDescriptionCount() {

        descriptionCount.textContent =
            `${promotionDescription.value.length} / 300`;

    }


    function escapeHtml(text) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(text || "");


        return div.innerHTML;

    }


    function showToast(message) {

        toastMessage.textContent =
            message;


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


    document
        .getElementById(
            "createPromotionBtn"
        )
        .addEventListener(
            "click",
            openCreatePromotion
        );


    document
        .getElementById(
            "closePromotionModal"
        )
        .addEventListener(
            "click",
            closePromotionModal
        );


    document
        .getElementById(
            "savePromotionBtn"
        )
        .addEventListener(
            "click",
            savePromotion
        );


    promotionModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                promotionModal
            ) {

                closePromotionModal();

            }

        }
    );


    promotionType.addEventListener(
        "change",
        updateValueField
    );


    promotionDescription.addEventListener(
        "input",
        updateDescriptionCount
    );


    promotionSearch.addEventListener(
        "input",
        filterPromotions
    );


    statusFilter.addEventListener(
        "change",
        filterPromotions
    );


    typeFilter.addEventListener(
        "change",
        filterPromotions
    );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            function () {

                deletingPromotionId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }
        );


    document
        .getElementById(
            "confirmDeleteBtn"
        )
        .addEventListener(
            "click",
            deletePromotion
        );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                deletingPromotionId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }

        }
    );


    document.addEventListener(
        "click",
        function () {

            document
                .querySelectorAll(
                    ".card-menu-options"
                )
                .forEach(
                    function (menu) {

                        menu.classList.remove(
                            "show"
                        );

                    }
                );

        }
    );


    function loadOwnerInfo() {

        const stored =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (!stored) {
            return;
        }


        try {

            const currentUser =
                JSON.parse(
                    stored
                );


            document.getElementById(
                "ownerName"
            ).textContent =
                currentUser.name
                ||
                currentUser.businessName
                ||
                "Shop Owner";

        } catch (error) {

            console.log(
                "Could not load current user."
            );

        }

    }


    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentUser"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


    updateExpiredPromotions();

    loadOwnerInfo();

    updateStatistics();

    filterPromotions();

});