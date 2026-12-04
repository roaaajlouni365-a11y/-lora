const summaryOccasion =
    document.getElementById("summaryOccasion");

const summaryBudget =
    document.getElementById("summaryBudget");

const summaryRelationship =
    document.getElementById("summaryRelationship");

const summaryInterests =
    document.getElementById("summaryInterests");

const changePreferencesBtn =
    document.getElementById("changePreferencesBtn");

const viewProductButtons =
    document.querySelectorAll(".view-product-btn");


// Get saved preferences
const savedPreferences =
    localStorage.getItem("giftPreferences");


if (savedPreferences) {

    const preferences =
        JSON.parse(savedPreferences);

    summaryOccasion.textContent =
        preferences.occasion;

    summaryBudget.textContent =
        preferences.budget + " JD";

    summaryRelationship.textContent =
        preferences.relationship;

    summaryInterests.textContent =
        preferences.interests;

}


// Change Preferences
changePreferencesBtn.addEventListener(
    "click",
    function () {

        window.location.href =
            "customer-budget-preferences.html";

    }
);


// View Product Details
viewProductButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const productCard =
            button.closest(".suggestion-card");

        const productId =
            productCard.dataset.productId;

        EventBoxPopup.navigate(
            "customer-product-details.html?id=" +
            encodeURIComponent(productId)
        );

    });

});
