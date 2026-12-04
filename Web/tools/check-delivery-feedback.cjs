const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('wwwroot/Customer/customer.js/customer-delivery-review.js','utf8');
function run(status,{dismissed=false,reviewed=false,otherOwner=false}={}){
 const events={},button={addEventListener(t,fn){this[t]=fn;}},dialog={setAttribute(){},addEventListener(){},showModal(){this.open=true;},close(){this.open=false;}},data={reviews:reviewed?[{customerId:'buyer',orderId:'order',productId:'product'}]:[],deliveryReviewPrompts:dismissed?[{id:'buyer:order:product'}]:[]};
 const user={id:'buyer',role:'Customer'},auth={current:()=>user,read:(key,fallback)=>data[key]||fallback};
 const context={window:{EventBoxAuth:auth,EventBoxMarketplace:{orders:()=>[{id:'order',customerId:otherOwner?'someone-else':'buyer',status,items:[{id:'product',name:'Cake'}]}],ownerFor:()=>({id:'shop'})},addEventListener(t,fn){events[t]=fn;}},document:{querySelector:()=>null,addEventListener(t,fn){if(t==='DOMContentLoaded')fn();},createElement:()=>dialog,body:{append(){}},getElementById:()=>button},URLSearchParams,location:{search:'?id=order'}};
 vm.runInNewContext(source,context);return {button,dialog};
}
assert.equal(run('Pending').button.disabled,true);
assert.equal(run('Delivered').button.disabled,false);
const manual=run('Delivered',{dismissed:true});manual.button.click();assert.equal(manual.dialog.open,true);
assert.equal(run('Delivered',{reviewed:true}).button.disabled,true);
assert.equal(run('Delivered',{otherOwner:true}).button.disabled,true);
console.log('Passed: pending, delivered, reopen after dismissal, duplicate review, ownership.');
