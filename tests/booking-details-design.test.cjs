const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const js=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-booking-details.js','utf8');
test('booking actions use branded dialogs instead of native prompts',()=>{
 assert(!/\b(?:window\.)?(?:confirm|prompt|alert)\s*\(/.test(js));
 assert(js.includes('showModal()'));
});
test('details render event and offer cards and history timeline',()=>{
 for(const name of ['booking-event-card','price-offer-card','booking-timeline','offer-inclusions'])assert(js.includes(name),name);
 assert(js.includes('bookingAction'));
});
test('older compiled views still load the booking design',()=>{
 assert(js.includes("document.body.classList.add('booking-detail-view')"));
 assert(js.includes('customer-price-offer.css?v=request-history-3'));
});
