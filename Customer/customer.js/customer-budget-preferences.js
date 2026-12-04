const preferencesForm =
    document.getElementById("giftPreferencesForm");

const backBtn =
    document.getElementById("backBtn");


backBtn.addEventListener("click", function () {

    window.location.href =
        "customer-ai-recommendation.html";

});


preferencesForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const occasion =
        document.getElementById("occasion").value;

    const budget =
        document.getElementById("budget").value;

    const recipientAge =
        document.getElementById("recipientAge").value;

    const relationship =
        document.getElementById("relationship").value;

    const interests =
        document.getElementById("interests").value.trim();

    const notes =
        document.getElementById("notes").value.trim();


    if (
        occasion === "" ||
        budget === "" ||
        recipientAge === "" ||
        relationship === "" ||
        interests === ""
    ) {
        alert("Please complete all required fields.");
        return;
    }


    const preferences = {
        occasion: occasion,
        budget: Number(budget),
        recipientAge: Number(recipientAge),
        relationship: relationship,
        interests: interests,
        notes: notes
    };


    console.log("Gift Preferences:", preferences);


    // Temporary storage until backend is connected
    localStorage.setItem(
        "giftPreferences",
        JSON.stringify(preferences)
    );


    window.location.href =
        "customer-ai-suggestions.html";

});