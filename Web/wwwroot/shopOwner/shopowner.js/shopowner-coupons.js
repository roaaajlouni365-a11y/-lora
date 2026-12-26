document.addEventListener("DOMContentLoaded", function () {

    const couponsTableBody =
        document.getElementById("couponsTableBody");

    const couponSearch =
        document.getElementById("couponSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const typeFilter =
        document.getElementById("typeFilter");

    const emptyState =
        document.getElementById("emptyState");

    const couponModal =
        document.getElementById("couponModal");

    const deleteModal =
        document.getElementById("deleteModal");

    const couponName =
        document.getElementById("couponName");

    const couponCode =
        document.getElementById("couponCode");

    const couponType =
        document.getElementById("couponType");

    const couponValue =
        document.getElementById("couponValue");

    const minimumOrder =
        document.getElementById("minimumOrder");

    const usageLimit =
        document.getElementById("usageLimit");

    const startDate =
        document.getElementById("startDate");

    const endDate =
        document.getElementById("endDate");

    const couponStatus =
        document.getElementById("couponStatus");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let editingCouponId = null;
    let deletingCouponId = null;


    const defaultCoupons = [
        {
            id: 10001,
            name: "Welcome Discount",
            code: "WELCOME10",
            type: "Percentage",
            value: 10,
            minimumOrder: 20,
            usageLimit: 100,
            used: 36,
            startDate: "2026-10-01",
            endDate: "2026-10-31",
            status: "Active"
        },

        {
            id: 10002,
            name: "Gift Box Offer",
            code: "GIFT5",
            type: "Fixed",
            value: 5,
            minimumOrder: 30,
            usageLimit: 50,
            used: 19,
            startDate: "2026-10-05",
            endDate: "2026-10-25",
            status: "Active"
        },

        {
            id: 10003,
            name: "Old Customer Offer",
            code: "LOYAL15",
            type: "Percentage",
            value: 15,
            minimumOrder: 50,
            usageLimit: 75,
            used: 58,
            startDate: "2026-09-01",
            endDate: "2026-09-30",
            status: "Expired"
        },

        {
            id: 10004,
            name: "Weekend Discount",
            code: "WEEKEND20",
            type: "Percentage",
            value: 20,
            minimumOrder: 40,
            usageLimit: 30,
            used: 6,
            startDate: "2026-10-15",
            endDate: "2026-10-22",
            status: "Inactive"
        }
    ];


    function getCoupons() {

        const stored =
            localStorage.getItem(
                "shopOwnerCoupons"
            );


        if (!stored) {

            localStorage.setItem(
                "shopOwnerCoupons",
                JSON.stringify(defaultCoupons)
            );


            return defaultCoupons;

        }


        try {

            return JSON.parse(stored);

        } catch (error) {

            return [];

        }

    }


    let coupons =
        getCoupons();


    function saveCoupons() {

        localStorage.setItem(
            "shopOwnerCoupons",
            JSON.stringify(coupons)
        );

    }


    function updateExpiredCoupons() {

        const today =
            new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );


        let changed = false;


        coupons.forEach(
            function (coupon) {

                if (!coupon.endDate) {
                    return;
                }


                const end =
                    new Date(
                        `${coupon.endDate}T00:00:00`
                    );


                if (
                    end < today
                    &&
                    coupon.status !==
                    "Expired"
                ) {

                    coupon.status =
                        "Expired";

                    changed = true;

                }

            }
        );


        if (changed) {
            saveCoupons();
        }

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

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


    function getDiscountText(coupon) {

        if (
            coupon.type ===
            "Percentage"
        ) {

            return `${coupon.value}%`;

        }


        return formatMoney(
            coupon.value
        );

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(status)
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderCoupons(
        data = coupons
    ) {

        couponsTableBody.innerHTML =
            "";


        if (data.length === 0) {

            document.querySelector(
                ".table-wrapper"
            ).style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        document.querySelector(
            ".table-wrapper"
        ).style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (coupon) {

                const usagePercent =
                    coupon.usageLimit > 0
                        ? Math.min(
                            100,
                            Number(coupon.used || 0) /
                            Number(coupon.usageLimit) *
                            100
                        )
                        : 0;


                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>

                        <div class="coupon-cell">

                            <div class="coupon-icon">
                                <i class="fa-solid fa-ticket"></i>
                            </div>

                            <div>

                                <strong>
                                    ${escapeHtml(coupon.name)}
                                </strong>

                                <span class="coupon-code">
                                    ${escapeHtml(coupon.code)}
                                </span>

                            </div>

                        </div>

                    </td>


                    <td class="discount-text">
                        ${getDiscountText(coupon)}
                    </td>


                    <td>
                        ${formatMoney(coupon.minimumOrder)}
                    </td>


                    <td>

                        <div class="usage-wrap">

                            <div class="usage-text">

                                <span>
                                    ${coupon.used || 0} used
                                </span>

                                <span>
                                    ${coupon.usageLimit}
                                </span>

                            </div>

                            <div class="usage-bar">

                                <div
                                    class="usage-fill"
                                    style="width:${usagePercent}%"
                                ></div>

                            </div>

                        </div>

                    </td>


                    <td>
                        ${formatDate(coupon.endDate)}
                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(coupon.status)}"
                        >
                            ${coupon.status}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <button
                                type="button"
                                class="action-btn copy-btn"
                                data-id="${coupon.id}"
                                title="Copy Code"
                            >
                                <i class="fa-regular fa-copy"></i>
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
                                class="action-btn delete-action delete-btn-row"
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


        attachTableEvents();

    }


    function attachTableEvents() {

        document
            .querySelectorAll(
                ".copy-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            copyCouponCode(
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
                ".delete-btn-row"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            deletingCouponId =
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

    }


    function openCreateCoupon() {

        editingCouponId =
            null;


        document.getElementById(
            "couponModalTitle"
        ).textContent =
            "Create Coupon";


        couponName.value =
            "";

        couponCode.value =
            "";

        couponType.value =
            "Percentage";

        couponValue.value =
            "";

        minimumOrder.value =
            "0";

        usageLimit.value =
            "100";

        startDate.value =
            "";

        endDate.value =
            "";

        couponStatus.value =
            "Active";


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


        couponName.value =
            coupon.name;

        couponCode.value =
            coupon.code;

        couponType.value =
            coupon.type;

        couponValue.value =
            coupon.value;

        minimumOrder.value =
            coupon.minimumOrder;

        usageLimit.value =
            coupon.usageLimit;

        startDate.value =
            coupon.startDate;

        endDate.value =
            coupon.endDate;

        couponStatus.value =
            coupon.status === "Expired"
                ? "Inactive"
                : coupon.status;


        couponModal.classList.add(
            "show"
        );

    }


    function closeCouponModal() {

        couponModal.classList.remove(
            "show"
        );


        editingCouponId =
            null;

    }


    function generateCouponCode() {

        const words = [
            "EVENT",
            "GIFT",
            "SAVE",
            "LOVE",
            "BOX",
            "DEAL"
        ];


        const word =
            words[
                Math.floor(
                    Math.random() *
                    words.length
                )
            ];


        const number =
            Math.floor(
                10 +
                Math.random() *
                90
            );


        couponCode.value =
            `${word}${number}`;

    }


    function saveCoupon() {

        const name =
            couponName
                .value
                .trim();


        const code =
            couponCode
                .value
                .trim()
                .toUpperCase()
                .replace(/\s+/g, "");


        const type =
            couponType.value;


        const value =
            Number(
                couponValue.value
            );


        const minOrder =
            Number(
                minimumOrder.value || 0
            );


        const limit =
            Number(
                usageLimit.value
            );


        const start =
            startDate.value;


        const end =
            endDate.value;


        const status =
            couponStatus.value;


        if (!name) {

            alert(
                "Please enter the coupon name."
            );

            return;

        }


        if (!code) {

            alert(
                "Please enter the coupon code."
            );

            return;

        }


        const duplicate =
            coupons.some(
                function (coupon) {

                    return (
                        coupon.code
                            .toUpperCase() ===
                        code
                        &&
                        Number(coupon.id) !==
                        Number(editingCouponId)
                    );

                }
            );


        if (duplicate) {

            alert(
                "This coupon code already exists."
            );

            return;

        }


        if (
            !value ||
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
            !limit ||
            limit < 1
        ) {

            alert(
                "Usage limit must be at least 1."
            );

            return;

        }


        if (!start || !end) {

            alert(
                "Please choose the start and end dates."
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
            editingCouponId ===
            null
        ) {

            coupons.push(
                {
                    id:
                        Date.now(),

                    name:
                        name,

                    code:
                        code,

                    type:
                        type,

                    value:
                        value,

                    minimumOrder:
                        minOrder,

                    usageLimit:
                        limit,

                    used:
                        0,

                    startDate:
                        start,

                    endDate:
                        end,

                    status:
                        status
                }
            );


            showToast(
                "Coupon created successfully."
            );

        } else {

            const index =
                coupons.findIndex(
                    function (coupon) {

                        return (
                            Number(coupon.id) ===
                            Number(
                                editingCouponId
                            )
                        );

                    }
                );


            if (index === -1) {
                return;
            }


            coupons[index] = {
                ...coupons[index],

                name:
                    name,

                code:
                    code,

                type:
                    type,

                value:
                    value,

                minimumOrder:
                    minOrder,

                usageLimit:
                    limit,

                startDate:
                    start,

                endDate:
                    end,

                status:
                    status
            };


            showToast(
                "Coupon updated successfully."
            );

        }


        saveCoupons();

        closeCouponModal();

        updateStatistics();

        filterCoupons();

    }


    function deleteCoupon() {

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
                        Number(coupon.id) !==
                        Number(
                            deletingCouponId
                        )
                    );

                }
            );


        saveCoupons();


        deletingCouponId =
            null;


        deleteModal.classList.remove(
            "show"
        );


        updateStatistics();

        filterCoupons();


        showToast(
            "Coupon deleted successfully."
        );

    }


    function copyCouponCode(id) {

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


        if (
            navigator.clipboard
            &&
            navigator.clipboard.writeText
        ) {

            navigator.clipboard
                .writeText(
                    coupon.code
                )
                .then(
                    function () {

                        showToast(
                            `Coupon ${coupon.code} copied.`
                        );

                    }
                )
                .catch(
                    function () {

                        fallbackCopy(
                            coupon.code
                        );

                    }
                );

        } else {

            fallbackCopy(
                coupon.code
            );

        }

    }


    function fallbackCopy(text) {

        const textarea =
            document.createElement(
                "textarea"
            );


        textarea.value =
            text;


        document.body.appendChild(
            textarea
        );


        textarea.select();


        document.execCommand(
            "copy"
        );


        textarea.remove();


        showToast(
            `Coupon ${text} copied.`
        );

    }


    function filterCoupons() {

        const search =
            couponSearch
                .value
                .trim()
                .toLowerCase();


        const status =
            statusFilter.value;


        const type =
            typeFilter.value;


        const filtered =
            coupons.filter(
                function (coupon) {

                    const matchesSearch =

                        coupon.name
                            .toLowerCase()
                            .includes(search)

                        ||

                        coupon.code
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        status === "All"

                        ||

                        coupon.status ===
                        status;


                    const matchesType =

                        type === "All"

                        ||

                        coupon.type ===
                        type;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesType
                    );

                }
            );


        renderCoupons(
            filtered
        );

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
            "totalUses"
        ).textContent =
            coupons.reduce(
                function (total, coupon) {

                    return (
                        total +
                        Number(
                            coupon.used || 0
                        )
                    );

                },
                0
            );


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
            "createCouponBtn"
        )
        .addEventListener(
            "click",
            openCreateCoupon
        );


    document
        .getElementById(
            "closeCouponModal"
        )
        .addEventListener(
            "click",
            closeCouponModal
        );


    document
        .getElementById(
            "saveCouponBtn"
        )
        .addEventListener(
            "click",
            saveCoupon
        );


    document
        .getElementById(
            "generateCodeBtn"
        )
        .addEventListener(
            "click",
            generateCouponCode
        );


    couponCode.addEventListener(
        "input",
        function () {

            this.value =
                this.value
                    .toUpperCase()
                    .replace(/\s+/g, "");

        }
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


    couponSearch.addEventListener(
        "input",
        filterCoupons
    );


    statusFilter.addEventListener(
        "change",
        filterCoupons
    );


    typeFilter.addEventListener(
        "change",
        filterCoupons
    );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            function () {

                deletingCouponId =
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
            deleteCoupon
        );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                deletingCouponId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }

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
                JSON.parse(stored);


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


    updateExpiredCoupons();

    loadOwnerInfo();

    updateStatistics();

    filterCoupons();

});