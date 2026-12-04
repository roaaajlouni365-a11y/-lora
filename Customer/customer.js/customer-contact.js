
document.addEventListener(
    "DOMContentLoaded",
    function () {

        const contactForm =
            document.getElementById(
                "contactForm"
            );

        const fullName =
            document.getElementById(
                "fullName"
            );

        const email =
            document.getElementById(
                "email"
            );

        const phone =
            document.getElementById(
                "phone"
            );

        const inquiryType =
            document.getElementById(
                "inquiryType"
            );

        const message =
            document.getElementById(
                "message"
            );

        const messageCount =
            document.getElementById(
                "messageCount"
            );

        const nameError =
            document.getElementById(
                "nameError"
            );

        const emailError =
            document.getElementById(
                "emailError"
            );

        const typeError =
            document.getElementById(
                "typeError"
            );

        const messageError =
            document.getElementById(
                "messageError"
            );

        const successMessage =
            document.getElementById(
                "successMessage"
            );


        // =========================
        // PREFILL CUSTOMER
        // =========================

        let currentCustomer = null;

        try {
            currentCustomer = JSON.parse(
                EventBoxAuth.sessionData.getItem("currentCustomer")
            );
        } catch (error) {
            currentCustomer = null;
        }

        if (currentCustomer) {

            if (
                currentCustomer.name &&
                currentCustomer.name !== "Customer"
            ) {
                fullName.value = currentCustomer.name;
            }

            if (currentCustomer.email) {
                email.value = currentCustomer.email;
            }
        }


        // =========================
        // MESSAGE COUNTER
        // =========================

        message.addEventListener(
            "input",
            function () {

                if (message.value.length > 500) {
                    message.value =
                        message.value.substring(0, 500);
                }

                messageCount.textContent =
                    message.value.length + " / 500";
            }
        );


        // =========================
        // CLEAR ERRORS
        // =========================

        function clearErrors() {

            nameError.textContent = "";
            emailError.textContent = "";
            typeError.textContent = "";
            messageError.textContent = "";

            fullName.classList.remove("field-error");
            email.classList.remove("field-error");
            inquiryType.classList.remove("field-error");
            message.classList.remove("field-error");

            successMessage.style.display = "none";
        }


        // =========================
        // EMAIL VALIDATION
        // =========================

        function isValidEmail(value) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }


        // =========================
        // FORM SUBMIT
        // =========================

        contactForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();
                clearErrors();

                const nameValue = fullName.value.trim();
                const emailValue = email.value.trim();
                const phoneValue = phone.value.trim();
                const typeValue = inquiryType.value;
                const messageValue = message.value.trim();

                let isValid = true;

                // Name
                if (!nameValue) {
                    nameError.textContent =
                        "Please enter your name.";

                    fullName.classList.add("field-error");
                    isValid = false;
                }

                // Email
                if (!emailValue) {
                    emailError.textContent =
                        "Please enter your email.";

                    email.classList.add("field-error");
                    isValid = false;

                } else if (!isValidEmail(emailValue)) {
                    emailError.textContent =
                        "Please enter a valid email address.";

                    email.classList.add("field-error");
                    isValid = false;
                }

                // Inquiry Type
                if (!typeValue) {
                    typeError.textContent =
                        "Please select an inquiry type.";

                    inquiryType.classList.add("field-error");
                    isValid = false;
                }

                // Message
                if (!messageValue) {
                    messageError.textContent =
                        "Please enter your message.";

                    message.classList.add("field-error");
                    isValid = false;

                } else if (messageValue.length < 10) {
                    messageError.textContent =
                        "Please enter at least 10 characters.";

                    message.classList.add("field-error");
                    isValid = false;
                }

                if (!isValid) {
                    return;
                }


                // =========================
                // CONTACT MESSAGE OBJECT
                // =========================

                const contactMessage = {
                    id: Date.now(),
                    fullName: nameValue,
                    email: emailValue,
                    phone: phoneValue,
                    inquiryType: typeValue,
                    message: messageValue,
                    status: "New",
                    createdAt: new Date().toISOString()
                };


                // =========================
                // TEMPORARY STORAGE
                // Later ASP.NET API
                // =========================

                let contactMessages = [];

                try {
                    const saved = JSON.parse(
                        localStorage.getItem("contactMessages")
                    );

                    if (Array.isArray(saved)) {
                        contactMessages = saved;
                    }
                } catch (error) {
                    contactMessages = [];
                }

                contactMessages.push(contactMessage);

                localStorage.setItem(
                    "contactMessages",
                    JSON.stringify(contactMessages)
                );

                console.log(
                    "Contact Message:",
                    contactMessage
                );


                // =========================
                // SUCCESS
                // =========================

                successMessage.textContent =
                    "Demo only: Your message was saved in this browser. It has not been sent to Event Box.";

                successMessage.style.display = "block";

                contactForm.reset();

                messageCount.textContent = "0 / 500";

                // Keep logged-in email and name
                if (currentCustomer) {

                    if (currentCustomer.email) {
                        email.value = currentCustomer.email;
                    }

                    if (
                        currentCustomer.name &&
                        currentCustomer.name !== "Customer"
                    ) {
                        fullName.value = currentCustomer.name;
                    }
                }
            }
        );
    }
);


/* ==========================================
   CONTACT NAVBAR BEHAVIOR
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    let customer = null;

    try {
        customer = JSON.parse(
            EventBoxAuth.sessionData.getItem("currentCustomer")
        );
    } catch (error) {
        customer = null;
    }

    const signedIn =
        customer !== null &&
        typeof customer === "object" &&
        !Array.isArray(customer);

    const loginBtn = document.getElementById("loginBtn");
    const customerArea = document.getElementById("customerArea");
    const wishlistBtn = document.getElementById("wishlistBtn");
    const customerName = document.getElementById("customerName");

    // Customer / Guest state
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
        customerName.textContent = String(
            customer.name ||
            customer.firstName ||
            "Customer"
        ).trim().split(" ")[0];
    }


    // =========================
    // NAVBAR SEARCH
    // =========================

    const navSearchBtn =
        document.getElementById("navSearchBtn");

    if (navSearchBtn) {
        navSearchBtn.addEventListener("click", function () {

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


    // =========================
    // CART
    // =========================

    const cartBtn =
        document.getElementById("cartBtn");

    if (cartBtn) {
        cartBtn.addEventListener("click", function () {
            window.location.href = "customer-cart.html";
        });
    }


    // =========================
    // WISHLIST
    // =========================

    if (wishlistBtn) {
        wishlistBtn.addEventListener("click", function () {
            window.location.href = "customer-wishlist.html";
        });
    }


    // =========================
    // LOGOUT
    // =========================

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {

            EventBoxAuth.sessionData.removeItem("currentCustomer");

            window.location.href = "customer-home.html";
        });
    }


    // =========================
    // ACCOUNT DROPDOWN
    // =========================

    const menu =
        document.querySelector(".account-menu");

    const trigger =
        document.getElementById("accountMenuBtn");

    const dropdown =
        document.getElementById("accountDropdown");

    if (menu && trigger && dropdown) {

        function closeMenu() {
            dropdown.hidden = true;

            trigger.setAttribute(
                "aria-expanded",
                "false"
            );
        }

        closeMenu();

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

        // Close with Escape
        document.addEventListener("keydown", function (event) {

            if (
                event.key === "Escape" &&
                !dropdown.hidden
            ) {
                closeMenu();
                trigger.focus();
            }
        });
    }
});
