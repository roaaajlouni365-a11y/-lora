document.addEventListener("DOMContentLoaded", function () {
    const form =
        document.getElementById("businessProfileForm");

    const message =
        document.getElementById("formMessage");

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
        fields[id] = document.getElementById(id === "businessDescription" ? "description" : id);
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

        document.getElementById("previewAvatar").textContent =
            initials || "EB";

        document.getElementById("previewName").textContent =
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

        var pfWebsite = document.getElementById("previewWebsite"); if (pfWebsite && fields.website) pfWebsite.textContent = fields.website.value.trim() || "—"; var pfStatusBox = document.getElementById("providerStatusBox"); if (pfStatusBox) pfStatusBox.dataset.status = String(currentOwner.accountStatus || currentOwner.status || "Draft").toLowerCase();
 document.getElementById("previewPhone").textContent =
            fields.businessPhone.value.trim() || "—";

        document.getElementById("previewStatus").textContent =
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

                pfShowTabFor(fields[id]); fields[id].focus();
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

                pfShowTabFor(fields[id]); fields[id].focus();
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

        // Save to the account record the server keeps (users -> ProviderProfiles table).
        let syncFailed = false;
        try {
            syncFailed = !EventBoxAuth.updateUser(updatedOwner.id, {
                businessName: businessChanges.businessName,
                shopName: businessChanges.businessName,
                businessCategory: businessChanges.businessCategory,
                description: businessChanges.description,
                businessEmail: businessChanges.businessEmail,
                businessPhone: businessChanges.businessPhone,
                city: businessChanges.city,
                location: businessChanges.city,
                website: businessChanges.website,
                instagram: businessChanges.instagram
            });
        } catch (error) {
            syncFailed = true;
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





function pfShowTabFor(field) {
    var panel = field && field.closest ? field.closest("[data-pf-panel]") : null;
    if (panel) pfActivateTab(panel.dataset.pfPanel);
}
function pfActivateTab(name) {
    document.querySelectorAll("[data-pf-tab]").forEach(function (tab) {
        var active = tab.dataset.pfTab === name;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-pf-panel]").forEach(function (panel) {
        panel.hidden = panel.dataset.pfPanel !== name;
    });
}
document.addEventListener("click", function (event) {
    var tab = event.target.closest && event.target.closest("[data-pf-tab]");
    if (tab) pfActivateTab(tab.dataset.pfTab);
});
