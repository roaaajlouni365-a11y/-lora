document.addEventListener("DOMContentLoaded", function () {

    const bookingForm =
        document.getElementById(
            "bookingForm"
        );

    const customerSelect =
        document.getElementById(
            "customer"
        );

    const serviceSelect =
        document.getElementById(
            "service"
        );

    const providerInput =
        document.getElementById(
            "provider"
        );

    const amountInput =
        document.getElementById(
            "amount"
        );

    const durationInput =
        document.getElementById(
            "duration"
        );

    const bookingDate =
        document.getElementById(
            "bookingDate"
        );

    const bookingTime =
        document.getElementById(
            "bookingTime"
        );

    const locationInput =
        document.getElementById(
            "location"
        );

    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        );

    const paymentStatus =
        document.getElementById(
            "paymentStatus"
        );

    const bookingStatus =
        document.getElementById(
            "bookingStatus"
        );

    const customerNote =
        document.getElementById(
            "customerNote"
        );

    const adminNote =
        document.getElementById(
            "adminNote"
        );

    const formError =
        document.getElementById(
            "formError"
        );

    const availabilityBox =
        document.getElementById(
            "availabilityBox"
        );

    const availabilityText =
        document.getElementById(
            "availabilityText"
        );

    const toast =
        document.getElementById(
            "toast"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    let customers =
        getCustomers();

    let services =
        getServices();


    function getCustomers() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminCustomers"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getServices() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminServices"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function getBookings() {

        try {

            return JSON.parse(
                localStorage.getItem(
                    "adminBookings"
                ) || "[]"
            );

        } catch (error) {

            return [];

        }

    }


    function saveBookings(bookings) {

        localStorage.setItem(
            "adminBookings",
            JSON.stringify(
                bookings
            )
        );

    }


    function generateBookingId(bookings) {

        if (
            bookings.length === 0
        ) {

            return 12001;

        }


        const ids =
            bookings
                .map(
                    function (booking) {

                        return Number(
                            booking.id
                        ) || 0;

                    }
                );


        return Math.max(
            ...ids,
            12000
        ) + 1;

    }


    function loadCustomers() {

        customerSelect.innerHTML = `
            <option value="">
                Select customer
            </option>
        `;


        customers.forEach(
            function (customer) {

                if (
                    customer.status ===
                    "Blocked"
                ) {

                    return;

                }


                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    customer.id;


                option.textContent =
                    `${customer.name || "Customer"} (#${customer.id})`;


                customerSelect.appendChild(
                    option
                );

            }
        );

    }


    function loadServices() {

        serviceSelect.innerHTML = `
            <option value="">
                Select service
            </option>
        `;


        services
            .filter(
                function (service) {

                    return (
                        service.status ===
                        "Active"
                    );

                }
            )
            .forEach(
                function (service) {

                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        service.id;


                    option.textContent =
                        `${service.name} - ${formatMoney(service.price)}`;


                    serviceSelect.appendChild(
                        option
                    );

                }
            );

    }


    function getSelectedCustomer() {

        return customers.find(
            function (customer) {

                return (
                    Number(customer.id) ===
                    Number(customerSelect.value)
                );

            }
        ) || null;

    }


    function getSelectedService() {

        return services.find(
            function (service) {

                return (
                    Number(service.id) ===
                    Number(serviceSelect.value)
                );

            }
        ) || null;

    }


    function updateCustomerInfo() {

        const customer =
            getSelectedCustomer();


        const info =
            document.getElementById(
                "customerInfo"
            );


        if (!customer) {

            info.classList.remove(
                "show"
            );


            document.getElementById(
                "summaryCustomer"
            ).textContent =
                "-";


            return;

        }


        document.getElementById(
            "selectedCustomerName"
        ).textContent =
            customer.name ||
            "-";


        document.getElementById(
            "selectedCustomerEmail"
        ).textContent =
            customer.email ||
            "-";


        document.getElementById(
            "selectedCustomerPhone"
        ).textContent =
            customer.phone ||
            "-";


        document.getElementById(
            "summaryCustomer"
        ).textContent =
            customer.name ||
            "-";


        info.classList.add(
            "show"
        );

    }


    function updateServiceInfo() {

        const service =
            getSelectedService();


        if (!service) {

            providerInput.value =
                "";


            amountInput.value =
                "";


            durationInput.value =
                "";


            document.getElementById(
                "summaryService"
            ).textContent =
                "-";


            document.getElementById(
                "summaryProvider"
            ).textContent =
                "-";


            document.getElementById(
                "summaryAmount"
            ).textContent =
                "JOD 0.00";


            setAvailabilityMessage(
                "Select a service to view its availability.",
                ""
            );


            return;

        }


        providerInput.value =
            service.providerName ||
            "";


        amountInput.value =
            Number(
                service.price || 0
            ).toFixed(2);


        durationInput.value =
            Number(
                service.duration || 60
            );


        document.getElementById(
            "summaryService"
        ).textContent =
            service.name ||
            "-";


        document.getElementById(
            "summaryProvider"
        ).textContent =
            service.providerName ||
            "-";


        document.getElementById(
            "summaryAmount"
        ).textContent =
            formatMoney(
                service.price
            );


        updateAvailability();

    }


    function updateSummarySchedule() {

        document.getElementById(
            "summaryDate"
        ).textContent =
            bookingDate.value
                ? formatDate(
                    bookingDate.value
                )
                : "-";


        document.getElementById(
            "summaryTime"
        ).textContent =
            bookingTime.value
                ? formatTime(
                    bookingTime.value
                )
                : "-";

    }


    function updateAvailability() {

        const service =
            getSelectedService();


        if (!service) {

            setAvailabilityMessage(
                "Select a service to view its availability.",
                ""
            );


            return;

        }


        const availableDays =
            Array.isArray(
                service.availableDays
            )
                ? service.availableDays
                : [];


        const from =
            service.availableFrom ||
            "09:00";


        const to =
            service.availableTo ||
            "18:00";


        let message =
            `Available from ${formatTime(from)} to ${formatTime(to)}`;


        if (
            availableDays.length
        ) {

            message +=
                ` on ${availableDays.join(", ")}.`;

        } else {

            message += ".";

        }


        setAvailabilityMessage(
            message,
            ""
        );


        if (
            !bookingDate.value
            ||
            !bookingTime.value
        ) {

            return;

        }


        const validation =
            validateAvailability(
                service
            );


        if (
            validation.valid
        ) {

            setAvailabilityMessage(
                "The selected booking time is available.",
                "success"
            );

        } else {

            setAvailabilityMessage(
                validation.message,
                "error"
            );

        }

    }


    function validateAvailability(service) {

        if (
            !bookingDate.value
            ||
            !bookingTime.value
        ) {

            return {
                valid: true
            };

        }


        const selectedDate =
            new Date(
                `${bookingDate.value}T00:00:00`
            );


        const dayName =
            selectedDate.toLocaleDateString(
                "en-US",
                {
                    weekday: "long"
                }
            );


        const availableDays =
            Array.isArray(
                service.availableDays
            )
                ? service.availableDays
                : [];


        if (
            availableDays.length
            &&
            !availableDays.includes(
                dayName
            )
        ) {

            return {
                valid: false,

                message:
                    `This service is not available on ${dayName}.`
            };

        }


        const from =
            service.availableFrom ||
            "09:00";


        const to =
            service.availableTo ||
            "18:00";


        if (
            bookingTime.value < from
            ||
            bookingTime.value >= to
        ) {

            return {
                valid: false,

                message:
                    `Select a time between ${formatTime(from)} and ${formatTime(to)}.`
            };

        }


        const bookings =
            getBookings();


        const bookingsForDay =
            bookings.filter(
                function (booking) {

                    return (
                        Number(
                            booking.serviceId
                        )
                        ===
                        Number(
                            service.id
                        )

                        &&

                        booking.date ===
                        bookingDate.value

                        &&

                        booking.status !==
                        "Cancelled"
                    );

                }
            );


        if (
            service.maxBookingsPerDay
            &&
            bookingsForDay.length >=
            Number(
                service.maxBookingsPerDay
            )
        ) {

            return {
                valid: false,

                message:
                    "The daily booking limit for this service has been reached."
            };

        }


        const sameTimeBooking =
            bookingsForDay.find(
                function (booking) {

                    return (
                        booking.time ===
                        bookingTime.value
                    );

                }
            );


        if (sameTimeBooking) {

            return {
                valid: false,

                message:
                    "This service already has a booking at the selected time."
            };

        }


        return {
            valid: true
        };

    }


    function setAvailabilityMessage(
        message,
        state
    ) {

        availabilityText.textContent =
            message;


        availabilityBox.classList.remove(
            "success",
            "error"
        );


        if (state) {

            availabilityBox.classList.add(
                state
            );

        }

    }


    function validateForm() {

        const customer =
            getSelectedCustomer();


        const service =
            getSelectedService();


        if (!customer) {

            return {
                valid: false,

                message:
                    "Please select a customer."
            };

        }


        if (!service) {

            return {
                valid: false,

                message:
                    "Please select a service."
            };

        }


        if (!bookingDate.value) {

            return {
                valid: false,

                message:
                    "Please select a booking date."
            };

        }


        if (!bookingTime.value) {

            return {
                valid: false,

                message:
                    "Please select a booking time."
            };

        }


        if (
            !locationInput
                .value
                .trim()
        ) {

            return {
                valid: false,

                message:
                    "Please enter the booking location."
            };

        }


        const selectedDateTime =
            new Date(
                `${bookingDate.value}T${bookingTime.value}`
            );


        if (
            Number.isNaN(
                selectedDateTime.getTime()
            )
        ) {

            return {
                valid: false,

                message:
                    "Please select a valid booking date and time."
            };

        }


        const availability =
            validateAvailability(
                service
            );


        if (
            !availability.valid
        ) {

            return availability;

        }


        return {
            valid: true,

            customer,

            service
        };

    }


    function createBooking(event) {

        event.preventDefault();


        hideError();


        const validation =
            validateForm();


        if (
            !validation.valid
        ) {

            showError(
                validation.message
            );


            return;

        }


        const customer =
            validation.customer;


        const service =
            validation.service;


        const bookings =
            getBookings();


        const booking = {

            id:
                generateBookingId(
                    bookings
                ),

            customerId:
                Number(
                    customer.id
                ),

            customerName:
                customer.name ||
                "Customer",

            customerEmail:
                customer.email ||
                "",

            customerPhone:
                customer.phone ||
                "",

            providerId:
                Number(
                    service.providerId ||
                    0
                ),

            providerName:
                service.providerName ||
                "Shop Owner",

            serviceId:
                Number(
                    service.id
                ),

            serviceName:
                service.name,

            date:
                bookingDate.value,

            time:
                bookingTime.value,

            duration:
                Number(
                    service.duration ||
                    60
                ),

            amount:
                Number(
                    service.price ||
                    0
                ),

            paymentStatus:
                paymentStatus.value,

            paymentMethod:
                paymentMethod.value,

            status:
                bookingStatus.value,

            location:
                locationInput
                    .value
                    .trim(),

            note:
                customerNote
                    .value
                    .trim(),

            adminNote:
                adminNote
                    .value
                    .trim(),

            createdAt:
                new Date()
                    .toISOString(),

            updatedAt:
                new Date()
                    .toISOString()

        };


        bookings.push(
            booking
        );


        saveBookings(
            bookings
        );


        showToast(
            "Booking created successfully."
        );


        setTimeout(
            function () {

                EventBoxPopup.navigate(
                    `admin-booking-details.html?id=${booking.id}`
                );

            },
            700
        );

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


    function formatTime(value) {

        if (!value) {

            return "-";

        }


        const parts =
            String(value)
                .split(":");


        if (
            parts.length < 2
        ) {

            return value;

        }


        const date =
            new Date();


        date.setHours(
            Number(parts[0]),
            Number(parts[1]),
            0,
            0
        );


        return date.toLocaleTimeString(
            "en-US",
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }


    function showError(message) {

        formError.textContent =
            message;


        formError.classList.add(
            "show"
        );


        formError.scrollIntoView(
            {
                behavior: "smooth",
                block: "center"
            }
        );

    }


    function hideError() {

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


    function setMinimumDate() {

        const today =
            new Date();


        const year =
            today.getFullYear();


        const month =
            String(
                today.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                today.getDate()
            ).padStart(
                2,
                "0"
            );


        bookingDate.min =
            `${year}-${month}-${day}`;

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


    customerSelect.addEventListener(
        "change",
        updateCustomerInfo
    );


    serviceSelect.addEventListener(
        "change",
        updateServiceInfo
    );


    bookingDate.addEventListener(
        "change",
        function () {

            updateSummarySchedule();

            updateAvailability();

        }
    );


    bookingTime.addEventListener(
        "change",
        function () {

            updateSummarySchedule();

            updateAvailability();

        }
    );


    bookingForm.addEventListener(
        "submit",
        createBooking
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


    setMinimumDate();

    loadCustomers();

    loadServices();

    loadAdminInfo();

});
