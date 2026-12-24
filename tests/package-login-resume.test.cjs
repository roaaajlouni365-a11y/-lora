const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const B=require('../Web/wwwroot/Customer/customer.js/customer-package-builder.js');
const source=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-package-builder.js','utf8');
const actionKey='eb.ui.custom-package.add-intent.v1',draftKey='eb.ui.custom-package.v1';
function storage(){const values=new Map();return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};}
class Element{
  constructor(){this.value='';this.disabled=false;this.dataset={};this.attributes={};this.textContent='';this.listeners={};}
  setAttribute(k,v){this.attributes[k]=v;}addEventListener(k,fn){this.listeners[k]=fn;}querySelector(){return new Element();}
}
const products=[{id:'cake',__source:'shopProducts',category:'Cakes',name:'Fixture cake',price:20,stock:4},{id:'flowers',__source:'shopProducts',category:'Flowers',name:'Fixture flowers',price:10,stock:4}];
const selections={Cakes:{id:'cake',source:'shopProducts'},Flowers:{id:'flowers',source:'shopProducts'}};
function state(){const s=storage();s.setItem(draftKey,JSON.stringify({selections,active:'Cakes',message:'Happy birthday'}));return {storage:s,cart:[],saves:0,ids:0,redirects:[]};}
function page(shared,{logged=false,rows=products,failAfterCommit=false,refreshFailure=false}={}){
  const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
  const doc={readyState:'complete',documentElement:{},getElementById:get,querySelector:()=>new Element(),querySelectorAll:()=>[]};
  const owner={role:'ShopOwner',accountApprovalStatus:'Approved',accountAccessStatus:'Active'};
  const A={customerLoggedIn:()=>logged,current:()=>({id:'customer-fixture'}),id:()=>`pkg-${++shared.ids}`,requireCustomer:()=>shared.redirects.push('login'),getCart:()=>shared.cart,saveCart:(_id,cart)=>{shared.saves++;shared.cart=cart;if(failAfterCommit)throw Error('Connection lost after saving');return true;}};
  const root={document:doc,EventBoxAuth:A,EventBoxMarketplace:{products:()=>rows,ownerFor:()=>owner,catalogueVisible:()=>true},EventBoxTransactions:{validateCartQuantity:()=>({ok:true})},EloraCommerce:{ready:Promise.resolve(),refresh:async()=>{if(refreshFailure)throw Error('Network unavailable');}},EloraShowMore:{render(){}},addEventListener(){}};
  vm.runInNewContext(source,{window:root,document:doc,sessionStorage:shared.storage,localStorage:{getItem:()=>null},location:{href:'http://localhost/Customer/customer.html/customer-ready-packages.html',assign:p=>shared.redirects.push(p)},URL,CSS:{escape:String}});
  return {nodes,get,click:()=>get('addPackage').onclick()};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('An ordinary saved draft never auto-adds after sign-in',async()=>{const s=state();page(s,{logged:true});await settle();assert.equal(s.saves,0);assert.equal(s.cart.length,0);});
test('Guest Add then authenticated return automatically saves exactly once and opens Cart',async()=>{
  const s=state(),guest=page(s);await guest.click();assert.deepEqual(s.redirects,['login']);assert.equal(s.saves,0);assert.equal(JSON.parse(s.storage.getItem(actionKey)).state,'awaiting-login');
  const signed=page(s,{logged:true});assert.equal(signed.get('addPackage').disabled,true);await settle();
  assert.equal(s.saves,1);assert.equal(s.cart.length,2);assert.equal(new Set(s.cart.map(x=>x.options.packageId)).size,1);assert.equal(s.redirects.at(-1),'customer-cart.html');assert.equal(s.storage.getItem(actionKey),null);
  page(s,{logged:true});await settle();assert.equal(s.saves,1);
});
test('Changed stock blocks automatic save, preserves draft and does not retry on refresh',async()=>{
  const s=state();await page(s).click();const p=page(s,{logged:true,rows:[products[0],{...products[1],stock:0}]});await settle();assert.equal(s.saves,0);assert.match(p.get('packageFeedback').textContent,/no longer available/);assert.ok(s.storage.getItem(draftKey));assert.equal(JSON.parse(s.storage.getItem(actionKey)).state,'manual');page(s,{logged:true});await settle();assert.equal(s.saves,0);
});
test('A lost save response can be retried without duplicating the committed package',async()=>{
  const s=state();await page(s).click();page(s,{logged:true,failAfterCommit:true});await settle();assert.equal(s.saves,1);assert.equal(s.cart.length,2);const id=s.cart[0].options.packageId;
  const retry=page(s,{logged:true});await settle();assert.equal(s.saves,1);await retry.click();assert.equal(s.saves,1);assert.equal(s.cart.length,2);assert.equal(s.cart[0].options.packageId,id);assert.equal(s.redirects.at(-1),'customer-cart.html');
});
test('Network failure preserves draft and requires an explicit retry',async()=>{const s=state();await page(s).click();const p=page(s,{logged:true,refreshFailure:true});await settle();assert.equal(s.saves,0);assert.match(p.get('packageFeedback').textContent,/Network unavailable/);page(s,{logged:true});await settle();assert.equal(s.saves,0);});
test('Expired or edited login intentions cannot silently add a different package',()=>{
  const s=storage();let now=1000;const store=B.intentStore(s,actionKey,()=>now),sig=B.signature(selections,'Hi'),i=store.obtain(sig,()=> 'pkg-test');store.set(i,'awaiting-login');assert.equal(store.claim('changed'),null);
  store.set(i,'awaiting-login');now+=31*60*1000;assert.equal(store.claim(sig),null);
});
test('Only one claim is possible and stable IDs survive a failed attempt',()=>{
  const s=storage(),store=B.intentStore(s,actionKey),sig=B.signature(selections,'Hi'),i=store.obtain(sig,()=> 'pkg-test');store.set(i,'awaiting-login');assert.equal(store.claim(sig).id,'pkg-test');assert.equal(store.claim(sig),null);store.set(i,'manual');assert.equal(store.obtain(sig,()=> 'wrong-new-id').id,'pkg-test');
});
