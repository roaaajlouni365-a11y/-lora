const {test}=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('offer retains action IDs and uses dedicated presentation',()=>{
 const js=read('Web/wwwroot/Customer/customer.js/customer-booking-details.js');
 for(const token of ['price-offer-card','price-offer-badge','acceptPriceOffer','declinePriceOffer','bookingAction'])assert(js.includes(token),token);
});
test('shared sidebar enhancement supports focus, touch and current page',()=>{
 const js=read('Web/wwwroot/js/eventbox-sidebar-labels.js');
 for(const token of ['focusin','pointerenter','aria-expanded','aria-current'])assert(js.includes(token),token);
});
