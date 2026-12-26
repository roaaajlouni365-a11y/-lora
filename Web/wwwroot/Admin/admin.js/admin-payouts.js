document.addEventListener("DOMContentLoaded", function () {

    const payoutsTableBody =
        document.getElementById(
            "payoutsTableBody"
        );

    const payoutSearch =
        document.getElementById(
            "payoutSearch"
        );

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );

    const methodFilter =
        document.getElementById(
            "methodFilter"
        );

    const sortFilter =
        document.getElementById(
            "sortFilter"
        );

    const payoutModal =
        document.getElementById(
            "payoutModal"
        );

    const detailsModal =
        document.getElementById(
            "detailsModal"
        );

    const providerSelect =
        document.getElementById(
            "providerSelect"
        );

    const payoutMethod =
        document.getElementById(
            "payoutMethod"
        );

    const payoutStatus =
        document.getElementById(
            "payoutStatus"
        );

    const payoutReference =
        document.getElementById(
            "payoutReference"
        );

    const payoutNote =
        document.getElementById(
            "payoutNote"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const emptyState =
        document.getElementById(
            "emptyState"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let providers =
        getLocalArray(
            "adminProviders"
        );


    let payments =
        getLocalArray(
            "adminPayments"
        );


    let payouts =
        getPayouts();


    function getLocalArray(key) {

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


    function getPayouts() {

        const stored =
            localStorage.getItem(
                "adminPayouts"
            );


        if (stored) {

            try {

                return JSON.parse(
                    stored
                );

            } catch (error) {

                return [];

            }

        }


        const defaults = [
            {
                id: 15001,
                providerId: 6001,
                providerName: "Happy Gifts",
                grossAmount: 420,
                commissionRate: 10,
                commissionAmount: 42,
                netAmount: 378,
                method: "Bank Transfer",
                status: "Paid",
                reference: "TXN-15001",
                note: "September provider payout.",
                createdAt: "2026-10-01T10:00:00"
            },
            {
                id: 15002,
                providerId: 6004,
                providerName: "Memory Studio",
                grossAmount: 220,
                commissionRate: 10,
                commissionAmount: 22,
                netAmount: 198,
                method: "Bank Transfer",
                status: "Processing",
                reference: "TXN-15002",
                note: "",
                createdAt: "2026-10-10T13:30:00"
            },
            {
                id: 15003,
                providerId: 6005,
                providerName: "Party House",
                grossAmount: 100,
                commissionRate: 10,
                commissionAmount: 10,
                netAmount: 90,
                method: "Wallet",
                status: "Pending",
                reference: "",
                note: "",
                createdAt: "2026-10-12T09:00:00"
            }
        ];


        localStorage.setItem(
            "adminPayouts",
            JSON.stringify(
                defaults
            )
        );


        return defaults;

    }


    function savePayouts() {

        localStorage.setItem(
            "adminPayouts",
            JSON.stringify(
                payouts
            )
        );

    }


    function loadProviders() {

        providerSelect.innerHTML = `
            <option value="">
                Select provider
            </option>
        `;


        providers
            .filter(
                function (provider) {

                    return (
                        provider.status !==
                        "Suspended"
                    );

                }
            )
            .forEach(
                function (provider) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        provider.id;


                    option.textContent =
                        `${
                            provider.businessName
                            ||
                            provider.name
                            ||
                            "Shop Owner"
                        } (#${provider.id})`;


                    providerSelect.appendChild(
                        option
                    );

                }
            );

    }


    function getSelectedProvider() {

        return providers.find(
            function (provider) {

                return (
                    Number(provider.id) ===
                    Number(providerSelect.value)
                );

            }
        ) || null;

    }


    function calculateProviderEarnings(
        providerId
    ) {

        const paidPayments =
            payments.filter(
                function (payment) {

                    return (
                        Number(
                            payment.providerId
                        )
                        ===
                        Number(
                            providerId
                        )

                        &&

                        payment.status ===
                        "Paid"
                    );

                }
            );


        return paidPayments.reduce(
            function (
                total,
                payment
            ) {

                return (
                    total
                    +
                    Number(
                        payment.amount || 0
                    )
                );

            },
            0
        );

    }


    function getExistingPaidGross(
        providerId
    ) {

        return payouts
            .filter(
                function (payout) {

                    return (
                        Number(
                            payout.providerId
                        )
                        ===
                        Number(
                            providerId
                        )

                        &&

                        (
                            payout.status ===
                            "Paid"

                            ||

                            payout.status ===
                            "Processing"
                        )
                    );

                }
            )
            .reduce(
                function (
                    total,
                    payout
                ) {

                    return (
                        total
                        +
                        Number(
                            payout.grossAmount || 0
                        )
                    );

                },
                0
            );

    }


    function calculateProviderPayout() {

        const provider =
            getSelectedProvider();


        if (!provider) {

            setSummary(
                0,
                0,
                0
            );


            return;

        }


        const totalEarnings =
            calculateProviderEarnings(
                provider.id
            );


        const alreadyProcessed =
            getExistingPaidGross(
                provider.id
            );


        const gross =
            Math.max(
                0,
                totalEarnings
                -
                alreadyProcessed
            );


        const commissionRate =
            Number(
                provider.commission || 10
            );


        const commission =
            gross
            *
            commissionRate
            /
            100;


        const net =
            gross
            -
            commission;


        setSummary(
            gross,
            commission,
            net
        );

    }


    function setSummary(
        gross,
        commission,
        net
    ) {

        document.getElementById(
            "grossEarnings"
        ).textContent =
            formatMoney(
                gross
            );


        document.getElementById(
            "commissionValue"
        ).textContent =
            formatMoney(
                commission
            );


        document.getElementById(
            "netPayout"
        ).textContent =
            formatMoney(
                net
            );

    }


    function createPayout() {

        clearError();


        const provider =
            getSelectedProvider();


        if (!provider) {

            showError(
                "Please select a provider."
            );


            return;

        }


        const totalEarnings =
            calculateProviderEarnings(
                provider.id
            );


        const alreadyProcessed =
            getExistingPaidGross(
                provider.id
            );


        const grossAmount =
            Math.max(
                0,
                totalEarnings
                -
                alreadyProcessed
            );


        if (
            grossAmount <= 0
        ) {

            showError(
                "This provider has no available paid earnings for a new payout."
            );


            return;

        }


        const commissionRate =
            Number(
                provider.commission || 10
            );


        const commissionAmount =
            grossAmount
            *
            commissionRate
            /
            100;


        const netAmount =
            grossAmount
            -
            commissionAmount;


        const payout = {

            id:
                generatePayoutId(),

            providerId:
                Number(
                    provider.id
                ),

            providerName:
                provider.businessName
                ||
                provider.name
                ||
                "Shop Owner",

            grossAmount,

            commissionRate,

            commissionAmount,

            netAmount,

            method:
                payoutMethod.value,

            status:
                payoutStatus.value,

            reference:
                payoutReference
                    .value
                    .trim(),

            note:
                payoutNote
                    .value
                    .trim(),

            createdAt:
                new Date()
                    .toISOString(),

            updatedAt:
                new Date()
                    .toISOString()

        };


        payouts.push(
            payout
        );


        savePayouts();


        closePayoutModal();


        updateStatistics();

        filterPayouts();


        showToast(
            "Payout created successfully."
        );

    }


    function generatePayoutId() {

        if (
            payouts.length === 0
        ) {

            return 15001;

        }


        const ids =
            payouts.map(
                function (payout) {

                    return Number(
                        payout.id || 0
                    );

                }
            );


        return Math.max(
            ...ids,
            15000
        ) + 1;

    }


    function renderPayouts(
        data = payouts
    ) {

        payoutsTableBody.innerHTML =
            "";


        const wrapper =
            document.querySelector(
                ".table-wrapper"
            );


        if (
            data.length === 0
        ) {

            wrapper.style.display =
                "none";


            emptyState.style.display =
                "block";


            return;

        }


        wrapper.style.display =
            "block";


        emptyState.style.display =
            "none";


        data.forEach(
            function (payout) {

                const row =
                    document.createElement(
                        "tr"
                    );


                row.innerHTML = `

                    <td>
                        <span class="payout-id">
                            #${payout.id}
                        </span>
                    </td>


                    <td>

                        <div class="provider-cell">

                            <strong>
                                ${escapeHtml(
                                    payout.providerName
                                    ||
                                    "Shop Owner"
                                )}
                            </strong>

                            <span>
                                ${
                                    payout.providerId
                                        ? `#${payout.providerId}`
                                        : "-"
                                }
                            </span>

                        </div>

                    </td>


                    <td>
                        ${formatMoney(
                            payout.grossAmount
                        )}
                    </td>


                    <td>
                        ${formatMoney(
                            payout.commissionAmount
                        )}
                    </td>


                    <td>
                        <strong>
                            ${formatMoney(
                                payout.netAmount
                            )}
                        </strong>
                    </td>


                    <td>
                        ${escapeHtml(
                            payout.method
                            ||
                            "-"
                        )}
                    </td>


                    <td>

                        <span
                            class="status-badge status-${normalize(
                                payout.status
                            )}"
                        >
                            ${escapeHtml(
                                payout.status
                                ||
                                "Pending"
                            )}
                        </span>

                    </td>


                    <td>
                        ${escapeHtml(
                            payout.reference
                            ||
                            "-"
                        )}
                    </td>


                    <td>
                        ${formatDate(
                            payout.createdAt
                        )}
                    </td>


                    <td>

                        <button
                            type="button"
                            class="action-btn details-btn"
                            data-id="${payout.id}"
                            title="View Details"
                        >
                            <i class="fa-solid fa-eye"></i>
                        </button>

                    </td>

                `;


                payoutsTableBody.appendChild(
                    row
                );

            }
        );


        attachDetailsEvents();

    }


    function attachDetailsEvents() {

        document
            .querySelectorAll(
                ".details-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openDetailsModal(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openDetailsModal(id) {

        const payout =
            payouts.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!payout) {

            return;

        }


        document.getElementById(
            "detailPayoutId"
        ).textContent =
            `Payout #${payout.id}`;


        document.getElementById(
            "detailProvider"
        ).textContent =
            payout.providerName
            ||
            "-";


        document.getElementById(
            "detailGross"
        ).textContent =
            formatMoney(
                payout.grossAmount
            );


        document.getElementById(
            "detailCommission"
        ).textContent =
            `${formatMoney(
                payout.commissionAmount
            )} (${Number(
                payout.commissionRate || 0
            )}%)`;


        document.getElementById(
            "detailNet"
        ).textContent =
            formatMoney(
                payout.netAmount
            );


        document.getElementById(
            "detailMethod"
        ).textContent =
            payout.method
            ||
            "-";


        document.getElementById(
            "detailStatus"
        ).textContent =
            payout.status
            ||
            "-";


        document.getElementById(
            "detailReference"
        ).textContent =
            payout.reference
            ||
            "-";


        document.getElementById(
            "detailDate"
        ).textContent =
            formatDateTime(
                payout.createdAt
            );


        document.getElementById(
            "detailNote"
        ).textContent =
            payout.note
            ||
            "No note.";


        detailsModal.classList.add(
            "show"
        );

    }


    function openPayoutModal() {

        providerSelect.value =
            "";


        payoutMethod.value =
            "Bank Transfer";


        payoutStatus.value =
            "Pending";


        payoutReference.value =
            "";


        payoutNote.value =
            "";


        setSummary(
            0,
            0,
            0
        );


        clearError();


        payoutModal.classList.add(
            "show"
        );

    }


    function closePayoutModal() {

        payoutModal.classList.remove(
            "show"
        );

    }


    function closeDetailsModal() {

        detailsModal.classList.remove(
            "show"
        );

    }


    function filterPayouts() {

        const search =
            payoutSearch
                .value
                .trim()
                .toLowerCase();


        const status =
            statusFilter.value;


        const method =
            methodFilter.value;


        let filtered =
            payouts.filter(
                function (payout) {

                    const matchesSearch =

                        String(
                            payout.id || ""
                        )
                            .includes(search)

                        ||

                        String(
                            payout.providerName || ""
                        )
                            .toLowerCase()
                            .includes(search)

                        ||

                        String(
                            payout.reference || ""
                        )
                            .toLowerCase()
                            .includes(search);


                    const matchesStatus =

                        status ===
                        "All"

                        ||

                        payout.status ===
                        status;


                    const matchesMethod =

                        method ===
                        "All"

                        ||

                        payout.method ===
                        method;


                    return (
                        matchesSearch
                        &&
                        matchesStatus
                        &&
                        matchesMethod
                    );

                }
            );


        filtered =
            sortPayouts(
                filtered
            );


        renderPayouts(
            filtered
        );

    }


    function sortPayouts(data) {

        const sorted =
            [...data];


        switch (
            sortFilter.value
        ) {

            case "Oldest":

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(a.createdAt)
                            -
                            new Date(b.createdAt)
                        );

                    }
                );

                break;


            case "Highest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                b.netAmount || 0
                            )
                            -
                            Number(
                                a.netAmount || 0
                            )
                        );

                    }
                );

                break;


            case "Lowest":

                sorted.sort(
                    function (a, b) {

                        return (
                            Number(
                                a.netAmount || 0
                            )
                            -
                            Number(
                                b.netAmount || 0
                            )
                        );

                    }
                );

                break;


            default:

                sorted.sort(
                    function (a, b) {

                        return (
                            new Date(b.createdAt)
                            -
                            new Date(a.createdAt)
                        );

                    }
                );

        }


        return sorted;

    }


    function updateStatistics() {

        document.getElementById(
            "totalPayouts"
        ).textContent =
            payouts.length;


        const pending =
            payouts
                .filter(
                    function (payout) {

                        return (
                            payout.status ===
                            "Pending"

                            ||

                            payout.status ===
                            "Processing"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payout
                    ) {

                        return (
                            total
                            +
                            Number(
                                payout.netAmount || 0
                            )
                        );

                    },
                    0
                );


        const paid =
            payouts
                .filter(
                    function (payout) {

                        return (
                            payout.status ===
                            "Paid"
                        );

                    }
                )
                .reduce(
                    function (
                        total,
                        payout
                    ) {

                        return (
                            total
                            +
                            Number(
                                payout.netAmount || 0
                            )
                        );

                    },
                    0
                );


        const uniqueProviders =
            new Set(
                payouts
                    .filter(
                        function (payout) {

                            return (
                                payout.status ===
                                "Paid"
                            );

                        }
                    )
                    .map(
                        function (payout) {

                            return payout.providerId;

                        }
                    )
            );


        document.getElementById(
            "pendingAmount"
        ).textContent =
            formatMoney(
                pending
            );


        document.getElementById(
            "paidAmount"
        ).textContent =
            formatMoney(
                paid
            );


        document.getElementById(
            "providersPaid"
        ).textContent =
            uniqueProviders.size;

    }


    function formatMoney(value) {

        return `JOD ${Number(
            value || 0
        ).toFixed(2)}`;

    }


    function formatDate(value) {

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


    function normalize(value) {

        return String(
            value || ""
        )
            .toLowerCase()
            .replaceAll(
                " ",
                "-"
            );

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


    providerSelect.addEventListener(
        "change",
        calculateProviderPayout
    );


    payoutSearch.addEventListener(
        "input",
        filterPayouts
    );


    statusFilter.addEventListener(
        "change",
        filterPayouts
    );


    methodFilter.addEventListener(
        "change",
        filterPayouts
    );


    sortFilter.addEventListener(
        "change",
        filterPayouts
    );


    document.getElementById(
        "createPayoutBtn"
    ).addEventListener(
        "click",
        openPayoutModal
    );


    document.getElementById(
        "closePayoutModal"
    ).addEventListener(
        "click",
        closePayoutModal
    );


    document.getElementById(
        "closeDetailsModal"
    ).addEventListener(
        "click",
        closeDetailsModal
    );


    document.getElementById(
        "savePayoutBtn"
    ).addEventListener(
        "click",
        createPayout
    );


    payoutModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                payoutModal
            ) {

                closePayoutModal();

            }

        }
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

    loadProviders();

    updateStatistics();

    filterPayouts();

});