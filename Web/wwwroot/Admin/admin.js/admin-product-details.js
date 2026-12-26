
/* ============================================
   EVENT BOX - ADMIN PRODUCT DETAILS
   FRONTEND DEMO - FIXED
============================================ */

document.addEventListener("DOMContentLoaded", function () {

    const $ = id => document.getElementById(id);

    const productContent = $("productContent");
    const notFound = $("notFound");
    const editModal = $("editModal");
    const deleteModal = $("deleteModal");
    const toast = $("toast");
    const toastMessage = $("toastMessage");

    let currentProduct = null,dirty=false,saving=false,imageDraft=[],imagesChanged=false,imageLoading=false;
    function renderImageDraft(){const gallery=$('editImagePreview');if(!gallery)return;gallery.replaceChildren();imageDraft.forEach((image,index)=>{const box=document.createElement('figure'),img=document.createElement('img'),remove=document.createElement('button'),primary=document.createElement('button');img.src=typeof image==='string'?image:image.url||image.src||'';img.alt='Product image '+(index+1);remove.type=primary.type='button';remove.className=primary.className='action-btn';remove.textContent='Remove';primary.textContent=index?'Use as main':'Main image';remove.addEventListener('click',()=>{imageDraft.splice(index,1);imagesChanged=dirty=true;renderImageDraft();});primary.addEventListener('click',()=>{imageDraft.unshift(imageDraft.splice(index,1)[0]);imagesChanged=dirty=true;renderImageDraft();});box.append(img,primary,remove);gallery.appendChild(box);});}
    const imageInput=$('editImages');
    if(imageInput){imageInput.accept='.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';const hint=document.createElement('small');hint.className='elora-image-hint';hint.textContent='JPG, JPEG, PNG or WebP · Up to 10 MB each · Automatically optimized';imageInput.insertAdjacentElement('afterend',hint);}
    imageInput?.addEventListener('change',async function(){
        if(imageLoading)return;
        const files=Array.from(this.files||[]), uploads=window.EloraProductImages;
        if(files.length+imageDraft.length>8){uploads.feedback(this,'Use at most eight product images.');this.value='';return;}
        imageLoading=true;this.disabled=true;
        uploads.feedback(this,'Preparing images…',false);
        try{
            const additions=[];
            for(const file of files)additions.push(await uploads.prepare(file));
            imageDraft.push(...additions);imagesChanged=dirty=true;renderImageDraft();
            uploads.feedback(this,'Images ready. Save the product to apply your changes.',false);
        }catch(error){uploads.feedback(this,error.message);}
        finally{imageLoading=false;this.disabled=false;this.value='';}
    });
    for(const event of ['input','change'])editModal?.addEventListener(event,()=>{dirty=true;});
    window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});

    const PRODUCT_KEYS = [
        "adminProducts",
        "shopProducts",
        "shopOwnerProducts"
    ];

    const ORDER_KEYS = [
        "adminOrders",
        "shopOrders",
        "shopOwnerOrders",
        "orders",
        "customerOrders"
    ];

    /* ========================================
       STORAGE HELPERS
    ======================================== */

    function readArray(key) {
        try {
            const value = JSON.parse(
                localStorage.getItem(key) || "[]"
            );

            return Array.isArray(value) ? value : [];

        } catch (error) {
            console.error("Storage read error:", key, error);
            return [];
        }
    }

    function setText(id, value) {
        const element = $(id);

        if (element) {
            element.textContent = String(value ?? "-");
        }
    }

    function getProductId() {
        return new URLSearchParams(
            window.location.search
        ).get("id");
    }

    function productId(product) {
        return String(
            product.id ?? product.productId ?? ""
        );
    }

    function sameProduct(product, id) {
        return productId(product) === String(id);
    }

    function getProducts(){return EventBoxMarketplace.products();}

    function findProduct(){return EventBoxMarketplace.product(getProductId(),new URLSearchParams(location.search).get('source'));}

    function formatMoney(value) {
        const number = Number(value);

        return "JOD " +
            (Number.isFinite(number) ? number : 0)
                .toFixed(2);
    }

    function formatDate(value) {
        if (!value) return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function statusClass(status) {
        return "status-" +
            String(status || "Active")
                .toLowerCase()
                .replace(/\s+/g, "-");
    }

    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = String(value ?? "");
        return div.innerHTML;
    }

    /* ========================================
       PRODUCT IMAGE
    ======================================== */

    function renderImage(imageValue) {
        const image = $("productImage");
        const placeholder = $("imagePlaceholder");

        if (!image || !placeholder) return;

        let url = imageValue;

        if (typeof url === "string" && url.includes("<img")) {
            const match = url.match(
                /src\s*=\s*["']([^"']+)["']/i
            );

            url = match ? match[1] : "";
        }

        if (!url || typeof url !== "string") {
            image.classList.remove("show");
            placeholder.classList.remove("hide");
            image.removeAttribute("src");
            return;
        }

        image.onload = function () {
            image.classList.add("show");
            placeholder.classList.add("hide");
        };

        image.onerror = function () {
            image.classList.remove("show");
            placeholder.classList.remove("hide");
        };

        image.src = url;
    }

    /* ========================================
       INVENTORY
    ======================================== */

    function renderInventory(stockValue) {
        const icon = $("inventoryIcon");
        const title = $("inventoryTitle");
        const description = $("inventoryDescription");
        const progressStock = $("progressStock");
        const progressFill = $("progressFill");

        const stock = Math.max(0, Number(stockValue) || 0);

        if (progressStock) {
            progressStock.textContent = stock + " units";
        }

        if (icon) {
            icon.className = "inventory-icon";
        }

        if (stock <= 0) {
            if (icon) {
                icon.classList.add("out");
                icon.innerHTML =
                    '<i class="fa-solid fa-box-open"></i>';
            }

            if (title) title.textContent = "Out of Stock";

            if (description) {
                description.textContent =
                    "This product is currently unavailable.";
            }

            if (progressFill) {
                progressFill.style.width = "0%";
                progressFill.style.background = "#A62C35";
            }

            return;
        }

        if (stock <= 10) {
            if (icon) {
                icon.classList.add("low");
                icon.innerHTML =
                    '<i class="fa-solid fa-triangle-exclamation"></i>';
            }

            if (title) title.textContent = "Low Stock";

            if (description) {
                description.textContent =
                    "This product should be restocked soon.";
            }

            if (progressFill) {
                progressFill.style.width =
                    Math.min(stock * 5, 50) + "%";

                progressFill.style.background = "#B68A45";
            }

            return;
        }

        if (icon) {
            icon.innerHTML =
                '<i class="fa-solid fa-box"></i>';
        }

        if (title) title.textContent = "In Stock";

        if (description) {
            description.textContent =
                "Product stock is currently healthy.";
        }

        if (progressFill) {
            progressFill.style.width =
                Math.min(stock, 100) + "%";

            progressFill.style.background = "#527A45";
        }
    }

    /* ========================================
       ORDERS AND STATISTICS
    ======================================== */

    function getOrders(){return EventBoxMarketplace.orders();}

    function itemMatchesProduct(item, product) {
        const itemId = item.productId ?? item.id;

        if (
            itemId !== undefined &&
            itemId !== null &&
            String(itemId) === productId(product)
        ) {
            return true;
        }

        return Boolean(
            item.name &&
            product.name &&
            String(item.name).trim().toLowerCase() ===
            String(product.name).trim().toLowerCase()
        );
    }

    function getProductOrders(product) {
        return getOrders().filter(function (order) {
            return Array.isArray(order.items) &&
                order.items.some(function (item) {
                    return itemMatchesProduct(item, product);
                });
        });
    }

    function getProductRating(product) {
        const reviews = [
            ...readArray("adminReviews"),
            ...readArray("shopOwnerReviews")
        ];

        const matched = reviews.filter(function (review) {
            const id = review.productId ?? review.targetId;

            return (
                id !== undefined &&
                String(id) === productId(product)
            ) || (
                review.targetName &&
                String(review.targetName).toLowerCase() ===
                String(product.name || "").toLowerCase()
            );
        });

        if (!matched.length) return "0.0";

        const total = matched.reduce(function (sum, review) {
            return sum + (Number(review.rating) || 0);
        }, 0);

        return (total / matched.length).toFixed(1);
    }

    function renderStatistics(product) {
        const orders = getProductOrders(product);

        let revenue = 0;

        orders.forEach(function (order) {
            order.items.forEach(function (item) {
                if (!itemMatchesProduct(item, product)) return;

                const quantity = Number(item.quantity) || 1;
                const price = Number(item.price) || 0;

                revenue += quantity * price;
            });
        });

        setText("totalOrders", orders.length);
        setText("totalRevenue", formatMoney(revenue));
        setText("productRating", getProductRating(product));
    }

    /* ========================================
       PRODUCT ORDER TABLE
    ======================================== */

    function renderOrders(product) {
        const body = $("ordersTableBody");
        const empty = $("emptyOrders");

        const wrapper = document.querySelector(
            ".orders-card .table-wrapper"
        );

        if (!body) return;

        const orders = getProductOrders(product);

        body.innerHTML = "";

        if (!orders.length) {
            if (wrapper) wrapper.style.display = "none";
            if (empty) empty.style.display = "block";
            return;
        }

        if (wrapper) wrapper.style.display = "block";
        if (empty) empty.style.display = "none";

        orders.slice().reverse().slice(0, 5)
            .forEach(function (order) {

                const item = order.items.find(function (entry) {
                    return itemMatchesProduct(entry, product);
                });

                const quantity = Number(item?.quantity) || 1;
                const amount =
                    quantity * (Number(item?.price) || 0);

                const status = order.status || "Pending";
                const id = order.id ?? order.orderNumber;

                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>
                        <a class="table-link"
                           href="admin-order-details.html?id=${encodeURIComponent(id)}">
                            #${escapeHtml(id)}
                        </a>
                    </td>

                    <td>
                        ${escapeHtml(
                            order.customerName ||
                            order.customer?.fullName ||
                            "-"
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            formatDate(order.date || order.createdAt)
                        )}
                    </td>

                    <td>${quantity}</td>

                    <td>${formatMoney(amount)}</td>

                    <td>
                        <span class="status-badge ${statusClass(status)}">
                            ${escapeHtml(status)}
                        </span>
                    </td>

                    <td>
                        <a class="action-link"
                           href="admin-order-details.html?id=${encodeURIComponent(id)}"
                           aria-label="View order">
                            <i class="fa-solid fa-eye"></i>
                        </a>
                    </td>
                `;

                body.appendChild(row);
            });
    }

    /* ========================================
       RENDER PRODUCT DETAILS
    ======================================== */

    function renderProduct(product) {
        const name = product.name || "Product";
        const provider =
            product.providerName ||
            product.shopName ||
            "Unknown Shop Owner";

        const stock = Number(product.stock) || 0;

        setText("productName", name);
        setText("productId", "Product #" + productId(product));
        setText("productProvider", provider);
        setText("productSku", product.sku || "-");
        setText("productStock", stock + " units");

        setText(
            "productCreated",
            formatDate(product.createdAt || product.date)
        );

        setText("productPrice", formatMoney(product.price));

        setText(
            "productDescription",
            product.description || "No description available."
        );

        setText(
            "productCategoryBadge",
            product.category || "Uncategorized"
        );

        const status = product.status || "Active";
        const statusBadge = $("productStatus");

        if (statusBadge) {
            statusBadge.textContent = status;
            statusBadge.className =
                "status-badge " + statusClass(status);
        }

        setText("detailName", name);
        setText("detailProvider", provider);

        setText(
            "detailProviderId",
            product.providerId
                ? "#" + product.providerId
                : "-"
        );

        setText(
            "detailCategory",
            product.category || "Uncategorized"
        );

        setText("detailSku", product.sku || "-");
        setText("detailPrice", formatMoney(product.price));
        setText("detailStock", stock + " units");
        setText("detailStatus", status);
        setText("stockValue", stock);

        renderImage(product.image || product.imageUrl || "");
        renderInventory(stock);
        renderStatistics(product);
        renderOrders(product);
    }

    /* ========================================
       EDIT MODAL
    ======================================== */

    function openEditModal(){
        if(imageInput)window.EloraProductImages.feedback(imageInput,'');
        if(!currentProduct||!editModal)return;dirty=false;imagesChanged=false;imageDraft=Array.isArray(currentProduct.images)?JSON.parse(JSON.stringify(currentProduct.images)):[];if(currentProduct.image&&!imageDraft.some(v=>(typeof v==='string'?v:v.url||v.src)===currentProduct.image))imageDraft.unshift(currentProduct.image);
        const select=$('editProvider');select.replaceChildren();const unchanged=document.createElement('option');unchanged.value='';unchanged.textContent='Keep current shop: '+currentProduct.providerName;select.appendChild(unchanged);for(const shop of EventBoxMarketplace.shops(true)){const option=document.createElement('option');option.value=String(shop.id);option.textContent=shop.name;select.appendChild(option);}select.value='';
        const values={editName:currentProduct.name||'',editCategory:currentProduct.category||'',editPrice:currentProduct.price??0,editStock:currentProduct.stock??0,editSku:currentProduct.sku||'',editStatus:currentProduct.status||'Active',editDescription:currentProduct.description||''};for(const [id,value]of Object.entries(values))if($(id))$(id).value=value;renderImageDraft();editModal.classList.add('show');
    }

    function closeEditModal(){if(dirty&&!confirm('Discard unsaved product changes?'))return;if(editModal)editModal.classList.remove('show');dirty=false;}

    /* ========================================
       SAVE PRODUCT IN SHARED STORAGE
    ======================================== */

    function saveProductChanges(){
        if(imageLoading){window.EloraProductImages.feedback(imageInput,'Wait for the images to finish processing.');return;}
        if(!currentProduct||saving)return;const changes={name:$('editName').value.trim(),category:$('editCategory').value.trim(),price:Number($('editPrice').value),stock:Number($('editStock').value),sku:$('editSku').value.trim(),status:$('editStatus').value,description:$('editDescription').value.trim()};if($('editProvider').value)changes.providerId=$('editProvider').value;if(imagesChanged){changes.images=imageDraft;changes.image=imageDraft.length?(typeof imageDraft[0]==='string'?imageDraft[0]:imageDraft[0].url||imageDraft[0].src):'';}
        saving=true;try{currentProduct=EventBoxMarketplace.updateProduct(currentProduct.id,changes,currentProduct.__source);dirty=false;closeEditModal();renderProduct(currentProduct);showToast('Product updated successfully.');}catch(error){window.EloraProductImages.feedback(imageInput,error.message);}finally{saving=false;}
    }

    /* ========================================
       DELETE PRODUCT
    ======================================== */

    function deleteProduct(){if(!currentProduct)return;try{currentProduct=EventBoxMarketplace.updateProduct(currentProduct.id,{status:'Archived'},currentProduct.__source);deleteModal.classList.remove('show');renderProduct(currentProduct);showToast('Product archived. Historical records were preserved.');}catch(error){alert(error.message);}}

    /* ========================================
       TOAST
    ======================================== */

    function showToast(message) {
        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.classList.add("show");

        setTimeout(function () {
            toast.classList.remove("show");
        }, 2000);
    }

    /* ========================================
       ADMIN PROFILE
    ======================================== */

    function loadAdminInfo() {
        let admin = null;

        try {
            const data =
                localStorage.getItem("adminProfile") ||
                EventBoxAuth.sessionData.getItem("currentUser");

            if (data) admin = JSON.parse(data);

        } catch (error) {
            admin = null;
        }

        if (admin) {
            setText(
                "headerAdminName",
                admin.name || "Administrator"
            );
        }
    }

    /* ========================================
       BUTTON EVENTS
    ======================================== */

    $("editBtn")?.addEventListener(
        "click",
        openEditModal
    );

    $("closeEditModal")?.addEventListener(
        "click",
        closeEditModal
    );

    $("saveProductBtn")?.addEventListener(
        "click",
        saveProductChanges
    );

    $("deleteBtn")?.addEventListener("click", function () {
        if (deleteModal) {
            deleteModal.classList.add("show");
        }
    });

    $("cancelDeleteBtn")?.addEventListener("click", function () {
        if (deleteModal) {
            deleteModal.classList.remove("show");
        }
    });

    $("confirmDeleteBtn")?.addEventListener(
        "click",
        deleteProduct
    );

    editModal?.addEventListener("click", function (event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });

    deleteModal?.addEventListener("click", function (event) {
        if (event.target === deleteModal) {
            deleteModal.classList.remove("show");
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeEditModal();

            if (deleteModal) {
                deleteModal.classList.remove("show");
            }
        }
    });

    $("logoutBtn")?.addEventListener("click", function () {
        EventBoxAuth.sessionData.removeItem("currentUser");
        window.location.href = "admin-login.html";
    });

    /* ========================================
       INITIALIZE
    ======================================== */

    function refreshProduct(){if(dirty)return;const updated=findProduct();if(updated){currentProduct=updated;renderProduct(updated);}}for(const event of ['storage','focus','eventbox:data-changed'])window.addEventListener(event,refreshProduct);
    loadAdminInfo();

    currentProduct = findProduct();

    if (!currentProduct) {
        if (productContent) {
            productContent.style.display = "none";
        }

        if (notFound) {
            notFound.classList.add("show");
        }

        console.warn(
            "Product Not Found:",
            getProductId()
        );

        return;
    }

    if (notFound) {
        notFound.classList.remove("show");
    }

    if (productContent) {
        productContent.style.display = "";
    }

    renderProduct(currentProduct);

});
