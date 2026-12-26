document.addEventListener("DOMContentLoaded", function () {
    // User-supplied text is shown as text, never as markup.
    const safeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

    const productContainer =
        document.getElementById("productContainer");

    const notFound =
        document.getElementById("notFound");

    const editModal =
        document.getElementById("editModal");

    const deleteModal =
        document.getElementById("deleteModal");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let currentProduct = null;
    let editBaseline = null;
    const repo=window.EventBoxShopProducts;
    let verifiedOwnerId;
    try { verifiedOwnerId=repo.account().id; }
    catch(error){productContainer.style.display='none';notFound.classList.add('show');alert(error.message);return;}


    function getProducts() {
        try { return repo.list(verifiedOwnerId).map(repo.view); }
        catch(error){alert(error.message);return [];}
    }

    function getProductId() {

        const params =
            new URLSearchParams(
                window.location.search
            );


        return params.get("id");

    }


    function findProduct() {

        const products =
            getProducts();


        if (products.length === 0) {

            return null;

        }


        const id =
            getProductId();


        if (!id) {

            return products[0];

        }


        return products.find(
            function (product) {

                return (
                    String(product.id) ===
                    String(id)
                );

            }
        );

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


        const date =
            new Date(
                `${value}T00:00:00`
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return value;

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


    function renderProduct(product) {
        document.getElementById('deleteProductBtn').textContent=repo.archived(product)?'Restore Product':'Archive Product';
        document.getElementById('confirmDeleteBtn').textContent=repo.archived(product)?'Restore':'Archive';

        const name =
            product.name ||
            product.productName ||
            "Product";


        const price =
            Number(
                product.price || 0
            );


        const stock =
            Number(
                repo.stock(product) ?? 0
            );


        const category =
            product.category ||
            "Uncategorized";


        const sku =
            product.sku ||
            `EV-${product.id}`;


        const status =
            product.status ||
            "Active";


        const description =
            product.description ||
            "No description available.";


        document.getElementById(
            "productName"
        ).textContent =
            name;


        document.getElementById(
            "productId"
        ).textContent =
            `Product #${product.id}`;


        document.getElementById(
            "productPrice"
        ).textContent =
            formatMoney(price);


        document.getElementById(
            "productStock"
        ).textContent =
            `${stock} units`;


        document.getElementById(
            "productSku"
        ).textContent =
            sku;


        document.getElementById(
            "productCategoryText"
        ).textContent =
            category;


        document.getElementById(
            "productCategory"
        ).textContent =
            category;


        document.getElementById(
            "productDescription"
        ).textContent =
            description;


        document.getElementById(
            "productCreated"
        ).textContent =
            formatDate(
                product.createdAt ||
                product.date ||
                "-"
            );


        const statusElement =
            document.getElementById(
                "productStatus"
            );


        statusElement.textContent =
            status;


        statusElement.className =
            `status-badge ${getStatusClass(status)}`;


        document.getElementById(
            "detailName"
        ).textContent =
            name;


        document.getElementById(
            "detailCategory"
        ).textContent =
            category;


        document.getElementById(
            "detailPrice"
        ).textContent =
            formatMoney(price);


        document.getElementById(
            "detailStock"
        ).textContent =
            `${stock} units`;


        document.getElementById(
            "detailSku"
        ).textContent =
            sku;


        document.getElementById(
            "detailStatus"
        ).textContent =
            status;


        renderImage(
            product.image ||
            product.imageUrl ||
            product.photo
        );


        renderInventory(
            stock
        );


        renderProductStats(
            product,
            name
        );


        renderOrders(
            product,
            name
        );

    }


    function renderImage(imageUrl) {

        const image =
            document.getElementById(
                "productImage"
            );


        const placeholder =
            document.getElementById(
                "imagePlaceholder"
            );


        if (!imageUrl) {

            image.classList.remove(
                "show"
            );

            placeholder.classList.remove(
                "hide"
            );

            return;
        }


        image.src =
            imageUrl;


        image.onload =
            function () {

                image.classList.add(
                    "show"
                );

                placeholder.classList.add(
                    "hide"
                );

            };


        image.onerror =
            function () {

                image.classList.remove(
                    "show"
                );

                placeholder.classList.remove(
                    "hide"
                );

            };

    }


    function renderInventory(stock) {

        const icon =
            document.getElementById(
                "inventoryIcon"
            );

        const title =
            document.getElementById(
                "inventoryTitle"
            );

        const message =
            document.getElementById(
                "inventoryMessage"
            );

        const stockLevel =
            document.getElementById(
                "stockLevel"
            );

        const progress =
            document.getElementById(
                "stockProgressFill"
            );


        document.getElementById(
            "stockProgressText"
        ).textContent =
            `${stock} units`;


        icon.className =
            "inventory-icon";


        if (stock <= 0) {

            title.textContent =
                "Out of Stock";

            message.textContent =
                "This product is currently unavailable.";

            stockLevel.textContent =
                "Out";

            icon.classList.add(
                "out"
            );


            progress.style.width =
                "0%";

            progress.style.background =
                "#A62C35";

        } else if (stock <= 10) {

            title.textContent =
                "Low Stock";

            message.textContent =
                "This product is running low. Consider restocking soon.";

            stockLevel.textContent =
                "Low";

            icon.classList.add(
                "low"
            );


            progress.style.width =
                `${Math.min(stock * 5, 50)}%`;

            progress.style.background =
                "#B68A45";

        } else {

            title.textContent =
                "In Stock";

            message.textContent =
                "This product is currently available.";

            stockLevel.textContent =
                "Good";


            progress.style.width =
                `${Math.min(stock, 100)}%`;

            progress.style.background =
                "#527A45";

        }

    }


    function getOrders() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "shopOwnerOrders"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getProductOrders(
        product,
        productName
    ) {

        return getOrders().filter(
            function (order) {

                if (
                    !Array.isArray(
                        order.items
                    )
                ) {

                    return false;

                }


                return order.items.some(
                    function (item) {

                        return (
                            String(
                                item.productId ||
                                item.id ||
                                ""
                            )
                            ===
                            String(
                                product.id
                            )

                            ||

                            String(
                                item.name || ""
                            )
                                .toLowerCase()
                            ===
                            productName
                                .toLowerCase()
                        );

                    }
                );

            }
        );

    }


    function renderProductStats(
        product,
        productName
    ) {

        const orders =
            getProductOrders(
                product,
                productName
            );


        let sold =
            0;


        let revenue =
            0;


        orders.forEach(
            function (order) {

                order.items.forEach(
                    function (item) {

                        const matches =
                            String(
                                item.productId ||
                                item.id ||
                                ""
                            )
                            ===
                            String(
                                product.id
                            )

                            ||

                            String(
                                item.name || ""
                            )
                                .toLowerCase()
                            ===
                            productName
                                .toLowerCase();


                        if (!matches) {
                            return;
                        }


                        const quantity =
                            Number(
                                item.quantity || 1
                            );


                        const price =
                            Number(
                                item.price ||
                                product.price ||
                                0
                            );


                        sold +=
                            quantity;


                        revenue +=
                            quantity *
                            price;

                    }
                );

            }
        );


        document.getElementById(
            "totalSold"
        ).textContent =
            sold;


        document.getElementById(
            "totalRevenue"
        ).textContent =
            formatMoney(
                revenue
            );


        const reviews =
            getProductReviews(
                product,
                productName
            );


        const average =
            reviews.length > 0
                ? reviews.reduce(
                    function (total, review) {

                        return (
                            total +
                            Number(
                                review.rating || 0
                            )
                        );

                    },
                    0
                ) /
                reviews.length
                : 0;


        document.getElementById(
            "averageRating"
        ).textContent =
            `${average.toFixed(1)} / 5`;

    }


    function getProductReviews(
        product,
        productName
    ) {

        let reviews = [];


        try {

            reviews =
                JSON.parse(
                    localStorage.getItem(
                        "shopOwnerReviews"
                    ) || "[]"
                );

        } catch (error) {

            reviews = [];

        }


        return reviews.filter(
            function (review) {

                return (
                    String(
                        review.productId ||
                        review.targetId ||
                        ""
                    )
                    ===
                    String(
                        product.id
                    )

                    ||

                    String(
                        review.targetName || ""
                    )
                        .toLowerCase()
                    ===
                    productName
                        .toLowerCase()
                );

            }
        );

    }


    function renderOrders(
        product,
        productName
    ) {

        const body =
            document.getElementById(
                "ordersTableBody"
            );


        const empty =
            document.getElementById(
                "emptyOrders"
            );


        const wrapper =
            document.querySelector(
                ".recent-orders-card .table-wrapper"
            );


        const orders =
            getProductOrders(
                product,
                productName
            );


        body.innerHTML =
            "";


        if (
            orders.length === 0
        ) {

            wrapper.style.display =
                "none";


            empty.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        empty.style.display =
            "none";


        orders
            .slice(0, 5)
            .forEach(
                function (order) {

                    const productItem =
                        order.items.find(
                            function (item) {

                                return (
                                    String(
                                        item.productId ||
                                        item.id ||
                                        ""
                                    )
                                    ===
                                    String(
                                        product.id
                                    )

                                    ||

                                    String(
                                        item.name || ""
                                    )
                                        .toLowerCase()
                                    ===
                                    productName
                                        .toLowerCase()
                                );

                            }
                        );


                    const quantity =
                        Number(
                            productItem?.quantity ||
                            1
                        );


                    const amount =
                        quantity *
                        Number(
                            productItem?.price ||
                            product.price ||
                            0
                        );


                    const row =
                        document.createElement(
                            "tr"
                        );


                    const status =
                        order.status ||
                        "Pending";


                    row.innerHTML = `

                        <td>
                            <a
                                class="order-link"
                                href="shopowner-order-details.html?id=${order.id}"
                            >
                                #${order.id}
                            </a>
                        </td>

                        <td>
                            ${safeHtml(order.customerName || "-")}
                        </td>

                        <td>
                            ${formatDate(order.date)}
                        </td>

                        <td>
                            ${quantity}
                        </td>

                        <td>
                            ${formatMoney(amount)}
                        </td>

                        <td>
                            <span
                                class="order-status ${String(status).toLowerCase()}"
                            >
                                ${status}
                            </span>
                        </td>

                    `;


                    body.appendChild(
                        row
                    );

                }
            );

    }


    function openEditModal() {
        if(currentProduct){try{currentProduct=repo.view(repo.get(currentProduct.id,verifiedOwnerId));}catch(error){alert(error.message);return;}}

        if (!currentProduct) {
            return;
        }


        document.getElementById(
            "editName"
        ).value =
            currentProduct.name ||
            currentProduct.productName ||
            "";


        document.getElementById(
            "editPrice"
        ).value =
            currentProduct.price ||
            0;


        document.getElementById(
            "editStock"
        ).value =
            repo.stock(currentProduct) ?? '';


        document.getElementById(
            "editCategory"
        ).value =
            currentProduct.category ||
            "";


        document.getElementById(
            "editSku"
        ).value =
            currentProduct.sku ||
            "";


        document.getElementById(
            "editStatus"
        ).value =
            currentProduct.status ||
            "Active";


        document.getElementById(
            "editDescription"
        ).value =
            currentProduct.description ||
            "";


        editBaseline={};
        for(const field of ['Name','Price','Stock','Category','Sku','Status','Description'])editBaseline[field]=String(document.getElementById('edit'+field).value);
        editModal.classList.add(
            "show"
        );

    }


    function saveProductChanges() {
        if(!currentProduct||!editBaseline)return;
        const read=field=>document.getElementById('edit'+field).value;
        if(!read('Name').trim()||read('Price').trim()===''||!Number.isFinite(Number(read('Price')))||Number(read('Price'))<0||read('Stock').trim()===''||!Number.isSafeInteger(Number(read('Stock')))||Number(read('Stock'))<0){alert('Enter a name, a valid non-negative price and whole-number stock.');return;}
        const patch={};
        for(const [field,key] of [['Name','name'],['Price','price'],['Category','category'],['Sku','sku'],['Status','status'],['Description','description']]){
            if(String(read(field))!==editBaseline[field])patch[key]=field==='Price'?Number(read(field)):read(field).trim();
        }
        try{
            const options=String(read('Stock'))!==editBaseline.Stock?{stock:read('Stock'),reason:'Product details stock adjustment'}:{};
            currentProduct=repo.view(repo.update(currentProduct.id,patch,options,verifiedOwnerId));
            editModal.classList.remove('show');renderProduct(currentProduct);showToast('Product updated successfully.');
        }catch(error){alert(error.message);}
    }

    function deleteProduct() {
        if(!currentProduct)return;
        try { const restoring=repo.archived(repo.get(currentProduct.id,verifiedOwnerId));currentProduct=repo.view(restoring?repo.restore(currentProduct.id,verifiedOwnerId):repo.remove(currentProduct.id,verifiedOwnerId));deleteModal.classList.remove('show');renderProduct(currentProduct);showToast(restoring?'Product restored.':'Product archived.'); }
        catch(error){deleteModal.classList.remove('show');showToast(error.message);}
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


    document.getElementById(
        "editProductBtn"
    ).addEventListener(
        "click",
        openEditModal
    );


    document.getElementById(
        "closeEditModal"
    ).addEventListener(
        "click",
        function () {

            editModal.classList.remove(
                "show"
            );

        }
    );


    document.getElementById(
        "saveProductBtn"
    ).addEventListener(
        "click",
        saveProductChanges
    );


    document.getElementById(
        "deleteProductBtn"
    ).addEventListener(
        "click",
        function () {

            deleteModal.classList.add(
                "show"
            );

        }
    );


    document.getElementById(
        "cancelDeleteBtn"
    ).addEventListener(
        "click",
        function () {

            deleteModal.classList.remove(
                "show"
            );

        }
    );


    document.getElementById(
        "confirmDeleteBtn"
    ).addEventListener(
        "click",
        deleteProduct
    );


    editModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                editModal
            ) {

                editModal.classList.remove(
                    "show"
                );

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


    document.getElementById(
        "logoutBtn"
    ).addEventListener(
        "click",
        function () {

            EventBoxAuth.sessionData.removeItem(
                "currentUser"
            );


            window.location.href =
                "shopowner-login.html";

        }
    );


    currentProduct =
        findProduct();


    if (!currentProduct) {

        productContainer.style.display =
            "none";


        notFound.classList.add(
            "show"
        );


        loadOwnerInfo();

        return;

    }


    loadOwnerInfo();

    renderProduct(
        currentProduct
    );

});