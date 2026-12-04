document.addEventListener("DOMContentLoaded", async function () {
    const form =
        document.getElementById("verificationForm");

    const fieldset =
        document.getElementById("verificationFields");

    const message =
        document.getElementById("formMessage");

    const businessFileInput =
        document.getElementById("businessDocument");

    const identityFileInput =
        document.getElementById("identityDocument");

    const textFields = [
        "legalName",
        "registrationNumber",
        "businessType",
        "registeredAddress",
        "notes"
    ];

    const maxFileSize = 5 * 1024 * 1024;

    let owner;
    let database;
    let request = null;
    let ownerKey;

    const documents = {
        businessDocument: null,
        identityDocument: null
    };

    // =========================
    // MESSAGES
    // =========================

    function showMessage(text, type) {
        message.textContent = text;
        message.className = "form-message " + type;
        message.hidden = false;
    }

    // =========================
    // CURRENT OWNER
    // =========================

    try {
        owner = JSON.parse(
            EventBoxAuth.sessionData.getItem("currentShopOwner")
        );
    } catch (error) {
        showMessage(
            "Unable to read your account. Please log in again.",
            "error"
        );

        return;
    }

    if (
        !owner ||
        typeof owner !== "object" ||
        Array.isArray(owner) ||
        (!owner.id && !owner.email)
    ) {
        window.location.href = "shopowner-login.html";
        return;
    }

    ownerKey = owner.id != null
        ? "id:" + String(owner.id)
        : "email:" + String(owner.email).toLowerCase();

    document.getElementById("businessHeading").textContent =
        owner.businessName ||
        owner.shopName ||
        "Your Business";

    // =========================
    // INDEXEDDB
    // Stores actual files locally.
    // =========================

    function openDatabase() {
        return new Promise(function (resolve, reject) {
            const opening =
                indexedDB.open("eventBoxVerification", 1);

            opening.onupgradeneeded = function () {
                const db = opening.result;

                if (!db.objectStoreNames.contains("requests")) {
                    db.createObjectStore(
                        "requests",
                        { keyPath: "ownerKey" }
                    );
                }
            };

            opening.onsuccess = function () {
                resolve(opening.result);
            };

            opening.onerror = function () {
                reject(opening.error);
            };
        });
    }

    function readRequest() {
        return new Promise(function (resolve, reject) {
            const transaction =
                database.transaction("requests", "readonly");

            const reading = transaction
                .objectStore("requests")
                .get(ownerKey);

            reading.onsuccess = function () {
                resolve(reading.result || null);
            };

            reading.onerror = function () {
                reject(reading.error);
            };
        });
    }

    function writeRequest(value) {
        return new Promise(function (resolve, reject) {
            const transaction =
                database.transaction("requests", "readwrite");

            transaction.objectStore("requests").put(value);

            transaction.oncomplete = function () {
                resolve();
            };

            transaction.onerror = function () {
                reject(transaction.error);
            };

            transaction.onabort = function () {
                reject(transaction.error);
            };
        });
    }

    // =========================
    // STATUS DISPLAY
    // =========================

    function formatDate(value) {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString();
    }

    function renderStatus() {
        const status =
            request ? request.status : "not-submitted";

        const badge =
            document.getElementById("statusBadge");

        const description =
            document.getElementById("statusDescription");

        const labels = {
            "not-submitted": "Not Submitted",
            draft: "Draft",
            pending: "Pending — Demo",
            approved: "Approved",
            rejected: "Rejected"
        };

        const descriptions = {
            "not-submitted":
                "Complete the form to prepare your verification request.",

            draft:
                "Your draft is saved. Complete the details before submitting.",

            pending:
                "The request is marked as submitted locally. No administrator has received it.",

            approved:
                "This saved verification request is marked as approved.",

            rejected:
                "Update your details and documents before submitting again."
        };

        badge.textContent =
            labels[status] || "Unknown";

        badge.className = "status-badge " + status;

        description.textContent =
            request && request.reviewNote
                ? request.reviewNote
                : descriptions[status] || "Check your request details.";

        document.getElementById("savedDate").textContent =
            formatDate(request && request.updatedAt);

        document.getElementById("submittedDate").textContent =
            formatDate(request && request.submittedAt);

        fieldset.disabled =
            status === "pending" || status === "approved";
    }

    // =========================
    // DOCUMENT DISPLAY
    // =========================

    function renderDocument(id) {
        const file = documents[id];

        document.getElementById(id + "Info").textContent =
            file
                ? file.name + " — " +
                  (file.size / 1024 / 1024).toFixed(2) + " MB"
                : "No document selected.";
    }

    function validFile(file) {
        const extension =
            file.name.split(".").pop().toLowerCase();

        const mimeTypes = {
            pdf: "application/pdf",
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png"
        };

        return Boolean(
            mimeTypes[extension] &&
            (!file.type || file.type === mimeTypes[extension]) &&
            file.size > 0 &&
            file.size <= maxFileSize
        );
    }

    [businessFileInput, identityFileInput]
        .forEach(function (input) {
            input.addEventListener("change", function () {
                const file = input.files[0];

                if (!file) {
                    return;
                }

                if (!validFile(file)) {
                    input.value = "";

                    showMessage(
                        "Choose a non-empty PDF, JPG or PNG, up to 5 MB.",
                        "error"
                    );

                    return;
                }

                documents[input.id] = file;

                renderDocument(input.id);
                message.hidden = true;
            });
        });

    // =========================
    // LOAD DETAILS
    // =========================

    function populateForm() {
        textFields.forEach(function (id) {
            document.getElementById(id).value =
                request && request[id] || "";
        });

        if (!request) {
            document.getElementById("legalName").value =
                owner.businessName ||
                owner.shopName ||
                "";

            document.getElementById("registeredAddress").value =
                owner.address || "";
        }

        documents.businessDocument =
            request && request.businessDocument || null;

        documents.identityDocument =
            request && request.identityDocument || null;

        document.getElementById("confirmation").checked =
            Boolean(request && request.confirmed);

        renderDocument("businessDocument");
        renderDocument("identityDocument");
        renderStatus();
    }

    // =========================
    // VALIDATE SUBMISSION
    // =========================

    function validateSubmission() {
        if (!form.reportValidity()) {
            return false;
        }

        for (const id of [
            "legalName",
            "registrationNumber",
            "registeredAddress"
        ]) {
            const input = document.getElementById(id);

            if (!input.value.trim()) {
                showMessage(
                    "Complete all required business details.",
                    "error"
                );

                input.focus();
                return false;
            }
        }

        if (
            !documents.businessDocument ||
            !documents.identityDocument
        ) {
            showMessage(
                "Add both the business document and owner identification.",
                "error"
            );

            return false;
        }

        if (!document.getElementById("confirmation").checked) {
            showMessage(
                "Please confirm that your information is accurate.",
                "error"
            );

            return false;
        }

        return true;
    }

    // =========================
    // SAVE DRAFT / SUBMIT
    // =========================

    async function saveRequest(submit) {
        if (fieldset.disabled) {
            return;
        }

        message.hidden = true;

        // Verify that this is still the same demo account.
        try {
            const latestOwner = JSON.parse(
                EventBoxAuth.sessionData.getItem("currentShopOwner")
            );

            const latestKey = latestOwner
                ? latestOwner.id != null
                    ? "id:" + String(latestOwner.id)
                    : "email:" +
                      String(latestOwner.email || "").toLowerCase()
                : "";

            if (latestKey !== ownerKey) {
                showMessage(
                    "Your session changed. Reload this page before saving.",
                    "error"
                );

                return;
            }
        } catch (error) {
            showMessage(
                "Unable to check your session. Please reload.",
                "error"
            );

            return;
        }

        if (submit && !validateSubmission()) {
            return;
        }

        const nextRequest = {
            ownerKey: ownerKey,
            status: submit ? "pending" : "draft",

            businessDocument: documents.businessDocument,
            identityDocument: documents.identityDocument,

            confirmed:
                document.getElementById("confirmation").checked,

            updatedAt: new Date().toISOString(),

            submittedAt: submit
                ? new Date().toISOString()
                : request && request.submittedAt || null
        };

        textFields.forEach(function (id) {
            nextRequest[id] =
                document.getElementById(id).value.trim();
        });

        fieldset.disabled = true;

        try {
            await writeRequest(nextRequest);

            request = nextRequest;
            renderStatus();

            showMessage(
                submit
                    ? "Demo request saved as pending in this browser."
                    : "Draft and selected documents saved successfully.",
                "success"
            );
        } catch (error) {
            renderStatus();

            showMessage(
                "Unable to save. Check available browser storage and try again.",
                "error"
            );
        }
    }

    document.getElementById("saveDraftBtn")
        .addEventListener("click", function () {
            saveRequest(false);
        });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        saveRequest(true);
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

    // =========================
    // INITIALIZE
    // =========================

    try {
        database = await openDatabase();
        request = await readRequest();
        populateForm();
    } catch (error) {
        fieldset.disabled = true;

        showMessage(
            "Document storage is unavailable in this browser. Try opening the project through Live Server.",
            "error"
        );
    }
});