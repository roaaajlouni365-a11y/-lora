document.addEventListener(
    "DOMContentLoaded",
    function () {

        let currentShopOwner = window.EventBoxAuth?.current();


        if (!currentShopOwner || currentShopOwner.role!=='ShopOwner' || currentShopOwner.accountAccessStatus!=='Active' || currentShopOwner.deletedAt) {

            window.location.href =
                "shopowner-login.html";

            return;

        }


        let currentStep =
            1;


        const form =
            document.getElementById(
                "onboardingForm"
            );


        const businessName =
            document.getElementById(
                "businessName"
            );


        const category =
            document.getElementById(
                "businessCategory"
            );


        const city =
            document.getElementById(
                "city"
            );


        const phone =
            document.getElementById(
                "businessPhone"
            );


        const email =
            document.getElementById(
                "businessEmail"
            );


        const description =
            document.getElementById(
                "businessDescription"
            );


        // =========================
        // STORAGE
        // =========================

        function readObject(
            key
        ) {

            try {

                return JSON.parse(
                    EventBoxAuth.storageFor(key).getItem(
                        key
                    )
                );

            } catch (error) {

                return null;

            }

        }


        function readArray(
            key
        ) {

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


        function getOwnerId() {

            return (
                currentShopOwner.id ||
                currentShopOwner.providerId ||
                currentShopOwner.shopOwnerId ||
                currentShopOwner.email
            );

        }


        // =========================
        // INITIAL DATA
        // =========================

        function loadExistingData() {

            businessName.value =
                currentShopOwner.businessName ||
                currentShopOwner.shopName ||
                currentShopOwner.name ||
                "";


            category.value =
                currentShopOwner.category ||
                currentShopOwner.businessCategory ||
                "";


            city.value =
                currentShopOwner.city ||
                currentShopOwner.location ||
                "";


            phone.value =
                currentShopOwner.businessPhone ||
                currentShopOwner.phone ||
                "";


            email.value =
                currentShopOwner.businessEmail ||
                currentShopOwner.email ||
                "";


            description.value =
                currentShopOwner.description ||
                currentShopOwner.bio ||
                "";


            document.getElementById(
                "registrationNumber"
            ).value =
                currentShopOwner.registrationNumber ||
                "";


            document.getElementById(
                "yearsInBusiness"
            ).value =
                currentShopOwner.yearsInBusiness ??
                "";


            document.getElementById(
                "website"
            ).value =
                currentShopOwner.website ||
                "";


            document.getElementById(
                "instagram"
            ).value =
                currentShopOwner.instagram ||
                "";


            if (
                Array.isArray(
                    currentShopOwner.offerings
                )
            ) {

                document.querySelectorAll(
                    'input[name="offering"]'
                ).forEach(
                    function (checkbox) {

                        checkbox.checked =
                            currentShopOwner
                                .offerings
                                .includes(
                                    checkbox.value
                                );

                    }
                );

            }


            updateDescriptionCount();

        }


        // =========================
        // DESCRIPTION COUNT
        // =========================

        function updateDescriptionCount() {

            document.getElementById(
                "descriptionCount"
            ).textContent =
                description.value.length;

        }


        description.addEventListener(
            "input",
            updateDescriptionCount
        );


        // =========================
        // STEP DISPLAY
        // =========================

        function showStep(
            step
        ) {

            currentStep =
                step;


            document.querySelectorAll(
                ".form-step"
            ).forEach(
                function (section) {

                    section.classList.toggle(
                        "active",
                        Number(
                            section.dataset.step
                        ) ===
                            step
                    );

                }
            );


            document.querySelectorAll(
                "[data-step-indicator]"
            ).forEach(
                function (indicator) {

                    const number =
                        Number(
                            indicator.dataset
                                .stepIndicator
                        );


                    indicator.classList.toggle(
                        "active",
                        number === step
                    );


                    indicator.classList.toggle(
                        "completed",
                        number < step
                    );

                }
            );


            const progress =
                step === 1
                    ? 0
                    : step === 2
                        ? 50
                        : 100;


            document.getElementById(
                "progressFill"
            ).style.width =
                progress + "%";


            if (
                step === 3
            ) {

                renderReview();

            }


            window.scrollTo(
                {
                    top:
                        0,

                    behavior:
                        "smooth"
                }
            );

        }


        // =========================
        // STEP 1 VALIDATION
        // =========================

        function clearStep1Errors() {

            [
                "businessNameError",
                "categoryError",
                "cityError",
                "phoneError",
                "emailError",
                "descriptionError"
            ].forEach(
                function (id) {

                    document.getElementById(
                        id
                    ).textContent =
                        "";

                }
            );

        }


        function validateStep1() {

            clearStep1Errors();


            let valid =
                true;


            if (
                businessName.value
                    .trim()
                    .length < 2
            ) {

                document.getElementById(
                    "businessNameError"
                ).textContent =
                    "Enter your business name.";


                valid =
                    false;

            }


            if (!category.value) {

                document.getElementById(
                    "categoryError"
                ).textContent =
                    "Select your primary category.";


                valid =
                    false;

            }


            if (
                city.value
                    .trim()
                    .length < 2
            ) {

                document.getElementById(
                    "cityError"
                ).textContent =
                    "Enter your city.";


                valid =
                    false;

            }


            if (
                phone.value
                    .trim()
                    .length < 7
            ) {

                document.getElementById(
                    "phoneError"
                ).textContent =
                    "Enter a valid business phone.";


                valid =
                    false;

            }


            const emailValue =
                email.value.trim();


            if (
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                    emailValue
                )
            ) {

                document.getElementById(
                    "emailError"
                ).textContent =
                    "Enter a valid business email.";


                valid =
                    false;

            }


            if (
                description.value
                    .trim()
                    .length < 20
            ) {

                document.getElementById(
                    "descriptionError"
                ).textContent =
                    "Please provide at least 20 characters.";


                valid =
                    false;

            }


            return valid;

        }


        // =========================
        // STEP 2 VALIDATION
        // =========================

        function getOfferings() {

            return Array.from(
                document.querySelectorAll(
                    'input[name="offering"]:checked'
                )
            ).map(
                checkbox =>
                    checkbox.value
            );

        }


        function validateStep2() {

            const error =
                document.getElementById(
                    "offeringError"
                );


            error.textContent =
                "";


            if (
                getOfferings().length === 0
            ) {

                error.textContent =
                    "Select at least one offering.";


                return false;

            }


            return true;

        }


        // =========================
        // NEXT / BACK
        // =========================

        document.addEventListener(
            "click",
            function (event) {

                const next =
                    event.target.closest(
                        "[data-next]"
                    );


                const back =
                    event.target.closest(
                        "[data-back]"
                    );


                if (next) {

                    if (
                        currentStep === 1 &&
                        !validateStep1()
                    ) {

                        return;

                    }


                    if (
                        currentStep === 2 &&
                        !validateStep2()
                    ) {

                        return;

                    }


                    showStep(
                        Number(
                            next.dataset.next
                        )
                    );

                }


                if (back) {

                    showStep(
                        Number(
                            back.dataset.back
                        )
                    );

                }

            }
        );


        // =========================
        // REVIEW
        // =========================

        function renderReview() {

            document.getElementById(
                "reviewBusiness"
            ).textContent =
                businessName.value.trim() ||
                "—";


            document.getElementById(
                "reviewCategory"
            ).textContent =
                [category.value,...Array.from(document.querySelectorAll('input[name="additionalProductCategory"]:checked:not(:disabled)')).map(input=>input.value)].filter(Boolean).join(', ') ||
                "—";


            document.getElementById(
                "reviewCity"
            ).textContent =
                city.value.trim() ||
                "—";


            document.getElementById(
                "reviewPhone"
            ).textContent =
                phone.value.trim() ||
                "—";


            document.getElementById(
                "reviewEmail"
            ).textContent =
                email.value.trim() ||
                "—";


            document.getElementById(
                "reviewOffers"
            ).textContent =
                getOfferings().join(
                    ", "
                ) ||
                "—";


            document.getElementById(
                "reviewDescription"
            ).textContent =
                description.value.trim() ||
                "—";

        }


        // =========================
        // SYNC OWNER
        // =========================

        function syncOwnerArray(key,updatedOwner) {
            const records=JSON.parse(localStorage.getItem(key)||'[]');
            if(!Array.isArray(records))throw Error('Historical provider data needs review. It was not replaced.');
            const fields=['providerId','shopOwnerId','ownerId','userId','storeId','providerApplicationId'];
            const scalar=value=>['string','number'].includes(typeof value)?String(value):null;
            const aliases=user=>[user.id,...fields.map(field=>user[field])].map(scalar).filter(Boolean);
            const users=EventBoxAuth.users().filter(user=>user&&user.role==='ShopOwner'),own=aliases(updatedOwner);
            const candidates=records.filter(record=>record&&[record.id,...fields.map(field=>record[field])].some(value=>own.includes(scalar(value))));
            if(candidates.length>1)throw Error('Multiple legacy records need identity review. None was overwritten.');
            if(!candidates.length){records.push(updatedOwner);}
            else{
                const record=candidates[0];
                for(const field of ['id',...fields])if(record[field]!=null&&record[field]!==''){
                    const matches=users.filter(user=>aliases(user).includes(scalar(record[field])));
                    if(field==='id'&&!matches.length)continue;
                    if(matches.length!==1||String(matches[0].id)!==String(updatedOwner.id))throw Error('Conflicting historical ownership was preserved for review.');
                }
                if(record.reviewedAt||record.adminNote||['Approved','Rejected','Suspended'].includes(record.status)||['Approved','Rejected'].includes(record.approvalStatus))throw Error('Historical review fields were preserved; use the canonical submitted application.');
                if(record.applicationHistory!=null&&!Array.isArray(record.applicationHistory))throw Error('Historical application history was not overwritten.');
                const history=[...(record.applicationHistory||[])];
                for(const entry of updatedOwner.applicationHistory||[])if(!entry.id||!history.some(old=>old&&old.id===entry.id))history.push(entry);
                records[records.indexOf(record)]={...record,...updatedOwner,applicationHistory:history};
            }
            localStorage.setItem(key,JSON.stringify(records));
        }

        // =========================
        // SUBMIT
        // =========================

        form.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                if(!validateStep1()){showStep(1);return;}
                if(!validateStep2()){showStep(2);return;}
                const confirm =
                    document.getElementById(
                        "confirmInformation"
                    );


                const confirmError =
                    document.getElementById(
                        "confirmError"
                    );


                confirmError.textContent =
                    "";


                if (!confirm.checked) {

                    confirmError.textContent =
                        "Please confirm your information.";


                    return;

                }


                const now =
                    new Date()
                        .toISOString();


                const updatedOwner = {

                    ...currentShopOwner,

                    providerId:
                        currentShopOwner.providerId ||
                        getOwnerId(),

                    shopOwnerId:
                        currentShopOwner.shopOwnerId ||
                        getOwnerId(),

                    businessName:
                        businessName.value.trim(),

                    shopName:
                        businessName.value.trim(),

                    category:
                        category.value,

                    businessCategory:
                        category.value,
                    additionalProductCategories: Array.from(document.querySelectorAll('input[name="additionalProductCategory"]:checked:not(:disabled)')).map(input=>input.value),

                    city:
                        city.value.trim(),

                    location:
                        city.value.trim(),

                    businessPhone:
                        phone.value.trim(),

                    phone:
                        phone.value.trim(),

                    businessEmail:
                        email.value.trim(),

                    email:
                        email.value.trim(),

                    description:
                        description.value.trim(),

                    bio:
                        description.value.trim(),

                    registrationNumber:
                        document.getElementById(
                            "registrationNumber"
                        ).value.trim(),

                    yearsInBusiness:
                        Number(
                            document.getElementById(
                                "yearsInBusiness"
                            ).value
                        ) || 0,

                    website:
                        document.getElementById(
                            "website"
                        ).value.trim(),

                    instagram:
                        document.getElementById(
                            "instagram"
                        ).value.trim(),

                    offerings:
                        getOfferings(),

                    onboardingCompleted:
                        true,

                    onboardingCompletedAt:
                        now,

                    accountStatus:
                        "PENDING_APPROVAL",

                    approvalStatus:
                        "Pending",

                    updatedAt:
                        now

                };


                const result=EventBoxAuth.saveProviderOnboarding(updatedOwner);
                if(!result.ok){alert(result.message);return;}
                if(result.message)alert(result.message);
                if(result.warning)alert(result.warning);
                currentShopOwner=result.user;
                Object.assign(updatedOwner,result.user);
                delete updatedOwner.password;


                try{
                    EventBoxAuth.sessionData.setItem('currentShopOwner',JSON.stringify(updatedOwner));
                    syncOwnerArray('shopOwners',updatedOwner);
                    syncOwnerArray('providers',updatedOwner);
                }catch(error){alert('Your canonical application was saved, but a legacy display copy could not be saved. Check your Pending Approval status before retrying.');}

                document.getElementById(
                    "successModal"
                ).classList.add(
                    "show"
                );

            }
        );


        // =========================
        // CONTINUE
        // =========================

        document.getElementById(
            "continueBtn"
        ).addEventListener(
            "click",
            function () {

                window.location.href =
                    "shopowner-pending-approval.html";

            }
        );


        // =========================
        // LOGOUT
        // =========================

        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            function () {

                EventBoxAuth.logout();


                window.location.href =
                    "shopowner-login.html";

            }
        );


        // =========================
        // INITIAL
        // =========================

        loadExistingData();


        showStep(
            1
        );

    }
);
