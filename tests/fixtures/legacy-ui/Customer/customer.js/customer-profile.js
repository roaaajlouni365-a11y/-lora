document.addEventListener(
    "DOMContentLoaded",
    function () {

        let currentCustomer;

        try {

            currentCustomer =
                JSON.parse(
                    EventBoxAuth.sessionData.getItem(
                        "currentCustomer"
                    )
                );

        } catch (error) {

            currentCustomer = null;

        }


        // =========================
        // PROTECT PAGE
        // =========================

        if (!currentCustomer) {

            window.location.href =
                "customer-login.html";

            return;

        }


        const firstName =
            document.getElementById(
                "firstName"
            );

        const lastName =
            document.getElementById(
                "lastName"
            );

        const email =
            document.getElementById(
                "email"
            );

        const phone =
            document.getElementById(
                "phone"
            );

        const dateOfBirth =
            document.getElementById(
                "dateOfBirth"
            );

        const gender =
            document.getElementById(
                "gender"
            );

        const city =
            document.getElementById(
                "city"
            );


        const firstNameError =
            document.getElementById(
                "firstNameError"
            );

        const lastNameError =
            document.getElementById(
                "lastNameError"
            );

        const emailError =
            document.getElementById(
                "emailError"
            );

        const phoneError =
            document.getElementById(
                "phoneError"
            );


        const profileForm =
            document.getElementById(
                "profileForm"
            );

        const editProfileBtn =
            document.getElementById(
                "editProfileBtn"
            );

        const cancelEditBtn =
            document.getElementById(
                "cancelEditBtn"
            );

        const formActions =
            document.getElementById(
                "formActions"
            );

        const formMessage =
            document.getElementById(
                "formMessage"
            );

        const profileInitials =
            document.getElementById(
                "profileInitials"
            );

        const profileHeading =
            document.getElementById(
                "profileHeading"
            );

        const toast =
            document.getElementById(
                "toast"
            );


        const editableFields = [
            firstName,
            lastName,
            email,
            phone,
            dateOfBirth,
            gender,
            city
        ];


        let originalValues = {};


        // =========================
        // HELPERS
        // =========================

        function safeCustomers() {

            try {

                const customers =
                    JSON.parse(
                        localStorage.getItem(
                            "customers"
                        )
                    );


                return Array.isArray(customers)
                    ? customers
                    : [];

            } catch (error) {

                return [];

            }

        }


        function getDisplayName(customer) {

            return (
                customer.name ||
                [
                    customer.firstName,
                    customer.lastName
                ]
                    .filter(Boolean)
                    .join(" ") ||
                "Customer"
            );

        }


        function getInitials(customer) {

            const name =
                getDisplayName(
                    customer
                );


            const parts =
                name
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean);


            if (parts.length === 0) {
                return "EB";
            }


            if (parts.length === 1) {

                return parts[0]
                    .charAt(0)
                    .toUpperCase();

            }


            return (
                parts[0].charAt(0) +
                parts[
                    parts.length - 1
                ].charAt(0)
            ).toUpperCase();

        }


        function validEmail(value) {

            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                .test(value);

        }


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


        function clearErrors() {

            [
                firstName,
                lastName,
                email,
                phone
            ].forEach(
                function (field) {

                    field.classList.remove(
                        "field-error"
                    );

                }
            );


            firstNameError.textContent = "";
            lastNameError.textContent = "";
            emailError.textContent = "";
            phoneError.textContent = "";


            formMessage.className =
                "form-message";

            formMessage.textContent =
                "";

        }


        // =========================
        // LOAD DATA
        // =========================

        function populateForm() {

            firstName.value =
                currentCustomer.firstName ||
                "";

            lastName.value =
                currentCustomer.lastName ||
                "";

            email.value =
                currentCustomer.email ||
                "";

            phone.value =
                currentCustomer.phone ||
                "";

            dateOfBirth.value =
                currentCustomer.dateOfBirth ||
                "";

            gender.value =
                currentCustomer.gender ||
                "";

            city.value =
                currentCustomer.city ||
                "";


            profileInitials.textContent =
                getInitials(
                    currentCustomer
                );


            profileHeading.textContent =
                getDisplayName(
                    currentCustomer
                );

        }


        function rememberOriginalValues() {

            originalValues = {

                firstName:
                    firstName.value,

                lastName:
                    lastName.value,

                email:
                    email.value,

                phone:
                    phone.value,

                dateOfBirth:
                    dateOfBirth.value,

                gender:
                    gender.value,

                city:
                    city.value

            };

        }


        populateForm();


        // =========================
        // EDIT MODE
        // =========================

        function enableEditMode() {

            rememberOriginalValues();


            editableFields.forEach(
                function (field) {

                    field.disabled =
                        false;

                }
            );


            formActions.classList.add(
                "show"
            );


            editProfileBtn.style.display =
                "none";


            firstName.focus();

        }


        function disableEditMode() {

            editableFields.forEach(
                function (field) {

                    field.disabled =
                        true;

                }
            );


            formActions.classList.remove(
                "show"
            );


            editProfileBtn.style.display =
                "";

        }


        editProfileBtn.addEventListener(
            "click",
            enableEditMode
        );


        // =========================
        // CANCEL
        // =========================

        cancelEditBtn.addEventListener(
            "click",
            function () {

                firstName.value =
                    originalValues.firstName;

                lastName.value =
                    originalValues.lastName;

                email.value =
                    originalValues.email;

                phone.value =
                    originalValues.phone;

                dateOfBirth.value =
                    originalValues.dateOfBirth;

                gender.value =
                    originalValues.gender;

                city.value =
                    originalValues.city;


                clearErrors();

                disableEditMode();

            }
        );


        // =========================
        // SAVE PROFILE
        // =========================

        profileForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                clearErrors();


                const firstNameValue =
                    firstName.value.trim();

                const lastNameValue =
                    lastName.value.trim();

                const emailValue =
                    email.value
                        .trim()
                        .toLowerCase();

                const phoneValue =
                    phone.value.trim();

                let isValid = true;


                if (!firstNameValue) {

                    firstNameError.textContent =
                        "Please enter your first name.";

                    firstName.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!lastNameValue) {

                    lastNameError.textContent =
                        "Please enter your last name.";

                    lastName.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!emailValue) {

                    emailError.textContent =
                        "Please enter your email.";

                    email.classList.add(
                        "field-error"
                    );

                    isValid = false;

                } else if (
                    !validEmail(
                        emailValue
                    )
                ) {

                    emailError.textContent =
                        "Please enter a valid email.";

                    email.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!phoneValue) {

                    phoneError.textContent =
                        "Please enter your phone number.";

                    phone.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                const customers =
                    safeCustomers();


                const duplicateEmail =
                    customers.some(
                        function (customer) {

                            const sameCustomer =
                                currentCustomer.id != null &&
                                customer.id != null &&
                                String(customer.id) ===
                                String(currentCustomer.id);


                            return (
                                !sameCustomer &&
                                customer.email &&
                                customer.email
                                    .toLowerCase() ===
                                emailValue
                            );

                        }
                    );


                if (duplicateEmail) {

                    emailError.textContent =
                        "This email is already used by another account.";

                    email.classList.add(
                        "field-error"
                    );

                    isValid = false;

                }


                if (!isValid) {
                    return;
                }


                // =========================
                // UPDATE CURRENT CUSTOMER
                // =========================

                currentCustomer = {
                    ...currentCustomer,

                    firstName:
                        firstNameValue,

                    lastName:
                        lastNameValue,

                    name:
                        firstNameValue +
                        " " +
                        lastNameValue,

                    email:
                        emailValue,

                    phone:
                        phoneValue,

                    dateOfBirth:
                        dateOfBirth.value,

                    gender:
                        gender.value,

                    city:
                        city.value,

                    updatedAt:
                        new Date()
                            .toISOString()
                };


                try { currentCustomer = EventBoxMarketplace.saveCustomerProfile(currentCustomer); } catch(error) { showToast(error.message); return; }


                // =========================
                // UPDATE CUSTOMERS ARRAY
                // =========================

                let customerIndex =
                    -1;


                if (
                    currentCustomer.id != null
                ) {

                    customerIndex =
                        customers.findIndex(
                            function (customer) {

                                return (
                                    customer.id != null &&
                                    String(
                                        customer.id
                                    ) ===
                                    String(
                                        currentCustomer.id
                                    )
                                );

                            }
                        );

                }


                if (
                    customerIndex !== -1
                ) {

                    customers[
                        customerIndex
                    ] = {
                        ...customers[
                            customerIndex
                        ],

                        ...currentCustomer
                    };


                    localStorage.setItem(
                        "customers",
                        JSON.stringify(
                            customers
                        )
                    );

                }


                // =========================
                // UPDATE UI
                // =========================

                profileInitials.textContent =
                    getInitials(
                        currentCustomer
                    );


                profileHeading.textContent =
                    getDisplayName(
                        currentCustomer
                    );


                disableEditMode();


                formMessage.className =
                    "form-message success";

                formMessage.textContent =
                    "Your profile has been updated successfully.";


                showToast(
                    "Profile updated successfully."
                );

            }
        );

    }
);
