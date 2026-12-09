document.addEventListener("DOMContentLoaded", function () {

    const productForm =
        document.getElementById(
            "productForm"
        );

    const productName =
        document.getElementById(
            "productName"
        );

    const provider =
        document.getElementById(
            "provider"
        );

    const category =
        document.getElementById(
            "category"
        );

    const sku =
        document.getElementById(
            "sku"
        );

    const status =
        document.getElementById(
            "status"
        );

    const description =
        document.getElementById(
            "description"
        );

    const descriptionCount =
        document.getElementById(
            "descriptionCount"
        );

    const price =
        document.getElementById(
            "price"
        );

    const stock =
        document.getElementById(
            "stock"
        );

    const lowStockLimit =
        document.getElementById(
            "lowStockLimit"
        );

    const discountPrice =
        document.getElementById(
            "discountPrice"
        );

    const imageUrl =
        document.getElementById(
            "imageUrl"
        );

    const previewImage =
        document.getElementById(
            "previewImage"
        );

    const previewPlaceholder =
        document.getElementById(
            "previewPlaceholder"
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


    function getProducts(){return EventBoxMarketplace.products();}


    function saveProducts(products) {

        localStorage.setItem(
            "adminProducts",
            JSON.stringify(products)
        );

    }


    function getProviders(){return EventBoxMarketplace.shops(true);}


    function getCategories() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminCategories"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function populateProviders(){const selected=provider.value;provider.replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Select Shop Owner';provider.appendChild(placeholder);getProviders().forEach(addProviderOption);if([...provider.options].some(o=>String(o.value)===String(selected)))provider.value=selected;}


    function addProviderOption(item) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            item.id;


        option.textContent =
            item.businessName
            ||
            item.name
            ||
            `Shop Owner #${item.id}`;


        option.dataset.name =
            item.businessName
            ||
            item.name
            ||
            `Shop Owner #${item.id}`;


        provider.appendChild(
            option
        );

    }


    function populateCategories() {

        const categories =
            getCategories();


        category.innerHTML =
            '<option value="">Select category</option>';


        if (
            categories.length > 0
        ) {

            categories.forEach(
                function (item) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        item.name
                        ||
                        item.categoryName
                        ||
                        item;


                    option.textContent =
                        item.name
                        ||
                        item.categoryName
                        ||
                        item;


                    category.appendChild(
                        option
                    );

                }
            );


            return;

        }


        const defaultCategories = [
            "Gift Boxes",
            "Flowers",
            "Chocolate",
            "Cakes",
            "Custom Gifts",
            "Handcraft"
        ];


        defaultCategories.forEach(
            function (item) {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    item;


                option.textContent =
                    item;


                category.appendChild(
                    option
                );

            }
        );

    }


    function generateProductId(){return EventBoxAuth.id('prd');}


    function generateSku() {

        const namePart =
            productName.value
                .trim()
                .replace(/[^a-zA-Z0-9]/g, "")
                .substring(0, 4)
                .toUpperCase()
                ||
                "PROD";


        const random =
            Math.floor(
                1000 +
                Math.random() * 9000
            );


        sku.value =
            `EB-${namePart}-${random}`;

    }


    function updateDescriptionCount() {

        descriptionCount.textContent =
            `${description.value.length} / 500`;

    }


    function previewProductImage() {

        const url =
            imageUrl
                .value
                .trim();


        if (!url) {

            previewImage.classList.remove(
                "show"
            );


            previewPlaceholder.classList.remove(
                "hide"
            );


            previewImage.src =
                "";


            return;

        }


        previewImage.src =
            url;


        previewImage.onload =
            function () {

                previewImage.classList.add(
                    "show"
                );


                previewPlaceholder.classList.add(
                    "hide"
                );

            };


        previewImage.onerror =
            function () {

                previewImage.classList.remove(
                    "show"
                );


                previewPlaceholder.classList.remove(
                    "hide"
                );

            };

    }


    function validateProduct(
        draftMode
    ) {

        if (
            !productName
                .value
                .trim()
        ) {

            return "Please enter the product name.";

        }


        if (
            !provider.value
        ) {

            return "Please select a provider.";

        }


        if (
            !category.value
            &&
            !draftMode
        ) {

            return "Please select a category.";

        }


        if (
            !sku.value.trim()
        ) {

            return "Please enter or generate a SKU.";

        }


        const priceValue =
            Number(
                price.value
            );


        const stockValue =
            Number(
                stock.value
            );


        if (
            !draftMode
            &&
            (
                price.value === ""
                ||
                priceValue < 0
            )
        ) {

            return "Please enter a valid product price.";

        }


        if (
            !draftMode
            &&
            (
                stock.value === ""
                ||
                stockValue < 0
            )
        ) {

            return "Please enter a valid stock quantity.";

        }


        if (
            discountPrice.value
        ) {

            const discountValue =
                Number(
                    discountPrice.value
                );


            if (
                discountValue < 0
            ) {

                return "Discount price cannot be negative.";

            }


            if (
                price.value
                &&
                discountValue >=
                priceValue
            ) {

                return "Discount price must be lower than the normal price.";

            }

        }


        return "";

    }


    function skuExists(
        products,
        value
    ) {

        return products.some(
            function (product) {

                return (
                    String(
                        product.sku || ""
                    )
                        .toLowerCase()
                    ===
                    String(value)
                        .toLowerCase()
                );

            }
        );

    }


    function createProduct(
        draftMode = false
    ) {

        clearError();

        if (imageLoading) { window.EloraProductImages.feedback(upload,'Wait for the image to finish processing.'); return; }


        const error =
            validateProduct(
                draftMode
            );


        if (error) {

            showError(
                error
            );

            return;

        }


        const products =
            getProducts();


        const skuValue =
            sku
                .value
                .trim();


        if (
            skuExists(
                products,
                skuValue
            )
        ) {

            showError(
                "A product with this SKU already exists."
            );

            return;

        }


        const selectedProvider =
            provider.options[
                provider.selectedIndex
            ];


        const product = {

            id:
                generateProductId(
                    products
                ),

            name:
                productName
                    .value
                    .trim(),

            providerId:provider.value,

            providerName:
                selectedProvider
                    ?.dataset
                    .name
                ||
                selectedProvider
                    ?.textContent
                ||
                "Shop Owner",

            category:
                category.value
                ||
                "Uncategorized",

            sku:
                skuValue,

            status:
                draftMode
                    ? "Draft"
                    : status.value,

            description:
                description
                    .value
                    .trim(),

            price:
                Number(
                    price.value || 0
                ),

            discountPrice:
                discountPrice.value
                    ? Number(
                        discountPrice.value
                    )
                    : null,

            stock:
                Number(
                    stock.value || 0
                ),

            lowStockLimit:
                Number(
                    lowStockLimit.value || 10
                ),

            image:
                imageUrl
                    .value
                    .trim(),

            createdAt:
                new Date()
                    .toISOString()
                    .split("T")[0],

            updatedAt:
                new Date()
                    .toISOString(),

            adminNote:
                ""
        };


        try { Object.assign(product,EventBoxMarketplace.addProduct(product)); } catch(error) { showError(error.message); return; }


        showToast(
            draftMode
                ? "Product saved as draft."
                : "Product added successfully."
        );


        setTimeout(
            function () {

                EventBoxPopup.navigate(
                    `admin-product-details.html?id=${product.id}`
                );

            },
            700
        );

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


    document
        .getElementById(
            "generateSkuBtn"
        )
        .addEventListener(
            "click",
            generateSku
        );


    document
        .getElementById(
            "saveDraftBtn"
        )
        .addEventListener(
            "click",
            function () {

                createProduct(
                    true
                );

            }
        );


    description.addEventListener(
        "input",
        updateDescriptionCount
    );


    // Keep URL entry supported and offer the same validated file upload as the owner editor.
    let imageLoading = false;
    const upload = document.createElement('input');
    upload.type = 'file'; upload.id = 'adminProductUpload'; upload.className = 'elora-product-upload';
    upload.accept = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
    upload.setAttribute('aria-label','Upload product image: JPG, JPEG, PNG or WebP, up to 10 MB');
    imageUrl.insertAdjacentElement('afterend',upload);
    const uploadHint=document.createElement('small');uploadHint.className='elora-image-hint';uploadHint.textContent='JPG, JPEG, PNG or WebP · Up to 10 MB · Automatically optimized';upload.insertAdjacentElement('afterend',uploadHint);
    upload.addEventListener('change', async function(){
        const file=this.files[0];if(!file||imageLoading)return;
        imageLoading=true;this.disabled=true;
        window.EloraProductImages.feedback(this,'Preparing image…',false);
        try{imageUrl.value=await window.EloraProductImages.prepare(file);previewProductImage();window.EloraProductImages.feedback(this,'Image ready. Save the product to apply your changes.',false);}
        catch(error){window.EloraProductImages.feedback(this,error.message);}
        finally{imageLoading=false;this.disabled=false;this.value='';}
    });
    productForm.addEventListener('submit',function(event){if(imageLoading){event.preventDefault();event.stopImmediatePropagation();window.EloraProductImages.feedback(upload,'Wait for the image to finish processing.');}},true);
    imageUrl.addEventListener(
        "input",
        previewProductImage
    );


    productForm.addEventListener(
        "input",
        clearError
    );


    productForm.addEventListener(
        "change",
        clearError
    );


    productForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            createProduct(
                false
            );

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


    window.addEventListener('eventbox:data-changed',populateProviders);window.addEventListener('storage',populateProviders);
    loadAdminInfo();

    populateProviders();

    populateCategories();

    updateDescriptionCount();

});
