document.addEventListener("DOMContentLoaded", function () {

    const roleSearch =
        document.getElementById(
            "roleSearch"
        );

    const accessFilter =
        document.getElementById(
            "accessFilter"
        );

    const rolesGrid =
        document.getElementById(
            "rolesGrid"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const roleModal =
        document.getElementById(
            "roleModal"
        );

    const deleteModal =
        document.getElementById(
            "deleteModal"
        );

    const formError =
        document.getElementById(
            "formError"
        );


    const permissions = [
        {
            key: "dashboard",
            name: "Dashboard",
            description: "View dashboard summary."
        },
        {
            key: "customers",
            name: "Customers",
            description: "Manage customer accounts."
        },
        {
            key: "providers",
            name: "Shop Owners",
            description: "Manage providers and verification."
        },
        {
            key: "products",
            name: "Products",
            description: "Manage marketplace products."
        },
        {
            key: "services",
            name: "Services",
            description: "Manage provider services."
        },
        {
            key: "orders",
            name: "Orders",
            description: "View and update orders."
        },
        {
            key: "bookings",
            name: "Bookings",
            description: "Manage service bookings."
        },
        {
            key: "payments",
            name: "Payments",
            description: "View payments and payouts."
        },
        {
            key: "subscriptions",
            name: "Subscriptions",
            description: "Manage subscriptions."
        },
        {
            key: "promotions",
            name: "Promotions",
            description: "Manage promotions and coupons."
        },
        {
            key: "reviews",
            name: "Reviews",
            description: "Moderate reviews and feedback."
        },
        {
            key: "complaints",
            name: "Complaints",
            description: "Handle customer complaints."
        },
        {
            key: "notifications",
            name: "Notifications",
            description: "Manage platform notifications."
        },
        {
            key: "messages",
            name: "Messages",
            description: "Access admin communications."
        },
        {
            key: "analytics",
            name: "Analytics",
            description: "View performance analytics."
        },
        {
            key: "content",
            name: "Content",
            description: "Edit public platform content."
        },
        {
            key: "settings",
            name: "Settings",
            description: "Manage platform settings."
        },
        {
            key: "roles",
            name: "Roles & Permissions",
            description: "Manage admin access roles."
        }
    ];


    const defaultRoles = [
        {
            id: 28001,
            name: "Super Admin",
            description:
                "Full administrative access to all Event Box features.",
            accessLevel: "Full",
            permissions:
                permissions.map(
                    function (item) {

                        return item.key;

                    }
                ),
            userCount: 1,
            systemRole: true,
            createdAt: "2026-01-01T08:00:00"
        },

        {
            id: 28002,
            name: "Operations Manager",
            description:
                "Manages customers, providers, products, orders and bookings.",
            accessLevel: "Limited",
            permissions: [
                "dashboard",
                "customers",
                "providers",
                "products",
                "services",
                "orders",
                "bookings",
                "reviews",
                "complaints"
            ],
            userCount: 2,
            systemRole: false,
            createdAt: "2026-09-15T09:00:00"
        },

        {
            id: 28003,
            name: "Finance Manager",
            description:
                "Handles payments, payouts, subscriptions and financial analytics.",
            accessLevel: "Limited",
            permissions: [
                "dashboard",
                "payments",
                "subscriptions",
                "analytics"
            ],
            userCount: 1,
            systemRole: false,
            createdAt: "2026-09-20T10:00:00"
        },

        {
            id: 28004,
            name: "Support Agent",
            description:
                "Handles customer support, messages, reviews and complaints.",
            accessLevel: "Limited",
            permissions: [
                "dashboard",
                "customers",
                "reviews",
                "complaints",
                "notifications",
                "messages"
            ],
            userCount: 3,
            systemRole: false,
            createdAt: "2026-10-01T11:00:00"
        }
    ];


    let editingRoleId =
        null;


    let deletingRoleId =
        null;


    function getRoles() {

        const stored =
            localStorage.getItem(
                "adminRoles"
            );


        if (!stored) {

            localStorage.setItem(
                "adminRoles",
                JSON.stringify(
                    defaultRoles
                )
            );


            return [
                ...defaultRoles
            ];

        }


        try {

            return JSON.parse(
                stored
            );

        } catch (error) {

            return [];

        }

    }


    let roles =
        getRoles();


    function saveRoles() {

        localStorage.setItem(
            "adminRoles",
            JSON.stringify(
                roles
            )
        );

    }


    function renderPermissionOptions() {

        const container =
            document.getElementById(
                "permissionsGrid"
            );


        container.innerHTML =
            "";


        permissions.forEach(
            function (permission) {

                const label =
                    document.createElement(
                        "label"
                    );


                label.className =
                    "permission-option";


                label.innerHTML = `

                    <input
                        type="checkbox"
                        class="permission-checkbox"
                        value="${permission.key}"
                    >

                    <div>

                        <strong>
                            ${escapeHtml(
                                permission.name
                            )}
                        </strong>

                        <span>
                            ${escapeHtml(
                                permission.description
                            )}
                        </span>

                    </div>

                `;


                container.appendChild(
                    label
                );

            }
        );

    }


    function renderRoles(data = roles) {

        rolesGrid.innerHTML =
            "";


        if (
            data.length ===
            0
        ) {

            rolesGrid.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        rolesGrid.style.display =
            "grid";


        emptyState.style.display =
            "none";


        data.forEach(
            function (role) {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "role-card";


                const previewPermissions =
                    role.permissions
                        .slice(
                            0,
                            4
                        );


                card.innerHTML = `

                    <div class="role-card-top">

                        <div class="role-icon">
                            <i class="fa-solid fa-user-lock"></i>
                        </div>


                        <div class="role-actions">

                            <button
                                type="button"
                                class="action-btn edit-btn"
                                data-id="${role.id}"
                                title="Edit Role"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            ${
                                role.systemRole
                                    ? ""
                                    : `
                                        <button
                                            type="button"
                                            class="action-btn delete-btn"
                                            data-id="${role.id}"
                                            title="Delete Role"
                                        >
                                            <i class="fa-solid fa-trash"></i>
                                        </button>
                                    `
                            }

                        </div>

                    </div>


                    <h3>
                        ${escapeHtml(
                            role.name
                        )}
                    </h3>


                    <p class="role-description">
                        ${escapeHtml(
                            role.description
                            ||
                            "No description."
                        )}
                    </p>


                    <span
                        class="access-badge access-${role.accessLevel.toLowerCase()}"
                    >
                        ${escapeHtml(
                            role.accessLevel
                        )} Access
                    </span>


                    <div class="permission-preview">

                        ${
                            previewPermissions
                                .map(
                                    function (key) {

                                        const permission =
                                            permissions.find(
                                                function (item) {

                                                    return (
                                                        item.key ===
                                                        key
                                                    );

                                                }
                                            );


                                        return `
                                            <span class="permission-tag">
                                                ${escapeHtml(
                                                    permission?.name
                                                    ||
                                                    key
                                                )}
                                            </span>
                                        `;

                                    }
                                )
                                .join("")
                        }


                        ${
                            role.permissions.length > 4
                                ? `
                                    <span class="permission-tag">
                                        +${
                                            role.permissions.length - 4
                                        } more
                                    </span>
                                `
                                : ""
                        }

                    </div>


                    <div class="role-footer">

                        <span>
                            ${Number(
                                role.userCount || 0
                            )} admin user(s)
                        </span>

                        <span>
                            ${
                                role.systemRole
                                    ? "System Role"
                                    : `#${role.id}`
                            }
                        </span>

                    </div>

                `;


                rolesGrid.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".edit-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openEditRole(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                ".delete-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDeleteModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openCreateRole() {

        editingRoleId =
            null;


        document.getElementById(
            "roleModalTitle"
        ).textContent =
            "Add Role";


        document.getElementById(
            "roleName"
        ).value =
            "";


        document.getElementById(
            "roleDescription"
        ).value =
            "";


        document.getElementById(
            "accessLevel"
        ).value =
            "Limited";


        setSelectedPermissions(
            []
        );


        clearError();


        roleModal.classList.add(
            "show"
        );

    }


    function openEditRole(id) {

        const role =
            roles.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!role) {

            return;

        }


        editingRoleId =
            role.id;


        document.getElementById(
            "roleModalTitle"
        ).textContent =
            "Edit Role";


        document.getElementById(
            "roleName"
        ).value =
            role.name || "";


        document.getElementById(
            "roleDescription"
        ).value =
            role.description || "";


        document.getElementById(
            "accessLevel"
        ).value =
            role.accessLevel || "Limited";


        setSelectedPermissions(
            role.permissions || []
        );


        clearError();


        roleModal.classList.add(
            "show"
        );

    }


    function closeRoleModal() {

        editingRoleId =
            null;


        roleModal.classList.remove(
            "show"
        );

    }


    function saveRole() {

        clearError();


        const name =
            document.getElementById(
                "roleName"
            )
                .value
                .trim();


        const description =
            document.getElementById(
                "roleDescription"
            )
                .value
                .trim();


        const accessLevel =
            document.getElementById(
                "accessLevel"
            ).value;


        const selectedPermissions =
            getSelectedPermissions();


        if (!name) {

            showError(
                "Please enter the role name."
            );


            return;

        }


        const duplicate =
            roles.some(
                function (role) {

                    return (
                        role.name
                            .toLowerCase()
                        ===
                        name.toLowerCase()

                        &&

                        Number(role.id) !==
                        Number(editingRoleId)
                    );

                }
            );


        if (duplicate) {

            showError(
                "A role with this name already exists."
            );


            return;

        }


        if (
            selectedPermissions.length ===
            0
        ) {

            showError(
                "Please select at least one permission."
            );


            return;

        }


        const wasEditing =
            editingRoleId !==
            null;


        if (!wasEditing) {

            roles.push(
                {
                    id:
                        generateRoleId(),

                    name,

                    description,

                    accessLevel,

                    permissions:
                        accessLevel ===
                        "Full"
                            ? permissions.map(
                                function (item) {

                                    return item.key;

                                }
                            )
                            : selectedPermissions,

                    userCount: 0,

                    systemRole: false,

                    createdAt:
                        new Date()
                            .toISOString()
                }
            );

        } else {

            const index =
                roles.findIndex(
                    function (role) {

                        return (
                            Number(role.id) ===
                            Number(editingRoleId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            roles[index] = {
                ...roles[index],

                name,

                description,

                accessLevel,

                permissions:
                    accessLevel ===
                    "Full"
                        ? permissions.map(
                            function (item) {

                                return item.key;

                            }
                        )
                        : selectedPermissions,

                updatedAt:
                    new Date()
                        .toISOString()
            };

        }


        saveRoles();


        closeRoleModal();


        updateStatistics();

        filterRoles();


        showToast(
            wasEditing
                ? "Role updated successfully."
                : "Role created successfully."
        );

    }


    function getSelectedPermissions() {

        return Array.from(
            document.querySelectorAll(
                ".permission-checkbox:checked"
            )
        ).map(
            function (checkbox) {

                return checkbox.value;

            }
        );

    }


    function setSelectedPermissions(keys) {

        document
            .querySelectorAll(
                ".permission-checkbox"
            )
            .forEach(
                function (checkbox) {

                    checkbox.checked =
                        keys.includes(
                            checkbox.value
                        );

                }
            );

    }


    function toggleSelectAll() {

        const checkboxes =
            Array.from(
                document.querySelectorAll(
                    ".permission-checkbox"
                )
            );


        const allSelected =
            checkboxes.every(
                function (checkbox) {

                    return checkbox.checked;

                }
            );


        checkboxes.forEach(
            function (checkbox) {

                checkbox.checked =
                    !allSelected;

            }
        );


        updateSelectAllButton();

    }


    function updateSelectAllButton() {

        const checkboxes =
            Array.from(
                document.querySelectorAll(
                    ".permission-checkbox"
                )
            );


        const allSelected =
            checkboxes.length > 0
            &&
            checkboxes.every(
                function (checkbox) {

                    return checkbox.checked;

                }
            );


        document.getElementById(
            "selectAllBtn"
        ).textContent =
            allSelected
                ? "Clear All"
                : "Select All";

    }


    function handleAccessLevelChange() {

        if (
            document.getElementById(
                "accessLevel"
            ).value ===
            "Full"
        ) {

            setSelectedPermissions(
                permissions.map(
                    function (item) {

                        return item.key;

                    }
                )
            );

        }


        updateSelectAllButton();

    }


    function openDeleteModal(id) {

        const role =
            roles.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (
            !role
            ||
            role.systemRole
        ) {

            return;

        }


        deletingRoleId =
            id;


        deleteModal.classList.add(
            "show"
        );

    }


    function closeDeleteModal() {

        deletingRoleId =
            null;


        deleteModal.classList.remove(
            "show"
        );

    }


    function confirmDelete() {

        if (
            deletingRoleId ===
            null
        ) {

            return;

        }


        const role =
            roles.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(deletingRoleId)
                    );

                }
            );


        if (
            Number(
                role?.userCount || 0
            ) > 0
        ) {

            closeDeleteModal();


            showToast(
                "Cannot delete a role assigned to admin users.",
                true
            );


            return;

        }


        roles =
            roles.filter(
                function (role) {

                    return (
                        Number(role.id) !==
                        Number(deletingRoleId)
                    );

                }
            );


        saveRoles();


        closeDeleteModal();


        updateStatistics();

        filterRoles();


        showToast(
            "Role deleted successfully."
        );

    }


    function filterRoles() {

        const search =
            roleSearch
                .value
                .trim()
                .toLowerCase();


        const access =
            accessFilter.value;


        const filtered =
            roles.filter(
                function (role) {

                    const matchesSearch =

                        String(
                            role.name || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            role.description || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesAccess =

                        access ===
                        "All"

                        ||

                        role.accessLevel ===
                        access;


                    return (
                        matchesSearch
                        &&
                        matchesAccess
                    );

                }
            );


        renderRoles(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalRoles"
        ).textContent =
            roles.length;


        document.getElementById(
            "totalAdmins"
        ).textContent =
            roles.reduce(
                function (
                    total,
                    role
                ) {

                    return (
                        total
                        +
                        Number(
                            role.userCount || 0
                        )
                    );

                },
                0
            );


        document.getElementById(
            "fullAccessRoles"
        ).textContent =
            roles.filter(
                function (role) {

                    return (
                        role.accessLevel ===
                        "Full"
                    );

                }
            ).length;


        document.getElementById(
            "permissionCount"
        ).textContent =
            permissions.length;

    }


    function generateRoleId() {

        if (
            roles.length ===
            0
        ) {

            return 28001;

        }


        return (
            Math.max(
                ...roles.map(
                    function (role) {

                        return Number(
                            role.id || 0
                        );

                    }
                ),
                28000
            )
            +
            1
        );

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );

    }


    function clearError() {

        formError.textContent =
            "";


        formError.classList.remove(
            "show"
        );

    }


    function getArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function updateNotificationBadge() {

        const notifications =
            getArray(
                "adminNotifications"
            );


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            notifications.filter(
                function (notification) {

                    return !notification.isRead;

                }
            ).length;

    }


    function loadAdminInfo() {

        let admin =
            null;


        try {

            admin =
                JSON.parse(
                    localStorage.getItem(
                        "adminProfile"
                    ) || "null"
                );


            if (!admin) {

                admin =
                    JSON.parse(
                        EventBoxAuth.sessionData.getItem(
                            "currentUser"
                        ) || "null"
                    );

            }

        } catch (error) {

            admin =
                null;

        }


        document.getElementById(
            "headerAdminName"
        ).textContent =
            admin?.name
            ||
            "Administrator";

    }


    function escapeHtml(value) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            String(
                value || ""
            );


        return div.innerHTML;

    }


    function showToast(
        message,
        isError = false
    ) {

        const toast =
            document.getElementById(
                "toast"
            );


        document.getElementById(
            "toastMessage"
        ).textContent =
            message;


        toast.style.background =
            isError
                ? "var(--danger)"
                : "var(--success)";


        toast.classList.add(
            "show"
        );


        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2200
        );

    }


    renderPermissionOptions();


    document
        .querySelectorAll(
            ".permission-checkbox"
        )
        .forEach(
            function (checkbox) {

                checkbox.addEventListener(
                    "change",
                    updateSelectAllButton
                );

            }
        );


    document.getElementById(
        "createRoleBtn"
    ).addEventListener(
        "click",
        openCreateRole
    );


    document.getElementById(
        "closeRoleModal"
    ).addEventListener(
        "click",
        closeRoleModal
    );


    document.getElementById(
        "saveRoleBtn"
    ).addEventListener(
        "click",
        saveRole
    );


    document.getElementById(
        "selectAllBtn"
    ).addEventListener(
        "click",
        toggleSelectAll
    );


    document.getElementById(
        "accessLevel"
    ).addEventListener(
        "change",
        handleAccessLevelChange
    );


    roleSearch.addEventListener(
        "input",
        filterRoles
    );


    accessFilter.addEventListener(
        "change",
        filterRoles
    );


    document.getElementById(
        "cancelDeleteBtn"
    ).addEventListener(
        "click",
        closeDeleteModal
    );


    document.getElementById(
        "confirmDeleteBtn"
    ).addEventListener(
        "click",
        confirmDelete
    );


    roleModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                roleModal
            ) {

                closeRoleModal();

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


    document.getElementById(
        "logoutBtn"
    ).addEventListener(
        "click",
        function () {

            EventBoxAuth.sessionData.removeItem(
                "currentUser"
            );


            window.location.href =
                "admin-login.html";

        }
    );


    loadAdminInfo();

    updateNotificationBadge();

    updateStatistics();

    filterRoles();

});