document.addEventListener("DOMContentLoaded", function () {

    const defaultContent = {
        hero: {
            visible: true,

            title: "Make Every Occasion Unforgettable",

            subtitle:
                "Discover gifts, services, venues and experiences for every special moment.",

            buttonText: "Explore Event Box",

            buttonLink: "customer-search-results.html"
        },

        homepageSections: [
            {
                id: 26001,

                name: "Featured Gifts",

                heading: "Gifts They Will Love",

                description:
                    "Discover curated gift ideas for birthdays, anniversaries and celebrations.",

                visible: true
            },

            {
                id: 26002,

                name: "Popular Services",

                heading: "Services for Every Event",

                description:
                    "Find photographers, decorators and event professionals.",

                visible: true
            },

            {
                id: 26003,

                name: "How It Works",

                heading: "Plan Your Event in Simple Steps",

                description:
                    "Browse, choose and book everything you need from one platform.",

                visible: true
            }
        ],

        about: {
            title: "About Event Box",

            intro:
                "Event Box brings gifts, services and event solutions together in one place to make every occasion easier to plan.",

            missionTitle: "Our Mission",

            missionText:
                "To help customers celebrate meaningful moments by connecting them with trusted products and service providers.",

            visionTitle: "Our Vision",

            visionText:
                "To become the preferred digital destination for planning and celebrating special occasions."
        },

        faq: [
            {
                id: 27001,

                question:
                    "What is Event Box?",

                answer:
                    "Event Box is a platform that helps customers find gifts, event services, providers and occasion solutions in one place.",

                published: true
            },

            {
                id: 27002,

                question:
                    "Can I book services through Event Box?",

                answer:
                    "Yes. Customers can browse available services and create bookings directly through the platform.",

                published: true
            },

            {
                id: 27003,

                question:
                    "Does Event Box support occasion reminders?",

                answer:
                    "Yes. Customers can save important dates and receive reminders before upcoming occasions.",

                published: true
            }
        ],

        policies: {
            terms:
                "By using Event Box, users agree to provide accurate information and use the platform responsibly. Product and service availability may vary by provider.",

            privacy:
                "Event Box uses customer information to provide platform services, process orders and bookings, and improve the user experience.",

            refund:
                "Refund eligibility depends on the order, booking status and provider policy. Approved refunds are processed according to the original payment method."
        },

        updatedAt:
            new Date().toISOString()
    };


    function getContent() {

        const stored =
            localStorage.getItem(
                "adminContent"
            );


        if (!stored) {

            localStorage.setItem(
                "adminContent",
                JSON.stringify(
                    defaultContent
                )
            );


            return JSON.parse(
                JSON.stringify(
                    defaultContent
                )
            );

        }


        try {

            return {
                ...defaultContent,
                ...JSON.parse(stored)
            };

        } catch (error) {

            return JSON.parse(
                JSON.stringify(
                    defaultContent
                )
            );

        }

    }


    let content =
        getContent();


    let editingSectionId =
        null;


    let editingFaqId =
        null;


    function saveContent() {

        content.updatedAt =
            new Date()
                .toISOString();


        localStorage.setItem(
            "adminContent",
            JSON.stringify(
                content
            )
        );

    }


    /* TABS */

    document
        .querySelectorAll(
            ".tab-btn"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        document
                            .querySelectorAll(
                                ".tab-btn"
                            )
                            .forEach(
                                function (item) {

                                    item.classList.remove(
                                        "active"
                                    );

                                }
                            );


                        document
                            .querySelectorAll(
                                ".tab-content"
                            )
                            .forEach(
                                function (item) {

                                    item.classList.remove(
                                        "active"
                                    );

                                }
                            );


                        this.classList.add(
                            "active"
                        );


                        document.getElementById(
                            `${this.dataset.tab}Tab`
                        ).classList.add(
                            "active"
                        );

                    }
                );

            }
        );


    /* HERO */

    function loadHero() {

        document.getElementById(
            "heroVisible"
        ).checked =
            content.hero.visible;


        document.getElementById(
            "heroTitle"
        ).value =
            content.hero.title || "";


        document.getElementById(
            "heroSubtitle"
        ).value =
            content.hero.subtitle || "";


        document.getElementById(
            "heroButtonText"
        ).value =
            content.hero.buttonText || "";


        document.getElementById(
            "heroButtonLink"
        ).value =
            content.hero.buttonLink || "";


        updateHeroPreview();

    }


    function updateHeroPreview() {

        document.getElementById(
            "heroPreviewTitle"
        ).textContent =
            document.getElementById(
                "heroTitle"
            ).value.trim()
            ||
            "Hero title";


        document.getElementById(
            "heroPreviewSubtitle"
        ).textContent =
            document.getElementById(
                "heroSubtitle"
            ).value.trim()
            ||
            "Hero subtitle";


        document.getElementById(
            "heroPreviewButton"
        ).textContent =
            document.getElementById(
                "heroButtonText"
            ).value.trim()
            ||
            "Explore";

    }


    function saveHero() {

        content.hero = {
            visible:
                document.getElementById(
                    "heroVisible"
                ).checked,

            title:
                document.getElementById(
                    "heroTitle"
                ).value.trim(),

            subtitle:
                document.getElementById(
                    "heroSubtitle"
                ).value.trim(),

            buttonText:
                document.getElementById(
                    "heroButtonText"
                ).value.trim(),

            buttonLink:
                document.getElementById(
                    "heroButtonLink"
                ).value.trim()
        };


        saveContent();

        updateHeroPreview();

        updateStatistics();


        showToast(
            "Hero content saved successfully."
        );

    }


    /* HOMEPAGE SECTIONS */

    function renderSections() {

        const list =
            document.getElementById(
                "homepageSectionsList"
            );


        list.innerHTML =
            "";


        content.homepageSections.forEach(
            function (section) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "section-item";


                item.innerHTML = `

                    <div>

                        <h4>
                            ${escapeHtml(
                                section.heading
                            )}
                        </h4>

                        <p>
                            ${escapeHtml(
                                section.description
                            )}
                        </p>

                        <div class="section-meta">

                            <span>
                                ${escapeHtml(
                                    section.name
                                )}
                            </span>

                            <span
                                class="visibility-badge ${
                                    section.visible
                                        ? "visibility-visible"
                                        : "visibility-hidden"
                                }"
                            >
                                ${
                                    section.visible
                                        ? "Visible"
                                        : "Hidden"
                                }
                            </span>

                        </div>

                    </div>


                    <div class="section-actions">

                        <button
                            type="button"
                            class="action-btn toggle-section-btn"
                            data-id="${section.id}"
                            title="Toggle Visibility"
                        >
                            <i class="fa-solid ${
                                section.visible
                                    ? "fa-eye-slash"
                                    : "fa-eye"
                            }"></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn edit-section-btn"
                            data-id="${section.id}"
                            title="Edit Section"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>


                        <button
                            type="button"
                            class="action-btn delete-btn delete-section-btn"
                            data-id="${section.id}"
                            title="Delete Section"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                `;


                list.appendChild(
                    item
                );

            }
        );


        document
            .querySelectorAll(
                ".edit-section-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openSectionModal(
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
                ".toggle-section-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            toggleSection(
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
                ".delete-section-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            deleteSection(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openSectionModal(id = null) {

        editingSectionId =
            id;


        clearSectionError();


        if (
            id ===
            null
        ) {

            document.getElementById(
                "sectionModalTitle"
            ).textContent =
                "Add Homepage Section";


            document.getElementById(
                "sectionName"
            ).value =
                "";


            document.getElementById(
                "sectionHeading"
            ).value =
                "";


            document.getElementById(
                "sectionDescription"
            ).value =
                "";


            document.getElementById(
                "sectionVisible"
            ).checked =
                true;

        } else {

            const section =
                content.homepageSections.find(
                    function (item) {

                        return (
                            Number(item.id) ===
                            Number(id)
                        );

                    }
                );


            if (!section) {

                return;

            }


            document.getElementById(
                "sectionModalTitle"
            ).textContent =
                "Edit Homepage Section";


            document.getElementById(
                "sectionName"
            ).value =
                section.name || "";


            document.getElementById(
                "sectionHeading"
            ).value =
                section.heading || "";


            document.getElementById(
                "sectionDescription"
            ).value =
                section.description || "";


            document.getElementById(
                "sectionVisible"
            ).checked =
                Boolean(
                    section.visible
                );

        }


        document.getElementById(
            "sectionModal"
        ).classList.add(
            "show"
        );

    }


    function closeSectionModal() {

        editingSectionId =
            null;


        document.getElementById(
            "sectionModal"
        ).classList.remove(
            "show"
        );

    }


    function saveSection() {

        const name =
            document.getElementById(
                "sectionName"
            ).value.trim();


        const heading =
            document.getElementById(
                "sectionHeading"
            ).value.trim();


        const description =
            document.getElementById(
                "sectionDescription"
            ).value.trim();


        if (
            !name
            ||
            !heading
        ) {

            showSectionError(
                "Please enter the section name and heading."
            );


            return;

        }


        if (
            editingSectionId ===
            null
        ) {

            content.homepageSections.push(
                {
                    id:
                        generateId(
                            content.homepageSections,
                            26000
                        ),

                    name,

                    heading,

                    description,

                    visible:
                        document.getElementById(
                            "sectionVisible"
                        ).checked
                }
            );

        } else {

            const index =
                content.homepageSections.findIndex(
                    function (item) {

                        return (
                            Number(item.id) ===
                            Number(editingSectionId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            content.homepageSections[index] = {
                ...content.homepageSections[index],

                name,

                heading,

                description,

                visible:
                    document.getElementById(
                        "sectionVisible"
                    ).checked
            };

        }


        saveContent();

        closeSectionModal();

        renderSections();

        updateStatistics();


        showToast(
            "Homepage section saved successfully."
        );

    }


    function toggleSection(id) {

        const section =
            content.homepageSections.find(
                function (item) {

                    return (
                        Number(item.id) ===
                        Number(id)
                    );

                }
            );


        if (!section) {

            return;

        }


        section.visible =
            !section.visible;


        saveContent();

        renderSections();

        updateStatistics();

    }


    function deleteSection(id) {

        if (
            !confirm(
                "Delete this homepage section?"
            )
        ) {

            return;

        }


        content.homepageSections =
            content.homepageSections.filter(
                function (item) {

                    return (
                        Number(item.id) !==
                        Number(id)
                    );

                }
            );


        saveContent();

        renderSections();

        updateStatistics();


        showToast(
            "Homepage section deleted."
        );

    }


    /* ABOUT */

    function loadAbout() {

        document.getElementById(
            "aboutTitle"
        ).value =
            content.about.title || "";


        document.getElementById(
            "aboutIntro"
        ).value =
            content.about.intro || "";


        document.getElementById(
            "missionTitle"
        ).value =
            content.about.missionTitle || "";


        document.getElementById(
            "missionText"
        ).value =
            content.about.missionText || "";


        document.getElementById(
            "visionTitle"
        ).value =
            content.about.visionTitle || "";


        document.getElementById(
            "visionText"
        ).value =
            content.about.visionText || "";

    }


    function saveAbout() {

        content.about = {
            title:
                document.getElementById(
                    "aboutTitle"
                ).value.trim(),

            intro:
                document.getElementById(
                    "aboutIntro"
                ).value.trim(),

            missionTitle:
                document.getElementById(
                    "missionTitle"
                ).value.trim(),

            missionText:
                document.getElementById(
                    "missionText"
                ).value.trim(),

            visionTitle:
                document.getElementById(
                    "visionTitle"
                ).value.trim(),

            visionText:
                document.getElementById(
                    "visionText"
                ).value.trim()
        };


        saveContent();


        showToast(
            "About content saved successfully."
        );

    }


    /* FAQ */

    function renderFaq() {

        const list =
            document.getElementById(
                "faqList"
            );


        list.innerHTML =
            "";


        content.faq.forEach(
            function (faq) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "faq-item";


                item.innerHTML = `

                    <div class="faq-top">

                        <div>

                            <h3>
                                ${escapeHtml(
                                    faq.question
                                )}
                            </h3>

                            <p>
                                ${escapeHtml(
                                    faq.answer
                                )}
                            </p>

                            <span
                                class="visibility-badge ${
                                    faq.published
                                        ? "visibility-visible"
                                        : "visibility-hidden"
                                }"
                            >
                                ${
                                    faq.published
                                        ? "Published"
                                        : "Hidden"
                                }
                            </span>

                        </div>


                        <div class="faq-actions">

                            <button
                                type="button"
                                class="action-btn edit-faq-btn"
                                data-id="${faq.id}"
                            >
                                <i class="fa-solid fa-pen"></i>
                            </button>


                            <button
                                type="button"
                                class="action-btn delete-btn delete-faq-btn"
                                data-id="${faq.id}"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>

                        </div>

                    </div>

                `;


                list.appendChild(
                    item
                );

            }
        );


        document
            .querySelectorAll(
                ".edit-faq-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            openFaqModal(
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
                ".delete-faq-btn"
            )
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            deleteFaq(
                                Number(
                                    this.dataset.id
                                )
                            );

                        }
                    );

                }
            );

    }


    function openFaqModal(id = null) {

        editingFaqId =
            id;


        clearFaqError();


        if (
            id ===
            null
        ) {

            document.getElementById(
                "faqModalTitle"
            ).textContent =
                "Add FAQ";


            document.getElementById(
                "faqQuestion"
            ).value =
                "";


            document.getElementById(
                "faqAnswer"
            ).value =
                "";


            document.getElementById(
                "faqPublished"
            ).checked =
                true;

        } else {

            const faq =
                content.faq.find(
                    function (item) {

                        return (
                            Number(item.id) ===
                            Number(id)
                        );

                    }
                );


            if (!faq) {

                return;

            }


            document.getElementById(
                "faqModalTitle"
            ).textContent =
                "Edit FAQ";


            document.getElementById(
                "faqQuestion"
            ).value =
                faq.question || "";


            document.getElementById(
                "faqAnswer"
            ).value =
                faq.answer || "";


            document.getElementById(
                "faqPublished"
            ).checked =
                Boolean(
                    faq.published
                );

        }


        document.getElementById(
            "faqModal"
        ).classList.add(
            "show"
        );

    }


    function closeFaqModal() {

        editingFaqId =
            null;


        document.getElementById(
            "faqModal"
        ).classList.remove(
            "show"
        );

    }


    function saveFaq() {

        const question =
            document.getElementById(
                "faqQuestion"
            ).value.trim();


        const answer =
            document.getElementById(
                "faqAnswer"
            ).value.trim();


        if (
            !question
            ||
            !answer
        ) {

            showFaqError(
                "Please enter both the question and answer."
            );


            return;

        }


        if (
            editingFaqId ===
            null
        ) {

            content.faq.push(
                {
                    id:
                        generateId(
                            content.faq,
                            27000
                        ),

                    question,

                    answer,

                    published:
                        document.getElementById(
                            "faqPublished"
                        ).checked
                }
            );

        } else {

            const index =
                content.faq.findIndex(
                    function (item) {

                        return (
                            Number(item.id) ===
                            Number(editingFaqId)
                        );

                    }
                );


            if (
                index === -1
            ) {

                return;

            }


            content.faq[index] = {
                ...content.faq[index],

                question,

                answer,

                published:
                    document.getElementById(
                        "faqPublished"
                    ).checked
            };

        }


        saveContent();

        closeFaqModal();

        renderFaq();

        updateStatistics();


        showToast(
            "FAQ saved successfully."
        );

    }


    function deleteFaq(id) {

        if (
            !confirm(
                "Delete this FAQ item?"
            )
        ) {

            return;

        }


        content.faq =
            content.faq.filter(
                function (item) {

                    return (
                        Number(item.id) !==
                        Number(id)
                    );

                }
            );


        saveContent();

        renderFaq();

        updateStatistics();


        showToast(
            "FAQ deleted."
        );

    }


    /* POLICIES */

    function loadPolicies() {

        document.getElementById(
            "termsContent"
        ).value =
            content.policies.terms || "";


        document.getElementById(
            "privacyContent"
        ).value =
            content.policies.privacy || "";


        document.getElementById(
            "refundContent"
        ).value =
            content.policies.refund || "";

    }


    function savePolicies() {

        content.policies = {
            terms:
                document.getElementById(
                    "termsContent"
                ).value.trim(),

            privacy:
                document.getElementById(
                    "privacyContent"
                ).value.trim(),

            refund:
                document.getElementById(
                    "refundContent"
                ).value.trim()
        };


        saveContent();


        showToast(
            "Policies saved successfully."
        );

    }


    /* STATISTICS */

    function updateStatistics() {

        const sections =
            [
                {
                    visible:
                        content.hero.visible
                },

                ...content.homepageSections
            ];


        document.getElementById(
            "totalSections"
        ).textContent =
            sections.length;


        document.getElementById(
            "publishedSections"
        ).textContent =
            sections.filter(
                function (section) {

                    return section.visible;

                }
            ).length;


        document.getElementById(
            "hiddenSections"
        ).textContent =
            sections.filter(
                function (section) {

                    return !section.visible;

                }
            ).length;


        document.getElementById(
            "faqCount"
        ).textContent =
            content.faq.length;

    }


    function generateId(
        collection,
        base
    ) {

        if (
            collection.length ===
            0
        ) {

            return base + 1;

        }


        return (
            Math.max(
                ...collection.map(
                    function (item) {

                        return Number(
                            item.id || 0
                        );

                    }
                ),
                base
            )
            +
            1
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


    function showSectionError(message) {

        const error =
            document.getElementById(
                "sectionFormError"
            );


        error.textContent =
            message;


        error.classList.add(
            "show"
        );

    }


    function clearSectionError() {

        document.getElementById(
            "sectionFormError"
        ).classList.remove(
            "show"
        );

    }


    function showFaqError(message) {

        const error =
            document.getElementById(
                "faqFormError"
            );


        error.textContent =
            message;


        error.classList.add(
            "show"
        );

    }


    function clearFaqError() {

        document.getElementById(
            "faqFormError"
        ).classList.remove(
            "show"
        );

    }


    function showToast(message) {

        const toast =
            document.getElementById(
                "toast"
            );


        document.getElementById(
            "toastMessage"
        ).textContent =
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


    function getLocalArray(key) {

        try {

            return JSON.parse(
                localStorage.getItem(
                    key
                ) || "[]"
            );

        } catch {

            return [];

        }

    }


    function updateNotificationBadge() {

        const notifications =
            getLocalArray(
                "adminNotifications"
            );


        document.getElementById(
            "headerUnreadCount"
        ).textContent =
            notifications.filter(
                function (item) {

                    return !item.isRead;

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

        } catch {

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


    document.getElementById(
        "heroTitle"
    ).addEventListener(
        "input",
        updateHeroPreview
    );


    document.getElementById(
        "heroSubtitle"
    ).addEventListener(
        "input",
        updateHeroPreview
    );


    document.getElementById(
        "heroButtonText"
    ).addEventListener(
        "input",
        updateHeroPreview
    );


    document.getElementById(
        "saveHeroBtn"
    ).addEventListener(
        "click",
        saveHero
    );


    document.getElementById(
        "addSectionBtn"
    ).addEventListener(
        "click",
        function () {

            openSectionModal();

        }
    );


    document.getElementById(
        "closeSectionModal"
    ).addEventListener(
        "click",
        closeSectionModal
    );


    document.getElementById(
        "saveSectionBtn"
    ).addEventListener(
        "click",
        saveSection
    );


    document.getElementById(
        "saveAboutBtn"
    ).addEventListener(
        "click",
        saveAbout
    );


    document.getElementById(
        "addFaqBtn"
    ).addEventListener(
        "click",
        function () {

            openFaqModal();

        }
    );


    document.getElementById(
        "closeFaqModal"
    ).addEventListener(
        "click",
        closeFaqModal
    );


    document.getElementById(
        "saveFaqBtn"
    ).addEventListener(
        "click",
        saveFaq
    );


    document.getElementById(
        "savePoliciesBtn"
    ).addEventListener(
        "click",
        savePolicies
    );


    document.getElementById(
        "sectionModal"
    ).addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                this
            ) {

                closeSectionModal();

            }

        }
    );


    document.getElementById(
        "faqModal"
    ).addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                this
            ) {

                closeFaqModal();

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


    loadHero();

    loadAbout();

    loadPolicies();

    renderSections();

    renderFaq();

    updateStatistics();

    updateNotificationBadge();

    loadAdminInfo();

});