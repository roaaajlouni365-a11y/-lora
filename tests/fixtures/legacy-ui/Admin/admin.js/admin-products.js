document.addEventListener("DOMContentLoaded", function () {

    const productsTableBody =
        document.getElementById(
            "productsTableBody"
        );

    const productSearch =
        document.getElementById(
            "productSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );

    const stockFilter =
        document.getElementById(
            "stockFilter"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const statusModal =
        document.getElementById(
            "statusModal"
        );

    const newStatus =
        document.getElementById(
            "newStatus"
        );

    const statusNote =
        document.getElementById(
            "statusNote"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedProductSource=null,deletingProductSource=null;
    let selectedProductId =
        null;

    let deletingProductId =
        null;


    const defaultProducts = [
        {
            id: 7001,
            name: "Birthday Gift Box",
            providerId: 6001,
            providerName: "Happy Gifts",
            category: "Gift Boxes",
            price: 35,
            stock: 24,
            sku: "EB-GIFT-001",
            status: "Active",
            description: "Birthday gift box with selected celebration items.",
            image: "",
            createdAt: "2026-09-15",
            adminNote: ""
        },

        {
            id: 7002,
            name: "Chocolate Box",
            providerId: 6001,
            providerName: "Happy Gifts",
            category: "Chocolate",
            price: 10,
            stock: 8,
            sku: "EB-CHOC-002",
            status: "Active",
            description: "Premium chocolate gift box.",
            image: "",
            createdAt: "2026-09-18",
            adminNote: ""
        },

        {
            id: 7003,
            name: "Flower Bouquet",
            providerId: 6002,
            providerName: "Bloom House",
            category: "Flowers",
            price: 25,
            stock: 15,
            sku: "EB-FLOW-003",
            status: "Active",
            description: "Fresh flower bouquet for special occasions.",
            image: "",
            createdAt: "2026-10-01",
            adminNote: ""
        },

        {
            id: 7004,
            name: "Custom Gift Box",
            providerId: 6003,
            providerName: "Craft Corner",
            category: "Custom Gifts",
            price: 45,
            stock: 0,
            sku: "EB-CUST-004",
            status: "Inactive",
            description: "Personalized custom gift box.",
            image: "",
            createdAt: "2026-10-04",
            adminNote: "Waiting for restock."
        },

        {
            id: 7005,
            name: "Mini Celebration Box",
            providerId: 6001,
            providerName: "Happy Gifts",
            category: "Gift Boxes",
            price: 18,
            stock: 5,
            sku: "EB-GIFT-005",
            status: "Draft",
            description: "Small celebration box for simple occasions.",
            image: "",
            createdAt: "2026-10-10",
            adminNote: ""
        }
    ];


    function getProducts() { return EventBoxMarketplace.products(); }


    let products =
        getProducts();


    function saveProducts() {

        localStorage.setItem(
            "adminProducts",
            JSON.stringify(
                products
            )
        );

    }


    function formatMoney(value) {

        return `JD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function getInitials(name) {

        return String(
            name || "P"
        )
            .split(" ")
            .slice(0, 2)
            .map(
                function (word) {

                    return word
                        .charAt(0)
                        .toUpperCase();

                }
            )
            .join("");

    }


    function getStatusClass(status) {

        return (
            "status-" +
            String(
                status || "Active"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function getStockState(stock) {

        const quantity =
            Number(
                stock || 0
            );


        if (quantity <= 0) {

            return {
                label: "Out of Stock",
                className: "stock-out"
            };

        }


        if (quantity <= 10) {

            return {
                label: "Low Stock",
                className: "stock-low"
            };

        }


        return {
            label: "In Stock",
            className: "stock-good"
        };

    }


    function populateCategoryFilter() {

        const currentValue =
            categoryFilter.value;


        const categories =
            [
                ...new Set(
                    products
                        .map(
                            function (product) {

                                return product.category;

                            }
                        )
                        .filter(Boolean)
                )
            ]
                .sort();


        categoryFilter.innerHTML =
            '<option value="All">All Categories</option>';


        categories.forEach(
            function (category) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    category;


                option.textContent =
                    category;


                categoryFilter.appendChild(
                    option
                );

            }
        );


        if (
            categories.includes(
                currentValue
            )
        ) {

            categoryFilter.value =
                currentValue;

        }

    }


    function renderProducts(
        data = products
    ) {

        productsTableBody.innerHTML =
            "";


        if (
            data.length === 0
        ) {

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
            function (product) {

                const stock =
                    getStockState(
                        product.stock
                    );


                const row =
                    document.createElement(
                        "tr"
                    );


                const imageHtml =
                    product.image
                        ? `<img src="${escapeAttribute(product.image)}" alt="${escapeAttribute(product.name)}">`
                        : `<span>${getInitials(product.name)}</span>`;


                row.innerHTML = `

                    <td>

                        <div class="product-cell">

                            <div class="product-image">
                                ${imageHtml}
                            </div>

                            <div>

                                <strong>
                                    ${escapeHtml(product.name)}
                                </strong>

                                <span>
                                    #${product.id}
                                </span>

                            </div>

                        </div>

                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    product.providerName ||
                                    "Unknown Shop Owner"
                                )}
                            </strong>

                            <span>
                                ${
                                    product.providerId
                                        ? `#${product.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>
                        ${escapeHtml(
                            product.category ||
                            "Uncategorized"
                        )}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(product.price)}
                        </strong>
                    </td>


                    <td>

                        <div class="stock-value">

                            <strong>
                                ${Number(product.stock || 0)}
                            </strong>

                            <span class="stock-label ${stock.className}">
                                ${stock.label}
                            </span>

                        </div>

                    </td>


                    <td>
                        ${escapeHtml(
                            product.sku ||
                            "-"
                        )}
                    </td>


                    <td>

                        <span
                            class="status-badge ${getStatusClass(product.status)}"
                        >
                            ${escapeHtml(
                                product.status ||
                                "Active"
                            )}
                        </span>

                    </td>


                    <td>

                        <div class="actions">

                            <a
                                href="admin-product-details.html?id=${encodeURIComponent(product.id)}&source=${encodeURIComponent(product.__source)}"
                                class="action-btn"
                                title="View Product"
                            >
                                <i class="fa-solid fa-eye"></i>
                            </a>


                            <button
                                type="button"
                                class="action-btn status-action status-btn"
                                data-id="${escapeAttribute(product.id)}" data-source="${escapeAttribute(product.__source)}"
                                title="Update Status"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-action delete-btn"
                                data-id="${escapeAttribute(product.id)}" data-source="${escapeAttribute(product.__source)}"
                                title="Delete Product"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </td>

                `;


                productsTableBody.appendChild(
                    row
                );

            }
        );


        attachRowEvents();

    }


    function attachRowEvents() {

        document
            .querySelectorAll(
                ".status-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openStatusModal(String(this.dataset.id),this.dataset.source);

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

                            deletingProductSource=this.dataset.source;
                            deletingProductId =
                                String(this.dataset.id);


                            deleteModal.classList.add(
                                "show"
                            );

                        }
                    );

                }
            );

    }


    function openStatusModal(id,source){const product=EventBoxMarketplace.product(id,source);if(!product){showToast('Product identity is ambiguous. Open its details with a source reference.');return;}selectedProductSource=product.__source;selectedProductId=product.id;document.getElementById('modalProductName').textContent=product.name;newStatus.value=product.status;statusNote.value=product.adminNote||'';statusModal.classList.add('show');}


    function closeStatusModal() {

        selectedProductId =
            null;


        statusModal.classList.remove(
            "show"
        );

    }


    function saveProductStatus(){if(selectedProductId==null)return;try{EventBoxMarketplace.updateProduct(selectedProductId,{status:newStatus.value,adminNote:statusNote.value.trim()},selectedProductSource);products=getProducts();closeStatusModal();updateStatistics();filterProducts();showToast('Product status saved.');}catch(error){showToast(error.message);}}


    function deleteProduct(){if(deletingProductId==null)return;try{EventBoxMarketplace.updateProduct(deletingProductId,{status:'Archived'},deletingProductSource);products=getProducts();deleteModal.classList.remove('show');populateCategoryFilter();updateStatistics();filterProducts();showToast('Product archived. Historical records were preserved.');}catch(error){showToast(error.message);}}


    function filterProducts() {

        const search =
            productSearch
                .value
                .trim()
                .toLowerCase();


        const selectedStatus =
            statusFilter.value;


        const selectedCategory =
            categoryFilter.value;


        const selectedStock =
            stockFilter.value;


        const filtered =
            products.filter(
                function (product) {

                    const stock =
                        getStockState(
                            product.stock
                        );


                    const matchesSearch =

                        String(
                            product.name ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            product.providerName ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            product.sku ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            product.id ||
                            ""
                        )
                            .includes(search);


                    const matchesStatus =

                        selectedStatus ===
                        "All"

                        ||

                        product.status ===
                        selectedStatus;


                    const matchesCategory =

                        selectedCategory ===
                        "All"

                        ||

                        product.category ===
                        selectedCategory;


                    const matchesStock =

                        selectedStock ===
                        "All"

                        ||

                        stock.label ===
                        selectedStock;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesCategory
                        &&
                        matchesStock
                    );

                }
            );


        renderProducts(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalProducts"
        ).textContent =
            products.length;


        document.getElementById(
            "activeProducts"
        ).textContent =
            products.filter(
                function (product) {

                    return (
                        product.status ===
                        "Active"
                    );

                }
            ).length;


        document.getElementById(
            "lowStockProducts"
        ).textContent =
            products.filter(
                function (product) {

                    const stock =
                        Number(
                            product.stock || 0
                        );


                    return (
                        stock > 0
                        &&
                        stock <= 10
                    );

                }
            ).length;


        document.getElementById(
            "inactiveProducts"
        ).textContent =
            products.filter(
                function (product) {

                    return (
                        product.status ===
                        "Inactive"
                    );

                }
            ).length;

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


    productSearch.addEventListener(
        "input",
        filterProducts
    );


    statusFilter.addEventListener(
        "change",
        filterProducts
    );


    categoryFilter.addEventListener(
        "change",
        filterProducts
    );


    stockFilter.addEventListener(
        "change",
        filterProducts
    );


    document
        .getElementById(
            "closeStatusModal"
        )
        .addEventListener(
            "click",
            closeStatusModal
        );


    document
        .getElementById(
            "saveStatusBtn"
        )
        .addEventListener(
            "click",
            saveProductStatus
        );


    statusModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                statusModal
            ) {

                closeStatusModal();

            }

        }
    );


    document
        .getElementById(
            "cancelDeleteBtn"
        )
        .addEventListener(
            "click",
            function () {

                deletingProductId =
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
            deleteProduct
        );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                deletingProductId =
                    null;


                deleteModal.classList.remove(
                    "show"
                );

            }

        }
    );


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
                    "admin-login.html";

            }
        );


    function refreshProducts(){try{products=getProducts();populateCategoryFilter();updateStatistics();filterProducts();}catch(error){showToast(error.message);}}
    for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshProducts);
    loadAdminInfo();

    populateCategoryFilter();

    updateStatistics();

    filterProducts();

});