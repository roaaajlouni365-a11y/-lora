document.addEventListener(
    "DOMContentLoaded",
    function () {

        const emailStep =
            document.getElementById(
                "emailStep"
            );

        const passwordStep =
            document.getElementById(
                "passwordStep"
            );

        const successStep =
            document.getElementById(
                "successStep"
            );


        const emailForm =
            document.getElementById(
                "emailForm"
            );

        const passwordForm =
            document.getElementById(
                "passwordForm"
            );


        const email =
            document.getElementById(
                "email"
            );

        const emailError =
            document.getElementById(
                "emailError"
            );


        const newPassword =
            document.getElementById(
                "newPassword"
            );

        const confirmPassword =
            document.getElementById(
                "confirmPassword"
            );


        const newPasswordError =
            document.getElementById(
                "newPasswordError"
            );

        const confirmPasswordError =
            document.getElementById(
                "confirmPasswordError"
            );


        const lengthRule =
            document.getElementById(
                "lengthRule"
            );

        const uppercaseRule =
            document.getElementById(
                "uppercaseRule"
            );

        const numberRule =
            document.getElementById(
                "numberRule"
            );


        let selectedCustomerIndex = -1;


        // =========================
        // PASSWORD VISIBILITY
        // =========================

        document
            .querySelectorAll(
                ".password-toggle"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const field =
                                document.getElementById(
                                    button.dataset.target
                                );


                            if (
                                field.type ===
                                "password"
                            ) {

                                field.type =
                                    "text";

                                button.textContent =
                                    "Hide";

                            } else {

                                field.type =
                                    "password";

                                button.textContent =
                                    "Show";

                            }

                        }
                    );

                }
            );


        // =========================
        // PASSWORD RULES
        // =========================

        newPassword.addEventListener(
            "input",
            function () {

                const value =
                    newPassword.value;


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

            }
        );


        function validEmail(value) {

            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                .test(value);

        }


        function validPassword(value) {

            return (
                value.length >= 8 &&
                /[A-Z]/.test(value) &&
                /\d/.test(value)
            );

        }


        // =========================
        // STEP 1
        // CHECK EMAIL
        // =========================

        emailForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                emailError.textContent = "";

                email.classList.remove(
                    "field-error"
                );


                const emailValue =
                    email.value
                        .trim()
                        .toLowerCase();


                if (!emailValue) {

                    emailError.textContent =
                        "Please enter your email.";

                    email.classList.add(
                        "field-error"
                    );

                    return;

                }


                if (!validEmail(emailValue)) {

                    emailError.textContent =
                        "Please enter a valid email.";

                    email.classList.add(
                        "field-error"
                    );

                    return;

                }


                const customers =
                    JSON.parse(
                        localStorage.getItem(
                            "customers"
                        )
                    ) || [];


                selectedCustomerIndex =
                    customers.findIndex(
                        function (customer) {

                            return (
                                customer.email &&
                                customer.email
                                    .toLowerCase() ===
                                emailValue
                            );

                        }
                    );


                if (
                    selectedCustomerIndex === -1
                ) {

                    emailError.textContent =
                        "No account was found with this email.";

                    email.classList.add(
                        "field-error"
                    );

                    return;

                }


                emailStep.classList.add(
                    "hidden"
                );


                passwordStep.classList.remove(
                    "hidden"
                );

            }
        );


        // =========================
        // STEP 2
        // RESET PASSWORD
        // =========================

        passwordForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                newPasswordError.textContent =
                    "";

                confirmPasswordError.textContent =
                    "";


                newPassword.classList.remove(
                    "field-error"
                );

                confirmPassword.classList.remove(
                    "field-error"
                );


                const newValue =
                    newPassword.value;

                const confirmValue =
                    confirmPassword.value;


                let isValid = true;


                if (!newValue) {

                    newPasswordError.textContent =
                        "Please enter a new password.";

                    newPassword.classList.add(
                        "field-error"
                    );

                    isValid = false;

                } else if (
                    !validPassword(newValue)
                ) {

                    newPasswordError.textContent =
                        "Password must be at least 8 characters and include an uppercase letter and a number.";

                    newPassword.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!confirmValue) {

                    confirmPasswordError.textContent =
                        "Please confirm your password.";

                    confirmPassword.classList.add(
                        "field-error"
                    );

                    isValid = false;

                } else if (
                    newValue !==
                    confirmValue
                ) {

                    confirmPasswordError.textContent =
                        "Passwords do not match.";

                    confirmPassword.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!isValid) {

                    return;

                }


                const customers =
                    JSON.parse(
                        localStorage.getItem(
                            "customers"
                        )
                    ) || [];


                if (
                    selectedCustomerIndex < 0 ||
                    !customers[
                        selectedCustomerIndex
                    ]
                ) {

                    window.location.href =
                        "customer-forgot-password.html";

                    return;

                }


                customers[
                    selectedCustomerIndex
                ].password =
                    newValue;


                customers[
                    selectedCustomerIndex
                ].passwordUpdatedAt =
                    new Date()
                        .toISOString();


                localStorage.setItem(
                    "customers",
                    JSON.stringify(
                        customers
                    )
                );


                // Log out old session
                EventBoxAuth.sessionData.removeItem(
                    "currentCustomer"
                );


                passwordStep.classList.add(
                    "hidden"
                );


                successStep.classList.remove(
                    "hidden"
                );

            }
        );

    }
);