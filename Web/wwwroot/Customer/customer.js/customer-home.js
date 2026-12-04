
/* ==========================================
   EVENT BOX - CUSTOMER HOME JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", function () {
    setupCustomerState();
    setupSearch();
    setupNavbarSearch();
    setupAIPlanner();
    setupHomeCategoryCarousels();
    setupAccountDropdown();
    setupQuickNavigation();
});


/* ==========================================
   CURRENT CUSTOMER
========================================== */

function getCurrentCustomer() {
    const savedCustomer = EventBoxAuth.sessionData.getItem("currentCustomer");

    if (!savedCustomer) {
        return null;
    }

    try {
        return JSON.parse(savedCustomer);
    } catch (error) {
        return { name: savedCustomer };
    }
}


/* ==========================================
   CUSTOMER / GUEST STATE
========================================== */

function setupCustomerState() {
    const customer = getCurrentCustomer();

    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const customerArea = document.getElementById("customerArea");
    const wishlistBtn = document.getElementById("wishlistBtn");
    const dashboardSection = document.getElementById("customerDashboardSection");
    const customerName = document.getElementById("customerName");
    const homeCustomerName = document.getElementById("homeCustomerName");

    if (customer) {
        if (loginBtn) loginBtn.style.display = "none";
        if (customerArea) customerArea.style.display = "flex";
        if (wishlistBtn) wishlistBtn.style.display = "flex";
        if (dashboardSection) dashboardSection.style.display = "block";

        const name = getCustomerName(customer);

        if (customerName) customerName.textContent = name;
        if (homeCustomerName) homeCustomerName.textContent = name;

        loadHomeReminders();

    } else {
        if (loginBtn) loginBtn.style.display = "inline-flex";
        if (customerArea) customerArea.style.display = "none";
        if (wishlistBtn) wishlistBtn.style.display = "none";
        if (dashboardSection) dashboardSection.style.display = "none";
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            EventBoxAuth.sessionData.removeItem("currentCustomer");
            window.location.href = "customer-home.html";
        });
    }
}


/* ==========================================
   CUSTOMER NAME
========================================== */

function getCustomerName(customer) {
    const fullName =
        customer.name ||
        customer.fullName ||
        customer.username ||
        customer.firstName ||
        "Customer";

    return String(fullName).trim().split(" ")[0];
}


/* ==========================================
   HERO SEARCH
   Kept for compatibility if added later
========================================== */

function setupSearch() {
    const searchInput = document.getElementById("eventSearch");
    const searchBtn = document.getElementById("searchBtn");

    if (!searchInput || !searchBtn) return;

    function runSearch() {
        const searchValue = searchInput.value.trim();

        if (!searchValue) {
            searchInput.focus();
            return;
        }

        window.location.href =
            "customer-search-results.html?q=" +
            encodeURIComponent(searchValue);
    }

    searchBtn.addEventListener("click", runSearch);

    searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            runSearch();
        }
    });
}


/* ==========================================
   NAVBAR SEARCH
========================================== */

function setupNavbarSearch() {
    const button = document.getElementById("navSearchBtn");

    if (!button) return;

    button.addEventListener("click", function () {
        const query = window.prompt("What are you looking for?");

        if (query && query.trim()) {
            window.location.href =
                "customer-search-results.html?q=" +
                encodeURIComponent(query.trim());
        }
    });
}


/* ==========================================
   AI PLANNER
========================================== */

function setupAIPlanner() {
    const aiPlannerBtn = document.getElementById("aiPlannerBtn");
    const dashboardAiBtn = document.getElementById("dashboardAiBtn");

    function openAIPlanner() {
        const customer = getCurrentCustomer();

        if (!customer) {
            window.location.href = "customer-login.html";
            return;
        }

        window.location.href = "customer-ai-recommendation.html";
    }

    if (aiPlannerBtn) {
        aiPlannerBtn.addEventListener("click", openAIPlanner);
    }

    if (dashboardAiBtn) {
        dashboardAiBtn.addEventListener("click", openAIPlanner);
    }
}


/* ==========================================
   HOME CATEGORY CAROUSELS
========================================== */

