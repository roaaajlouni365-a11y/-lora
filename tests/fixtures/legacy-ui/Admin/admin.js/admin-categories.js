document.addEventListener("DOMContentLoaded", function () {

    const categoryGrid =
        document.getElementById(
            "categoryGrid"
        );

    const categorySearch =
        document.getElementById(
            "categorySearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const categoryModal =
        document.getElementById(
            "categoryModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const categoryForm =
        document.getElementById(
            "categoryForm"
        );

    const categoryName =
        document.getElementById(
            "categoryName"
        );

    const categoryDescription =
        document.getElementById(
            "categoryDescription"
        );

    const categoryIcon =
        document.getElementById(
            "categoryIcon"
        );

    const categoryStatus =
        document.getElementById(
            "categoryStatus"
        );

    const descriptionCount =
        document.getElementById(
            "descriptionCount"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let editingCategoryId =
        null;

    let deletingCategoryId =
        null;


    const defaultCategories = [
        {
            id: 8001,
            name: "Gift Boxes",
            description: "Gift boxes for birthdays and special occasions.",
            icon: "fa-gift",
            status: "Active",
            createdAt: "2026-09-01"
        },
        {
            id: 8002,
            name: "Flowers",
            description: "Fresh bouquets and flower arrangements.",
            icon: "fa-seedling",
            status: "Active",
            createdAt: "2026-09-03"
        },
        {
            id: 8003,
            name: "Chocolate",
            description: "Chocolate gifts and premium sweet boxes.",
            icon: "fa-cookie-bite",
            status: "Active",
            createdAt: "2026-09-05"
        },
        {
            id: 8004,
            name: "Cakes",
            description: "Celebration cakes and custom cake designs.",
            icon: "fa-cake-candles",
            status: "Active",
            createdAt: "2026-09-08"
        },
        {
            id: 8005,
            name: "Custom Gifts",
            description: "Personalized and custom-made gift items.",
            icon: "fa-star",
            status: "Active",
            createdAt: "2026-09-10"
        },
        {
            id: 8006,
            name: "Handcraft",
            description: "Handmade items and creative products.",
            icon: "fa-palette",
            status: "Inactive",
            createdAt: "2026-09-12"
        }
    ];


    function getCategories() {

        const stored =
            localStorage.getItem(
                "adminCategories"
            );


        if (!stored) {

            localStorage.setItem(
                "adminCategories",
                JSON.stringify(
                    defaultCategories
                )
            );


            return [
                ...defaultCategories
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


    let categories =
        getCategories();


    function saveCategories() {

        localStorage.setItem(
            "adminCategories",
            JSON.stringify(
                categories
            )
        );

    }


    function getProducts() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminProducts"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getProductCount(
        categoryNameValue
    ) {

        return getProducts().filter(
            function (product) {

                return (
                    String(
                        product.category || ""
                    )
                        .toLowerCase()
                    ===
                    String(
                        categoryNameValue || ""
                    )
                        .toLowerCase()
                );

            }
        ).length;

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Active"
            )
                .toLowerCase()
        );

    }


    function renderCategories(
        data = categories
    ) {

        categoryGrid.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            categoryGrid.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        categoryGrid.style.display =
            "grid";


        emptyState.style.display =
            "none";


        data.forEach(
            function (category) {

                const productCount =
                    getProductCount(
                        category.name
                    );


                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "category-card";


                card.innerHTML = `

                    <div class="category-card-header">

                        <div class="category-icon">
                            <i class="fa-solid ${escapeAttribute(
                                category.icon ||
                                "fa-box"
                            )}"></i>
                        </div>


                        <div class="category-actions">

                            <button
                                type="button"
                                class="icon-btn edit-category-btn"
                                data-id="${category.id}"
                                title="Edit Category"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            <button
                                type="button"
                                class="icon-btn delete delete-category-btn"
                                data-id="${category.id}"
                                title="Delete Category"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </div>


                    <h3>
                        ${escapeHtml(category.name)}
                    </h3>


                    <p>
                        ${escapeHtml(
                            category.description ||
                            "No description."
                        )}
                    </p>


                    <div class="category-meta">

                        <span class="product-count">
                            <i class="fa-solid fa-box"></i>
                            ${productCount}
                            product${productCount === 1 ? "" : "s"}
                        </span>


                        <span
                            class="status-badge ${getStatusClass(category.status)}"
                        >
                            ${escapeHtml(
                                category.status ||
                                "Active"
                            )}
                        </span>

                    </div>

                `;


                categoryGrid.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".edit-category-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditModal(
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
                ".delete-category-btn"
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

    }


    function openAddModal() {

        editingCategoryId =
            null;


        document.getElementById(
            "categoryModalTitle"
        ).textContent =
            "Add Category";


        categoryForm.reset();


        categoryStatus.value =
            "Active";


        categoryIcon.value =
            "fa-gift";


        updateDescriptionCount();

        clearError();


        categoryModal.classList.add(
            "show"
        );


        categoryName.focus();

    }


    function openEditModal(id) {

        const category =
            categories.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!category) {
            return;
        }


        editingCategoryId =
            category.id;


        document.getElementById(
            "categoryModalTitle"
        ).textContent =
            "Edit Category";


        categoryName.value =
            category.name || "";


        categoryDescription.value =
            category.description || "";


        categoryIcon.value =
            category.icon ||
            "fa-gift";


        categoryStatus.value =
            category.status ||
            "Active";


        updateDescriptionCount();

        clearError();


        categoryModal.classList.add(
            "show"
        );

    }


    function closeCategoryModal() {

        editingCategoryId =
            null;


        categoryModal.classList.remove(
            "show"
        );

    }


    function generateCategoryId() {

        if (
            categories.length === 0
        ) {

            return 8001;

        }


        return (
            Math.max(
                ...categories.map(
                    function (category) {

                        return Number(
                            category.id || 0
                        );

                    }
                )
            )
            +
            1
        );

    }


    function categoryNameExists(
        value
    ) {

        return categories.some(
            function (category) {

                return (
                    String(category.name)
                        .toLowerCase()
                    ===
                    String(value)
                        .toLowerCase()

                    &&
                    Number(category.id) !==
                    Number(editingCategoryId)
                );

            }
        );

    }


    function saveCategory(
        event
    ) {

        event.preventDefault();


        clearError();


        const name =
            categoryName
                .value
                .trim();


        if (!name) {

            showError(
                "Please enter the category name."
            );

            return;

        }


        if (
            categoryNameExists(
                name
            )
        ) {

            showError(
                "A category with this name already exists."
            );

            return;

        }


        if (
            editingCategoryId ===
            null
        ) {

            categories.push(
                {
                    id:
                        generateCategoryId(),

                    name:
                        name,

                    description:
                        categoryDescription
                            .value
                            .trim(),

                    icon:
                        categoryIcon.value,

                    status:
                        categoryStatus.value,

                    createdAt:
                        new Date()
                            .toISOString()
                            .split("T")[0]
                }
            );


            showToast(
                "Category added successfully."
            );

        } else {

            const index =
                categories.findIndex(
                    function (category) {

                        return (
                            Number(category.id) ===
                            Number(editingCategoryId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            const oldName =
                categories[index].name;


            categories[index] = {

                ...categories[index],

                name:
                    name,

                description:
                    categoryDescription
                        .value
                        .trim(),

                icon:
                    categoryIcon.value,

                status:
                    categoryStatus.value,

                updatedAt:
                    new Date()
                        .toISOString()
            };


            updateProductsCategory(
                oldName,
                name
            );


            showToast(
                "Category updated successfully."
            );

        }


        saveCategories();

        closeCategoryModal();

        updateStatistics();

        filterCategories();

    }


    function updateProductsCategory(
        oldName,
        newName
    ) {

        const products =
            getProducts();


        let changed =
            false;


        products.forEach(
            function (product) {

                if (
                    String(
                        product.category || ""
                    )
                        .toLowerCase()
                    ===
                    String(oldName)
                        .toLowerCase()
                ) {

                    product.category =
                        newName;


                    changed =
                        true;

                }

            }
        );


        if (changed) {

            localStorage.setItem(
                "adminProducts",
                JSON.stringify(
                    products
                )
            );

        }

    }


    function openDeleteModal(id) {

        const category =
            categories.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!category) {
            return;
        }


        deletingCategoryId =
            category.id;


        const count =
            getProductCount(
                category.name
            );


        document.getElementById(
            "deleteMessage"
        ).textContent =
            count > 0
                ? `This category is linked to ${count} product${count === 1 ? "" : "s"}. Remove or move those products before deleting it.`
                : `The category "${category.name}" will be permanently removed.`;


        document.getElementById(
            "confirmDeleteBtn"
        ).disabled =
            count > 0;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingCategoryId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function deleteCategory() {

        if (
            deletingCategoryId ===
            null
        ) {

            return;

        }


        const category =
            categories.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(deletingCategoryId)
                    );

                }
            );


        if (!category) {
            return;
        }


        if (
            getProductCount(
                category.name
            ) > 0
        ) {

            return;

        }


        categories =
            categories.filter(
                function (item) {

                    return (
                        Number(item.id) !==
                        Number(deletingCategoryId)
                    );

                }
            );


        saveCategories();

        closeDeleteModal();

        updateStatistics();

        filterCategories();


        showToast(
            "Category deleted successfully."
        );

    }


    function filterCategories() {

        const search =
            categorySearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const filtered =
            categories.filter(
                function (category) {

                    const matchesSearch =

                        String(
                            category.name || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            category.description || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        category.status ===
                        selectedStatus;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                    );

                }
            );


        renderCategories(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalCategories"
        ).textContent =
            categories.length;


        document.getElementById(
            "activeCategories"
        ).textContent =
            categories.filter(
                function (category) {

                    return (
                        category.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "inactiveCategories"
        ).textContent =
            categories.filter(
                function (category) {

                    return (
                        category.status ===
                        "Inactive"
                    );

                }
            ).length;


        document.getElementById(
            "linkedProducts"
        ).textContent =
            getProducts().length;

    }


    function updateDescriptionCount() {

        descriptionCount.textContent =
            `${categoryDescription.value.length} / 300`;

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


    function escapeAttribute(value) {

        return String(
            value || ""
        )
            .replaceAll("&", "&amp;")
            .replaceAll('"', "&quot;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;");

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
        "addCategoryBtn"
    ).addEventListener(
        "click",
        openAddModal
    );


    document.getElementById(
        "closeCategoryModal"
    ).addEventListener(
        "click",
        closeCategoryModal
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
        deleteCategory
    );


    categoryForm.addEventListener(
        "submit",
        saveCategory
    );


    categoryDescription.addEventListener(
        "input",
        updateDescriptionCount
    );


    categorySearch.addEventListener(
        "input",
        filterCategories
    );


    statusFilter.addEventListener(
        "change",
        filterCategories
    );


    categoryModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                categoryModal
            ) {

                closeCategoryModal();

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

    updateStatistics();

    filterCategories();

});