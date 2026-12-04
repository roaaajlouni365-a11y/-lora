document.addEventListener("DOMContentLoaded", function () {

    const form =
        document.getElementById(
            "forgotPasswordForm"
        );

    const emailInput =
        document.getElementById(
            "email"
        );

    const emailError =
        document.getElementById(
            "emailError"
        );

    const resetBtn =
        document.getElementById(
            "resetBtn"
        );

    const successBox =
        document.getElementById(
            "successBox"
        );

    const successMessage =
        document.getElementById(
            "successMessage"
        );


    function isValidEmail(email) {

        const pattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        return pattern.test(
            email
        );

    }


    function showEmailError(message) {

        emailError.textContent =
            message;


        emailInput.classList.add(
            "error"
        );

    }


    function clearEmailError() {

        emailError.textContent =
            "";


        emailInput.classList.remove(
            "error"
        );

    }


    emailInput.addEventListener(
        "input",
        clearEmailError
    );


    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            clearEmailError();


            successBox.classList.remove(
                "show"
            );


            const email =
                emailInput
                    .value
                    .trim()
                    .toLowerCase();


            if (!email) {

                showEmailError(
                    "Please enter your email address."
                );

                emailInput.focus();

                return;

            }


            if (
                !isValidEmail(email)
            ) {

                showEmailError(
                    "Please enter a valid email address."
                );

                emailInput.focus();

                return;

            }


            resetBtn.disabled =
                true;


            resetBtn.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Sending...
            `;


            setTimeout(
                function () {

                    saveResetRequest(
                        email
                    );


                    successMessage.textContent =
                        `Reset instructions were sent to ${email}.`;


                    successBox.classList.add(
                        "show"
                    );


                    resetBtn.disabled =
                        false;


                    resetBtn.innerHTML = `
                        <span>Send Reset Link</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    `;


                    emailInput.value =
                        "";

                },
                700
            );

        }
    );


    function saveResetRequest(email) {

        let requests = [];


        try {

            requests =
                JSON.parse(
                    localStorage.getItem(
                        "adminPasswordResetRequests"
                    ) || "[]"
                );

        } catch (error) {

            requests = [];

        }


        requests.push(
            {
                id:
                    Date.now(),

                email:
                    email,

                requestedAt:
                    new Date()
                        .toISOString(),

                status:
                    "Pending"
            }
        );


        localStorage.setItem(
            "adminPasswordResetRequests",
            JSON.stringify(
                requests
            )
        );

    }

});