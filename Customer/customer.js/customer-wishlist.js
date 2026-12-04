document.addEventListener(
    "DOMContentLoaded",
    function () {

        const wishlistGrid =
            document.getElementById(
                "wishlistGrid"
            );

        const emptyState =
            document.getElementById(
                "emptyState"
            );

        const wishlistCount =
            (document.getElementById('wishlistCount') || document.createElement('span'));

        const cartCount =
            (document.getElementById('cartCount') || document.createElement('span'));

        const wishlistSummary =
            document.getElementById(
                "wishlistSummary"
            );

        const sortWishlist =
            document.getElementById(
                "sortWishlist"
            );

        const clearWishlistBtn =
            document.getElementById(
                "clearWishlistBtn"
            );

        const clearModal =
            document.getElementById(
                "clearModal"
            );

        const cancelClearBtn =
            document.getElementById(
                "cancelClearBtn"
            );

        const confirmClearBtn =
            document.getElementById(
                "confirmClearBtn"
            );

        const accountLink =
            (document.getElementById('accountLink') || document.createElement('span'));

        const toast =
            document.getElementById(
                "toast"
            );


        let wishlist =
            JSON.parse(
                localStorage.getItem(EventBoxAuth.wishlistKey(EventBoxAuth.current()?.id || 'guest')
                )
            ) || [];


        // =========================
        // ACCOUNT
        // =========================

        const currentCustomer =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentCustomer"
                )
            );


        if (currentCustomer) {

            accountLink.textContent =
                currentCustomer.firstName ||
                currentCustomer.name ||
                "Account";

        } else {

            accountLink.textContent =
                "Login";

            accountLink.href =
                "customer-login.html";

        }


        // =========================
        // NORMALIZE OLD ITEMS
        // =========================

        wishlist =
            wishlist.map(
                function (item) {

                    return {

                        id:
                            item.id,

                        name:
                            item.name ||
                            "Saved Product",

                        category:
                            item.category ||
                            "Gifts",

                        price:
                            Number(
                                item.price
                            ) || 0,

                        description:
                            item.description ||
                            "Saved Event Box item.",

                        image:
                            item.image ||
                            "../../Share/gifts.png"

                    };

                }
            );


        saveWishlist();


        // =========================
        // STORAGE
        // =========================

        function saveWishlist() {

            localStorage.setItem(EventBoxAuth.wishlistKey(EventBoxAuth.current()?.id || 'guest'),
                JSON.stringify(
                    wishlist
                )
            );

        }


        function getCart() {

            return (
                JSON.parse(
                    localStorage.getItem(EventBoxAuth.cartKey(EventBoxAuth.current()?.id || 'guest')
                    )
                ) || []
            );

        }


        function saveCart(cart) {

            localStorage.setItem(EventBoxAuth.cartKey(EventBoxAuth.current()?.id || 'guest'),
                JSON.stringify(
                    cart
                )
            );

        }


        // =========================
        // COUNTERS
        // =========================

        function updateCounters() {

            wishlistCount.textContent =
                wishlist.length;


            wishlistSummary.textContent =
                wishlist.length === 1
                    ? "1 item saved"
                    : wishlist.length +
                      " items saved";


            const cart =
                getCart();


            const totalCartQuantity =
                cart.reduce(
                    function (
                        total,
                        item
                    ) {

                        return (
                            total +
                            (
                                Number(
                                    item.quantity
                                ) || 1
                            )
                        );

                    },
                    0
                );


            cartCount.textContent =
                totalCartQuantity;

        }


        // =========================
        // TOAST
        // =========================

        let toastTimer;


        function showToast(message) {

            clearTimeout(
                toastTimer
            );


            toast.textContent =
                message;


            toast.classList.add(
                "show"
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2200
                );

        }


        // =========================
        // RENDER
        // =========================

        function renderWishlist() {

            wishlistGrid.innerHTML =
                "";


            updateCounters();


            if (
                wishlist.length === 0
            ) {

                wishlistGrid.style.display =
                    "none";

                emptyState.style.display =
                    "block";

                clearWishlistBtn.style.display =
                    "none";

                sortWishlist.style.display =
                    "none";

                return;

            }


            wishlistGrid.style.display =
                "grid";

            emptyState.style.display =
                "none";

            clearWishlistBtn.style.display =
                "";

            sortWishlist.style.display =
                "";


            wishlist.forEach(
                function (product) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "wishlist-card";


                    card.innerHTML = `
                        <button
                            type="button"
                            class="remove-btn"
                            data-remove="${product.id}"
                            aria-label="Remove ${product.name}"
                        >
                            <svg viewBox="0 0 24 24">
                                <path d="M18 6L6 18"></path>
                                <path d="M6 6l12 12"></path>
                            </svg>
                        </button>

                        <div class="product-image">

                            <img
                                src="${product.image}"
                                alt="${product.name}"
                                onerror="this.src='../../Share/gifts.png'"
                            >

                        </div>

                        <div class="product-content">

                            <span class="product-category">
                                ${product.category}
                            </span>

                            <h3>
                                ${product.name}
                            </h3>

                            <p class="product-description">
                                ${product.description}
                            </p>

                            <span class="product-price">
                                ${product.price.toFixed(2)} JD
                            </span>

                            <div class="product-actions">

                                <a
                                    href="customer-product-details.html?id=${encodeURIComponent(product.id)}"
                                    class="view-btn"
                                >
                                    View Details
                                </a>

                                <button
                                    type="button"
                                    class="cart-btn"
                                    data-cart="${product.id}"
                                >
                                    Add to Cart
                                </button>

                            </div>

                        </div>
                    `;


                    wishlistGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // REMOVE / ADD CART
        // =========================

        wishlistGrid.addEventListener(
            "click",
            function (event) {

                const removeButton =
                    event.target.closest(
                        "[data-remove]"
                    );


                if (removeButton) {

                    const productId =
                        String(
                            removeButton.dataset.remove
                        );


                    wishlist =
                        wishlist.filter(
                            function (item) {

                                return (
                                    String(
                                        item.id
                                    ) !==
                                    productId
                                );

                            }
                        );


                    saveWishlist();

                    renderWishlist();

                    showToast(
                        "Item removed from wishlist."
                    );

                    return;

                }


                const cartButton =
                    event.target.closest(
                        "[data-cart]"
                    );


                if (!cartButton) {
                    return;
                }


                const productId =
                    String(
                        cartButton.dataset.cart
                    );


                const product =
                    wishlist.find(
                        function (item) {

                            return (
                                String(
                                    item.id
                                ) ===
                                productId
                            );

                        }
                    );


                if (!product) {
                    return;
                }


                const added=EventBoxTransactions.addToCart({...product,quantity:1});if(!added.ok){showToast(added.message);return;}

                updateCounters();


                showToast(
                    product.name +
                    " added to cart."
                );

            }
        );


        // =========================
        // SORT
        // =========================

        sortWishlist.addEventListener(
            "change",
            function () {

                const value =
                    sortWishlist.value;


                if (
                    value ===
                    "price-low"
                ) {

                    wishlist.sort(
                        function (a, b) {

                            return (
                                a.price -
                                b.price
                            );

                        }
                    );

                }


                if (
                    value ===
                    "price-high"
                ) {

                    wishlist.sort(
                        function (a, b) {

                            return (
                                b.price -
                                a.price
                            );

                        }
                    );

                }


                if (
                    value ===
                    "name"
                ) {

                    wishlist.sort(
                        function (a, b) {

                            return (
                                a.name.localeCompare(
                                    b.name
                                )
                            );

                        }
                    );

                }


                renderWishlist();

            }
        );


        // =========================
        // CLEAR WISHLIST MODAL
        // =========================

        clearWishlistBtn.addEventListener(
            "click",
            function () {

                if (
                    wishlist.length === 0
                ) {
                    return;
                }


                clearModal.classList.add(
                    "show"
                );

            }
        );


        cancelClearBtn.addEventListener(
            "click",
            function () {

                clearModal.classList.remove(
                    "show"
                );

            }
        );


        confirmClearBtn.addEventListener(
            "click",
            function () {

                wishlist = [];


                saveWishlist();


                clearModal.classList.remove(
                    "show"
                );


                renderWishlist();


                showToast(
                    "Wishlist cleared."
                );

            }
        );


        clearModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    clearModal
                ) {

                    clearModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key ===
                    "Escape"
                ) {

                    clearModal.classList.remove(
                        "show"
                    );

                }

            }
        );


        // =========================
        // INITIAL LOAD
        // =========================

        renderWishlist();

    }
);