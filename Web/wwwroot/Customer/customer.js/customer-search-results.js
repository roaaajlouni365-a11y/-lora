document.addEventListener(
    "DOMContentLoaded",
    function () {

        const searchForm =
            document.getElementById(
                "searchForm"
            );


        const searchInput =
            document.getElementById(
                "searchInput"
            );


        const sortSelect =
            document.getElementById(
                "sortSelect"
            );


        const productsGrid =
            document.getElementById(
                "productsGrid"
            );


        const providersGrid =
            document.getElementById(
                "providersGrid"
            );


        const productEmpty =
            document.getElementById(
                "productEmpty"
            );


        const providerEmpty =
            document.getElementById(
                "providerEmpty"
            );


        const params =
            new URLSearchParams(
                window.location.search
            );


        let searchQuery =
            params.get("q") ||
            "";


        // =========================
        // STORAGE
        // =========================

        function readArray(key) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        // =========================
        // DEFAULT PRODUCTS
        // =========================

        const defaultProducts = [

            {
                id: 1,
                name: "Coffee Gift Box",
                category: "Gifts",
                price: 35,
                description:
                    "A thoughtful coffee gift set for special occasions.",
                image:
                    "../../Share/gifts.png"
            },

            {
                id: 2,
                name: "Skincare Gift Set",
                category: "Gifts",
                price: 42,
                description:
                    "A self-care gift set with selected skincare items.",
                image:
                    "../../Share/gifts.png"
            },

            {
                id: 3,
                name: "Customized Mug",
                category: "Gifts",
                price: 18,
                description:
                    "A personalized mug for birthdays and celebrations.",
                image:
                    "../../Share/gifts.png"
            },

            {
                id: 4,
                name: "Birthday Cake",
                category: "Cakes",
                price: 28,
                description:
                    "A celebration cake suitable for birthdays.",
                image:
                    "../../Share/cakes.png"
            },

            {
                id: 5,
                name: "Chocolate Cake",
                category: "Cakes",
                price: 32,
                description:
                    "Rich chocolate cake for celebrations and gatherings.",
                image:
                    "../../Share/cakes.png"
            },

            {
                id: 6,
                name: "Celebration Cake",
                category: "Cakes",
                price: 40,
                description:
                    "A customizable cake for your special event.",
                image:
                    "../../Share/cakes.png"
            },

            {
                id: 7,
                name: "Rose Bouquet",
                category: "Flowers",
                price: 25,
                description:
                    "A beautiful bouquet of roses for someone special.",
                image:
                    "../../Share/flowers.png"
            },

            {
                id: 8,
                name: "Mixed Flower Arrangement",
                category: "Flowers",
                price: 30,
                description:
                    "Fresh mixed flowers arranged for celebrations.",
                image:
                    "../../Share/flowers.png"
            },

            {
                id: 9,
                name: "Elegant Flower Box",
                category: "Flowers",
                price: 38,
                description:
                    "Elegant floral box designed for gifting.",
                image:
                    "../../Share/flowers.png"
            },

            {
                id: 10,
                name: "Garden Venue",
                category: "Venues",
                price: 180,
                description:
                    "Outdoor venue suitable for celebrations and events.",
                image:
                    "../../Share/venues.png"
            },

            {
                id: 11,
                name: "Private Event Hall",
                category: "Venues",
                price: 250,
                description:
                    "Private hall for birthdays, engagements and events.",
                image:
                    "../../Share/venues.png"
            },

            {
                id: 12,
                name: "Celebration Lounge",
                category: "Venues",
                price: 160,
                description:
                    "Comfortable event space for small celebrations.",
                image:
                    "../../Share/venues.png"
            },

            {
                id: 13,
                name: "Event Photography",
                category: "Photography",
                price: 120,
                description:
                    "Photography coverage for your special occasion.",
                image:
                    "../../Share/photography.png"
            },

            {
                id: 14,
                name: "Birthday Photoshoot",
                category: "Photography",
                price: 75,
                description:
                    "Personal birthday photography session.",
                image:
                    "../../Share/photography.png"
            },

            {
                id: 15,
                name: "Couple Photoshoot",
                category: "Photography",
                price: 90,
                description:
                    "Professional photography session for couples.",
                image:
                    "../../Share/photography.png"
            },

            {
                id: 16,
                name: "Birthday Event Setup",
                category: "Events",
                price: 100,
                description:
                    "Birthday decoration and event setup service.",
                image:
                    "../../Share/events.png"
            },

            {
                id: 17,
                name: "Engagement Setup",
                category: "Events",
                price: 180,
                description:
                    "Elegant engagement event setup and decoration.",
                image:
                    "../../Share/events.png"
            },

            {
                id: 18,
                name: "Graduation Setup",
                category: "Events",
                price: 130,
                description:
                    "Graduation celebration setup and decoration.",
                image:
                    "../../Share/events.png"
            }

        ];


        // =========================
        // PRODUCTS
        // =========================

        function getProducts() {

            const shopProducts = [...readArray("products"),...readArray("adminProducts"),...readArray("shopProducts")];


            if (
                shopProducts.length === 0
            ) {

                return [];

            }


            return shopProducts.map(
                function (
                    product,
                    index
                ) {

                    return {

                        id:
                            product.id ||
                            product.productId ||
                            index + 1,

                        name:
                            product.name ||
                            product.productName ||
                            "Event Box Product",

                        category:
                            product.category ||
                            product.categoryName ||
                            "Gifts",

                        price:
                            Number(
                                product.price ||
                                product.productPrice ||
                                0
                            ),

                        description:
                            product.description ||
                            "Available from an Event Box provider.",

                        image:
                            product.image ||
                            product.imageUrl ||
                            getCategoryImage(
                                product.category
                            )

                    };

                }
            ).filter((product,index)=>{const original=shopProducts[index];return !(original.archived===true||original.archivedAt||original.deletedAt||['Archived','Deleted','Hidden','Inactive','Rejected','Draft','Pending'].includes(original.status));});

        }


        function getCategoryImage(
            category
        ) {

            switch (
                String(
                    category ||
                    ""
                ).toLowerCase()
            ) {

                case "cakes":
                    return "../../Share/cakes.png";

                case "flowers":
                    return "../../Share/flowers.png";

                case "venues":
                    return "../../Share/venues.png";

                case "photography":
                    return "../../Share/photography.png";

                case "events":
                    return "../../Share/events.png";

                default:
                    return "../../Share/gifts.png";

            }

        }


        // =========================
        // PROVIDERS
        // =========================

        function getProviders(){return EventBoxMarketplace.publicShops();}


        // =========================
        // SEARCH
        // =========================

        function matchesQuery(
            values
        ) {

            const query =
                searchQuery
                    .trim()
                    .toLowerCase();


            if (!query) {
                return true;
            }


            return values
                .filter(Boolean)
                .some(
                    value =>
                        String(value)
                            .toLowerCase()
                            .includes(
                                query
                            )
                );

        }


        // Smart search (hybrid keyword + meaning, server-ranked over purchasable products only).
        // smartRank: product id -> rank; null until the server answers or when it is unavailable,
        // in which case the original substring match below is used unchanged.
        let smartRank = null;
        let smartMode = null;

        function loadSmartSearch() {
            const query = searchQuery.trim();
            if (!query || query.length > 200) return;
            fetch("/Customer/api/search/products?q=" + encodeURIComponent(query), { credentials: "same-origin", headers: { Accept: "application/json" } })
                .then(function (r) { return r.ok ? r.json() : null; })
                .then(function (data) {
                    if (!data || !data.ok || !Array.isArray(data.results)) return;
                    smartRank = new Map(data.results.map(function (x, i) { return [String(x.productId), i]; }));
                    smartMode = data.mode;
                    renderResults();
                })
                .catch(function () { /* keep the substring results */ });
        }

        function showSmartNote(count) {
            let note = document.getElementById("smartSearchNote");
            if (!smartRank || !count) { if (note) note.hidden = true; return; }
            if (!note) {
                note = document.createElement("p");
                note.id = "smartSearchNote";
                note.className = "elora-ai-note";
                note.setAttribute("role", "status");
                const grid = document.getElementById("productsGrid") || document.querySelector("#productsTab");
                if (grid && grid.parentNode) grid.parentNode.insertBefore(note, grid);
            }
            const ar = document.documentElement.lang === "ar" || document.documentElement.dir === "rtl";
            note.hidden = false;
            note.textContent = smartMode === "hybrid"
                ? (ar ? "بحث ذكي: النتائج مرتبة حسب المعنى، من منتجات متاحة فعلاً." : "Smart search: results ranked by meaning, from products you can actually buy.")
                : (ar ? "بحث بالكلمات (البحث الذكي غير متاح حالياً)." : "Keyword search (smart search is unavailable right now).");
        }

        function getFilteredProducts() {

            if (smartRank) {
                const ranked = getProducts().filter(function (product) {
                    return smartRank.has(String(product.id)) || (searchQuery.trim() && matchesQuery([product.name]));
                });
                ranked.sort(function (a, b) {
                    const ra = smartRank.has(String(a.id)) ? smartRank.get(String(a.id)) : 9999;
                    const rb = smartRank.has(String(b.id)) ? smartRank.get(String(b.id)) : 9999;
                    return ra - rb;
                });
                if (sortSelect.value === "price-low") ranked.sort((a, b) => a.price - b.price);
                else if (sortSelect.value === "price-high") ranked.sort((a, b) => b.price - a.price);
                else if (sortSelect.value === "name") ranked.sort((a, b) => a.name.localeCompare(b.name));
                return ranked;
            }

            let products =
                getProducts()
                    .filter(
                        function (product) {

                            return matchesQuery(
                                [
                                    product.name,
                                    product.category,
                                    product.description
                                ]
                            );

                        }
                    );


            switch (
                sortSelect.value
            ) {

                case "price-low":

                    products.sort(
                        (a, b) =>
                            a.price -
                            b.price
                    );

                    break;


                case "price-high":

                    products.sort(
                        (a, b) =>
                            b.price -
                            a.price
                    );

                    break;


                case "name":

                    products.sort(
                        (a, b) =>
                            a.name.localeCompare(
                                b.name
                            )
                    );

                    break;

            }


            return products;

        }


        function getFilteredProviders() {

            return getProviders()
                .filter(
                    function (provider) {

                        return matchesQuery(
                            [
                                provider.name,
                                provider.category,
                                provider.description,
                                provider.city
                            ]
                        );

                    }
                )
                .sort(
                    function (a, b) {

                        return (
                            b.rating -
                            a.rating
                        );

                    }
                );

        }


        // =========================
        // RENDER PRODUCTS
        // =========================

        function renderProducts(
            products
        ) {

            productsGrid.innerHTML =
                "";


            document.getElementById(
                "productCount"
            ).textContent =
                products.length;


            if (
                products.length === 0
            ) {

                productsGrid.style.display =
                    "none";


                productEmpty.style.display =
                    "block";


                return;

            }


            productsGrid.style.display =
                "grid";


            productEmpty.style.display =
                "none";


            products.forEach(
                function (product) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "product-card";


                    const imageWrapper =
                        document.createElement(
                            "div"
                        );


                    imageWrapper.className =
                        "product-image";


                    const image =
                        document.createElement(
                            "img"
                        );


                    image.src =
                        product.image ||
                        getCategoryImage(
                            product.category
                        );


                    image.alt =
                        product.name;


                    image.onerror =
                        function () {

                            image.src =
                                getCategoryImage(
                                    product.category
                                );

                        };


                    imageWrapper.appendChild(
                        image
                    );


                    const content =
                        document.createElement(
                            "div"
                        );


                    content.className =
                        "product-content";


                    const category =
                        document.createElement(
                            "span"
                        );


                    category.className =
                        "product-category";


                    category.textContent =
                        product.category;


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        product.name;


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.className =
                        "product-description";


                    description.textContent =
                        product.description;


                    const bottom =
                        document.createElement(
                            "div"
                        );


                    bottom.className =
                        "product-bottom";


                    const price =
                        document.createElement(
                            "span"
                        );


                    price.className =
                        "product-price";


                    price.textContent =
                        Number(
                            product.price
                        ).toFixed(2) +
                        " JD";


                    const link =
                        document.createElement(
                            "a"
                        );


                    link.className =
                        "view-btn";


                    link.textContent =
                        "View Details";


                    link.href =
                        "customer-product-details.html?id=" +
                        encodeURIComponent(
                            product.id
                        );


                    bottom.appendChild(
                        price
                    );


                    bottom.appendChild(
                        link
                    );


                    content.appendChild(
                        category
                    );


                    content.appendChild(
                        title
                    );


                    content.appendChild(
                        description
                    );


                    content.appendChild(
                        bottom
                    );


                    card.appendChild(
                        imageWrapper
                    );


                    card.appendChild(
                        content
                    );


                    productsGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // PROVIDERS
        // =========================

        function getInitials(name) {

            return String(
                name || ""
            )
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(
                    word =>
                        word
                            .charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "EB";

        }


        function renderProviders(
            providers
        ) {

            providersGrid.innerHTML =
                "";


            document.getElementById(
                "providerCount"
            ).textContent =
                providers.length;


            if (
                providers.length === 0
            ) {

                providersGrid.style.display =
                    "none";


                providerEmpty.style.display =
                    "block";


                return;

            }


            providersGrid.style.display =
                "grid";


            providerEmpty.style.display =
                "none";


            providers.forEach(
                function (provider) {

                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "provider-card";


                    const header =
                        document.createElement(
                            "div"
                        );


                    header.className =
                        "provider-header";


                    const avatar =
                        document.createElement(
                            "div"
                        );


                    avatar.className =
                        "provider-avatar";


                    avatar.textContent =
                        getInitials(
                            provider.name
                        );


                    const heading =
                        document.createElement(
                            "div"
                        );


                    const name =
                        document.createElement(
                            "h3"
                        );


                    name.textContent =
                        provider.name;


                    const category =
                        document.createElement(
                            "span"
                        );


                    category.className =
                        "provider-category";


                    category.textContent =
                        provider.category;


                    heading.appendChild(
                        name
                    );


                    heading.appendChild(
                        category
                    );


                    header.appendChild(
                        avatar
                    );


                    header.appendChild(
                        heading
                    );


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.className =
                        "provider-description";


                    description.textContent =
                        provider.description;


                    const meta =
                        document.createElement(
                            "div"
                        );


                    meta.className =
                        "provider-meta";


                    const location =
                        document.createElement(
                            "div"
                        );


                    const locationLabel =
                        document.createElement(
                            "span"
                        );


                    locationLabel.textContent =
                        "Location";


                    const locationValue =
                        document.createElement(
                            "strong"
                        );


                    locationValue.textContent =
                        provider.city;


                    location.appendChild(
                        locationLabel
                    );


                    location.appendChild(
                        locationValue
                    );


                    const rating =
                        document.createElement(
                            "div"
                        );


                    const ratingLabel =
                        document.createElement(
                            "span"
                        );


                    ratingLabel.textContent =
                        "Rating";


                    const ratingValue =
                        document.createElement(
                            "strong"
                        );


                    ratingValue.textContent =
                        provider.rating > 0
                            ? provider.rating.toFixed(1) +
                              " / 5"
                            : "New";


                    rating.appendChild(
                        ratingLabel
                    );


                    rating.appendChild(
                        ratingValue
                    );


                    meta.appendChild(
                        location
                    );


                    meta.appendChild(
                        rating
                    );


                    const link =
                        document.createElement(
                            "a"
                        );


                    link.className =
                        "view-btn";


                    link.textContent =
                        "View Provider";


                    link.href =
                        "customer-provider-details.html?id=" +
                        encodeURIComponent(
                            provider.id
                        );


                    card.appendChild(
                        header
                    );


                    card.appendChild(
                        description
                    );


                    card.appendChild(
                        meta
                    );


                    card.appendChild(
                        link
                    );


                    providersGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // PAGE TITLE
        // =========================

        function updateHeading(
            productCount,
            providerCount
        ) {

            const total =
                productCount +
                providerCount;


            if (
                searchQuery.trim()
            ) {

                document.getElementById(
                    "resultsTitle"
                ).textContent =
                    'Results for "' +
                    searchQuery +
                    '"';


                document.getElementById(
                    "resultsSummary"
                ).textContent =
                    total === 1
                        ? "1 result found"
                        : total +
                          " results found";

            } else {

                document.getElementById(
                    "resultsTitle"
                ).textContent =
                    "Explore Event Box";


                document.getElementById(
                    "resultsSummary"
                ).textContent =
                    total +
                    " items and providers available";

            }

        }


        // =========================
        // RENDER ALL
        // =========================

        function renderResults() {

            const products =
                getFilteredProducts();


            const providers =
                getFilteredProviders();


            renderProducts(
                products
            );

            showSmartNote(products.length);


            renderProviders(
                providers
            );


            updateHeading(
                products.length,
                providers.length
            );

        }


        // =========================
        // SEARCH FORM
        // =========================

        searchInput.value =
            searchQuery;


        searchForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const value =
                    searchInput.value
                        .trim();


                const url =
                    new URL(
                        window.location.href
                    );


                if (value) {

                    url.searchParams.set(
                        "q",
                        value
                    );

                } else {

                    url.searchParams.delete(
                        "q"
                    );

                }


                window.location.href =
                    url.pathname +
                    url.search;

            }
        );


        sortSelect.addEventListener(
            "change",
            renderResults
        );


        // =========================
        // TABS
        // =========================

        document
            .querySelectorAll(
                ".tab-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            document
                                .querySelectorAll(
                                    ".tab-btn"
                                )
                                .forEach(
                                    item =>
                                        item.classList.remove(
                                            "active"
                                        )
                                );


                            document
                                .querySelectorAll(
                                    ".tab-content"
                                )
                                .forEach(
                                    item =>
                                        item.classList.remove(
                                            "active"
                                        )
                                );


                            button.classList.add(
                                "active"
                            );


                            const tab =
                                button.dataset.tab;


                            document.getElementById(
                                tab + "Tab"
                            ).classList.add(
                                "active"
                            );

                        }
                    );

                }
            );


        // =========================
        // INITIAL
        // =========================

        renderResults();

        loadSmartSearch();

        // The product store can arrive after the smart ranking: re-render when it does.
        window.addEventListener("eventbox:data-changed", function () { if (smartRank) renderResults(); });

    }
);
