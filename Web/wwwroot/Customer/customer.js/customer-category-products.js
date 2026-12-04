document.addEventListener("DOMContentLoaded", function () {

    const categoryApi = window.EventBoxCategories;
    categoryApi?.migrateProductRecords();
    const params = new URLSearchParams(window.location.search);

    const requestedCategory =
        params.get("category") ||
        localStorage.getItem("selectedCategory") ||
        "Gifts";
    const category = categoryApi
        ? categoryApi.normalizeProductCategory(requestedCategory)
        : requestedCategory;

    localStorage.setItem("selectedCategory", category);

    const categoryTitle = document.getElementById("categoryTitle");
    const categoryDescription = document.getElementById("categoryDescription");
    const breadcrumbCategory = document.getElementById("breadcrumbCategory");
    const productsTitle = document.getElementById("productsTitle");
    const categoryIcon = document.getElementById("categoryIcon");
    const productCount = document.getElementById("productCount");
    const resultsText = document.getElementById("resultsText");
    const searchInput = document.getElementById("productSearch");
    const sortSelect = document.getElementById("sortSelect");
    const productsGrid = document.getElementById("productsGrid");
    const emptyState = document.getElementById("emptyState");

    const categoryInfo = {
        Gifts: {
            description: "Thoughtful gifts for birthdays, anniversaries and unforgettable moments.",
            icon: "🎁"
        },
        Cakes: {
            description: "Find celebration cakes for birthdays, weddings and special events.",
            icon: "🎂"
        },
        Flowers: {
            description: "Fresh bouquets and elegant floral arrangements for every occasion.",
            icon: "💐"
        },
        Venues: {
            description: "Discover beautiful spaces for parties, engagements and celebrations.",
            icon: "🏛️"
        },
        Photography: {
            description: "Capture your special moments with professional photography services.",
            icon: "📸"
        },
        Events: {
            description: "Explore event setup, decoration and celebration services.",
            icon: "🎉"
        }
    };
    const serviceBrowseCategory = ["Venues", "Photography", "Events"].includes(category);
    if (serviceBrowseCategory) {
        sortSelect.querySelectorAll('option[value^="price-"]').forEach(option => option.remove());
        searchInput.placeholder = "Search services...";
    }

    const defaultProducts = [
        { id: 1, name: "Coffee Gift Box", category: "Gifts", price: 35, providerName: "Happy Gifts", description: "A thoughtful coffee gift set for special occasions.", image: "../../Share/gifts.png" },
        { id: 2, name: "Skincare Gift Set", category: "Gifts", price: 42, providerName: "Gift House", description: "A self-care gift set with selected skincare items.", image: "../../Share/gifts.png" },
        { id: 3, name: "Customized Mug", category: "Gifts", price: 18, providerName: "Craft Corner", description: "A personalized mug for birthdays and celebrations.", image: "../../Share/gifts.png" },
        { id: 4, name: "Birthday Cake", category: "Cakes", price: 28, providerName: "Sweet House", description: "A celebration cake suitable for birthdays.", image: "../../Share/cakes.png" },
        { id: 5, name: "Chocolate Cake", category: "Cakes", price: 32, providerName: "Cake Studio", description: "Rich chocolate cake for celebrations and gatherings.", image: "../../Share/cakes.png" },
        { id: 6, name: "Celebration Cake", category: "Cakes", price: 40, providerName: "Sweet Moments", description: "A customizable cake for your special event.", image: "../../Share/cakes.png" },
        { id: 7, name: "Rose Bouquet", category: "Flowers", price: 25, providerName: "Bloom House", description: "A beautiful bouquet of roses for someone special.", image: "../../Share/flowers.png" },
        { id: 8, name: "Mixed Flower Arrangement", category: "Flowers", price: 30, providerName: "Bloom House", description: "Fresh mixed flowers arranged for celebrations.", image: "../../Share/flowers.png" },
        { id: 9, name: "Elegant Flower Box", category: "Flowers", price: 38, providerName: "Floral Touch", description: "Elegant floral box designed for gifting.", image: "../../Share/flowers.png" },
        { id: 10, name: "Garden Venue", category: "Venues", price: 180, providerName: "Elegant Events", description: "Outdoor venue suitable for celebrations and events.", image: "../../Share/venues.png" },
        { id: 11, name: "Private Event Hall", category: "Venues", price: 250, providerName: "Venue Hub", description: "Private hall for birthdays, engagements and events.", image: "../../Share/venues.png" },
        { id: 12, name: "Celebration Lounge", category: "Venues", price: 160, providerName: "Event Spaces", description: "Comfortable event space for small celebrations.", image: "../../Share/venues.png" },
        { id: 13, name: "Event Photography", category: "Photography", price: 120, providerName: "Memory Studio", description: "Photography coverage for your special occasion.", image: "../../Share/photography.png" },
        { id: 14, name: "Birthday Photoshoot", category: "Photography", price: 75, providerName: "Memory Studio", description: "Personal birthday photography session.", image: "../../Share/photography.png" },
        { id: 15, name: "Couple Photoshoot", category: "Photography", price: 90, providerName: "Photo House", description: "Professional photography session for couples.", image: "../../Share/photography.png" },
        { id: 16, name: "Birthday Event Setup", category: "Events", price: 100, providerName: "Party House", description: "Birthday decoration and event setup service.", image: "../../Share/events.png" },
        { id: 17, name: "Engagement Setup", category: "Events", price: 180, providerName: "Elegant Events", description: "Elegant engagement event setup and decoration.", image: "../../Share/events.png" },
        { id: 18, name: "Graduation Setup", category: "Events", price: 130, providerName: "Party House", description: "Graduation celebration setup and decoration.", image: "../../Share/events.png" }
    ];

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return Array.isArray(value) ? value : [];
        } catch (error) {
            return [];
        }
    }

    function getCategoryImage(categoryName) {
        switch (String(categoryName || "").toLowerCase()) {
            case "cakes": return "../../Share/cakes.png";
            case "flowers": return "../../Share/flowers.png";
            case "venues": return "../../Share/venues.png";
            case "photography": return "../../Share/photography.png";
            case "events": return "../../Share/events.png";
            default: return "../../Share/gifts.png";
        }
    }

    function getProducts() {
        const shopProducts = readArray("shopProducts");
        const adminProducts = readArray("adminProducts");
        const candidates = [...readArray("products"), ...adminProducts, ...shopProducts];
        const source=candidates.filter((product,index,all)=>all.findLastIndex(item=>String(item.id??item.productId)===String(product.id??product.productId))===index).filter(product=>!(product.archived===true||product.archivedAt||product.deletedAt||['Archived','Deleted','Hidden','Inactive','Rejected','Draft','Pending'].includes(product.status)));

        return source.map(function (product, index) {
            return {
                id: product.id ?? product.productId ?? index + 1,
                name: product.name || product.productName || "Event Box Product",
                category: categoryApi
                    ? categoryApi.normalizeProductCategory(product.category || product.categoryName || "Gifts")
                    : product.category || product.categoryName || "Gifts",
                price: Number(product.price || product.productPrice || 0),
                providerName: product.providerName || product.shopName || product.businessName || "Event Box Provider",
                description: product.description || "Available from an Event Box provider.",
                image: product.image || product.imageUrl || getCategoryImage(product.category)
            };
        }).filter((product, index, all) =>
            all.findLastIndex(p => String(p.id) === String(product.id)) === index
        );
    }

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = String(value ?? "");
        return div.innerHTML;
    }

    const info = categoryInfo[category] || {
        description: `Explore available ${category} options for your celebration.`,
        icon: "✨"
    };
    let categoryProducts = [];

    categoryTitle.textContent = category;
    breadcrumbCategory.textContent = category;
    productsTitle.textContent = serviceBrowseCategory ? `${category} Services` : `${category} Products`;
    categoryDescription.textContent = info.description;
    categoryIcon.textContent = info.icon;
    document.title = `Event Box | ${category}`;
    if (serviceBrowseCategory) {
        document.querySelector(".category-meta .meta-pill").lastChild.textContent = " services available";
        searchInput.placeholder = `Search ${category.toLowerCase()} services...`;
        document.querySelector(".category-heading-copy .eyebrow").textContent = "BROWSE SERVICES";
        emptyState.querySelector("h3").textContent = "No services found";
        emptyState.querySelector("p").textContent = "Approved coordinators will appear here when they publish matching services.";
        const marketplace = window.EventBoxMarketplace;
        const coordinators = marketplace?.coordinators?.() || [];
        const services = marketplace?.services?.(true) || [];
        const isVenue = value => /venue|hall|event space|location/i.test(String(value || ""));
        const isPhoto = value => /photo|photograph|photography/i.test(String(value || ""));
        const isHandmade = value => /handcraft|handmade|craft|workshop/i.test(String(value || ""));
        const matchesCategory = service => {
            const type = `${service.category || ""} ${service.name || ""}`;
            if (category === "Venues") return isVenue(type);
            if (category === "Photography") return isPhoto(type);
            return !isVenue(type) && !isPhoto(type);
        };
        categoryProducts = services.filter(matchesCategory).map(service => {
            const coordinator = coordinators.find(person => String(person.canonicalOwnerId) === String(service.coordinatorId || service.providerId));
            return {
                id: service.id,
                name: service.name || service.serviceName || "Coordinator service",
                category: service.category || (isHandmade(service.name) ? "Handcraft Activities" : category),
                price: Number(service.price) || 0,
                providerName: coordinator?.businessName || service.providerName || "Event Coordinator",
                description: service.description || "Contact the coordinator to discuss this service.",
                image: service.image || coordinator?.image || getCategoryImage(category),
                coordinatorId: coordinator?.id || service.providerId || service.coordinatorId,
                priceType: service.priceType || "Fixed"
            };
        }).filter(service => coordinators.some(person => String(person.id) === String(service.coordinatorId)));
    }

    if (!serviceBrowseCategory) {
        categoryProducts = getProducts().filter(function (product) {
            return normalize(product.category) === normalize(category);
        });
    }

    if (window.EloraFlowerCatalogue) {
        window.EloraFlowerCatalogue.init({ category, serviceBrowseCategory, products: categoryProducts });
        return;
    }

    function renderProducts() {
        const query = normalize(searchInput.value);
        const sort = sortSelect.value;

        let filtered = categoryProducts.filter(function (product) {
            return [
                product.name,
                product.description,
                product.providerName,
                product.category
            ].some(function (value) {
                return normalize(value).includes(query);
            });
        });

        if (sort === "price-low") {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sort === "price-high") {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sort === "name") {
            filtered.sort((a, b) => a.name.localeCompare(b.name));
        }

        productCount.textContent = categoryProducts.length;
        resultsText.textContent = `Showing ${filtered.length} of ${categoryProducts.length} products`;

        productsGrid.innerHTML = "";

        if (!filtered.length) {
            productsGrid.style.display = "none";
            emptyState.hidden = false;
            return;
        }

        productsGrid.style.display = "grid";
        emptyState.hidden = true;

        filtered.forEach(function (product) {
            const card = document.createElement("article");
            card.className = "product-card";

            card.innerHTML = `
                <div class="product-image">
                    <img src="${escapeHtml(product.image || getCategoryImage(product.category))}" alt="${escapeHtml(product.name)}">
                </div>

                <div class="product-content">
                    <div class="product-topline">
                        <span class="product-category">${escapeHtml(product.category)}</span>
                        <span class="product-provider">${escapeHtml(product.providerName)}</span>
                    </div>

                    <h3>${escapeHtml(product.name)}</h3>
                    <p class="product-description">${escapeHtml(product.description)}</p>

                    <div class="product-bottom">
                        <span class="product-price">${serviceBrowseCategory ? "Discuss with coordinator" : `${Number(product.price).toFixed(2)} JD`}</span>
                        <a class="view-btn" href="${serviceBrowseCategory ? `customer-coordinator-details.html?id=${encodeURIComponent(product.coordinatorId)}` : `customer-product-details.html?id=${encodeURIComponent(product.id)}`}">
                            ${serviceBrowseCategory ? "View coordinator" : "View Details"}
                            <i class="fa-solid fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            `;

            const image = card.querySelector("img");
            image.addEventListener("error", function () {
                image.src = getCategoryImage(product.category);
            });

            productsGrid.appendChild(card);
        });
    }

    searchInput.addEventListener("input", renderProducts);
    sortSelect.addEventListener("change", renderProducts);

    renderProducts();
});
