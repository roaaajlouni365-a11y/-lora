document.addEventListener("DOMContentLoaded", function () {

    const defaultAdmin = {

        id: 1,

        name: "Event Box Admin",

        email: "admin@eventbox.com",

        phone: "0790000000",

        role: "Super Admin",

        bio: "Platform administrator responsible for managing Event Box operations.",

        createdAt: "2026-01-01",

        lastLogin: new Date().toISOString(),

        permissionLevel: "Full Access"

    };


    const profileForm =
        document.getElementById(
            "profileForm"
        );


    const passwordForm =
        document.getElementById(
            "passwordForm"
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


    const role =
        document.getElementById(
            "role"
        );


    const bio =
        document.getElementById(
            "bio"
        );


    const profileActions =
        document.getElementById(
            "profileActions"
        );


    const passwordError =
        document.getElementById(
            "passwordError"
        );


    const toast =
        document.getElementById(
            "toast"
        );


    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let admin =
        loadAdmin();


    let originalProfile =
        null;


    function loadAdmin() {

        const savedProfile =
            localStorage.getItem(
                "adminProfile"
            );


        if (savedProfile) {

            try {

                return {
                    ...defaultAdmin,
                    ...JSON.parse(
                        savedProfile
                    )
                };

            } catch (error) {

                return {
                    ...defaultAdmin
                };

            }

        }


        const currentUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (currentUser) {

            try {

                const user =
                    JSON.parse(
                        currentUser
                    );


                const profile = {

                    ...defaultAdmin,

                    ...user,

                    permissionLevel:
                        user.permissionLevel
                        ||
                        "Full Access"

                };


                localStorage.setItem(
                    "adminProfile",
                    JSON.stringify(
                        profile
                    )
                );


                return profile;

            } catch (error) {

                localStorage.setItem(
                    "adminProfile",
                    JSON.stringify(
                        defaultAdmin
                    )
                );


                return {
                    ...defaultAdmin
                };

            }

        }


        localStorage.setItem(
            "adminProfile",
            JSON.stringify(
                defaultAdmin
            )
        );


        return {
            ...defaultAdmin
        };

    }


    function saveAdmin() {

        localStorage.setItem(
            "adminProfile",
            JSON.stringify(
                admin
            )
        );


        const currentUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (!currentUser) {

            return;

        }


        try {

            const user =
                JSON.parse(
                    currentUser
                );


            EventBoxAuth.sessionData.setItem(
                "currentUser",
                JSON.stringify(
                    {
                        ...user,

                        name:
                            admin.name,

                        email:
                            admin.email,

                        phone:
                            admin.phone,

                        role:
                            admin.role
                    }
                )
            );

        } catch (error) {

            console.error(
                "Unable to update currentUser."
            );

        }

    }


    function renderProfile() {

        const initials =
            getInitials(
                admin.name
            );


        document.getElementById(
            "profileAvatar"
        ).textContent =
            initials;


        document.getElementById(
            "headerInitials"
        ).textContent =
            initials;


        document.getElementById(
            "profileName"
        ).textContent =
            admin.name;


        document.getElementById(
            "profileRole"
        ).textContent =
            admin.role;


        document.getElementById(
            "profileEmail"
        ).textContent =
            admin.email;


        document.getElementById(
            "profilePhone"
        ).textContent =
            admin.phone ||
            "-";


        document.getElementById(
            "profileCreated"
        ).textContent =
            formatDate(
                admin.createdAt
            );


        document.getElementById(
            "headerAdminName"
        ).textContent =
            admin.name;


        document.getElementById(
            "headerAdminRole"
        ).textContent =
            admin.role;


        document.getElementById(
            "permissionLevel"
        ).textContent =
            admin.permissionLevel
            ||
            "Full Access";


        document.getElementById(
            "lastLogin"
        ).textContent =
            formatDateTime(
                admin.lastLogin
            );


        fullName.value =
            admin.name || "";


        email.value =
            admin.email || "";


        phone.value =
            admin.phone || "";


        role.value =
            admin.role || "";


        bio.value =
            admin.bio || "";

    }


    function enableEditMode() {

        originalProfile = {
            ...admin
        };


        fullName.disabled =
            false;


        email.disabled =
            false;


        phone.disabled =
            false;


        bio.disabled =
            false;


        role.disabled =
            true;


        profileActions.classList.add(
            "show"
        );


        document.getElementById(
            "editProfileBtn"
        ).style.display =
            "none";


        fullName.focus();

    }


    function cancelEditMode() {

        if (
            originalProfile
        ) {

            admin = {
                ...originalProfile
            };

        }


        renderProfile();


        disableEditMode();

    }


    function disableEditMode() {

        fullName.disabled =
            true;


        email.disabled =
            true;


        phone.disabled =
            true;


        bio.disabled =
            true;


        role.disabled =
            true;


        profileActions.classList.remove(
            "show"
        );


        document.getElementById(
            "editProfileBtn"
        ).style.display =
            "inline-block";


        originalProfile =
            null;

    }


    function saveProfile(event) {

        event.preventDefault();


        const nameValue =
            fullName
                .value
                .trim();


        const emailValue =
            email
                .value
                .trim();


        if (!nameValue) {

            alert(
                "Please enter your full name."
            );

            return;

        }


        if (
            !isValidEmail(
                emailValue
            )
        ) {

            alert(
                "Please enter a valid email address."
            );

            return;

        }


        admin.name =
            nameValue;


        admin.email =
            emailValue;


        admin.phone =
            phone
                .value
                .trim();


        admin.bio =
            bio
                .value
                .trim();


        admin.updatedAt =
            new Date()
                .toISOString();


        saveAdmin();


        renderProfile();


        disableEditMode();


        showToast(
            "Profile updated successfully."
        );

    }


    function updatePassword(event) {

        event.preventDefault();


        clearPasswordError();


        const currentPassword =
            document.getElementById(
                "currentPassword"
            )
                .value
                .trim();


        const newPassword =
            document.getElementById(
                "newPassword"
            )
                .value
                .trim();


        const confirmPassword =
            document.getElementById(
                "confirmPassword"
            )
                .value
                .trim();


        if (
            !currentPassword
            ||
            !newPassword
            ||
            !confirmPassword
        ) {

            showPasswordError(
                "Please complete all password fields."
            );

            return;

        }


        if (
            newPassword.length <
            8
        ) {

            showPasswordError(
                "New password must be at least 8 characters."
            );

            return;

        }


        if (
            newPassword !==
            confirmPassword
        ) {

            showPasswordError(
                "New password and confirmation do not match."
            );

            return;

        }


        localStorage.setItem(
            "adminPasswordLastChanged",
            new Date()
                .toISOString()
        );


        passwordForm.reset();


        showToast(
            "Password updated successfully."
        );

    }


    function togglePassword(button) {

        const targetId =
            button.dataset.target;


        const input =
            document.getElementById(
                targetId
            );


        const icon =
            button.querySelector(
                "i"
            );


        if (
            input.type ===
            "password"
        ) {

            input.type =
                "text";


            icon.classList.remove(
                "fa-eye"
            );


            icon.classList.add(
                "fa-eye-slash"
            );

        } else {

            input.type =
                "password";


            icon.classList.remove(
                "fa-eye-slash"
            );


            icon.classList.add(
                "fa-eye"
            );

        }

    }


    function getInitials(name) {

        return String(
            name || "Admin"
        )
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(
                function (part) {

                    return part
                        .charAt(0)
                        .toUpperCase();

                }
            )
            .join("");

    }


    function isValidEmail(value) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
            value
        );

    }


    function formatDate(value) {

        if (!value) {

            return "-";

        }


        const raw =
            String(value).includes("T")
                ? value
                : `${value}T00:00:00`;


        const date =
            new Date(raw);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function formatDateTime(value) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "-";

        }


        return date.toLocaleString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",

                hour: "2-digit",
                minute: "2-digit"
            }
        );

    }


    function showPasswordError(
        message
    ) {

        passwordError.textContent =
            message;


        passwordError.classList.add(
            "show"
        );

    }


    function clearPasswordError() {

        passwordError.textContent =
            "";


        passwordError.classList.remove(
            "show"
        );

    }


    function showToast(message) {

        toastMessage.textContent =
            message;


        toast.classList.add(
            "show"
        );


        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2000
        );

    }


    document
        .getElementById(
            "editProfileBtn"
        )
        .addEventListener(
            "click",
            enableEditMode
        );


    document
        .getElementById(
            "cancelProfileBtn"
        )
        .addEventListener(
            "click",
            cancelEditMode
        );


    profileForm.addEventListener(
        "submit",
        saveProfile
    );


    passwordForm.addEventListener(
        "submit",
        updatePassword
    );


    document
        .querySelectorAll(
            ".password-toggle"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        togglePassword(
                            button
                        );

                    }
                );

            }
        );


    document
        .getElementById(
            "logoutBtn"
        )
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentUser"
                );


                window.location.href =
                    "admin-login.html";

            }
        );


    renderProfile();

});