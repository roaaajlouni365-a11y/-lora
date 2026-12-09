document.addEventListener("DOMContentLoaded", function () {
    const registerForm =
        document.getElementById("registerForm");

    const firstName =
        document.getElementById("firstName");

    const lastName =
        document.getElementById("lastName");

    const email =
        document.getElementById("email");

    const phone =
        document.getElementById("phone");

    const password =
        document.getElementById("password");

    const confirmPassword =
        document.getElementById("confirmPassword");

    const acceptTerms =
        document.getElementById("acceptTerms");

    const firstNameError =
        document.getElementById("firstNameError");

    const lastNameError =
        document.getElementById("lastNameError");

    const emailError =
        document.getElementById("emailError");

    const phoneError =
        document.getElementById("phoneError");

    const passwordError =
        document.getElementById("passwordError");

    const confirmPasswordError =
        document.getElementById("confirmPasswordError");

    const termsError =
        document.getElementById("termsError");

    const formAlert =
        document.getElementById("formAlert");

    const lengthRule =
        document.getElementById("lengthRule");

    const uppercaseRule =
        document.getElementById("uppercaseRule");

    const numberRule =
        document.getElementById("numberRule");

    // =========================
    // PASSWORD TOGGLE
    // =========================

    document.querySelectorAll(".password-toggle")
        .forEach(function (button) {
            button.addEventListener("click", function () {
                const target =
                    document.getElementById(button.dataset.target);

                if (target.type === "password") {
                    target.type = "text";
                    button.textContent = "Hide";
                } else {
                    target.type = "password";
                    button.textContent = "Show";
                }
            });
        });

    // =========================
    // PASSWORD RULES
    // =========================

    password.addEventListener("input", function () {
        const value = password.value;

        lengthRule.classList.toggle(
            "valid",
            value.length >= 8
        );

        uppercaseRule.classList.toggle(
            "valid",
            /[A-Z]/.test(value)
        );

        numberRule.classList.toggle(
            "valid",
            /\d/.test(value)
        );
    });

    // =========================
    // HELPERS
    // =========================

    function clearErrors() {
        const fields = [
            firstName,
            lastName,
            email,
            phone,
            password,
            confirmPassword
        ];

        fields.forEach(function (field) {
            field.classList.remove("field-error");
        });

        firstNameError.textContent = "";
        lastNameError.textContent = "";
        emailError.textContent = "";
        phoneError.textContent = "";
        passwordError.textContent = "";
        confirmPasswordError.textContent = "";
        termsError.textContent = "";

        formAlert.className = "form-alert";
        formAlert.textContent = "";
    }

    function showError(field, errorElement, message) {
        field.classList.add("field-error");
        errorElement.textContent = message;
    }

    function validEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validPassword(value) {
        return (
            value.length >= 8 &&
            /[A-Z]/.test(value) &&
            /\d/.test(value)
        );
    }

    // =========================
    // REGISTER
    // =========================

    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        clearErrors();

        const firstNameValue =
            firstName.value.trim();

        const lastNameValue =
            lastName.value.trim();

        const emailValue =
            email.value.trim().toLowerCase();

        const phoneValue =
            phone.value.trim();

        const passwordValue =
            password.value;

        const confirmValue =
            confirmPassword.value;

        let isValid = true;

        if (!firstNameValue) {
            showError(
                firstName,
                firstNameError,
                "Please enter your first name."
            );

            isValid = false;
        }

        if (!lastNameValue) {
            showError(
                lastName,
                lastNameError,
                "Please enter your last name."
            );

            isValid = false;
        }

        if (!emailValue) {
            showError(
                email,
                emailError,
                "Please enter your email."
            );

            isValid = false;
        } else if (!validEmail(emailValue)) {
            showError(
                email,
                emailError,
                "Please enter a valid email."
            );

            isValid = false;
        }

        if (!phoneValue) {
            showError(
                phone,
                phoneError,
                "Please enter your phone number."
            );

            isValid = false;
        }

        if (!passwordValue) {
            showError(
                password,
                passwordError,
                "Please enter a password."
            );

            isValid = false;
        } else if (!validPassword(passwordValue)) {
            showError(
                password,
                passwordError,
                "Password must be at least 8 characters and include an uppercase letter and a number."
            );

            isValid = false;
        }

        if (!confirmValue) {
            showError(
                confirmPassword,
                confirmPasswordError,
                "Please confirm your password."
            );

            isValid = false;
        } else if (confirmValue !== passwordValue) {
            showError(
                confirmPassword,
                confirmPasswordError,
                "Passwords do not match."
            );

            isValid = false;
        }

        if (!acceptTerms.checked) {
            termsError.textContent =
                "You must accept the account terms.";

            isValid = false;
        }

        if (!isValid) {
            return;
        }

        const created=EventBoxAuth.registerCustomer({firstName:firstNameValue,lastName:lastNameValue,name:firstNameValue+' '+lastNameValue,email:emailValue,phone:phoneValue,password:passwordValue,createdAt:new Date().toISOString()});
        if(!created.ok){formAlert.className='form-alert error';formAlert.textContent=created.message;return;}
        const session=EventBoxAuth.login(emailValue,passwordValue,'Customer');if(!session.ok){formAlert.className='form-alert error';formAlert.textContent=session.message;return;}

        try{await window.EloraCommerce?.merge();}catch(error){formAlert.textContent=error.message;window.location.href='customer-cart.html';return;}
        const pending=EventBoxAuth.read('eb.pendingShopping',null);
        if(pending){
            if(pending.kind==='cart'){
                const added=EventBoxTransactions.addToCart(pending.item);
                if(!added.ok){
                    formAlert.className='form-alert error';
                    formAlert.textContent=added.message;
                    window.location.href=pending.returnUrl||'customer-cart.html';
                    return;
                }
            }else if(pending.kind==='wishlist'){
                const list=EventBoxAuth.getWishlist(session.user.id);
                if(!list.some(item=>String(item.id)===String(pending.item.id)))list.push(pending.item);
                if(!EventBoxAuth.saveWishlist(session.user.id,list))return;
            }
            EventBoxAuth.storageFor('eb.pendingShopping').removeItem('eb.pendingShopping');
            window.location.href=pending.returnUrl||'customer-home.html';
            return;
        }

        const back=EventBoxAuth.read('eb.pendingCustomerAction',null);
        EventBoxAuth.storageFor('eb.pendingCustomerAction').removeItem('eb.pendingCustomerAction');
        const returnUrl=back?.returnUrl||'customer-home.html';

        // =========================
        // SUCCESS
        // =========================

        formAlert.className =
            "form-alert success";

        formAlert.textContent =
            "Account created successfully. Redirecting...";

        setTimeout(function () {
            window.location.href = returnUrl;
        }, 700);
    });
});
