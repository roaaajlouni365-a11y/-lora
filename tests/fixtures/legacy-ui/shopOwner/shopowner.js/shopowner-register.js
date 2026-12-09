document.addEventListener("DOMContentLoaded", function () {
    const registerForm =
        document.getElementById("shopOwnerRegisterForm");

    const fullName =
        document.getElementById("fullName");

    const phone =
        document.getElementById("phone");

    const email =
        document.getElementById("email");

    const businessName =
        document.getElementById("businessName");

    const businessCategory =
        document.getElementById("businessCategory");

    const password =
        document.getElementById("password");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const formMessage =
        document.getElementById("formMessage");

    // =========================
    // SHOW / HIDE PASSWORD
    // =========================

    document.querySelectorAll(".password-toggle")
        .forEach(function (button) {
            button.addEventListener("click", function () {
                const input =
                    document.getElementById(button.dataset.target);

                const isHidden =
                    input.type === "password";

                input.type =
                    isHidden ? "text" : "password";

                button.textContent =
                    isHidden ? "Hide" : "Show";

                button.setAttribute(
                    "aria-pressed",
                    String(isHidden)
                );

                const fieldName =
                    button.dataset.target === "password"
                        ? "password"
                        : "confirm password";

                button.setAttribute(
                    "aria-label",
                    (isHidden ? "Hide " : "Show ") + fieldName
                );
            });
        });

    // =========================
    // ERROR MESSAGE
    // =========================

    function showError(message, input) {
        formMessage.textContent = message;
        formMessage.hidden = false;

        if (input) {
            input.focus();
        }
    }

    // =========================
    // REGISTER
    // =========================

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        formMessage.hidden = true;
        formMessage.textContent = "";

        if (!registerForm.reportValidity()) {
            return;
        }

        const nameValue =
            fullName.value.trim();

        const phoneValue =
            phone.value.trim();

        const emailValue =
            email.value.trim().toLowerCase();

        const businessNameValue =
            businessName.value.trim();

        const categoryValue =
            businessCategory.value;

        const passwordValue =
            password.value;

        const confirmValue =
            confirmPassword.value;

        if (!nameValue) {
            showError(
                "Please enter your full name.",
                fullName
            );

            return;
        }

        if (!businessNameValue) {
            showError(
                "Please enter your business name.",
                businessName
            );

            return;
        }

        // Validate phone number.
        const phoneDigits =
            phoneValue.replace(/\D/g, "");

        if (
            !/^[+\d\s().-]+$/.test(phoneValue) ||
            phoneDigits.length < 7 ||
            phoneDigits.length > 15
        ) {
            showError(
                "Enter a valid phone number with 7 to 15 digits.",
                phone
            );

            return;
        }

        // Validate password.
        if (
            passwordValue.length < 8 ||
            !/[A-Z]/.test(passwordValue) ||
            !/\d/.test(passwordValue)
        ) {
            showError(
                "Password must contain at least 8 characters, an uppercase letter and a number.",
                password
            );

            return;
        }

        if (passwordValue !== confirmValue) {
            showError(
                "Passwords do not match.",
                confirmPassword
            );

            return;
        }

        try {
            const result=EventBoxAuth.beginProviderRegistration({ownerName:nameValue,shopName:businessNameValue,email:emailValue,phone:phoneValue,category:categoryValue,businessCategory:categoryValue,password:passwordValue});
            if(!result.ok){showError(result.message);return;}
        }catch(error){showError('Registration could not be completed. Check the application status before retrying.');return;}
        registerForm.reset();

        window.location.href =
            "shopowner-onboarding.html";
    });
});