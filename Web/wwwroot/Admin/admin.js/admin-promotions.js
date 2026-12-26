document.addEventListener("DOMContentLoaded", function () {

    const promotionsGrid =
        document.getElementById(
            "promotionsGrid"
        );

    const promotionSearch =
        document.getElementById(
            "promotionSearch"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const promotionModal =
        document.getElementById(
            "promotionModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let editingPromotionId =
        null;


    let deletingPromotionId =
        null;


    const defaultPromotions = [
        {
            id: 17001,

            name: "Weekend Gifts Sale",

            type: "Percentage",

            discountValue: 15,

            targetType: "Products",

            targetName: "Gift Boxes",

            startDate: "2026-10-10",

            endDate: "2026-10-18",

            usageLimit: 100,

            usedCount: 38,

            status: "Active",

            description:
                "Special weekend discount on selected gift boxes.",

            createdAt:
                "2026-10-08T09:00:00"
        },

        {
            id: 17002,

            name: "Photography Offer",

            type: "Fixed",

            discountValue: 20,

            targetType: "Services",

            targetName: "Photography",

            startDate: "2026-10-15",

            endDate: "2026-10-31",

            usageLimit: 50,

            usedCount: 8,

            status: "Scheduled",

            description:
                "Save JOD 20 on selected photography services.",

            createdAt:
                "2026-10-09T10:30:00"
        },

        {
            id: 17003,

            name: "Free Delivery Week",

            type: "Free Delivery",

            discountValue: 0,

            targetType: "All",

            targetName: "Entire Platform",

            startDate: "2026-10-05",

            endDate: "2026-10-12",

            usageLimit: 0,

            usedCount: 74,

            status: "Expired",

            description:
                "Free delivery on eligible Event Box orders.",

            createdAt:
                "2026-10-03T12:00:00"
        },

        {
            id: 17004,

            name: "Craft Corner Special",

            type: "Percentage",

            discountValue: 10,

            targetType: "Shop Owner",

            targetName: "Craft Corner",

            startDate: "2026-10-12",

            endDate: "2026-10-25",

            usageLimit: 80,

            usedCount: 19,

            status: "Active",

            description:
                "10% discount on selected Craft Corner items and services.",

            createdAt:
                "2026-10-10T14:00:00"
        },

        {
            id: 17005,

            name: "Flowers Celebration",

            type: "Percentage",

            discountValue: 12,

            targetType: "Category",

            targetName: "Flowers",

            startDate: "2026-09-20",

            endDate: "2026-09-30",

            usageLimit: 60,

            usedCount: 42,

            status: "Disabled",

            description:
                "Seasonal promotion for flower products.",

            createdAt:
                "2026-09-18T08:00:00"
        }
    ];


    function getPromotions() {

        const stored =
            localStorage.getItem(
                "adminPromotions"
            );


        if (!stored) {

            localStorage.setItem(
                "adminPromotions",
                JSON.stringify(
                    defaultPromotions
                )
            );


            return [
                ...defaultPromotions
            ];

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
            "adminPromotions",
            JSON.stringify(
                promotions
            )
        );

    }


    function syncStatuses() {

        const today =
            new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );


        let changed =
            false;


        promotions.forEach(
            function (promotion) {

                if (
                    promotion.status ===
                    "Disabled"
                ) {

                    return;

                }


                const start =
                    parseDate(
                        promotion.startDate
                    );


                const end =
                    parseDate(
                        promotion.endDate
                    );


                let expected =
                    promotion.status;


                if (
                    end
                    &&
                    end < today
                ) {

                    expected =
                        "Expired";

                } else if (
                    start
                    &&
                    start > today
                ) {

                    expected =
                        "Scheduled";

                } else {

                    expected =
                        "Active";

                }


                if (
                    promotion.status !==
                    expected
                ) {

                    promotion.status =
                        expected;


                    changed =
                        true;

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

        promotionsGrid.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            promotionsGrid.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        promotionsGrid.style.display =
            "grid";


        emptyState.style.display =
            "none";


        data.forEach(
            function (promotion) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "promotion-card";


                const progress =
                    getUsageProgress(
                        promotion
                    );


                card.innerHTML = `

                    <div class="promotion-top">

                        <div class="promotion-icon">
                            <i class="fa-solid fa-bullhorn"></i>
                        </div>

                        <span
                            class="status-badge status-${normalize(
                                promotion.status
                            )}"
                        >
                            ${escapeHtml(
                                promotion.status
                            )}
                        </span>

                    </div>


                    <h3>
                        ${escapeHtml(
                            promotion.name
                        )}
                    </h3>


                    <p class="promotion-description">
                        ${escapeHtml(
                            promotion.description
                            ||
                            "No description."
                        )}
                    </p>


                    <div class="discount-box">

                        <span>
                            Offer
                        </span>

                        <strong>
                            ${getDiscountLabel(
                                promotion
                            )}
                        </strong>

                    </div>


                    <div class="promotion-info">

                        <div class="info-row">

                            <span>
                                Applies To
                            </span>

                            <strong>
                                ${escapeHtml(
                                    promotion.targetName
                                    ||
                                    promotion.targetType
                                    ||
                                    "All"
                                )}
                            </strong>

                        </div>


                        <div class="info-row">

                            <span>
                                Period
                            </span>

                            <strong>
                                ${formatDate(
                                    promotion.startDate
                                )}
                                -
                                ${formatDate(
                                    promotion.endDate
                                )}
                            </strong>

                        </div>


                        <div class="info-row">

                            <span>
                                Usage
                            </span>

                            <strong>
                                ${Number(
                                    promotion.usedCount || 0
                                )}
                                ${
                                    Number(
                                        promotion.usageLimit || 0
                                    ) > 0
                                        ? `/ ${promotion.usageLimit}`
                                        : "/ Unlimited"
                                }
                            </strong>

                        </div>

                    </div>


                    <div class="progress-wrapper">

                        <div class="progress-top">

                            <span>
                                Promotion usage
                            </span>

                            <span>
                                ${progress}%
                            </span>

                        </div>


                        <div class="progress-bar">

                            <div
                                class="progress-fill"
                                style="width:${progress}%"
                            ></div>

                        </div>

                    </div>


                    <div class="card-actions">

                        <button
                            type="button"
                            class="action-btn toggle-btn"
                            data-id="${promotion.id}"
                            title="${
                                promotion.status ===
                                "Disabled"
                                    ? "Enable"
                                    : "Disable"
                            }"
                        >
                            <i
                                class="fa-solid ${
                                    promotion.status ===
                                    "Disabled"
                                        ? "fa-play"
                                        : "fa-pause"
                                }"
                            ></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn edit-btn"
                            data-id="${promotion.id}"
                            title="Edit Promotion"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn delete-btn"
                            data-id="${promotion.id}"
                            title="Delete Promotion"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                `;


                promotionsGrid.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".edit-btn"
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
                ".delete-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDeleteModal(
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
                ".toggle-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            togglePromotion(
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


        clearPromotionForm();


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


        document.getElementById(
            "promotionName"
        ).value =
            promotion.name ||
            "";


        document.getElementById(
            "promotionType"
        ).value =
            promotion.type ||
            "Percentage";


        document.getElementById(
            "discountValue"
        ).value =
            Number(
                promotion.discountValue || 0
            );


        document.getElementById(
            "targetType"
        ).value =
            promotion.targetType ||
            "All";


        document.getElementById(
            "targetName"
        ).value =
            promotion.targetName ||
            "";


        document.getElementById(
            "startDate"
        ).value =
            promotion.startDate ||
            "";


        document.getElementById(
            "endDate"
        ).value =
            promotion.endDate ||
            "";


        document.getElementById(
            "usageLimit"
        ).value =
            Number(
                promotion.usageLimit || 0
            );


        document.getElementById(
            "promotionStatus"
        ).value =
            ["Active", "Scheduled", "Disabled"]
                .includes(
                    promotion.status
                )
                ? promotion.status
                : "Active";


        document.getElementById(
            "promotionDescription"
        ).value =
            promotion.description ||
            "";


        updateDiscountInput();


        clearError();


        promotionModal.classList.add(
            "show"
        );

    }


    function closePromotionModal() {

        editingPromotionId =
            null;


        promotionModal.classList.remove(
            "show"
        );

    }


    function clearPromotionForm() {

        document.getElementById(
            "promotionName"
        ).value =
            "";


        document.getElementById(
            "promotionType"
        ).value =
            "Percentage";


        document.getElementById(
            "discountValue"
        ).value =
            "";


        document.getElementById(
            "targetType"
        ).value =
            "All";


        document.getElementById(
            "targetName"
        ).value =
            "Entire Platform";


        document.getElementById(
            "startDate"
        ).value =
            "";


        document.getElementById(
            "endDate"
        ).value =
            "";


        document.getElementById(
            "usageLimit"
        ).value =
            "0";


        document.getElementById(
            "promotionStatus"
        ).value =
            "Active";


        document.getElementById(
            "promotionDescription"
        ).value =
            "";


        updateDiscountInput();


        clearError();

    }


    function savePromotion() {

        clearError();


        const name =
            document.getElementById(
                "promotionName"
            )
                .value
                .trim();


        const type =
            document.getElementById(
                "promotionType"
            ).value;


        const discountValue =
            Number(
                document.getElementById(
                    "discountValue"
                ).value || 0
            );


        const targetType =
            document.getElementById(
                "targetType"
            ).value;


        const targetName =
            document.getElementById(
                "targetName"
            )
                .value
                .trim();


        const startDate =
            document.getElementById(
                "startDate"
            ).value;


        const endDate =
            document.getElementById(
                "endDate"
            ).value;


        const usageLimit =
            Number(
                document.getElementById(
                    "usageLimit"
                ).value || 0
            );


        const status =
            document.getElementById(
                "promotionStatus"
            ).value;


        const description =
            document.getElementById(
                "promotionDescription"
            )
                .value
                .trim();


        if (!name) {

            showError(
                "Please enter a promotion name."
            );


            return;

        }


        if (
            !startDate
            ||
            !endDate
        ) {

            showError(
                "Please select the promotion start and end dates."
            );


            return;

        }


        if (
            new Date(
                `${endDate}T00:00:00`
            )
            <
            new Date(
                `${startDate}T00:00:00`
            )
        ) {

            showError(
                "End date cannot be before the start date."
            );


            return;

        }


        if (
            type !==
            "Free Delivery"
            &&
            discountValue <= 0
        ) {

            showError(
                "Please enter a valid discount value."
            );


            return;

        }


        if (
            type ===
            "Percentage"
            &&
            discountValue > 100
        ) {

            showError(
                "Percentage discount cannot exceed 100%."
            );


            return;

        }


        const now =
            new Date()
                .toISOString();


        if (
            editingPromotionId ===
            null
        ) {

            promotions.push(
                {
                    id:
                        generatePromotionId(),

                    name,

                    type,

                    discountValue:
                        type ===
                        "Free Delivery"
                            ? 0
                            : discountValue,

                    targetType,

                    targetName:
                        targetName
                        ||
                        (
                            targetType ===
                            "All"
                                ? "Entire Platform"
                                : targetType
                        ),

                    startDate,

                    endDate,

                    usageLimit:

                        Math.max(
                            0,
                            usageLimit
                        ),

                    usedCount:
                        0,

                    status,

                    description,

                    createdAt:
                        now,

                    updatedAt:
                        now
                }
            );

        } else {

            const index =
                promotions.findIndex(
                    function (promotion) {

                        return (
                            Number(
                                promotion.id
                            )
                            ===
                            Number(
                                editingPromotionId
                            )
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            promotions[index] = {

                ...promotions[index],

                name,

                type,

                discountValue:
                    type ===
                    "Free Delivery"
                        ? 0
                        : discountValue,

                targetType,

                targetName:
                    targetName
                    ||
                    (
                        targetType ===
                        "All"
                            ? "Entire Platform"
                            : targetType
                    ),

                startDate,

                endDate,

                usageLimit:
                    Math.max(
                        0,
                        usageLimit
                    ),

                status,

                description,

                updatedAt:
                    now
            };

        }


        savePromotions();


        syncStatuses();


        closePromotionModal();


        updateStatistics();

        filterPromotions();


        showToast(
            editingPromotionId === null
                ? "Promotion created successfully."
                : "Promotion updated successfully."
        );

    }


    function togglePromotion(id) {

        const index =
            promotions.findIndex(
                function (promotion) {

                    return (
                        Number(
                            promotion.id
                        )
                        ===
                        Number(
                            id
                        )
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        if (
            promotions[index].status ===
            "Disabled"
        ) {

            promotions[index].status =
                getDateBasedStatus(
                    promotions[index]
                );

        } else {

            promotions[index].status =
                "Disabled";

        }


        promotions[index].updatedAt =
            new Date()
                .toISOString();


        savePromotions();


        updateStatistics();

        filterPromotions();


        showToast(
            "Promotion status updated."
        );

    }


    function getDateBasedStatus(
        promotion
    ) {

        const today =
            new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );


        const start =
            parseDate(
                promotion.startDate
            );


        const end =
            parseDate(
                promotion.endDate
            );


        if (
            end
            &&
            end < today
        ) {

            return "Expired";

        }


        if (
            start
            &&
            start > today
        ) {

            return "Scheduled";

        }


        return "Active";

    }


    function openDeleteModal(id) {

        deletingPromotionId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingPromotionId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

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
                        Number(
                            promotion.id
                        )
                        !==
                        Number(
                            deletingPromotionId
                        )
                    );

                }
            );


        savePromotions();


        closeDeleteModal();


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


        const type =
            typeFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            promotions.filter(
                function (promotion) {

                    const matchesSearch =

                        String(
                            promotion.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            promotion.name || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            promotion.targetName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            promotion.description || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        promotion.type ===
                        type;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        promotion.status ===
                        status;


                    return (
                        matchesSearch
                        &&
                        matchesType
                        &&
                        matchesStatus
                    );

                }
            );


        filtered =
            sortPromotions(
                filtered
            );


        renderPromotions(
            filtered
        );

    }


    function sortPromotions(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.createdAt)
                            -
                            new Date(b.createdAt)
                        );

                    }
                );

                break;


            case "EndingSoon":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(
                                `${a.endDate}T00:00:00`
                            )
                            -
                            new Date(
                                `${b.endDate}T00:00:00`
                            )
                        );

                    }
                );

                break;


            case "MostUsed":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.usedCount || 0
                            )
                            -
                            Number(
                                a.usedCount || 0
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

        }


        return sorted;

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


        const totalUses =
            promotions.reduce(
                function (
                    total,
                    promotion
                ) {

                    return (
                        total
                        +
                        Number(
                            promotion.usedCount || 0
                        )
                    );

                },
                0
            );


        document.getElementById(
            "totalUses"
        ).textContent =
            totalUses;

    }


    function generatePromotionId() {

        if (
            promotions.length ===
            0
        ) {

            return 17001;

        }


        const ids =
            promotions.map(
                function (promotion) {

                    return Number(
                        promotion.id || 0
                    );

                }
            );


        return Math.max(
            ...ids,
            17000
        ) + 1;

    }


    function getDiscountLabel(
        promotion
    ) {

        if (
            promotion.type ===
            "Free Delivery"
        ) {

            return "Free Delivery";

        }


        if (
            promotion.type ===
            "Percentage"
        ) {

            return `${Number(
                promotion.discountValue || 0
            )}% OFF`;

        }


        return `JOD ${Number(
            promotion.discountValue || 0
        ).toFixed(2)} OFF`;

    }


    function getUsageProgress(
        promotion
    ) {

        const limit =
            Number(
                promotion.usageLimit || 0
            );


        const used =
            Number(
                promotion.usedCount || 0
            );


        if (
            limit <= 0
        ) {

            return 0;

        }


        return Math.min(
            100,
            Math.round(
                used
                /
                limit
                *
                100
            )
        );

    }


    function updateDiscountInput() {

        const type =
            document.getElementById(
                "promotionType"
            ).value;


        const input =
            document.getElementById(
                "discountValue"
            );


        if (
            type ===
            "Free Delivery"
        ) {

            input.value =
                "0";


            input.disabled =
                true;

        } else {

            input.disabled =
                false;

        }

    }


    function parseDate(value) {

        if (!value) {

            return null;

        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return null;

        }


        return date;

    }


    function formatDate(value) {

        const date =
            parseDate(
                value
            );


        if (!date) {

            return "-";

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


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

    }


    function escapeHtml(value) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(
                value || ""
            );


        return div.innerHTML;

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function clearError() {

        formError.textContent =
            "";


        formError.classList.remove(
            "show"
        );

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


    function loadAdminInfo() {

        const profile =
            localStorage.getItem(
                "adminProfile"
            );


        const currentUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        let admin =
            null;


        try {

            if (profile) {

                admin =
                    JSON.parse(
                        profile
                    );

            } else if (
                currentUser
            ) {

                admin =
                    JSON.parse(
                        currentUser
                    );

            }

        } catch (error) {

            admin =
                null;

        }


        if (admin) {

            document.getElementById(
                "headerAdminName"
            ).textContent =
                admin.name
                ||
                "Administrator";

        }

    }


    document.getElementById(
        "createPromotionBtn"
    ).addEventListener(
        "click",
        openCreatePromotion
    );


    document.getElementById(
        "closePromotionModal"
    ).addEventListener(
        "click",
        closePromotionModal
    );


    document.getElementById(
        "savePromotionBtn"
    ).addEventListener(
        "click",
        savePromotion
    );


    document.getElementById(
        "promotionType"
    ).addEventListener(
        "change",
        updateDiscountInput
    );


    document.getElementById(
        "cancelDeleteBtn"
    ).addEventListener(
        "click",
        closeDeleteModal
    );


    document.getElementById(
        "confirmDeleteBtn"
    ).addEventListener(
        "click",
        confirmDelete
    );


    promotionSearch.addEventListener(
        "input",
        filterPromotions
    );


    typeFilter.addEventListener(
        "change",
        filterPromotions
    );


    statusFilter.addEventListener(
        "change",
        filterPromotions
    );


    sortFilter.addEventListener(
        "change",
        filterPromotions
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


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                closeDeleteModal();

            }

        }
    );


    document.getElementById(
        "logoutBtn"
    ).addEventListener(
        "click",
        function () {

            EventBoxAuth.sessionData.removeItem(
                "currentUser"
            );


            window.location.href =
                "admin-login.html";

        }
    );


    loadAdminInfo();

    syncStatuses();

    updateStatistics();

    filterPromotions();

});