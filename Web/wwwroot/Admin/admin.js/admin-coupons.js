document.addEventListener("DOMContentLoaded", function () {

    const couponsTableBody =
        document.getElementById(
            "couponsTableBody"
        );

    const couponSearch =
        document.getElementById(
            "couponSearch"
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

    const couponModal =
        document.getElementById(
            "couponModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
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


    let editingCouponId =
        null;


    let deletingCouponId =
        null;


    const defaultCoupons = [
        {
            id: 18001,
            code: "EVENT20",
            type: "Percentage",
            discountValue: 20,
            targetType: "All",
            targetName: "Entire Platform",
            minimumOrder: 30,
            usageLimit: 100,
            usedCount: 42,
            perCustomerLimit: 1,
            startDate: "2026-10-01",
            endDate: "2026-10-31",
            status: "Active",
            description: "20% off eligible Event Box purchases.",
            createdAt: "2026-09-28T10:00:00"
        },

        {
            id: 18002,
            code: "GIFT10",
            type: "Fixed",
            discountValue: 10,
            targetType: "Category",
            targetName: "Gift Boxes",
            minimumOrder: 40,
            usageLimit: 80,
            usedCount: 26,
            perCustomerLimit: 2,
            startDate: "2026-10-05",
            endDate: "2026-10-25",
            status: "Active",
            description: "JOD 10 discount on qualifying gift box orders.",
            createdAt: "2026-10-02T12:00:00"
        },

        {
            id: 18003,
            code: "FREEDEL",
            type: "Free Delivery",
            discountValue: 0,
            targetType: "Products",
            targetName: "Products",
            minimumOrder: 25,
            usageLimit: 150,
            usedCount: 81,
            perCustomerLimit: 1,
            startDate: "2026-10-15",
            endDate: "2026-11-01",
            status: "Scheduled",
            description: "Free delivery on qualifying product orders.",
            createdAt: "2026-10-08T09:00:00"
        },

        {
            id: 18004,
            code: "PHOTO15",
            type: "Percentage",
            discountValue: 15,
            targetType: "Services",
            targetName: "Photography",
            minimumOrder: 60,
            usageLimit: 50,
            usedCount: 19,
            perCustomerLimit: 1,
            startDate: "2026-09-01",
            endDate: "2026-09-30",
            status: "Expired",
            description: "15% discount on photography bookings.",
            createdAt: "2026-08-28T11:00:00"
        },

        {
            id: 18005,
            code: "CRAFT5",
            type: "Fixed",
            discountValue: 5,
            targetType: "Shop Owner",
            targetName: "Craft Corner",
            minimumOrder: 20,
            usageLimit: 60,
            usedCount: 7,
            perCustomerLimit: 1,
            startDate: "2026-10-01",
            endDate: "2026-10-30",
            status: "Disabled",
            description: "Special Craft Corner coupon.",
            createdAt: "2026-09-30T08:30:00"
        }
    ];


    function getCoupons() {

        const stored =
            localStorage.getItem(
                "adminCoupons"
            );


        if (!stored) {

            localStorage.setItem(
                "adminCoupons",
                JSON.stringify(
                    defaultCoupons
                )
            );


            return [
                ...defaultCoupons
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


    let coupons =
        getCoupons();


    function saveCoupons() {

        localStorage.setItem(
            "adminCoupons",
            JSON.stringify(
                coupons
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


        coupons.forEach(
            function (coupon) {

                if (
                    coupon.status ===
                    "Disabled"
                ) {

                    return;

                }


                const start =
                    parseDate(
                        coupon.startDate
                    );


                const end =
                    parseDate(
                        coupon.endDate
                    );


                let status =
                    coupon.status;


                if (
                    end &&
                    end < today
                ) {

                    status =
                        "Expired";

                } else if (
                    start &&
                    start > today
                ) {

                    status =
                        "Scheduled";

                } else {

                    status =
                        "Active";

                }


                if (
                    status !==
                    coupon.status
                ) {

                    coupon.status =
                        status;


                    changed =
                        true;

                }

            }
        );


        if (changed) {

            saveCoupons();

        }

    }


    function renderCoupons(
        data = coupons
    ) {

        couponsTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (coupon) {

                const row =
                    document.createElement(
                        "tr"
                    );


                const progress =
                    getUsageProgress(
                        coupon
                    );


                row.innerHTML = `

                    <td>

                        <span class="coupon-code">
                            ${escapeHtml(
                                coupon.code
                            )}
                        </span>

                    </td>


                    <td>

                        <span
                            class="type-badge type-${normalize(coupon.type)}"
                        >
                            ${escapeHtml(
                                coupon.type
                            )}
                        </span>

                    </td>


                    <td>
                        <strong>
                            ${getDiscountLabel(
                                coupon
                            )}
                        </strong>
                    </td>


                    <td>
                        ${escapeHtml(
                            coupon.targetName
                            ||
                            coupon.targetType
                            ||
                            "All"
                        )}
                    </td>


                    <td>
                        ${formatMoney(
                            coupon.minimumOrder
                        )}
                    </td>


                    <td>

                        <div class="usage-cell">

                            <span>
                                ${Number(
                                    coupon.usedCount || 0
                                )}
                                ${
                                    Number(
                                        coupon.usageLimit || 0
                                    ) > 0
                                        ? `/ ${coupon.usageLimit}`
                                        : "/ Unlimited"
                                }
                            </span>

                            <div class="usage-bar">

                                <div
                                    class="usage-fill"
                                    style="width:${progress}%"
                                ></div>

                            </div>

                        </div>

                    </td>


                    <td>
                        ${formatDate(
                            coupon.endDate
                        )}
                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(coupon.status)}"
                        >
                            ${escapeHtml(
                                coupon.status
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn toggle-btn"
                                data-id="${coupon.id}"
                                title="${
                                    coupon.status ===
                                    "Disabled"
                                        ? "Enable Coupon"
                                        : "Disable Coupon"
                                }"
                            >
                                <i
                                    class="fa-solid ${
                                        coupon.status ===
                                        "Disabled"
                                            ? "fa-play"
                                            : "fa-pause"
                                    }"
                                ></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn edit-btn"
                                data-id="${coupon.id}"
                                title="Edit Coupon"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn"
                                data-id="${coupon.id}"
                                title="Delete Coupon"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </td>

                `;


                couponsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".edit-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditCoupon(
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

                            toggleCoupon(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openCreateCoupon() {

        editingCouponId =
            null;


        document.getElementById(
            "couponModalTitle"
        ).textContent =
            "Create Coupon";


        clearCouponForm();


        couponModal.classList.add(
            "show"
        );

    }


    function openEditCoupon(id) {

        const coupon =
            coupons.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!coupon) {

            return;

        }


        editingCouponId =
            coupon.id;


        document.getElementById(
            "couponModalTitle"
        ).textContent =
            "Edit Coupon";


        document.getElementById(
            "couponCode"
        ).value =
            coupon.code ||
            "";


        document.getElementById(
            "discountType"
        ).value =
            coupon.type ||
            "Percentage";


        document.getElementById(
            "discountValue"
        ).value =
            Number(
                coupon.discountValue || 0
            );


        document.getElementById(
            "targetType"
        ).value =
            coupon.targetType ||
            "All";


        document.getElementById(
            "targetName"
        ).value =
            coupon.targetName ||
            "";


        document.getElementById(
            "minimumOrder"
        ).value =
            Number(
                coupon.minimumOrder || 0
            );


        document.getElementById(
            "usageLimit"
        ).value =
            Number(
                coupon.usageLimit || 0
            );


        document.getElementById(
            "perCustomerLimit"
        ).value =
            Number(
                coupon.perCustomerLimit || 1
            );


        document.getElementById(
            "startDate"
        ).value =
            coupon.startDate ||
            "";


        document.getElementById(
            "endDate"
        ).value =
            coupon.endDate ||
            "";


        document.getElementById(
            "couponStatus"
        ).value =
            ["Active", "Scheduled", "Disabled"]
                .includes(
                    coupon.status
                )
                ? coupon.status
                : "Active";


        document.getElementById(
            "couponDescription"
        ).value =
            coupon.description ||
            "";


        updateDiscountInput();


        clearError();


        couponModal.classList.add(
            "show"
        );

    }


    function clearCouponForm() {

        document.getElementById(
            "couponCode"
        ).value =
            "";


        document.getElementById(
            "discountType"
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
            "minimumOrder"
        ).value =
            "0";


        document.getElementById(
            "usageLimit"
        ).value =
            "0";


        document.getElementById(
            "perCustomerLimit"
        ).value =
            "1";


        document.getElementById(
            "startDate"
        ).value =
            "";


        document.getElementById(
            "endDate"
        ).value =
            "";


        document.getElementById(
            "couponStatus"
        ).value =
            "Active";


        document.getElementById(
            "couponDescription"
        ).value =
            "";


        updateDiscountInput();


        clearError();

    }


    function closeCouponModal() {

        editingCouponId =
            null;


        couponModal.classList.remove(
            "show"
        );

    }


    function saveCoupon() {

        clearError();


        const code =
            document.getElementById(
                "couponCode"
            )
                .value
                .trim()
                .toUpperCase()
                .replace(/\s+/g, "");


        const type =
            document.getElementById(
                "discountType"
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


        const minimumOrder =
            Number(
                document.getElementById(
                    "minimumOrder"
                ).value || 0
            );


        const usageLimit =
            Number(
                document.getElementById(
                    "usageLimit"
                ).value || 0
            );


        const perCustomerLimit =
            Number(
                document.getElementById(
                    "perCustomerLimit"
                ).value || 1
            );


        const startDate =
            document.getElementById(
                "startDate"
            ).value;


        const endDate =
            document.getElementById(
                "endDate"
            ).value;


        const status =
            document.getElementById(
                "couponStatus"
            ).value;


        const description =
            document.getElementById(
                "couponDescription"
            )
                .value
                .trim();


        if (!code) {

            showError(
                "Please enter a coupon code."
            );


            return;

        }


        const duplicate =
            coupons.some(
                function (coupon) {

                    return (
                        coupon.code
                            .toUpperCase()
                        ===
                        code

                        &&

                        Number(
                            coupon.id
                        )
                        !==
                        Number(
                            editingCouponId
                        )
                    );

                }
            );


        if (duplicate) {

            showError(
                "This coupon code already exists."
            );


            return;

        }


        if (
            !startDate ||
            !endDate
        ) {

            showError(
                "Please select the start and expiry dates."
            );


            return;

        }


        if (
            parseDate(endDate)
            <
            parseDate(startDate)
        ) {

            showError(
                "Expiry date cannot be before the start date."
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


        if (
            minimumOrder < 0 ||
            usageLimit < 0 ||
            perCustomerLimit < 1
        ) {

            showError(
                "Please enter valid coupon limits."
            );


            return;

        }


        const now =
            new Date()
                .toISOString();


        if (
            editingCouponId ===
            null
        ) {

            coupons.push(
                {
                    id:
                        generateCouponId(),

                    code,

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

                    minimumOrder,

                    usageLimit,

                    usedCount:
                        0,

                    perCustomerLimit,

                    startDate,

                    endDate,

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
                coupons.findIndex(
                    function (coupon) {

                        return (
                            Number(
                                coupon.id
                            )
                            ===
                            Number(
                                editingCouponId
                            )
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            coupons[index] = {

                ...coupons[index],

                code,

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

                minimumOrder,

                usageLimit,

                perCustomerLimit,

                startDate,

                endDate,

                status,

                description,

                updatedAt:
                    now
            };

        }


        saveCoupons();


        syncStatuses();


        const wasEditing =
            editingCouponId !==
            null;


        closeCouponModal();


        updateStatistics();

        filterCoupons();


        showToast(
            wasEditing
                ? "Coupon updated successfully."
                : "Coupon created successfully."
        );

    }


    function toggleCoupon(id) {

        const index =
            coupons.findIndex(
                function (coupon) {

                    return (
                        Number(coupon.id) ===
                        Number(id)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        if (
            coupons[index].status ===
            "Disabled"
        ) {

            coupons[index].status =
                getDateBasedStatus(
                    coupons[index]
                );

        } else {

            coupons[index].status =
                "Disabled";

        }


        coupons[index].updatedAt =
            new Date()
                .toISOString();


        saveCoupons();


        updateStatistics();

        filterCoupons();


        showToast(
            "Coupon status updated."
        );

    }


    function getDateBasedStatus(coupon) {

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
                coupon.startDate
            );


        const end =
            parseDate(
                coupon.endDate
            );


        if (
            end &&
            end < today
        ) {

            return "Expired";

        }


        if (
            start &&
            start > today
        ) {

            return "Scheduled";

        }


        return "Active";

    }


    function openDeleteModal(id) {

        deletingCouponId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingCouponId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingCouponId ===
            null
        ) {

            return;

        }


        coupons =
            coupons.filter(
                function (coupon) {

                    return (
                        Number(
                            coupon.id
                        )
                        !==
                        Number(
                            deletingCouponId
                        )
                    );

                }
            );


        saveCoupons();


        closeDeleteModal();


        updateStatistics();

        filterCoupons();


        showToast(
            "Coupon deleted successfully."
        );

    }


    function filterCoupons() {

        const search =
            couponSearch
                .value
                .trim()
                .toLowerCase();


        const type =
            typeFilter.value;


        const status =
            statusFilter.value;


        let filtered =
            coupons.filter(
                function (coupon) {

                    const matchesSearch =

                        String(
                            coupon.code || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            coupon.description || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            coupon.targetName || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesType =

                        type ===
                        "All"

                        ||

                        coupon.type ===
                        type;


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        coupon.status ===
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
            sortCoupons(
                filtered
            );


        renderCoupons(
            filtered
        );

    }


    function sortCoupons(data) {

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


            case "EndingSoon":

                sorted.sort(
                    function (a, b) {

                        return (
                            parseDate(
                                a.endDate
                            )
                            -
                            parseDate(
                                b.endDate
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
            "totalCoupons"
        ).textContent =
            coupons.length;


        document.getElementById(
            "activeCoupons"
        ).textContent =
            coupons.filter(
                function (coupon) {

                    return (
                        coupon.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "expiredCoupons"
        ).textContent =
            coupons.filter(
                function (coupon) {

                    return (
                        coupon.status ===
                        "Expired"
                    );

                }
            ).length;


        document.getElementById(
            "totalUses"
        ).textContent =
            coupons.reduce(
                function (
                    total,
                    coupon
                ) {

                    return (
                        total
                        +
                        Number(
                            coupon.usedCount || 0
                        )
                    );

                },
                0
            );

    }


    function generateCouponId() {

        if (
            coupons.length ===
            0
        ) {

            return 18001;

        }


        return (
            Math.max(
                ...coupons.map(
                    function (coupon) {

                        return Number(
                            coupon.id || 0
                        );

                    }
                ),
                18000
            )
            +
            1
        );

    }


    function generateCouponCode() {

        const words = [
            "EVENT",
            "GIFT",
            "SAVE",
            "BOX",
            "DEAL"
        ];


        const word =
            words[
                Math.floor(
                    Math.random()
                    *
                    words.length
                )
            ];


        const number =
            Math.floor(
                Math.random() * 90
            )
            +
            10;


        document.getElementById(
            "couponCode"
        ).value =
            `${word}${number}`;

    }


    function updateDiscountInput() {

        const type =
            document.getElementById(
                "discountType"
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


    function getDiscountLabel(coupon) {

        if (
            coupon.type ===
            "Free Delivery"
        ) {

            return "Free Delivery";

        }


        if (
            coupon.type ===
            "Percentage"
        ) {

            return `${Number(
                coupon.discountValue || 0
            )}%`;

        }


        return formatMoney(
            coupon.discountValue
        );

    }


    function getUsageProgress(coupon) {

        const limit =
            Number(
                coupon.usageLimit || 0
            );


        if (
            limit <= 0
        ) {

            return 0;

        }


        return Math.min(
            100,
            Math.round(
                Number(
                    coupon.usedCount || 0
                )
                /
                limit
                *
                100
            )
        );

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


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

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
        "createCouponBtn"
    ).addEventListener(
        "click",
        openCreateCoupon
    );


    document.getElementById(
        "closeCouponModal"
    ).addEventListener(
        "click",
        closeCouponModal
    );


    document.getElementById(
        "saveCouponBtn"
    ).addEventListener(
        "click",
        saveCoupon
    );


    document.getElementById(
        "generateCodeBtn"
    ).addEventListener(
        "click",
        generateCouponCode
    );


    document.getElementById(
        "discountType"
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


    couponSearch.addEventListener(
        "input",
        filterCoupons
    );


    typeFilter.addEventListener(
        "change",
        filterCoupons
    );


    statusFilter.addEventListener(
        "change",
        filterCoupons
    );


    sortFilter.addEventListener(
        "change",
        filterCoupons
    );


    couponModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                couponModal
            ) {

                closeCouponModal();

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

    filterCoupons();

});