function setupHomeCategoryCarousels() {

    const host = document.getElementById("homeCategoryGrid");

    if (!host) return;

    const categories = [
      {
        name: "Gifts",
        image: "../../Share/imported/event-photo-01.jpg",
        types: ["Ready Packages", "Birthday Gifts", "Personalized Gifts", "Gift Boxes", "Graduation Gifts", "Anniversary Gifts", "Handmade Gifts", "Luxury Gifts", "Thank You Gifts", "Gift Sets"],
        typeImages: {
          "Birthday Gifts": "../../Share/BirthdayGifts.jpg",
          "Personalized Gifts": "../../Share/PersonalizedGifts.jpg",
          "Gift Boxes": "../../Share/GiftBoxes.jpg",
          "Graduation Gifts": "../../Share/GraduationGifts.jpg",
          "Anniversary Gifts": "../../Share/AnniversaryGifts.jpg",
          "Handmade Gifts": "../../Share/HandmadeGifts.jpg",
          "Luxury Gifts": "../../Share/LuxuryGifts.jpg",
          "Thank You Gifts": "../../Share/ThankYouGifts.jpg",
          "Gift Sets": "../../Share/GiftSets.jpg"
        }
      },
      {
        name: "Cakes",
        image: "../../Share/imported/event-photo-02.jpg",
        types: ["Birthday Cakes", "Wedding Cakes", "Cupcakes", "Custom Cakes", "Mini Cakes", "Chocolate Cakes", "Cheesecakes", "Dessert Boxes", "Cake Pops"],
        typeImages: {
          "Birthday Cakes": "../../Share/Birthdaycakes.jpg",
          "Wedding Cakes": "../../Share/WeddingCakes.jpg",
          "Cupcakes": "../../Share/Cupcakes.jpg",
          "Custom Cakes": "../../Share/CustomCakes.jpg",
          "Mini Cakes": "../../Share/MiniCakes.jpg",
          "Chocolate Cakes": "../../Share/ChocolateCakes.jpg",
          "Cheesecakes": "../../Share/Cheesecakes.jpg",
          "Dessert Boxes": "../../Share/DessertBoxes.jpg",
          "Cake Pops": "../../Share/CakePops.jpg"
        }
      },
      {
        name: "Flowers",
        image: "../../Share/imported/event-photo-03.jpg",
        types: ["Rose Bouquets", "Flower Boxes", "Mixed Bouquets", "Wedding Flowers", "Dried Flowers", "Luxury Bouquets", "Birthday Flowers", "Flower Baskets"],
        typeImages: {
          "Rose Bouquets": "",
          "Flower Boxes": "",
          "Mixed Bouquets": "",
          "Wedding Flowers": "",
          "Dried Flowers": "",
          "Luxury Bouquets": "",
          "Birthday Flowers": "",
          "Flower Baskets": ""
        }
      },
      {
        name: "Venues",
        image: "../../Share/imported/event-photo-04.jpg",
        types: ["Birthday Venues", "Outdoor Venues", "Private Halls", "Rooftops", "Cafes", "Garden Venues", "Small Gatherings", "Event Spaces"],
        typeImages: {
          "Birthday Venues": "",
          "Outdoor Venues": "",
          "Private Halls": "",
          "Rooftops": "",
          "Cafes": "",
          "Garden Venues": "",
          "Small Gatherings": "",
          "Event Spaces": ""
        }
      },
      {
        name: "Photography",
        image: "../../Share/imported/event-photo-05.jpg",
        types: ["Birthday Photography", "Graduation Shoots", "Couple Sessions", "Family Photography", "Event Coverage", "Product Photography", "Portrait Sessions", "Photo Booths"],
        typeImages: {
          "Birthday Photography": "",
          "Graduation Shoots": "",
          "Couple Sessions": "",
          "Family Photography": "",
          "Event Coverage": "",
          "Product Photography": "",
          "Portrait Sessions": "",
          "Photo Booths": ""
        }
      },
      {
        name: "Events",
        image: "../../Share/imported/event-photo-06.jpg",
        types: ["Birthday Planning", "Balloon Decoration", "Gift Coordination", "Handmade Activities", "Party Invitations", "Table Decorations", "Surprise Planning", "Kids Activities", "Party Themes"],
        typeImages: {
          "Birthday Planning": "",
          "Balloon Decoration": "",
          "Gift Coordination": "",
          "Handmade Activities": "",
          "Party Invitations": "",
          "Table Decorations": "",
          "Surprise Planning": "",
          "Kids Activities": "",
          "Party Themes": ""
        }
      }
    ];

    window.EventBoxHomeCategories = categories;
    host.replaceChildren();

    categories.forEach(function (category, index) {

        // Main category rectangle
        const card = document.createElement("article");
        card.className = "category-card collection-card";
        card.style.zIndex = String(index + 1);

        // Header
        const header = document.createElement("div");
        header.className = "collection-header";

        const left = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = category.name;

        const desc = document.createElement("p");
        desc.textContent =
            "Discover " + category.name.toLowerCase() + " collections";

        left.append(name, desc);

        // Navigation controls
        const controls = document.createElement("div");
        controls.className = "collection-controls";

        const viewAll = document.createElement("a");
        viewAll.className = "collection-view-all";

        viewAll.href =
            "customer-category-products.html?category=" +
            encodeURIComponent(category.name);

        viewAll.textContent = "View All →";

        const prev = document.createElement("button");
        prev.className = "collection-arrow";
        prev.type = "button";
        prev.textContent = "←";

        prev.setAttribute(
            "aria-label",
            "Previous " + category.name + " types"
        );

        const next = document.createElement("button");
        next.className = "collection-arrow";
        next.type = "button";
        next.textContent = "→";

        next.setAttribute(
            "aria-label",
            "Next " + category.name + " types"
        );

        controls.append(viewAll, prev, next);
        header.append(left, controls);

        // Circular items container
        const track = document.createElement("div");
        track.className = "collection-track";

        category.types.forEach(function (type) {

            const link = document.createElement("a");
            link.className = "collection-item";

            link.href = type === "Ready Packages"
                ? "customer-ready-packages.html"
                : "customer-category-products.html?category=" +
                  encodeURIComponent(category.name) +
                  "&type=" +
                  encodeURIComponent(type);

            const picture = document.createElement("img");

            // Temporary category image
            picture.src = type === "Ready Packages" ? "../../Share/gifts.png" : category.image;
            picture.alt = type;
            picture.loading = "lazy";

            const label = document.createElement("span");
            label.textContent = type;

            link.append(picture, label);
            track.appendChild(link);
        });

        // Horizontal scroll
        function move(direction) {
            const step = Math.max(
                180,
                Math.round(track.clientWidth * 0.7)
            );

            track.scrollBy({
                left: direction * step,
                behavior: "smooth"
            });
        }

        prev.addEventListener("click", function () {
            move(-1);
        });

        next.addEventListener("click", function () {
            move(1);
        });

        // Update arrow states
        function updateArrows() {
            prev.disabled = track.scrollLeft < 3;

            next.disabled =
                track.scrollLeft + track.clientWidth >=
                track.scrollWidth - 3;
        }

        track.addEventListener(
            "scroll",
            updateArrows,
            { passive: true }
        );

        card.append(header, track);
        host.appendChild(card);

        requestAnimationFrame(updateArrows);

        window.addEventListener("resize", updateArrows);
    });
}


