const startRecommendationBtn =
    document.getElementById("startRecommendationBtn");

startRecommendationBtn.addEventListener("click", function () {

    window.location.href =
        "customer-budget-preferences.html" + location.search;

});
document.addEventListener('DOMContentLoaded',()=>{const h=document.querySelector('main h1');if(h)h.textContent=localStorage.getItem('eb-lang')==='ar'?'مساعد إيلورا الذكي للهدايا':'Élora AI Gift Assistant';const main=document.querySelector('main');if(main&&!main.querySelector('.ai-back')){const back=document.createElement('a');back.className='ai-back';back.href='customer-categories.html';back.textContent=localStorage.getItem('eb-lang')==='ar'?'العودة إلى التسوق':'← Back to shopping';main.prepend(back)}});