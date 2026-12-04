document.addEventListener(
    "DOMContentLoaded",
    function () {

        const currentShopOwner =
            JSON.parse(
                EventBoxAuth.sessionData.getItem(
                    "currentShopOwner"
                )
            );


        if (!currentShopOwner) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        const reviewsList =
            document.getElementById(
                "reviewsList"
            );


        const emptyState =
            document.getElementById(
                "emptyState"
            );


        const reviewSearch =
            document.getElementById(
                "reviewSearch"
            );


        const typeFilter =
            document.getElementById(
                "typeFilter"
            );


        const ratingFilter =
            document.getElementById(
                "ratingFilter"
            );


        const replyModal =
            document.getElementById(
                "replyModal"
            );


        let selectedReviewId =
            null;


        // =========================
        // STORAGE
        // =========================

        function getReviews() {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            "reviews"
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        function saveReviews(
            reviews
        ) {

            localStorage.setItem(
                "reviews",
                JSON.stringify(
                    reviews
                )
            );

        }


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        function getOwnerName() {

            return (
                currentShopOwner.businessName ||
                currentShopOwner.shopName ||
                currentShopOwner.name ||
                "Provider"
            );

        }


        // =========================
        // OWNERSHIP
        // =========================

        function belongsToOwner(
            review
        ) {

            const reviewProviderId =
                review.providerId ??
                review.shopOwnerId ??
                review.provider?.id;


            if (
                reviewProviderId != null
            ) {

                return (
                    String(
                        reviewProviderId
                    ) ===
                    String(
                        getOwnerId()
                    )
                );

            }


            /*
                Prototype compatibility
                if only provider name was saved.
            */

            if (
                review.providerName
            ) {

                return (
                    String(
                        review.providerName
                    ).toLowerCase() ===
                    String(
                        getOwnerName()
                    ).toLowerCase()
                );

            }


            return false;

        }


        // =========================
        // HELPERS
        // =========================

        function formatDate(
            value
        ) {

            if (!value) {
                return "—";
            }


            const date =
                new Date(value);


            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {

                return "—";

            }


            return date.toLocaleDateString(
                "en-GB",
                {
                    day:
                        "2-digit",

                    month:
                        "short",

                    year:
                        "numeric"
                }
            );

        }


        function getReviewType(
            review
        ) {

            return (
                review.type ||
                "Provider"
            );

        }


        function getTargetName(
            review
        ) {

            return (
                review.targetName ||
                review.productName ||
                review.serviceName ||
                review.providerName ||
                "Event Box"
            );

        }


        function getCustomerName(
            review
        ) {

            return (
                review.customerName ||
                review.userName ||
                "Event Box Customer"
            );

        }


        // =========================
        // STATS
        // =========================

        function updateStats(
            reviews
        ) {

            const total =
                reviews.length;


            const average =
                total > 0
                    ? reviews.reduce(
                        (
                            sum,
                            review
                        ) =>
                            sum +
                            (
                                Number(
                                    review.rating
                                ) || 0
                            ),
                        0
                    ) / total
                    : null;


            const fiveStar =
                reviews.filter(
                    review =>
                        Number(
                            review.rating
                        ) === 5
                ).length;


            const awaitingReply =
                reviews.filter(
                    review =>
                        !review.providerReply
                ).length;


            document.getElementById(
                "totalReviews"
            ).textContent =
                total;


            document.getElementById(
                "averageRating"
            ).textContent =
                average === null
                    ? "—"
                    : average.toFixed(1) +
                      " / 5";


            document.getElementById(
                "fiveStarReviews"
            ).textContent =
                fiveStar;


            document.getElementById(
                "awaitingReply"
            ).textContent =
                awaitingReply;

        }


        // =========================
        // RENDER
        // =========================

        function renderReviews() {

            const allReviews =
                getReviews()
                    .filter(
                        belongsToOwner
                    )
                    .filter(review => !review.isDemo && ["Published", "Approved"].includes(String(review.status || "Published")));


            updateStats(
                allReviews
            );


            const query =
                reviewSearch.value
                    .trim()
                    .toLowerCase();


            const type =
                typeFilter.value;


            const rating =
                ratingFilter.value;


            const filtered =
                allReviews
                    .filter(
                        function (review) {

                            const searchable =
                                [
                                    getCustomerName(
                                        review
                                    ),
                                    getTargetName(
                                        review
                                    ),
                                    review.title,
                                    review.comment
                                ]
                                    .filter(Boolean)
                                    .join(" ")
                                    .toLowerCase();


                            const matchesSearch =
                                !query ||
                                searchable.includes(
                                    query
                                );


                            const matchesType =
                                type === "all" ||
                                getReviewType(
                                    review
                                ) ===
                                    type;


                            const matchesRating =
                                rating === "all" ||
                                Number(
                                    review.rating
                                ) ===
                                    Number(
                                        rating
                                    );


                            return (
                                matchesSearch &&
                                matchesType &&
                                matchesRating
                            );

                        }
                    )
                    .sort(
                        (
                            a,
                            b
                        ) =>
                            new Date(
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.createdAt ||
                                0
                            )
                    );


            rvRenderSummary(allReviews);
            const periodDays = { week: 7, month: 30, year: 365 }[document.getElementById("periodFilter").value];
            const visible = periodDays
                ? filtered.filter(function (review) { const t = Date.parse(review.createdAt || ""); return !Number.isNaN(t) && Date.now() - t <= periodDays * 86400000; })
                : filtered;
            reviewsList.innerHTML = "";
            if (visible.length === 0) {
                reviewsList.style.display = "none";
                emptyState.style.display = "block";
                rvPager.hidden = true;
                return;
            }
            reviewsList.style.display = "grid";
            emptyState.style.display = "none";
            const pages = Math.max(1, Math.ceil(visible.length / rvPageSize));
            if (rvPage > pages) rvPage = pages;
            visible.slice((rvPage - 1) * rvPageSize, rvPage * rvPageSize).forEach(function (review) {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
                const row = document.createElement("article");
                row.className = "review-card rv-row";
                const avatar = document.createElement("span");
                avatar.className = "rv-avatar";
                avatar.textContent = getCustomerName(review).split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return Array.from(w)[0]; }).join("").toUpperCase() || "C";
                const who = document.createElement("div");
                who.className = "rv-who";
                const name = document.createElement("h3");
                name.textContent = getCustomerName(review);
                const target = document.createElement("span");
                target.textContent = getTargetName(review);
                who.append(name, target);
                const body = document.createElement("div");
                body.className = "rv-body";
                const stars = document.createElement("div");
                stars.className = "rv-stars";
                stars.setAttribute("aria-label", rating + " out of 5");
                for (let i = 1; i <= 5; i++) {
                    const star = document.createElement("i");
                    star.className = "fa-solid fa-star" + (i <= rating ? " is-on" : "");
                    star.setAttribute("aria-hidden", "true");
                    stars.appendChild(star);
                }
                const score = document.createElement("strong");
                score.textContent = rating.toFixed(1);
                stars.appendChild(score);
                const text = document.createElement("p");
                text.textContent = review.comment || review.message || "No written review.";
                body.append(stars, text);
                if (review.providerReply) {
                    const reply = document.createElement("p");
                    reply.className = "rv-reply";
                    reply.innerHTML = '<i class="fa-solid fa-reply" aria-hidden="true"></i> ';
                    reply.appendChild(document.createTextNode(review.providerReply));
                    body.appendChild(reply);
                }
                const date = document.createElement("span");
                date.className = "rv-date";
                date.textContent = formatDate(review.createdAt);
                const type = document.createElement("span");
                type.className = "rv-type rv-type-" + getReviewType(review).toLowerCase();
                type.textContent = getReviewType(review);
                const replyBtn = document.createElement("button");
                replyBtn.type = "button";
                replyBtn.className = "reply-btn rv-reply-btn";
                replyBtn.dataset.reply = review.id;
                replyBtn.innerHTML = '<i class="fa-solid fa-reply" aria-hidden="true"></i> ' + (review.providerReply ? "Edit Reply" : "Reply");
                row.append(avatar, who, body, date, type, replyBtn);
                reviewsList.appendChild(row);
            });
            rvRenderPager(visible.length, pages);
        }

        let rvPage = 1;
        let rvPageSize = 10;
        const rvPager = document.createElement("div");
        rvPager.className = "rv-pager";
        emptyState.after(rvPager);
        function rvRenderPager(total, pages) {
            rvPager.replaceChildren();
            rvPager.hidden = false;
            const summary = document.createElement("p");
            summary.textContent = "Showing " + ((rvPage - 1) * rvPageSize + 1) + "–" + Math.min(rvPage * rvPageSize, total) + " of " + total + " reviews";
            const nav = document.createElement("div");
            nav.className = "rv-pager-nav";
            const add = function (label, target, icon, current) {
                const button = document.createElement("button");
                button.type = "button";
                button.disabled = !current && (target < 1 || target > pages || target === rvPage);
                if (current) { button.className = "is-current"; button.setAttribute("aria-current", "page"); }
                if (icon) { button.innerHTML = '<i class="fa-solid ' + icon + '" aria-hidden="true"></i>'; button.setAttribute("aria-label", label); }
                else button.textContent = label;
                button.addEventListener("click", function () { rvPage = target; renderReviews(); });
                nav.appendChild(button);
            };
            add("Previous page", rvPage - 1, "fa-angle-left");
            for (let n = 1; n <= pages; n++) add(String(n), n, null, n === rvPage);
            add("Next page", rvPage + 1, "fa-angle-right");
            const size = document.createElement("label");
            size.className = "rv-pager-size";
            size.append("Items per page: ");
            const select = document.createElement("select");
            [5, 10, 20].forEach(function (n) { select.add(new Option(String(n), String(n), false, n === rvPageSize)); });
            select.addEventListener("change", function () { rvPageSize = Number(select.value); rvPage = 1; renderReviews(); });
            size.appendChild(select);
            rvPager.append(summary, nav, size);
        }
        function rvRenderSummary(reviews) {
            const total = reviews.length;
            const average = total ? reviews.reduce(function (sum, r) { return sum + (Number(r.rating) || 0); }, 0) / total : 0;
            document.getElementById("rvAverage").textContent = total ? average.toFixed(1) : "—";
            document.getElementById("rvRing").style.setProperty("--rv-pct", (total ? average / 5 * 100 : 0) + "%");
            document.getElementById("rvBasedOn").textContent = total ? "Based on " + total + " review" + (total === 1 ? "" : "s") : "No reviews yet";
            const stars = document.getElementById("rvStars");
            stars.replaceChildren();
            for (let i = 1; i <= 5; i++) {
                const star = document.createElement("i");
                star.className = "fa-solid " + (average >= i - 0.25 ? "fa-star is-on" : average >= i - 0.75 ? "fa-star-half-stroke is-on" : "fa-star");
                star.setAttribute("aria-hidden", "true");
                stars.appendChild(star);
            }
            stars.setAttribute("aria-label", total ? average.toFixed(1) + " out of 5" : "No rating");
            const bars = document.getElementById("rvDistribution");
            bars.replaceChildren();
            for (let score = 5; score >= 1; score--) {
                const count = reviews.filter(function (r) { return Math.round(Number(r.rating) || 0) === score; }).length;
                const pct = total ? Math.round(count / total * 100) : 0;
                const line = document.createElement("li");
                line.innerHTML = '<span class="rv-dist-label">' + score + ' <i class="fa-solid fa-star" aria-hidden="true"></i></span><span class="rv-dist-bar"><span style="width:' + pct + '%"></span></span><span class="rv-dist-value">' + pct + '% (' + count + ')</span>';
                bars.appendChild(line);
            }
        }
        [reviewSearch, typeFilter, ratingFilter, document.getElementById("periodFilter")].forEach(function (control) {
            control.addEventListener("input", function () { rvPage = 1; }, true);
            control.addEventListener("change", function () { rvPage = 1; }, true);
        });
        document.getElementById("periodFilter").addEventListener("change", renderReviews);


        // =========================
        // REPLY MODAL
        // =========================

        function openReplyModal(
            review
        ) {

            selectedReviewId =
                review.id;


            document.getElementById(
                "replyCustomerName"
            ).textContent =
                getCustomerName(
                    review
                );


            document.getElementById(
                "replyRating"
            ).textContent =
                (
                    Number(
                        review.rating
                    ) || 0
                ) +
                " / 5";


            document.getElementById(
                "replyReviewText"
            ).textContent =
                review.comment ||
                review.message ||
                "No written review.";


            document.getElementById(
                "providerReply"
            ).value =
                review.providerReply ||
                "";


            document.getElementById(
                "replyError"
            ).textContent =
                "";


            replyModal.classList.add(
                "show"
            );

        }


        function closeReplyModal() {

            replyModal.classList.remove(
                "show"
            );


            selectedReviewId =
                null;

        }


        reviewsList.addEventListener(
            "click",
            function (event) {

                const button =
                    event.target.closest(
                        "[data-reply]"
                    );


                if (!button) {
                    return;
                }


                const review =
                    getReviews().find(
                        item =>
                            String(
                                item.id
                            ) ===
                            String(
                                button.dataset.reply
                            ) &&
                            belongsToOwner(
                                item
                            )
                    );


                if (review) {

                    openReplyModal(
                        review
                    );

                }

            }
        );


        document.getElementById(
            "saveReplyBtn"
        ).addEventListener(
            "click",
            function () {

                const reply =
                    document.getElementById(
                        "providerReply"
                    ).value.trim();


                const error =
                    document.getElementById(
                        "replyError"
                    );


                error.textContent =
                    "";


                if (
                    reply.length < 3
                ) {

                    error.textContent =
                        "Please enter a reply.";


                    return;

                }


                const reviews =
                    getReviews();


                const index =
                    reviews.findIndex(
                        review =>
                            String(
                                review.id
                            ) ===
                            String(
                                selectedReviewId
                            ) &&
                            belongsToOwner(
                                review
                            )
                    );


                if (
                    index === -1
                ) {

                    return;

                }


                reviews[index].providerReply =
                    reply;


                reviews[index].providerReplyAt =
                    new Date()
                        .toISOString();


                reviews[index].providerReplyBy =
                    getOwnerName();


                reviews[index].updatedAt =
                    new Date()
                        .toISOString();


                saveReviews(
                    reviews
                );


                closeReplyModal();


                renderReviews();


                showToast(
                    "Reply saved."
                );

            }
        );


        document.getElementById(
            "closeReplyModal"
        ).addEventListener(
            "click",
            closeReplyModal
        );


        document.getElementById(
            "cancelReplyBtn"
        ).addEventListener(
            "click",
            closeReplyModal
        );


        replyModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    replyModal
                ) {

                    closeReplyModal();

                }

            }
        );


        // =========================
        // FILTERS
        // =========================

        reviewSearch.addEventListener(
            "input",
            renderReviews
        );


        typeFilter.addEventListener(
            "change",
            renderReviews
        );


        ratingFilter.addEventListener(
            "change",
            renderReviews
        );


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.sessionData.removeItem(
                    "currentShopOwner"
                );


                window.location.href =
                    "shopowner-login.html";

            }
        );


        // =========================
        // TOAST
        // =========================

        const toast =
            document.getElementById(
                "toast"
            );


        let toastTimer;


        function showToast(
            message
        ) {

            clearTimeout(
                toastTimer
            );


            toast.textContent =
                message;


            toast.classList.add(
                "show"
            );


            toastTimer =
                setTimeout(
                    function () {

                        toast.classList.remove(
                            "show"
                        );

                    },
                    2200
                );

        }


        // =========================
        // INITIAL
        // =========================

        window.addEventListener("storage", function (event) {
            if (!event.key || event.key === "reviews" || event.key === "adminReviews") {
                renderReviews();
            }
        });

        window.addEventListener("focus", renderReviews);

        renderReviews();

    }
);
