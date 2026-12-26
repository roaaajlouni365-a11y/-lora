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
 let savingProfile = false;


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
                if(savingProfile)return;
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
                // Same rule as checkout. A number saved before this rule stays accepted.
                else if (phoneValue !== currentCustomer.phone && !/^[+\d\s()\-]{7,20}$/.test(phoneValue)) {

                    phoneError.textContent = "Please enter a valid phone number.";
                    phone.classList.add("field-error");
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


                const saveButton=profileForm.querySelector('[type=submit]');savingProfile=true;saveButton.disabled=true;saveButton.textContent='Saving…';
                try { currentCustomer = EventBoxMarketplace.saveCustomerProfile(currentCustomer); } catch(error) { formMessage.textContent=error.message||'Unable to save. Please try again.';formMessage.setAttribute('role','alert');return; } finally {savingProfile=false;saveButton.disabled=false;saveButton.textContent='Save Changes';}
                window.dispatchEvent(new CustomEvent('eventbox:profile-updated',{detail:currentCustomer}));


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

;document.addEventListener('DOMContentLoaded',()=>{const user=window.EventBoxAuth?.current();if(!user)return;document.body.classList.add('el-profile-refined');const msg=document.getElementById('formMessage');msg.setAttribute('aria-live','polite');document.querySelector('.card-heading p').textContent='Keep your personal details up to date for effortless gifting.';document.getElementById('dateOfBirth').max=new Date().toLocaleDateString('en-CA');const source=user.profileImage||user.avatar||user.profilePicture;if(source&&/^(https?:|data:image\/(png|jpeg|webp);base64,)/i.test(source)){const img=document.createElement('img');img.src=source;img.alt='Your profile photo';img.onerror=()=>img.remove();document.querySelector('.profile-avatar').append(img)}const security=document.createElement('section');security.className='profile-security';const h=document.createElement('h2');h.textContent='Account Security';const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Reset Password';const p=document.createElement('p');p.textContent='Request a secure reset link sent to your email address.';const a=document.createElement('a');a.href='customer-forgot-password.html';a.className='secondary-btn';a.textContent='Request Password Reset';details.append(summary,p,a);security.append(h,details);document.querySelector('.profile-card').after(security);window.addEventListener('eventbox:profile-updated',e=>{const user=e.detail;const name=user.name||[user.firstName,user.lastName].filter(Boolean).join(' ');const label=document.querySelector('.account-identity strong');if(label)label.textContent=name;const initials=document.querySelector('.account-initials');if(initials)initials.textContent=name.split(/\s+/).slice(0,2).map(n=>n[0]).join('')});});
// Show a localized read-only date; preserve the native ISO date input and existing validation when editing.
document.addEventListener('DOMContentLoaded',()=>{const field=document.getElementById('dateOfBirth');if(!field)return;const ar=localStorage.getItem('eb-lang')==='ar';field.lang=ar?'ar-JO':'en-GB';const display=document.createElement('span');display.className='profile-date-display';display.setAttribute('aria-labelledby','profileDobLabel');document.querySelector('label[for="dateOfBirth"]').id='profileDobLabel';field.after(display);function draw(){display.hidden=!field.disabled;field.hidden=field.disabled;const date=field.value?new Date(field.value+'T00:00:00'):null;display.textContent=date&&!Number.isNaN(+date)?new Intl.DateTimeFormat(ar?'ar-JO':'en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(date):(ar?'غير متوفر':'Not provided');}new MutationObserver(draw).observe(field,{attributes:true,attributeFilter:['disabled','value']});field.addEventListener('change',draw);window.addEventListener('eventbox:profile-updated',draw);draw();});
