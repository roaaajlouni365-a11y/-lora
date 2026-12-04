
/* ==========================================
   EVENT BOX - CUSTOMER CATEGORIES
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    setupCustomerState();
    setupCategorySearch();
    setupCategoryNavigation();
    setupNavbarSearch();
    setupQuickNavigation();
    setupAccountDropdown();

});


/* ==========================================
   CURRENT CUSTOMER
========================================== */

function getCurrentCustomer() {

    try {
        const customer = JSON.parse(
            EventBoxAuth.sessionData.getItem("currentCustomer")
        );

        if (
            customer &&
            typeof customer === "object" &&
            !Array.isArray(customer)
        ) {
            return customer;
        }

    } catch (error) {
        console.warn("Invalid customer data.");
    }

    return null;
}


/* ==========================================
   CUSTOMER / GUEST
========================================== */

function setupCustomerState() {

    const customer = getCurrentCustomer();

    const loginBtn = document.getElementById("loginBtn");
    const customerArea = document.getElementById("customerArea");
    const customerName = document.getElementById("customerName");
    const wishlistBtn = document.getElementById("wishlistBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    const signedIn = Boolean(customer);

    if (loginBtn) {
        loginBtn.style.display =
            signedIn ? "none" : "inline-flex";
    }

    if (customerArea) {
        customerArea.style.display =
            signedIn ? "flex" : "none";
    }

    if (wishlistBtn) {
        wishlistBtn.style.display =
            signedIn ? "flex" : "none";
    }

    if (signedIn && customerName) {

        const name =
            customer.name ||
            customer.firstName ||
            customer.fullName ||
            "Customer";

        customerName.textContent =
            String(name).trim().split(" ")[0];
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {

            EventBoxAuth.sessionData.removeItem("currentCustomer");

            window.location.href = "customer-home.html";
        });
    }
}


/* ==========================================
   SEARCH CATEGORIES
========================================== */

function setupCategorySearch() {

    const searchInput =
        document.getElementById("categorySearch");
    const filterInput = document.getElementById("categoryFilter");

    const categoryCards =
        document.querySelectorAll(".categories-grid .category-card");

    const noResults =
        document.getElementById("noCategories");

    if (!searchInput) return;

    function applyCategoryFilters() {

        const searchValue =
            searchInput.value.trim().toLowerCase();

        let visibleCount = 0;

        categoryCards.forEach(function (card) {

            const name =
                (card.dataset.category || "").toLowerCase();

            const description =
                (card.querySelector("p")?.textContent || "")
                    .toLowerCase();
            const options = card.textContent.toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                description.includes(searchValue) ||
                options.includes(searchValue);
            const type = ["gifts", "cakes", "flowers"].includes(name) ? "products" : "services";
            const filter = filterInput ? filterInput.value : "all";
            const matchesType = filter === "all" || filter === type || filter === name;
            const matches = matchesSearch && matchesType;

            card.hidden = !matches;

            if (matches) {
                visibleCount++;
            }

        });

        if (noResults) {
            noResults.hidden = visibleCount > 0;
        }
    }
    searchInput.addEventListener("input", applyCategoryFilters);
    filterInput?.addEventListener("change", applyCategoryFilters);
}


/* ==========================================
   OPEN SELECTED CATEGORY
========================================== */

function setupCategoryNavigation() {

    const cards =
        document.querySelectorAll(".categories-grid .category-card");

    cards.forEach(function (card) {

        const category = window.EventBoxCategories
            ? window.EventBoxCategories.normalizeProductCategory(card.dataset.category)
            : card.dataset.category;

        if (!category) return;
        card.dataset.category = category;

        const url =
            "customer-category-products.html?category=" +
            encodeURIComponent(category);

        // The full card opens the selected category
        card.tabIndex = 0;
        card.setAttribute("role", "link");
        card.setAttribute(
            "aria-label",
            "Explore " + category
        );

        function openCategory() {
            localStorage.setItem(
                "selectedCategory",
                category
            );

            window.location.href = url;
        }

        card.addEventListener("click", function (event) {

            // Native links work on their own
            if (event.target.closest("a")) {
                localStorage.setItem(
                    "selectedCategory",
                    category
                );
                return;
            }

            openCategory();
        });

        card.addEventListener("keydown", function (event) {

            if (event.target !== card) return;

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openCategory();
            }
        });

    });
}


/* ==========================================
   NAVBAR SEARCH
========================================== */

function setupNavbarSearch() {

    const searchBtn =
        document.getElementById("navSearchBtn");

    const categorySearch =
        document.getElementById("categorySearch");

    if (!searchBtn) return;

    searchBtn.addEventListener("click", function () {

        // Search icon focuses the categories search
        if (categorySearch) {

            categorySearch.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            categorySearch.focus();
        }
    });
}


/* ==========================================
   CART AND WISHLIST
========================================== */

function setupQuickNavigation() {

    const cartBtn =
        document.getElementById("cartBtn");

    const wishlistBtn =
        document.getElementById("wishlistBtn");

    if (cartBtn) {
        cartBtn.addEventListener("click", function () {
            window.location.href = "customer-cart.html";
        });
    }

    if (wishlistBtn) {
        wishlistBtn.addEventListener("click", function () {
            window.location.href = "customer-wishlist.html";
        });
    }
}


/* ==========================================
   ACCOUNT DROPDOWN
========================================== */

function setupAccountDropdown() {

    const menu =
        document.querySelector(".account-menu");

    const trigger =
        document.getElementById("accountMenuBtn");

    const dropdown =
        document.getElementById("accountDropdown");

    if (!menu || !trigger || !dropdown) return;

    function closeMenu() {

        dropdown.hidden = true;

        trigger.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    closeMenu();

    trigger.addEventListener("click", function () {

        const shouldOpen = dropdown.hidden;

        dropdown.hidden = !shouldOpen;

        trigger.setAttribute(
            "aria-expanded",
            String(shouldOpen)
        );
    });

    // Close when clicking outside
    document.addEventListener("click", function (event) {

        if (!menu.contains(event.target)) {
            closeMenu();
        }
    });

    // Close with Escape
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape" && !dropdown.hidden) {

            closeMenu();
            trigger.focus();
        }
    });
}
