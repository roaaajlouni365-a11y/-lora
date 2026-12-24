document.addEventListener(
    "DOMContentLoaded",
    function () {

        let bookingChoice = null;
        let submittingBooking = false;
        const bookingPanel = document.getElementById('serviceBookingPanel');
        const bookingForm = document.getElementById('serviceBookingForm');
        const bookingDate = document.getElementById('serviceBookingDate');
        const bookingTime = document.getElementById('serviceBookingTime');
        const bookingError = document.getElementById('serviceBookingError');
        const bookingSubmit = document.getElementById('serviceBookingSubmit');
        function openServiceBooking(service) {
            if (!EventBoxAuth.requireCustomer(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop() + location.search)) return;
            const user = EventBoxAuth.current();
            submittingBooking = false;
            bookingSubmit.disabled = false;
            if (!bookingChoice || String(bookingChoice.serviceId) !== String(service.serviceId)) bookingForm.reset();
            bookingChoice = {...service, customerId:user.id};
            bookingError.textContent = '';
            document.getElementById('serviceBookingDateError').textContent = '';
            document.getElementById('serviceBookingTimeError').textContent = '';
            document.getElementById('serviceBookingSummary').textContent = service.serviceName + ' — ' + service.providerName + (service.price > 0 ? ' — ' + service.price.toFixed(2) + ' JD' : ' — Price to be agreed');
            bookingPanel.hidden = false;
            bookingPanel.scrollIntoView({block:'start',behavior:'smooth'});
        }
        document.getElementById('serviceBookingCancel').addEventListener('click', () => { bookingPanel.hidden = true; });
        bookingForm.addEventListener('submit', event => {
            event.preventDefault();
            if (submittingBooking) return;
            bookingError.textContent = '';
            document.getElementById('serviceBookingDateError').textContent = '';
            document.getElementById('serviceBookingTimeError').textContent = '';
            const user = EventBoxAuth.current();
            if (!EventBoxAuth.customerLoggedIn() || !bookingChoice || String(user?.id) !== String(bookingChoice.customerId)) { bookingError.textContent = 'Sign in and select the service again before booking.'; return; }
            const date = bookingDate.value, time = bookingTime.value;
            const start = new Date(date + 'T' + time);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(start.getTime()) || start.getFullYear() !== Number(date.slice(0,4)) || start.getMonth()+1 !== Number(date.slice(5,7)) || start.getDate() !== Number(date.slice(8,10))) {
                document.getElementById('serviceBookingDateError').textContent = 'Select a valid booking date.'; return;
            }
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { document.getElementById('serviceBookingTimeError').textContent = 'Select a valid booking time.'; return; }
            if (start.getTime() <= Date.now()) { document.getElementById('serviceBookingDateError').textContent = 'Choose a future date and time.'; return; }
            submittingBooking = true;
            bookingSubmit.disabled = true;
            let result;
            try {
                result = EventBoxAuth.createBooking({providerId:bookingChoice.providerId,providerName:bookingChoice.providerName,serviceId:bookingChoice.serviceId,serviceName:bookingChoice.serviceName,price:bookingChoice.price,startAt:start.toISOString(),bookingDate:date,bookingTime:time,notes:document.getElementById('serviceBookingNotes').value.trim(),location:document.getElementById('serviceBookingLocation').value.trim(),confirmationRequired:true});
            } catch (error) { result = {ok:false,message:'Could not save the booking. Check My Bookings before retrying.'}; }
            if (!result?.ok) { submittingBooking=false;bookingSubmit.disabled=false;bookingError.textContent=result?.message || 'Could not save the booking.';return; }
            const savedBooking = window.EventBoxCustomerRecords.bookings().find(booking => String(booking.id) === String(result.booking?.id));
            if (!savedBooking) {
                // Do not report success or unlock retry when persistence cannot be confirmed.
                bookingError.textContent = 'The booking could not be verified in My Bookings. Reload My Bookings before retrying.';
                return;
            }
            bookingPanel.hidden = true;
            alert('Booking request ' + savedBooking.id + ' saved as Pending. The provider has not confirmed it yet.');
            location.href = 'customer-account.html#bookings';
        });

        const params =
            new URLSearchParams(
                window.location.search
            );


        const requestedId =
            params.get("id");


        const providerContent =
            document.getElementById(
                "providerContent"
            );


        const providerHero =
            document.getElementById(
                "providerHero"
            );


        const notFound =
            document.getElementById(
                "notFound"
            );


        // =========================
        // STORAGE
        // =========================

        function readArray(key) {

            try {

                const data =
                    JSON.parse(
                        localStorage.getItem(
                            key
                        )
                    );


                return Array.isArray(data)
                    ? data
                    : [];

            } catch (error) {

                return [];

            }

        }


        // =========================
        // PROVIDERS
        // =========================

        function getProviders(){return EventBoxMarketplace.publicShops();}


        const provider =
            getProviders().find(
                item =>
                    String(
                        item.id
                    ) ===
                    String(
                        requestedId
                    )
            );


        if (!provider) {

            providerHero.style.display =
                "none";


            providerContent.style.display =
                "none";


            notFound.style.display =
                "block";


            return;

        }


        // =========================
        // HELPERS
        // =========================

        function initials(name) {

            return String(
                name || ""
            )
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map(
                    word =>
                        word
                            .charAt(0)
                            .toUpperCase()
                )
                .join("") ||
                "EB";

        }


        function getCategoryImage(
            category
        ) {

            switch (
                String(
                    category ||
                    ""
                ).toLowerCase()
            ) {

                case "cakes":
                    return "../../Share/cakes.png";

                case "flowers":
                    return "../../Share/flowers.png";

                case "venues":
                    return "../../Share/venues.png";

                case "photography":
                    return "../../Share/photography.png";

                case "events":
                    return "../../Share/events.png";

                default:
                    return "../../Share/gifts.png";

            }

        }


        // =========================
        // PROVIDER HEADER
        // =========================

        document.getElementById(
            "providerAvatar"
        ).textContent =
            initials(
                provider.name
            );


        document.getElementById(
            "providerName"
        ).textContent =
            provider.name;


        document.getElementById(
            "providerCategory"
        ).textContent =
            provider.category;


        document.getElementById(
            "providerDescription"
        ).textContent =
            provider.description;


        document.getElementById(
            "aboutProvider"
        ).textContent =
            provider.description;


        document.getElementById(
            "providerRating"
        ).textContent =
            provider.rating > 0
                ? provider.rating.toFixed(1) +
                  " / 5"
                : "New";


        document.getElementById(
            "providerLocation"
        ).textContent =
            provider.city;


        document.getElementById(
            "infoCategory"
        ).textContent =
            provider.category;


        document.getElementById(
            "infoCity"
        ).textContent =
            provider.city;


        document.getElementById(
            "infoPhone"
        ).textContent =
            provider.phone;


        document.getElementById(
            "infoEmail"
        ).textContent =
            provider.email;


        // =========================
        // PRODUCTS
        // =========================

        const products = EventBoxMarketplace.products()
                .filter(product=>!(product.archived===true||product.archivedAt||product.deletedAt||['Archived','Deleted','Hidden','Inactive','Rejected','Draft','Pending'].includes(product.status)))
                .filter(
                    function (product) {

                        const productProviderId =
                            product.providerId ??
                            product.shopOwnerId ??
                            product.ownerId ??
                            product.shopId;


                        return (
                            productProviderId != null &&
                            String(
                                productProviderId
                            ) ===
                            String(
                                provider.id
                            )
                        );

                    }
                );


        const productsGrid =
            document.getElementById(
                "productsGrid"
            );


        document.getElementById(
            "productCount"
        ).textContent =
            products.length === 1
                ? "1 product"
                : products.length +
                  " products";


        document.getElementById(
            "summaryProducts"
        ).textContent =
            products.length;


        if (
            products.length === 0
        ) {

            productsGrid.style.display =
                "none";


            document.getElementById(
                "productsEmpty"
            ).style.display =
                "block";

        } else {

            products.forEach(
                function (product) {

                    const id =
                        product.id ||
                        product.productId;


                    const name =
                        product.name ||
                        product.productName ||
                        "Product";


                    const price =
                        Number(
                            product.price ||
                            product.productPrice ||
                            0
                        );


                    const card =
                        document.createElement(
                            "article"
                        );


                    card.className =
                        "product-card";


                    const image =
                        document.createElement(
                            "img"
                        );


                    image.src =
                        product.image ||
                        product.imageUrl ||
                        getCategoryImage(
                            product.category
                        );


                    image.alt =
                        name;


                    image.onerror =
                        function () {

                            image.src =
                                getCategoryImage(
                                    product.category
                                );

                        };


                    const body =
                        document.createElement(
                            "div"
                        );


                    body.className =
                        "product-body";


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        name;


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.textContent =
                        product.description ||
                        "Available from this provider.";


                    const bottom =
                        document.createElement(
                            "div"
                        );


                    bottom.className =
                        "product-bottom";


                    const priceElement =
                        document.createElement(
                            "strong"
                        );


                    priceElement.textContent =
                        price.toFixed(2) +
                        " JD";


                    const link =
                        document.createElement(
                            "a"
                        );


                    link.className =
                        "small-link";


                    link.textContent =
                        "View";


                    link.href =
                        "customer-product-details.html?id=" +
                        encodeURIComponent(
                            id
                        );


                    bottom.appendChild(
                        priceElement
                    );


                    bottom.appendChild(
                        link
                    );


                    body.appendChild(
                        title
                    );


                    body.appendChild(
                        description
                    );


                    body.appendChild(
                        bottom
                    );


                    card.appendChild(
                        image
                    );


                    card.appendChild(
                        body
                    );


                    productsGrid.appendChild(
                        card
                    );

                }
            );

        }


        // =========================
        // SERVICES
        // =========================

        const serviceSources = EventBoxMarketplace.services(true);


        const services =
            serviceSources.filter(
                function (service) {

                    const serviceProviderId =
                        service.providerId ??
                        service.shopOwnerId ??
                        service.ownerId ??
                        service.shopId;


                    return (
                        serviceProviderId != null &&
                        String(
                            serviceProviderId
                        ) ===
                        String(
                            provider.id
                        )
                    );

                }
            );


        const servicesList =
            document.getElementById(
                "servicesList"
            );


        document.getElementById(
            "serviceCount"
        ).textContent =
            services.length === 1
                ? "1 service"
                : services.length +
                  " services";


        document.getElementById(
            "summaryServices"
        ).textContent =
            services.length;


        if (
            services.length === 0
        ) {

            servicesList.style.display =
                "none";


            document.getElementById(
                "servicesEmpty"
            ).style.display =
                "block";

        } else {

            services.forEach(
                function (service) {

                    const serviceId =
                        service.id ||
                        service.serviceId;


                    const serviceName =
                        service.name ||
                        service.serviceName ||
                        service.title ||
                        "Event Service";


                    const servicePrice =
                        Number(
                            service.price ||
                            service.servicePrice ||
                            service.startingPrice ||
                            0
                        );


                    const item =
                        document.createElement(
                            "article"
                        );


                    item.className =
                        "service-item";


                    const info =
                        document.createElement(
                            "div"
                        );


                    const title =
                        document.createElement(
                            "h3"
                        );


                    title.textContent =
                        serviceName;


                    const description =
                        document.createElement(
                            "p"
                        );


                    description.textContent =
                        service.description ||
                        "Available event service.";


                    info.appendChild(
                        title
                    );


                    info.appendChild(
                        description
                    );


                    const side =
                        document.createElement(
                            "div"
                        );


                    side.className =
                        "service-side";


                    const price =
                        document.createElement(
                            "strong"
                        );


                    price.textContent =
                        servicePrice > 0
                            ? servicePrice.toFixed(2) +
                              " JD"
                            : "Contact for price";


                    const button =
                        document.createElement(
                            "button"
                        );


                    button.type =
                        "button";


                    button.className =
                        "book-btn";


                    button.textContent =
                        "Ask the Shop";
                    button.disabled = !window.EventBoxShopChat;
                    if (button.disabled) button.title = 'Shop messaging is unavailable. Reload the page to retry.';


                    button.addEventListener(
                        "click",
                        function () {
                            if (!EventBoxAuth.requireCustomer(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop() + location.search)) return;
                            if (window.EventBoxShopChat) {
                                EventBoxShopChat.open({shopId:provider.shopOwnerId || provider.userId || provider.id,shopName:provider.businessName || provider.name || 'Shop',subject:'Service inquiry: '+serviceName,draftText:'I would like to ask about: '+serviceName+'.'});
                            }
                        }
                    );


                    side.appendChild(
                        price
                    );


                    side.appendChild(
                        button
                    );


                    item.appendChild(
                        info
                    );


                    item.appendChild(
                        side
                    );


                    servicesList.appendChild(
                        item
                    );

                }
            );

        }


        // =========================
        // REVIEWS
        // =========================

        const reviews =
            readArray(
                "reviews"
            )
                .filter(
                    function (review) {

                        const reviewProviderId =
                            review.providerId ??
                            review.shopId ??
                            review.shopOwnerId;


                        return (
                            !review.isDemo &&
                            ["Published", "Approved"].includes(String(review.status || "Published")) &&
                            reviewProviderId != null &&
                            String(
                                reviewProviderId
                            ) ===
                            String(
                                provider.id
                            )
                        );

                    }
                )
                .sort(
                    function (a, b) {

                        return (
                            new Date(
                                b.createdAt ||
                                0
                            ) -
                            new Date(
                                a.createdAt ||
                                0
                            )
                        );

                    }
                );

        const publishedRatings = reviews
            .map(review => Number(review.rating))
            .filter(rating => rating >= 1 && rating <= 5);
        document.getElementById("providerRating").textContent = publishedRatings.length
            ? (publishedRatings.reduce((sum, rating) => sum + rating, 0) / publishedRatings.length).toFixed(1) + " / 5"
            : "New";


        const reviewsList =
            document.getElementById(
                "reviewsList"
            );


        document.getElementById(
            "summaryReviews"
        ).textContent =
            reviews.length;


        document.getElementById(
            "allReviewsLink"
        ).href =
            "customer-reviews.html?providerId=" +
            encodeURIComponent(
                provider.id
            );


        if (
            reviews.length === 0
        ) {

            reviewsList.style.display =
                "none";


            document.getElementById(
                "reviewsEmpty"
            ).style.display =
                "block";

        } else {

            reviews
                .slice(
                    0,
                    3
                )
                .forEach(
                    function (review) {

                        const item =
                            document.createElement(
                                "article"
                            );


                        item.className =
                            "review-item";


                        const top =
                            document.createElement(
                                "div"
                            );


                        top.className =
                            "review-top";


                        const customer =
                            document.createElement(
                                "strong"
                            );


                        customer.textContent =
                            review.customerName ||
                            review.userName ||
                            "Event Box Customer";


                        const rating =
                            document.createElement(
                                "span"
                            );


                        rating.className =
                            "review-rating";


                        rating.textContent =
                            (
                                Number(
                                    review.rating
                                ) || 0
                            ) +
                            " / 5";


                        top.appendChild(
                            customer
                        );


                        top.appendChild(
                            rating
                        );


                        const comment =
                            document.createElement(
                                "p"
                            );


                        comment.textContent =
                            review.comment ||
                            review.message ||
                            "No written review.";


                        item.appendChild(
                            top
                        );


                        item.appendChild(
                            comment
                        );

                        if (review.providerReply) {
                            const reply = document.createElement("p");
                            reply.className = "review-reply";
                            reply.textContent = "Provider response: " + review.providerReply;
                            item.appendChild(reply);
                        }


                        reviewsList.appendChild(
                            item
                        );

                    }
                );

        }

        // Shops: the side button opens a chat with this shop instead of the general contact form.
    try {
        const shop = EventBoxMarketplace.publicShops().find(item => String(item.id) === String(new URLSearchParams(location.search).get("id")));
        const contact = document.querySelector('.action-card a[href="customer-contact.html"]');
        if (shop && contact && window.EventBoxShopChat) {
            contact.textContent = "Message this shop";
            contact.addEventListener("click", event => { event.preventDefault(); EventBoxShopChat.open({ shopId: shop.shopOwnerId || shop.userId || shop.id, shopName: shop.businessName || shop.name || "Shop" }); });
        }
    } catch (_) {}
}
);
