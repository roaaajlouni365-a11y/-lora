document.addEventListener("DOMContentLoaded", function () {

    const packagesGrid =
        document.getElementById("packagesGrid");

    const emptyState =
        document.getElementById("emptyState");

    const packageModal =
        document.getElementById("packageModal");

    const deleteModal =
        document.getElementById("deleteModal");

    const packageForm =
        document.getElementById("packageForm");

    const packageId =
        document.getElementById("packageId");

    const packageName =
        document.getElementById("packageName");

    const packagePrice =
        document.getElementById("packagePrice");

    const packageStatus =
        document.getElementById("packageStatus");

    const packageDescription =
        document.getElementById("packageDescription");

    const packageFeatureInput =
        document.getElementById("packageFeatureInput");

    const packageFeaturesContainer =
        document.getElementById("packageFeatures");

    const modalTitle =
        document.getElementById("modalTitle");

    const deletePackageName =
        document.getElementById("deletePackageName");


    let packageFeatures = [];

    let packageToDelete = null;


    const defaultPackages = [

        {
            id: 1,

            name: "Basic Package",

            price: 40,

            description:
                "A simple package for small events.",

            status: "Active",

            features: [
                "2 hours service",
                "Basic setup",
                "Standard support"
            ]
        },

        {
            id: 2,

            name: "Premium Package",

            price: 85,

            description:
                "A complete package for special events.",

            status: "Active",

            features: [
                "5 hours service",
                "Premium setup",
                "Priority support",
                "Custom arrangements"
            ]
        }

    ];


    function getPackages() {

        const stored =
            localStorage.getItem(
                "shopOwnerServicePackages"
            );


        if (stored) {

            try {

                return JSON.parse(stored);

            } catch (error) {

                return [];

            }

        }


        localStorage.setItem(
            "shopOwnerServicePackages",
            JSON.stringify(defaultPackages)
        );


        return defaultPackages;

    }


    let packages =
        getPackages();


    function savePackages() {

        localStorage.setItem(
            "shopOwnerServicePackages",
            JSON.stringify(packages)
        );

    }


    function renderPackages() {

        packagesGrid.innerHTML = "";


        if (packages.length === 0) {

            packagesGrid.style.display =
                "none";

            emptyState.style.display =
                "block";

            return;

        }


        packagesGrid.style.display =
            "grid";

        emptyState.style.display =
            "none";


        packages.forEach(
            function (packageItem) {

                const card =
                    document.createElement("div");


                card.className =
                    "package-card";


                const featuresHtml =
                    packageItem.features &&
                    packageItem.features.length > 0

                        ? packageItem.features
                            .map(
                                function (feature) {

                                    return `
                                        <div class="feature-item">
                                            <i class="fa-solid fa-circle-check"></i>
                                            <span>${feature}</span>
                                        </div>
                                    `;

                                }
                            )
                            .join("")

                        : `
                            <p class="no-features">
                                No features added.
                            </p>
                        `;


                const statusClass =
                    packageItem.status === "Active"

                        ? "status-active"

                        : "status-inactive";


                card.innerHTML = `

                    <div class="package-top">

                        <div class="package-icon">
                            <i class="fa-solid fa-box-open"></i>
                        </div>

                        <div class="package-actions">

                            <button
                                class="edit-package-btn"
                                data-id="${packageItem.id}"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>

                            <button
                                class="delete-package-btn"
                                data-id="${packageItem.id}"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </div>


                    <h3>
                        ${packageItem.name}
                    </h3>


                    <p class="package-description">

                        ${
                            packageItem.description ||
                            "No description available."
                        }

                    </p>


                    <div class="package-price">

                        JOD ${Number(
                            packageItem.price
                        ).toFixed(2)}

                    </div>


                    <div class="features-list">

                        ${featuresHtml}

                    </div>


                    <div class="package-footer">

                        <span
                            class="status-badge ${statusClass}"
                        >
                            ${packageItem.status}
                        </span>

                    </div>

                `;


                packagesGrid.appendChild(
                    card
                );

            }
        );


        attachPackageButtons();

    }


    function renderModalFeatures() {

        packageFeaturesContainer.innerHTML =
            "";


        packageFeatures.forEach(
            function (feature, index) {

                const item =
                    document.createElement("div");


                item.className =
                    "edit-feature-item";


                item.innerHTML = `

                    <div>

                        <i class="fa-solid fa-circle-check"></i>

                        <span>
                            ${feature}
                        </span>

                    </div>


                    <button
                        type="button"
                        data-index="${index}"
                        class="remove-modal-feature"
                    >

                        <i class="fa-solid fa-xmark"></i>

                    </button>

                `;


                packageFeaturesContainer.appendChild(
                    item
                );

            }
        );


        document
            .querySelectorAll(
                ".remove-modal-feature"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const index =
                                Number(
                                    this.dataset.index
                                );


                            packageFeatures.splice(
                                index,
                                1
                            );


                            renderModalFeatures();

                        }
                    );

                }
            );

    }


    function addPackageFeature() {

        const value =
            packageFeatureInput
                .value
                .trim();


        if (!value) {
            return;
        }


        if (
            packageFeatures.includes(value)
        ) {

            alert(
                "This feature already exists."
            );

            return;
        }


        packageFeatures.push(value);


        packageFeatureInput.value = "";


        renderModalFeatures();

    }


    document
        .getElementById(
            "addPackageFeatureBtn"
        )
        .addEventListener(
            "click",
            addPackageFeature
        );


    packageFeatureInput.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                addPackageFeature();

            }

        }
    );


    function openAddModal() {

        packageForm.reset();

        packageId.value = "";

        packageFeatures = [];

        renderModalFeatures();

        modalTitle.textContent =
            "Add Package";

        packageStatus.value =
            "Active";

        packageModal.classList.add(
            "show"
        );

    }


    function openEditModal(id) {

        const packageItem =
            packages.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!packageItem) {
            return;
        }


        packageId.value =
            packageItem.id;

        packageName.value =
            packageItem.name;

        packagePrice.value =
            packageItem.price;

        packageStatus.value =
            packageItem.status;

        packageDescription.value =
            packageItem.description || "";

        packageFeatures =
            Array.isArray(
                packageItem.features
            )
                ? [...packageItem.features]
                : [];


        renderModalFeatures();


        modalTitle.textContent =
            "Edit Package";


        packageModal.classList.add(
            "show"
        );

    }


    function closePackageModal() {

        packageModal.classList.remove(
            "show"
        );

    }


    packageForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const name =
                packageName.value.trim();


            const price =
                Number(
                    packagePrice.value
                );


            if (!name) {

                alert(
                    "Please enter package name."
                );

                return;
            }


            if (
                Number.isNaN(price) ||
                price < 0
            ) {

                alert(
                    "Please enter a valid price."
                );

                return;
            }


            if (packageId.value) {

                const index =
                    packages.findIndex(
                        function (item) {

                            return (
                                Number(item.id) ===
                                Number(packageId.value)
                            );

                        }
                    );


                if (index !== -1) {

                    packages[index] = {

                        ...packages[index],

                        name: name,

                        price: price,

                        description:
                            packageDescription
                                .value
                                .trim(),

                        status:
                            packageStatus.value,

                        features:
                            [...packageFeatures]

                    };

                }

            } else {

                packages.push({

                    id: Date.now(),

                    name: name,

                    price: price,

                    description:
                        packageDescription
                            .value
                            .trim(),

                    status:
                        packageStatus.value,

                    features:
                        [...packageFeatures]

                });

            }


            savePackages();

            renderPackages();

            closePackageModal();

        }
    );


    function openDeleteModal(id) {

        const packageItem =
            packages.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!packageItem) {
            return;
        }


        packageToDelete =
            packageItem.id;


        deletePackageName.textContent =
            packageItem.name;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deleteModal.classList.remove(
            "show"
        );

        packageToDelete = null;

    }


    function deletePackage() {

        if (!packageToDelete) {
            return;
        }


        packages =
            packages.filter(
                function (item) {

                    return (
                        Number(item.id) !==
                        Number(packageToDelete)
                    );

                }
            );


        savePackages();

        renderPackages();

        closeDeleteModal();

    }


    function attachPackageButtons() {

        document
            .querySelectorAll(
                ".edit-package-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditModal(
                                this.dataset.id
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".delete-package-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDeleteModal(
                                this.dataset.id
                            );

                        }
                    );

                }
            );

    }


    document
        .getElementById("addPackageBtn")
        .addEventListener(
            "click",
            openAddModal
        );


    document
        .getElementById("emptyAddBtn")
        .addEventListener(
            "click",
            openAddModal
        );


    document
        .getElementById("closeModalBtn")
        .addEventListener(
            "click",
            closePackageModal
        );


    document
        .getElementById("cancelModalBtn")
        .addEventListener(
            "click",
            closePackageModal
        );


    document
        .getElementById("cancelDeleteBtn")
        .addEventListener(
            "click",
            closeDeleteModal
        );


    document
        .getElementById("confirmDeleteBtn")
        .addEventListener(
            "click",
            deletePackage
        );


    packageModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                packageModal
            ) {

                closePackageModal();

            }

        }
    );


    deleteModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                deleteModal
            ) {

                closeDeleteModal();

            }

        }
    );


    function loadOwnerInfo() {

        const currentUser =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentUser"
                )
            );


        if (!currentUser) {
            return;
        }


        document.getElementById(
            "ownerName"
        ).textContent =
            currentUser.name ||
            currentUser.businessName ||
            "Shop Owner";

    }


    document
        .getElementById("logoutBtn")
        .addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentUser"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


    loadOwnerInfo();

    renderPackages();

});