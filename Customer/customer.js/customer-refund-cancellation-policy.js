document.addEventListener(
    "DOMContentLoaded",
    function () {

        const links =
            Array.from(
                document.querySelectorAll(
                    ".policy-link"
                )
            );


        const sections =
            Array.from(
                document.querySelectorAll(
                    ".policy-section"
                )
            );


        // =========================
        // SIDE MENU
        // =========================

        links.forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        const targetId =
                            button.dataset.target;


                        const target =
                            document.getElementById(
                                targetId
                            );


                        if (!target) {
                            return;
                        }


                        links.forEach(
                            item =>
                                item.classList.remove(
                                    "active"
                                )
                        );


                        button.classList.add(
                            "active"
                        );


                        target.scrollIntoView(
                            {
                                behavior:
                                    "smooth",

                                block:
                                    "start"
                            }
                        );

                    }
                );

            }
        );


        // =========================
        // ACTIVE SECTION
        // =========================

        function updateActiveSection() {

            let current =
                "overview";


            sections.forEach(
                function (section) {

                    const rect =
                        section.getBoundingClientRect();


                    if (
                        rect.top <= 170
                    ) {

                        current =
                            section.id;

                    }

                }
            );


            links.forEach(
                function (button) {

                    button.classList.toggle(
                        "active",
                        button.dataset.target ===
                            current
                    );

                }
            );

        }


        window.addEventListener(
            "scroll",
            updateActiveSection
        );


        updateActiveSection();

    }
);