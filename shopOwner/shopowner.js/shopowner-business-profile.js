document.addEventListener("DOMContentLoaded", function () {
    const form =
        document.getElementById("profileForm");

    const message =
        document.getElementById("toast");

    const fieldIds = [
        "businessName",
        "businessCategory",
        "businessDescription",
        "businessEmail",
        "businessPhone",
        "city",
        "address",
        "website",
        "instagram"
    ];

    const fields = {};

    fieldIds.forEach(function (id) {
        fields[id] = document.getElementById(id);
    });

    let currentOwner;

    // =========================
    // READ CURRENT OWNER
    // =========================

    try {
        currentOwner = JSON.parse(
            EventBoxAuth.sessionData.getItem("currentShopOwner")
        );
    } catch (error) {
        showMessage(
            "Unable to read your saved profile. Please log in again.",
            "error"
        );

        form.querySelectorAll("input, select, textarea, button")
            .forEach(function (element) {
                element.disabled = true;
            });

        return;
    }

    if (
        !currentOwner ||
        typeof currentOwner !== "object" ||
        Array.isArray(currentOwner)
    ) {
        window.location.href = "shopowner-login.html";
        return;
    }

    // =========================
    // MESSAGES
    // =========================

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "form-message " + type;
        message.hidden = false;
    }

    // =========================
    // LOAD SAVED DETAILS
    // =========================

    function loadDetails() {
        fields.businessName.value =
            currentOwner.businessName ||
            currentOwner.shopName ||
            "";

        const category =
            currentOwner.businessCategory ||
            currentOwner.category ||
            "";

        // Preserve categories from existing records.
        if (
            category &&
            !Array.from(fields.businessCategory.options)
                .some(function (option) {
                    return option.value === category;
                })
        ) {
            fields.businessCategory.add(
                new Option(category, category)
            );
        }

        fields.businessCategory.value = category;

        fields.businessDescription.value =
            currentOwner.description ||
            currentOwner.bio ||
            "";

        fields.businessEmail.value =
            currentOwner.businessEmail ||
            currentOwner.email ||
            "";

        fields.businessPhone.value =
            currentOwner.businessPhone ||
            currentOwner.phone ||
            "";

        fields.city.value =
            currentOwner.city ||
            currentOwner.location ||
            "";
        if (fields.address) fields.address.value = currentOwner.address || "";

        fields.website.value =
            currentOwner.website || "";

        fields.instagram.value =
            currentOwner.instagram || "";

        updatePreview();
    }

    // =========================
    // LIVE PREVIEW
    // =========================

    function updatePreview() {
        const name =
            fields.businessName.value.trim();

        const initials = name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(function (word) {
                return Array.from(word)[0];
            })
            .join("")
            .toUpperCase();

        document.getElementById("profileAvatar").textContent =
            initials || "EB";

        document.getElementById("previewBusinessName").textContent =
            name || "Your Business";

        document.getElementById("previewCategory").textContent =
            fields.businessCategory.value || "Business category";

        document.getElementById("previewDescription").textContent =
            fields.businessDescription.value.trim() ||
            "Your business description will appear here.";

        document.getElementById("previewCity").textContent =
            fields.city.value.trim() || "—";

        document.getElementById("previewEmail").textContent =
            fields.businessEmail.value.trim() || "—";

        document.getElementById("previewPhone").textContent =
            fields.businessPhone.value.trim() || "—";

        document.getElementById("providerStatus").textContent =
            currentOwner.accountStatus ||
            currentOwner.status ||
            "Draft";

        document.getElementById("descriptionCount").textContent =
            fields.businessDescription.value.length + " / 1000";
    }

    form.addEventListener("input", function () {
        message.hidden = true;
        updatePreview();
    });

    form.addEventListener("change", updatePreview);

    // =========================
    // VALIDATION
    // =========================

    function validateForm() {
        if (!form.reportValidity()) {
            return false;
        }

        const requiredTextFields = [
            "businessName",
            "businessDescription",
            "city"
        ];

        for (const id of requiredTextFields) {
            if (!fields[id].value.trim()) {
                showMessage(
                    "Please complete all required business details.",
                    "error"
                );

                fields[id].focus();
                return false;
            }
        }

        const phone =
            fields.businessPhone.value.trim();

        const digits =
            phone.replace(/\D/g, "");

        if (
            !/^[+\d\s().-]+$/.test(phone) ||
            digits.length < 7 ||
            digits.length > 15
        ) {
            showMessage(
                "Enter a valid phone number with 7 to 15 digits.",
                "error"
            );

            fields.businessPhone.focus();
            return false;
        }

        for (const id of ["website", "instagram"]) {
            const value = fields[id].value.trim();

            if (!value) {
                continue;
            }

            try {
                const url = new URL(value);

                if (
                    url.protocol !== "http:" &&
                    url.protocol !== "https:"
                ) {
                    throw new Error("Invalid protocol");
                }
            } catch (error) {
                showMessage(
                    "Website and Instagram links must begin with https:// or http://.",
                    "error"
                );

                fields[id].focus();
                return false;
            }
        }

        return true;
    }

    // =========================
    // MATCH EXISTING RECORDS
    // =========================

    function matchesOwner(record) {
        if (!record || typeof record !== "object") {
            return false;
        }

        // Prefer the stable ID when both records have one.
        if (
            currentOwner.id != null &&
            record.id != null
        ) {
            return String(record.id) === String(currentOwner.id);
        }

        return Boolean(
            currentOwner.email &&
            record.email &&
            String(record.email).toLowerCase() ===
                String(currentOwner.email).toLowerCase()
        );
    }

    // =========================
    // SAVE BUSINESS PROFILE
    // =========================

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        message.hidden = true;

        if (!validateForm()) {
            return;
        }

        // Read the latest record to preserve changes from other pages.
        let latestOwner;

        try {
            latestOwner = JSON.parse(
                EventBoxAuth.sessionData.getItem("currentShopOwner")
            );

            if (!latestOwner || !matchesOwner(latestOwner)) {
                showMessage(
                    "Your session changed. Please reload this page.",
                    "error"
                );

                return;
            }
        } catch (error) {
            showMessage(
                "Unable to read your profile. Please reload this page.",
                "error"
            );

            return;
        }

        const businessChanges = {
            businessName: fields.businessName.value.trim(),
            shopName: fields.businessName.value.trim(),

            businessCategory: fields.businessCategory.value,
            category: fields.businessCategory.value,

            description: fields.businessDescription.value.trim(),
            bio: fields.businessDescription.value.trim(),

            businessEmail:
                fields.businessEmail.value.trim().toLowerCase(),

            businessPhone: fields.businessPhone.value.trim(),

            city: fields.city.value.trim(),
            location: fields.city.value.trim(),

            address: (fields.address ? fields.address.value : "").trim(),
            website: fields.website.value.trim(),
            instagram: fields.instagram.value.trim(),

            updatedAt: new Date().toISOString()
        };

        const updatedOwner = {
            ...latestOwner,
            ...businessChanges
        };

        try {
            EventBoxAuth.sessionData.setItem(
                "currentShopOwner",
                JSON.stringify(updatedOwner)
            );
        } catch (error) {
            showMessage(
                "Unable to save your changes. Check browser storage and try again.",
                "error"
            );

            return;
        }

        // Synchronize matching records without changing account credentials.
        let syncFailed = false;

        for (const key of ["shopOwners", "providers"]) {
            try {
                const stored = localStorage.getItem(key);

                if (stored === null) {
                    continue;
                }

                const records = JSON.parse(stored);

                if (!Array.isArray(records)) {
                    throw new Error("Invalid records");
                }

                const index = records.findIndex(matchesOwner);

                if (index !== -1) {
                    records[index] = {
                        ...records[index],
                        ...businessChanges
                    };

                    localStorage.setItem(
                        key,
                        JSON.stringify(records)
                    );
                }
            } catch (error) {
                syncFailed = true;
            }
        }

        currentOwner = updatedOwner;
        updatePreview();

        showMessage(
            syncFailed
                ? "Your profile was saved, but some provider records could not be updated."
                : "Business profile updated successfully.",
            syncFailed ? "error" : "success"
        );
    });

    // =========================
    // RESET UNSAVED CHANGES
    // =========================

    document.getElementById("resetBtn")
        .addEventListener("click", function () {
            loadDetails();
            message.hidden = true;
        });

    // =========================
    // LOG OUT
    // =========================

    document.getElementById("logoutBtn")
        .addEventListener("click", function () {
            try {
                EventBoxAuth.sessionData.removeItem("currentShopOwner");
                window.location.href = "shopowner-login.html";
            } catch (error) {
                showMessage(
                    "Unable to log out. Please try again.",
                    "error"
                );
            }
        });

    loadDetails();
});