/* ==========================================
   HOME REMINDERS
========================================== */

function loadHomeReminders() {
    const container = document.getElementById("homeReminders");

    if (!container) return;

    let reminders = [];

    try {
        const savedReminders = JSON.parse(
            localStorage.getItem("reminders")
        );

        if (Array.isArray(savedReminders)) {
            reminders = savedReminders;
        }

    } catch (error) {
        reminders = [];
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = reminders
        .filter(function (reminder) {
            if (!reminder.date) return false;

            const reminderDate = new Date(
                reminder.date + "T00:00:00"
            );

            return (
                !Number.isNaN(reminderDate.getTime()) &&
                reminderDate >= today
            );
        })
        .sort(function (a, b) {
            return new Date(a.date) - new Date(b.date);
        })
        .slice(0, 3);

    if (upcoming.length === 0) {
        container.innerHTML =
            '<p class="empty-message">No upcoming occasions yet.</p>';
        return;
    }

    container.innerHTML = upcoming
        .map(function (reminder) {
            const title = escapeHTML(
                reminder.title ||
                reminder.name ||
                reminder.occasion ||
                "Special Occasion"
            );

            const date = formatDate(reminder.date);

            return `
                <div class="reminder-item">
                    <strong>${title}</strong>
                    <span>${date}</span>
                </div>
            `;
        })
        .join("");
}


/* ==========================================
   FORMAT DATE
========================================== */

function formatDate(value) {
    const date = new Date(value + "T00:00:00");

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHTML(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* ==========================================
   QUICK NAVIGATION
========================================== */

function setupQuickNavigation() {
    const cartBtn = document.getElementById("cartBtn");
    const wishlistBtn = document.getElementById("wishlistBtn");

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

    const menu = document.querySelector(".account-menu");
    const menuBtn = document.getElementById("accountMenuBtn");
    const dropdown = document.getElementById("accountDropdown");

    if (!menu || !menuBtn || !dropdown) {
        return;
    }

    function closeMenu() {
        dropdown.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
    }

    menuBtn.addEventListener("click", function () {

        const shouldOpen = dropdown.hidden;

        dropdown.hidden = !shouldOpen;

        menuBtn.setAttribute(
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

    // Close with Escape key
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeMenu();
            menuBtn.focus();
        }
    });
}


