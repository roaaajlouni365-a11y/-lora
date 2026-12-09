document.addEventListener(
    "DOMContentLoaded",
    function () {

        const helpSearch =
            document.getElementById(
                "helpSearch"
            );


        const faqItems =
            Array.from(
                document.querySelectorAll(
                    ".faq-item"
                )
            );


        const noResults =
            document.getElementById(
                "noResults"
            );


        const faqSummary =
            document.getElementById(
                "faqSummary"
            );


        // =========================
        // ACCORDION
        // =========================

        faqItems.forEach(
            function (item) {

                const question =
                    item.querySelector(
                        ".faq-question"
                    );


                const toggle =
                    item.querySelector(
                        ".faq-toggle"
                    );


                question.addEventListener(
                    "click",
                    function () {

                        const isOpen =
                            item.classList.contains(
                                "open"
                            );


                        /*
                            Keep one FAQ open at a time.
                        */

                        faqItems.forEach(
                            function (otherItem) {

                                otherItem.classList.remove(
                                    "open"
                                );


                                const otherToggle =
                                    otherItem.querySelector(
                                        ".faq-toggle"
                                    );


                                if (otherToggle) {

                                    otherToggle.textContent =
                                        "+";

                                }

                            }
                        );


                        if (!isOpen) {

                            item.classList.add(
                                "open"
                            );


                            toggle.textContent =
                                "−";

                        }

                    }
                );

            }
        );


        // =========================
        // SEARCH
        // =========================

        helpSearch.addEventListener(
            "input",
            function () {

                const query =
                    helpSearch.value
                        .trim()
                        .toLowerCase();


                let visibleCount =
                    0;


                faqItems.forEach(
                    function (item) {

                        const searchable =
                            (
                                item.dataset.search ||
                                ""
                            ) +
                            " " +
                            item.textContent;


                        const matches =
                            !query ||
                            searchable
                                .toLowerCase()
                                .includes(
                                    query
                                );


                        item.style.display =
                            matches
                                ? "block"
                                : "none";


                        if (matches) {

                            visibleCount++;

                        }

                    }
                );


                noResults.style.display =
                    visibleCount === 0
                        ? "block"
                        : "none";


                if (!query) {

                    faqSummary.textContent =
                        "Browse common Event Box questions.";

                } else {

                    faqSummary.textContent =
                        visibleCount === 1
                            ? "1 help topic found"
                            : visibleCount +
                              " help topics found";

                }

            }
        );

    }
);