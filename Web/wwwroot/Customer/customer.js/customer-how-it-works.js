
document.addEventListener("DOMContentLoaded", function () {

    /* ==========================================
       CURRENT CUSTOMER
    ========================================== */

    let customer = null;

    try {
        customer = JSON.parse(
            EventBoxAuth.sessionData.getItem("currentCustomer")
        );
    } catch (error) {
        customer = null;
    }


    /* ==========================================
       CUSTOMER / GUEST STATE
    ========================================== */

    const loginBtn = document.getElementById("loginBtn");
    const customerArea = document.getElementById("customerArea");
    const wishlistBtn = document.getElementById("wishlistBtn");
    const customerName = document.getElementById("customerName");

    if (customer && typeof customer === "object") {

        if (loginBtn) {
            loginBtn.style.display = "none";
        }

        if (customerArea) {
            customerArea.style.display = "flex";
        }

        if (wishlistBtn) {
            wishlistBtn.style.display = "flex";
        }

        if (customerName) {
            customerName.textContent = String(
                customer.name ||
                customer.firstName ||
                "Customer"
            ).trim().split(" ")[0];
        }

    } else {

        if (loginBtn) {
            loginBtn.style.display = "inline-flex";
        }

        if (customerArea) {
            customerArea.style.display = "none";
        }

        if (wishlistBtn) {
            wishlistBtn.style.display = "none";
        }
    }


    /* ==========================================
       NAVBAR SEARCH
    ========================================== */

    const searchBtn = document.getElementById("navSearchBtn");

    if (searchBtn) {
        searchBtn.addEventListener("click", function () {

            const query = window.prompt(
                "What are you looking for?"
            );

            if (query && query.trim()) {
                window.location.href =
                    "customer-search-results.html?q=" +
                    encodeURIComponent(query.trim());
            }

        });
    }


    /* ==========================================
       CART & WISHLIST
    ========================================== */

    const cartBtn = document.getElementById("cartBtn");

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


    /* ==========================================
       LOGOUT
    ========================================== */

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {

            EventBoxAuth.sessionData.removeItem("currentCustomer");

            window.location.href = "customer-home.html";

        });
    }


    /* ==========================================
       ACCOUNT DROPDOWN
    ========================================== */

    const menu = document.querySelector(".account-menu");
    const trigger = document.getElementById("accountMenuBtn");
    const dropdown = document.getElementById("accountDropdown");

    if (menu && trigger && dropdown) {

        function closeMenu() {
            dropdown.hidden = true;
            trigger.setAttribute("aria-expanded", "false");
        }

        trigger.addEventListener("click", function () {

            dropdown.hidden = !dropdown.hidden;

            trigger.setAttribute(
                "aria-expanded",
                String(!dropdown.hidden)
            );

        });

        // Close when clicking outside
        document.addEventListener("click", function (event) {

            if (!menu.contains(event.target)) {
                closeMenu();
            }

        });

        // Close using Escape key
        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape" && !dropdown.hidden) {
                closeMenu();
                trigger.focus();
            }

        });
    }

});
