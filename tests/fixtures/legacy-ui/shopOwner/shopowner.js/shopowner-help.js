document.addEventListener("DOMContentLoaded", function () {

    const helpSearch =
        document.getElementById("helpSearch");

    const clearSearchBtn =
        document.getElementById("clearSearchBtn");

    const categoryCards =
        document.querySelectorAll(
            ".category-card"
        );

    const faqItems =
        document.querySelectorAll(
            ".faq-item"
        );

    const noResults =
        document.getElementById("noResults");


    function normalizeText(value) {

        return String(value || "")
            .toLowerCase()
            .trim();

    }


    function closeAllFaqs() {

        faqItems.forEach(
            function (item) {

                item.classList.remove(
                    "open"
                );


                const answer =
                    item.querySelector(
                        ".faq-answer"
                    );


                answer.style.maxHeight =
                    null;

            }
        );

    }


    function toggleFaq(item) {

        const isOpen =
            item.classList.contains(
                "open"
            );


        closeAllFaqs();


        if (isOpen) {
            return;
        }


        item.classList.add(
            "open"
        );


        const answer =
            item.querySelector(
                ".faq-answer"
            );


        answer.style.maxHeight =
            `${answer.scrollHeight}px`;

    }


    document
        .querySelectorAll(
            ".faq-question"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        toggleFaq(
                            this.closest(
                                ".faq-item"
                            )
                        );

                    }
                );

            }
        );


    function filterHelp() {

        const query =
            normalizeText(
                helpSearch.value
            );


        clearSearchBtn.classList.toggle(
            "show",
            query.length > 0
        );


        let visibleCount =
            0;


        categoryCards.forEach(
            function (card) {

                const searchable =
                    normalizeText(
                        card.dataset.search
                        +
                        " "
                        +
                        card.textContent
                    );


                const matches =
                    !query
                    ||
                    searchable.includes(
                        query
                    );


                card.classList.toggle(
                    "hidden",
                    !matches
                );


                if (matches) {
                    visibleCount++;
                }

            }
        );


        faqItems.forEach(
            function (item) {

                const searchable =
                    normalizeText(
                        item.dataset.search
                        +
                        " "
                        +
                        item.textContent
                    );


                const matches =
                    !query
                    ||
                    searchable.includes(
                        query
                    );


                item.classList.toggle(
                    "hidden",
                    !matches
                );


                if (!matches) {

                    item.classList.remove(
                        "open"
                    );


                    item.querySelector(
                        ".faq-answer"
                    ).style.maxHeight =
                        null;

                } else {

                    visibleCount++;

                }

            }
        );


        noResults.classList.toggle(
            "show",
            visibleCount === 0
        );

    }


    helpSearch.addEventListener(
        "input",
        filterHelp
    );


    clearSearchBtn.addEventListener(
        "click",
        function () {

            helpSearch.value =
                "";


            filterHelp();


            helpSearch.focus();

        }
    );


    function loadOwnerInfo() {

        const stored =
            EventBoxAuth.sessionData.getItem(
                "currentUser"
            );


        if (!stored) {
            return;
        }


        try {

            const currentUser =
                JSON.parse(stored);


            document.getElementById(
                "ownerName"
            ).textContent =
                currentUser.name
                ||
                currentUser.businessName
                ||
                "Shop Owner";

        } catch (error) {

            console.log(
                "Could not load current user."
            );

        }

    }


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
                    "shopowner-login.html";

            }
        );


    loadOwnerInfo();

});