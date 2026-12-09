document.addEventListener("DOMContentLoaded", function () {
    // Both profile routes share this controller; retain their existing markup IDs.
    function profileElement(id) {
        const aliases = {
            businessProfileForm: 'profileForm', description: 'businessDescription',
            previewAvatar: 'profileAvatar', previewName: 'previewBusinessName',
            previewStatus: 'providerStatus'
        };
        return document.getElementById(id) || document.getElementById(aliases[id] || id);
    }
    const form =
        profileElement("businessProfileForm");

    const message = profileElement('formMessage') || (() => {
        const node = document.createElement('p');
        node.id = 'formMessage';
        node.setAttribute('role', 'status');
        node.hidden = true;
        form.prepend(node);
        return node;
    })();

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
        fields[id] = profileElement(id === "businessDescription" ? "description" : id);
    });

    let currentOwner;

    // =========================
    // READ CURRENT OWNER
    // =========================

    try {
        currentOwner = EventBoxAuth.current();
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
        if(currentOwner.role==='ShopOwner'&&(currentOwner.onboardingCompleted||currentOwner.accountApprovalStatus==='Approved')){
            fields.businessCategory.disabled=true;
            fields.businessCategory.title='Business activities are fixed by the submitted application. Contact support to request a review.';
        }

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

        profileElement("previewAvatar").textContent =
            initials || "EB";

        profileElement("previewName").textContent =
            name || "Your Business";

        profileElement("previewCategory").textContent =
            fields.businessCategory.value || "Business category";

        profileElement("previewDescription").textContent =
            fields.businessDescription.value.trim() ||
            "Your business description will appear here.";

        profileElement("previewCity").textContent =
            fields.city.value.trim() || "—";

        profileElement("previewEmail").textContent =
            fields.businessEmail.value.trim() || "—";

        const status = currentOwner.accountAccessStatus === 'Suspended' ? 'Suspended'
            : currentOwner.accountApprovalStatus || currentOwner.accountStatus || currentOwner.status || 'Draft';
        var pfWebsite = profileElement("previewWebsite"); if (pfWebsite && fields.website) pfWebsite.textContent = fields.website.value.trim() || "—"; var pfStatusBox = profileElement("providerStatusBox"); if (pfStatusBox) pfStatusBox.dataset.status = String(status).toLowerCase();
 profileElement("previewPhone").textContent =
            fields.businessPhone.value.trim() || "—";

        profileElement("previewStatus").textContent = status;

        profileElement("descriptionCount").textContent =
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
            latestOwner = EventBoxAuth.current();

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

        if (syncFailed) {
            showMessage('Your changes could not be saved. Please try again.', 'error');
            return;
        }
        currentOwner = EventBoxAuth.current() || updatedOwner;
        updatePreview();

        showMessage("Business profile updated successfully.", "success");
    });

    // =========================
    // RESET UNSAVED CHANGES
    // =========================

    profileElement("resetBtn")
        .addEventListener("click", function () {
            loadDetails();
            message.hidden = true;
        });

    // =========================
    // LOG OUT
    // =========================

    profileElement("logoutBtn")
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
