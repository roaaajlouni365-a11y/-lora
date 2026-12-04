document.addEventListener(
    "DOMContentLoaded",
    function () {

        let currentShopOwner =
            readObject(
                "currentShopOwner"
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const profileForm =
            document.getElementById(
                "profileForm"
            );


        const businessNameInput =
            document.getElementById(
                "businessName"
            );


        const categoryInput =
            document.getElementById(
                "businessCategory"
            );


        const cityInput =
            document.getElementById(
                "city"
            );


        const phoneInput =
            document.getElementById(
                "businessPhone"
            );


        const emailInput =
            document.getElementById(
                "businessEmail"
            );


        const descriptionInput =
            document.getElementById(
                "businessDescription"
            );


        const instagramInput =
            document.getElementById(
                "instagram"
            );


        const websiteInput =
            document.getElementById(
                "website"
            );


        // =========================
        // STORAGE
        // =========================

        function readObject(
            key
        ) {

            try {

                return JSON.parse(
                    EventBoxAuth.storageFor(key).getItem(
                        key
                    )
                );

            } catch (error) {

                return null;

            }

        }


        function readArray(
            key
        ) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function getOwnerId(
            owner = currentShopOwner
        ) {

            return (
                owner.id ||
                owner.providerId ||
                owner.shopOwnerId ||
                owner.email
            );

        }


        function getRecordId(
            owner
        ) {

            return (
                owner.id ||
                owner.providerId ||
                owner.shopOwnerId ||
                owner.email
            );

        }


        // =========================
        // LOAD FORM
        // =========================

        function loadProfile() {

            businessNameInput.value =
                currentShopOwner.businessName ||
                currentShopOwner.shopName ||
                currentShopOwner.name ||
                "";


            categoryInput.value =
                currentShopOwner.category ||
                currentShopOwner.businessCategory ||
                currentShopOwner.serviceType ||
                "";


            cityInput.value =
                currentShopOwner.city ||
                currentShopOwner.location ||
                "";


            phoneInput.value =
                currentShopOwner.businessPhone ||
                currentShopOwner.phone ||
                "";


            emailInput.value =
                currentShopOwner.businessEmail ||
                currentShopOwner.email ||
                "";


            descriptionInput.value =
                currentShopOwner.description ||
                currentShopOwner.bio ||
                currentShopOwner.about ||
                "";


            instagramInput.value =
                currentShopOwner.instagram ||
                "";


            websiteInput.value =
                currentShopOwner.website ||
                "";


            updatePreview();

        }


        // =========================
        // PREVIEW
        // =========================

        function getInitials(
            name
        ) {

            return String(
                name ||
                ""
            )
                .trim()
                .split(/\s+/)
                .slice(
                    0,
                    2
                )
                .map(
                    word =>
                        word.charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "EB";

        }


        function updatePreview() {

            const businessName =
                businessNameInput.value.trim() ||
                "Business Name";


            document.getElementById(
                "profileAvatar"
            ).textContent =
                getInitials(
                    businessName
                );


            document.getElementById(
                "previewBusinessName"
            ).textContent =
                businessName;


            document.getElementById(
                "previewCategory"
            ).textContent =
                categoryInput.value ||
                "Provider";


            document.getElementById(
                "previewDescription"
            ).textContent =
                descriptionInput.value.trim() ||
                "Add information about your business.";


            document.getElementById(
                "previewCity"
            ).textContent =
                cityInput.value.trim() ||
                "—";


            document.getElementById(
                "previewPhone"
            ).textContent =
                phoneInput.value.trim() ||
                "—";


            document.getElementById(
                "previewEmail"
            ).textContent =
                emailInput.value.trim() ||
                "—";


            document.getElementById(
                "descriptionCount"
            ).textContent =
                descriptionInput.value.length;


            document.getElementById(
                "providerStatus"
            ).textContent =
                currentShopOwner.status ||
                "Active";

        }


        [
            businessNameInput,
            categoryInput,
            cityInput,
            phoneInput,
            emailInput,
            descriptionInput
        ].forEach(
            function (field) {

                field.addEventListener(
                    "input",
                    updatePreview
                );


                field.addEventListener(
                    "change",
                    updatePreview
                );

            }
        );


        // =========================
        // VALIDATION
        // =========================

        function clearErrors() {

            document.getElementById(
                "businessNameError"
            ).textContent =
                "";


            document.getElementById(
                "categoryError"
            ).textContent =
                "";


            document.getElementById(
                "emailError"
            ).textContent =
                "";

        }


        function validateForm() {

            clearErrors();


            let valid =
                true;


            if (
                businessNameInput.value
                    .trim()
                    .length < 2
            ) {

                document.getElementById(
                    "businessNameError"
                ).textContent =
                    "Enter your business name.";


                valid =
                    false;

            }


            if (
                !categoryInput.value
            ) {

                document.getElementById(
                    "categoryError"
                ).textContent =
                    "Select a business category.";


                valid =
                    false;

            }


            const email =
                emailInput.value.trim();


            if (
                email &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    email
                )
            ) {

                document.getElementById(
                    "emailError"
                ).textContent =
                    "Enter a valid email address.";


                valid =
                    false;

            }


            return valid;

        }


        // =========================
        // SYNC OWNER ARRAYS
        // =========================

        function updateArrayRecord(
            key,
            updatedOwner
        ) {

            const records =
                readArray(
                    key
                );


            const ownerId =
                getOwnerId(
                    currentShopOwner
                );


            const index =
                records.findIndex(
                    function (item) {

                        return (
                            String(
                                getRecordId(
                                    item
                                )
                            ) ===
                            String(
                                ownerId
                            )
                        );

                    }
                );


            if (
                index !== -1
            ) {

                records[index] = {

                    ...records[index],
                    ...updatedOwner

                };


                localStorage.setItem(
                    key,
                    JSON.stringify(
                        records
                    )
                );

            }

        }


        // =========================
        // SAVE PROFILE
        // =========================

        profileForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                if (
                    !validateForm()
                ) {

                    return;

                }


                const businessName =
                    businessNameInput.value
                        .trim();


                const category =
                    categoryInput.value;


                const email =
                    emailInput.value
                        .trim();


                const phone =
                    phoneInput.value
                        .trim();


                const description =
                    descriptionInput.value
                        .trim();


                const city =
                    cityInput.value
                        .trim();


                const updatedOwner = {

                    ...currentShopOwner,

                    businessName:
                        businessName,

                    shopName:
                        businessName,

                    name:
                        currentShopOwner.name ||
                        businessName,

                    category:
                        category,

                    businessCategory:
                        category,

                    city:
                        city,

                    location:
                        city,

                    businessPhone:
                        phone,

                    phone:
                        phone,

                    businessEmail:
                        email,

                    email:
                        email,

                    description:
                        description,

                    bio:
                        description,

                    instagram:
                        instagramInput.value
                            .trim(),

                    website:
                        websiteInput.value
                            .trim(),

                    updatedAt:
                        new Date()
                            .toISOString()

                };


                try{currentShopOwner=EventBoxMarketplace.saveShopProfile(updatedOwner);}catch(error){showToast(error.message);return;}

                updatePreview();


                showToast(
                    "Profile saved successfully."
                );

            }
        );


        // =========================
        // RESET
        // =========================

        document.getElementById(
            "resetBtn"
        ).addEventListener(
            "click",
            function () {

                clearErrors();


                loadProfile();


                showToast(
                    "Changes reset."
                );

            }
        );


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentShopOwner"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(
            message
        ) {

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


        // =========================
        // INITIAL
        // =========================

        loadProfile();

    }
);