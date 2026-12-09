document.addEventListener("DOMContentLoaded", function () {

    const verificationList =
        document.getElementById(
            "verificationList"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const providerSearch =
        document.getElementById(
            "providerSearch"
        );

    const verificationFilter =
        document.getElementById(
            "verificationFilter"
        );

    const typeFilter =
        document.getElementById(
            "typeFilter"
        );

    const detailsModal =
        document.getElementById(
            "detailsModal"
        );

    const verificationNote =
        document.getElementById(
            "verificationNote"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let selectedProviderId =
        null;


    function getProviders() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminProviders"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    let providers =
        getProviders();


    function saveProviders() {

        localStorage.setItem(
            "adminProviders",
            JSON.stringify(
                providers
            )
        );

    }


    function formatDate(value) {

        if (!value) {
            return "-";
        }


        const date =
            new Date(
                `${value}T00:00:00`
            );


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


    function getInitials(name) {

        return String(
            name || "Shop Owner"
        )
            .split(" ")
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


    function getVerificationClass(status) {

        return (
            "verification-" +
            String(
                status || "Pending"
            )
                .toLowerCase()
                .replaceAll(" ", "-")
        );

    }


    function renderProviders(
        data = providers
    ) {

        verificationList.innerHTML =
            "";


        if (
            data.length === 0
        ) {

            verificationList.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        verificationList.style.display =
            "flex";


        emptyState.style.display =
            "none";


        data.forEach(
            function (provider) {

                const verification =
                    provider.verification ||
                    "Pending";


                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "verification-card";


                card.innerHTML = `

                    <div class="provider-logo">
                        ${getInitials(provider.businessName)}
                    </div>


                    <div class="provider-info">

                        <h3>
                            ${escapeHtml(
                                provider.businessName ||
                                "Shop Owner"
                            )}
                        </h3>

                        <p>
                            ${escapeHtml(
                                provider.ownerName ||
                                "-"
                            )}
                        </p>


                        <div class="provider-meta">

                            <span>
                                <i class="fa-solid fa-briefcase"></i>
                                ${escapeHtml(
                                    provider.businessType ||
                                    "Other"
                                )}
                            </span>

                            <span>
                                <i class="fa-regular fa-envelope"></i>
                                ${escapeHtml(
                                    provider.email ||
                                    "-"
                                )}
                            </span>

                            <span>
                                <i class="fa-solid fa-location-dot"></i>
                                ${escapeHtml(
                                    provider.city ||
                                    "-"
                                )}
                            </span>

                            <span
                                class="verification-badge ${getVerificationClass(verification)}"
                            >
                                ${verification}
                            </span>

                        </div>

                    </div>


                    <div class="card-actions">

                        <button
                            type="button"
                            class="view-btn"
                            data-id="${provider.id}"
                            title="Review Shop Owner"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                        ${
                            verification === "Pending"
                                ? `
                                    <button
                                        type="button"
                                        class="quick-reject-btn"
                                        data-action="reject"
                                        data-id="${provider.id}"
                                    >
                                        Reject
                                    </button>

                                    <button
                                        type="button"
                                        class="quick-approve-btn"
                                        data-action="approve"
                                        data-id="${provider.id}"
                                    >
                                        Approve
                                    </button>
                                `
                                : ""
                        }

                    </div>

                `;


                verificationList.appendChild(
                    card
                );

            }
        );


        attachCardEvents();

    }


    function attachCardEvents() {

        document
            .querySelectorAll(
                ".view-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openProviderDetails(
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
                "[data-action='approve']"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            updateVerification(
                                Number(
                                    this.dataset.id
                                ),
                                "Verified",
                                ""
                            );

                        }
                    );

                }
            );


        document
            .querySelectorAll(
                "[data-action='reject']"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openProviderDetails(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openProviderDetails(id) {

        const provider =
            providers.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!provider) {
            return;
        }


        selectedProviderId =
            provider.id;


        document.getElementById(
            "modalProviderId"
        ).textContent =
            `Shop Owner #${provider.id}`;


        document.getElementById(
            "modalAvatar"
        ).textContent =
            getInitials(
                provider.businessName
            );


        document.getElementById(
            "modalBusinessName"
        ).textContent =
            provider.businessName ||
            "Shop Owner";


        document.getElementById(
            "modalOwnerName"
        ).textContent =
            `Owner: ${provider.ownerName || "-"}`;


        document.getElementById(
            "modalBusinessType"
        ).textContent =
            provider.businessType ||
            "-";


        document.getElementById(
            "modalCategory"
        ).textContent =
            provider.category ||
            "-";


        document.getElementById(
            "modalEmail"
        ).textContent =
            provider.email ||
            "-";


        document.getElementById(
            "modalPhone"
        ).textContent =
            provider.phone ||
            "-";


        document.getElementById(
            "modalCity"
        ).textContent =
            provider.city ||
            "-";


        document.getElementById(
            "modalJoined"
        ).textContent =
            formatDate(
                provider.joinedAt
            );


        document.getElementById(
            "modalAddress"
        ).textContent =
            provider.address ||
            "-";


        document.getElementById(
            "modalDescription"
        ).textContent =
            provider.description ||
            "No description provided.";


        const verification =
            provider.verification ||
            "Pending";


        const statusElement =
            document.getElementById(
                "modalVerificationStatus"
            );


        statusElement.textContent =
            verification;


        statusElement.className =
            `verification-badge ${getVerificationClass(verification)}`;


        verificationNote.value =
            provider.verificationNote ||
            "";


        document.getElementById(
            "approveBtn"
        ).disabled =
            verification === "Verified";


        document.getElementById(
            "rejectBtn"
        ).disabled =
            verification === "Rejected";


        detailsModal.classList.add(
            "show"
        );

    }


    function closeDetailsModal() {

        selectedProviderId =
            null;


        detailsModal.classList.remove(
            "show"
        );

    }


    function updateVerification(
        providerId,
        newVerification,
        note
    ) {

        const index =
            providers.findIndex(
                function (provider) {

                    return (
                        Number(provider.id) ===
                        Number(providerId)
                    );

                }
            );


        if (
            index === -1
        ) {

            return;

        }


        providers[index].verification =
            newVerification;


        providers[index].verificationNote =
            note || "";


        providers[index].verifiedAt =
            newVerification === "Verified"
                ? new Date().toISOString()
                : null;


        if (
            newVerification === "Verified"
            &&
            providers[index].status === "Pending"
        ) {

            providers[index].status =
                "Active";

        }


        saveProviders();


        updateStatistics();

        filterProviders();


        showToast(
            newVerification === "Verified"
                ? "Shop Owner verified successfully."
                : "Shop Owner verification rejected."
        );

    }


    function approveSelectedProvider() {

        if (
            selectedProviderId ===
            null
        ) {

            return;

        }


        updateVerification(
            selectedProviderId,
            "Verified",
            verificationNote.value.trim()
        );


        closeDetailsModal();

    }


    function rejectSelectedProvider() {

        if (
            selectedProviderId ===
            null
        ) {

            return;

        }


        const note =
            verificationNote
                .value
                .trim();


        if (!note) {

            alert(
                "Please enter a rejection reason."
            );

            verificationNote.focus();

            return;

        }


        updateVerification(
            selectedProviderId,
            "Rejected",
            note
        );


        closeDetailsModal();

    }


    function filterProviders() {

        const search =
            providerSearch
                .value
                .trim()
                .toLowerCase();


        const verificationValue =
            verificationFilter.value;


        const typeValue =
            typeFilter.value;


        const filtered =
            providers.filter(
                function (provider) {

                    const verification =
                        provider.verification ||
                        "Pending";


                    const matchesSearch =

                        String(
                            provider.businessName ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            provider.ownerName ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            provider.email ||
                            ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            provider.id ||
                            ""
                        )
                            .includes(search);


                    const matchesVerification =

                        verificationValue ===
                        "All"

                        ||

                        verification ===
                        verificationValue;


                    const matchesType =

                        typeValue ===
                        "All"

                        ||

                        provider.businessType ===
                        typeValue;


                    return (
                        matchesSearch
                        &&
                        matchesVerification
                        &&
                        matchesType
                    );

                }
            );


        renderProviders(
            filtered
        );

    }


    function updateStatistics() {

        document.getElementById(
            "totalProviders"
        ).textContent =
            providers.length;


        document.getElementById(
            "pendingCount"
        ).textContent =
            providers.filter(
                function (provider) {

                    return (
                        (provider.verification || "Pending")
                        ===
                        "Pending"
                    );

                }
            ).length;


        document.getElementById(
            "verifiedCount"
        ).textContent =
            providers.filter(
                function (provider) {

                    return (
                        provider.verification ===
                        "Verified"
                    );

                }
            ).length;


        document.getElementById(
            "rejectedCount"
        ).textContent =
            providers.filter(
                function (provider) {

                    return (
                        provider.verification ===
                        "Rejected"
                    );

                }
            ).length;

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


    function loadAdminInfo() {

        const profile =
            localStorage.getItem(
                "adminProfile"
            );


        const currentUser =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        let admin =
            null;


        try {

            if (profile) {

                admin =
                    JSON.parse(
                        profile
                    );

            } else if (
                currentUser
            ) {

                admin =
                    JSON.parse(
                        currentUser
                    );

            }

        } catch (error) {

            admin =
                null;

        }


        if (admin) {

            document.getElementById(
                "headerAdminName"
            ).textContent =
                admin.name
                ||
                "Administrator";

        }

    }


    providerSearch.addEventListener(
        "input",
        filterProviders
    );


    verificationFilter.addEventListener(
        "change",
        filterProviders
    );


    typeFilter.addEventListener(
        "change",
        filterProviders
    );


    document.getElementById(
        "closeDetailsModal"
    ).addEventListener(
        "click",
        closeDetailsModal
    );


    document.getElementById(
        "approveBtn"
    ).addEventListener(
        "click",
        approveSelectedProvider
    );


    document.getElementById(
        "rejectBtn"
    ).addEventListener(
        "click",
        rejectSelectedProvider
    );


    detailsModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                detailsModal
            ) {

                closeDetailsModal();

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

    updateStatistics();

    filterProviders();

});