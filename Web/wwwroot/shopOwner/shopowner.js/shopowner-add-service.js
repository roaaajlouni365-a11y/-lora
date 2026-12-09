document.addEventListener("DOMContentLoaded", function () {

    const serviceForm =
        document.getElementById("serviceForm");

    const serviceName =
        document.getElementById("serviceName");

    const serviceCategory =
        document.getElementById("serviceCategory");

    const serviceStatus =
        document.getElementById("serviceStatus");

    const serviceDescription =
        document.getElementById("serviceDescription");

    const priceType =
        document.getElementById("priceType");

    const priceField =
        document.getElementById("priceField");

    const servicePrice =
        document.getElementById("servicePrice");

    const serviceDuration =
        document.getElementById("serviceDuration");

    const durationUnit =
        document.getElementById("durationUnit");

    const advanceBooking =
        document.getElementById("advanceBooking");

    const maxBookings =
        document.getElementById("maxBookings");

    const serviceCity =
        document.getElementById("serviceCity");

    const serviceArea =
        document.getElementById("serviceArea");

    const serviceImage =
        document.getElementById("serviceImage");

    const uploadBox =
        document.getElementById("uploadBox");

    const imagePlaceholder =
        document.getElementById("imagePlaceholder");

    const imagePreview =
        document.getElementById("imagePreview");

    const removeImageBtn =
        document.getElementById("removeImageBtn");

    const featureInput =
        document.getElementById("featureInput");

    const addFeatureBtn =
        document.getElementById("addFeatureBtn");

    const featuresList =
        document.getElementById("featuresList");

    const descriptionCount =
        document.getElementById("descriptionCount");

    const saveDraftBtn =
        document.getElementById("saveDraftBtn");

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");


    let features = [];

    let uploadedImage = "";
    let imageLoading=false, saving=false;
    const repo=window.EventBoxShopServices;
    for(const id of ['advanceBooking','maxBookings'])document.getElementById(id)?.closest('.form-group')?.setAttribute('hidden','');
    function returnToServices(){
        try{if(window.top!==window){const close=window.top.document.querySelector('#eventboxPageDialog.is-open .eb-dialog-close');if(close){close.click();return;}}}catch(_){}
        window.location.href='shopowner-services.html';
    }
    const editId=new URLSearchParams(location.search).get('id');
    let currentService=null;
    try{repo.owner();if(editId)currentService=repo.get(editId);}catch(error){alert(error.message);serviceForm.querySelectorAll('button').forEach(button=>button.disabled=true);return;}


    // DESCRIPTION COUNT

    serviceDescription.addEventListener(
        "input",
        function () {

            descriptionCount.textContent =
                `${serviceDescription.value.length} / 500`;

        }
    );


    // PRICE TYPE

    priceType.addEventListener(
        "change",
        function () {

            if (priceType.value === "Custom") {

                priceField.style.display = "none";

                servicePrice.value = "";

            } else {

                priceField.style.display = "block";

            }

        }
    );


    // IMAGE

    uploadBox.addEventListener(
        "click",
        function () {

            serviceImage.click();

        }
    );


    serviceImage.addEventListener(
        "change",
        function () {

            const file =
                serviceImage.files[0];

            if (!file) {
                return;
            }


            if (!file.type.startsWith("image/")) {

                alert("Please select an image file.");

                return;
            }


            if(file.size>2*1024*1024){alert('Select an image smaller than 2 MB.');serviceImage.value='';return;}
            imageLoading=true;
            const reader = new FileReader();
            reader.onerror=()=>{imageLoading=false;alert('Could not read the selected image.');};


            reader.onload =
                function (event) {

                    imageLoading=false;
                    uploadedImage =
                        event.target.result;

                    imagePreview.src =
                        uploadedImage;

                    imagePreview.style.display =
                        "block";

                    imagePlaceholder.style.display =
                        "none";

                    removeImageBtn.style.display =
                        "inline-block";

                };


            reader.readAsDataURL(file);

        }
    );


    uploadBox.tabIndex=0;uploadBox.setAttribute('role','button');uploadBox.setAttribute('aria-label','Upload service image');
    uploadBox.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();serviceImage.click();}});
    removeImageBtn.addEventListener(
        "click",
        function () {

            uploadedImage = "";

            serviceImage.value = "";

            imagePreview.src = "";

            imagePreview.style.display =
                "none";

            imagePlaceholder.style.display =
                "block";

            removeImageBtn.style.display =
                "none";

        }
    );


    // FEATURES

    function renderFeatures() {

        featuresList.innerHTML = "";


        features.forEach(
            function (feature, index) {

                const item =
                    document.createElement("div");

                item.className =
                    "feature-item";


                item.innerHTML = `

                    <div>
                        <i class="fa-solid fa-circle-check"></i>
                        <span></span>
                    </div>

                    <button
                        type="button"
                        class="remove-feature-btn"
                        data-index="${index}"
                    >
                        <i class="fa-solid fa-xmark"></i>
                    </button>

                `;


                item.querySelector('span').textContent=feature;
                item.querySelector('button').setAttribute('aria-label','Remove feature: '+feature);
                featuresList.appendChild(item);

            }
        );


        document
            .querySelectorAll(".remove-feature-btn")
            .forEach(
                function (button) {

                    button.addEventListener(
                        "click",
                        function () {

                            const index =
                                Number(
                                    this.dataset.index
                                );


                            features.splice(
                                index,
                                1
                            );


                            renderFeatures();

                        }
                    );

                }
            );

    }


    function addFeature() {

        const value =
            featureInput.value.trim();


        if (!value) {
            return;
        }


        if (features.includes(value)) {

            alert(
                "This feature is already added."
            );

            return;
        }


        features.push(value);

        featureInput.value = "";

        renderFeatures();

    }


    addFeatureBtn.addEventListener(
        "click",
        addFeature
    );


    featureInput.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                addFeature();

            }

        }
    );


    // VALIDATION

    function clearErrors() {

        document.getElementById(
            "nameError"
        ).textContent = "";

        document.getElementById(
            "categoryError"
        ).textContent = "";

        document.getElementById(
            "descriptionError"
        ).textContent = "";

        document.getElementById(
            "priceError"
        ).textContent = "";

    }


    function validateForm() {

        clearErrors();

        let isValid = true;


        if (
            serviceName.value.trim().length < 3
        ) {

            document.getElementById(
                "nameError"
            ).textContent =
                "Service name must contain at least 3 characters.";

            isValid = false;

        }


        if (!serviceCategory.value) {

            document.getElementById(
                "categoryError"
            ).textContent =
                "Please select a service category.";

            isValid = false;

        }


        if (
            serviceDescription
                .value
                .trim()
                .length < 10
        ) {

            document.getElementById(
                "descriptionError"
            ).textContent =
                "Please enter at least 10 characters.";

            isValid = false;

        }


        if (
            priceType.value !== "Custom"
            &&
            (
                servicePrice.value === "" || !Number.isFinite(Number(servicePrice.value))
                ||
                Number(servicePrice.value) < 0
            )
        ) {

            document.getElementById(
                "priceError"
            ).textContent =
                "Please enter a valid price.";

            isValid = false;

        }


        for(const input of [serviceDuration,maxBookings]){if(input.value!==''&&(!Number.isFinite(Number(input.value))||Number(input.value)<0||!Number.isInteger(Number(input.value)))){input.setCustomValidity('Enter a non-negative whole number.');input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});isValid=false;break;}}
        return isValid;

    }


    // LOCATION

    function getSelectedLocation() {

        const selected =
            document.querySelector(
                'input[name="serviceLocation"]:checked'
            );


        return selected
            ? selected.value
            : "At Shop";

    }


    // LOCAL STORAGE

    function getStoredServices(){return repo.list();}


    function saveServices(services){repo.save(services);}


    function createServiceObject(
        statusOverride
    ) {

        return {

            

            name:
                serviceName.value.trim(),

            category:
                serviceCategory.value,

            description:
                serviceDescription
                    .value
                    .trim(),

            status:
                statusOverride ||
                serviceStatus.value,

            priceType:
                priceType.value,

            price:
                priceType.value === "Custom"
                    ? null
                    : Number(
                        servicePrice.value || 0
                    ),

            duration:
                Number(
                    serviceDuration.value || 0
                ),

            durationUnit:
                durationUnit.value,

            advanceBooking:
                advanceBooking.value,

            maxBookings:
                Number(
                    maxBookings.value || 0
                ),

            location:
                getSelectedLocation(),

            city:
                serviceCity.value.trim(),

            area:
                serviceArea.value.trim(),

            image:
                uploadedImage,

            features:
                features,

            createdAt:
                new Date().toISOString()

        };

    }


    function storeService(service){
      try{const {createdAt,...fields}=service;repo.upsert(fields,editId);return true;}catch(error){alert(error.message);saving=false;serviceForm.querySelectorAll('button').forEach(button=>button.disabled=false);return false;}
    }


    // TOAST

    function showToast(message) {

        toastMessage.textContent =
            message;

        toast.classList.add("show");


        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2000
        );

    }


    // ADD SERVICE

    serviceForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();
            if(saving)return;
            if(imageLoading){alert('Wait for the image to finish loading.');return;}
            if (!validateForm()) {
                return;
            }


            saving=true;serviceForm.querySelectorAll('button').forEach(button=>button.disabled=true);
            const service = createServiceObject();


            if(!storeService(service))return;


            showToast(
                editId ? "Service updated successfully." : "Service added successfully."
            );


            setTimeout(
                function () {

                    returnToServices();

                },
                700
            );

        }
    );


    // SAVE DRAFT

    saveDraftBtn.addEventListener(
        "click",
        function () {

            if(saving)return;
            if(imageLoading){alert('Wait for the image to finish loading.');return;}
            if (!serviceName.value.trim()) {

                document.getElementById(
                    "nameError"
                ).textContent =
                    "Enter a service name first.";

                return;

            }


            saving=true;serviceForm.querySelectorAll('button').forEach(button=>button.disabled=true);
            const service = createServiceObject("Draft");


            if(!storeService(service))return;


            showToast(
                "Service saved as draft."
            );


            setTimeout(
                function () {

                    returnToServices();

                },
                700
            );

        }
    );


    // OWNER

    function loadOwnerInfo() {

        const currentUser = EventBoxAuth.current();


        if (!currentUser) {
            return;
        }


        document.getElementById(
            "ownerName"
        ).textContent =
            currentUser.name ||
            currentUser.businessName ||
            "Shop Owner";

    }


    // LOGOUT

    document
        .getElementById("logoutBtn")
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


    // Restore the full record when editing; preserve fields not represented by this form.
    if(currentService){
      const fieldMap={serviceName:'name',serviceCategory:'category',serviceStatus:'status',serviceDescription:'description',priceType:'priceType',servicePrice:'price',serviceDuration:'duration',durationUnit:'durationUnit',advanceBooking:'advanceBooking',maxBookings:'maxBookings',serviceCity:'city',serviceArea:'area'};
      for(const [id,key] of Object.entries(fieldMap)){const el=document.getElementById(id);if(currentService[key]!=null){if(el.tagName==='SELECT'&&!Array.from(el.options).some(o=>o.value===String(currentService[key])))el.add(new Option(currentService[key],currentService[key]));el.value=el.type==='number'&&Number(el.min)>0&&Number(currentService[key])===0?'':currentService[key];}}
      features=Array.isArray(currentService.features)?[...currentService.features]:[];
      uploadedImage=currentService.image||'';
      if(uploadedImage){imagePreview.src=uploadedImage;imagePreview.style.display='block';imagePlaceholder.style.display='none';removeImageBtn.style.display='inline-block';}
      document.querySelectorAll('input[name="serviceLocation"]').forEach(input=>input.checked=input.value===currentService.location);
      document.querySelector('h1').textContent='Edit Service';document.title='Edit Service | Event Box';
      serviceForm.querySelector('[type="submit"]').textContent='Save Changes';
      descriptionCount.textContent=serviceDescription.value.length+' / 500';
      priceType.dispatchEvent(new Event('change'));
    }
    // INITIAL

    loadOwnerInfo();

    renderFeatures();

});
