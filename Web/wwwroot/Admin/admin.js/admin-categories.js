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


    const defaultCategories = []; // No generated business records; SQL categories are authoritative.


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


    // False when the server refused; the page returns to the saved data.
    function saveCategories() {
        try {
            localStorage.setItem("adminCategories", JSON.stringify(categories));
        } catch (error) {
            categories = getCategories();
            showError(error.message);
            return false;
        }
        categories = getCategories();
        return true;
    }


    function getProductCount(categoryNameValue) {
        return Number(categories.find(category => category.name === categoryNameValue)?.productCount) || 0;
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
                                String(this.dataset.id)
                            );

                        }
                    );

                }
            );

    }



    function openEditModal(id) {

        const category =
            categories.find(
                function (item) {

                    return (
                        String(item.id) ===
                        String(id)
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
                    String(category.id) !==
                    String(editingCategoryId)
                );

            }
        );

    }


    function saveCategory(
        event
    ) {
        let done = "";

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
                        "cat_new",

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


            done = "Category added successfully.";

        } else {

            const index =
                categories.findIndex(
                    function (category) {

                        return (
                            String(category.id) ===
                            String(editingCategoryId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }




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




            done = "Category updated successfully.";

        }


        if (!saveCategories()) return;

        closeCategoryModal();
        showToast(done);

        updateStatistics();

        filterCategories();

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
            categories.reduce((total, category) => total + getProductCount(category.name), 0);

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
        "closeCategoryModal"
    ).addEventListener(
        "click",
        closeCategoryModal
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