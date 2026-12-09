const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/shopOwner/shopowner.js/shopowner-product-repository.js'),'utf8');
function setup({failure=false,parentId='owner-fixture'}={}){
 const owner={id:'owner-fixture',role:'ShopOwner',businessCategory:'Chocolate',accountAccessStatus:'Active',accountApprovalStatus:'Approved'};
 let childRows=[],parentRows=[],events=[],localEvents=[];
 const parent={EventBoxAuth:{current:()=>({...owner,id:parentId})},EloraServerState:{accept:keys=>parentRows=keys.shopProducts},CustomEvent:function(type,options){this.type=type;this.detail=options?.detail;},dispatchEvent:event=>events.push(event)};
 const window={top:parent,crypto:{randomUUID:()=> 'new-product-fixture'},EventBoxAuth:{current:()=>owner,users:()=>[owner],KEYS:{session:'session'},read:()=>({role:'ShopOwner',userId:owner.id})},dispatchEvent:e=>localEvents.push(e)};
 const storage={getItem:()=>JSON.stringify(childRows),setItem(key,json){if(failure)throw Error('Backend rejected this upload');childRows=JSON.parse(json).map(p=>({...p,image:'/server-confirmed-image.webp'}));}};
 const context=vm.createContext({window,localStorage:storage,CustomEvent:parent.CustomEvent,console});vm.runInContext(fs.readFileSync(path.join(__dirname,'../Web/wwwroot/Share/eventbox-categories.js'),'utf8'),context);vm.runInContext(source,context);
 return{repo:window.EventBoxShopProducts,rows:()=>parentRows,events:()=>events,localEvents:()=>localEvents};
}
test('confirmed create immediately updates parent snapshot and notifies its list',()=>{
 const s=setup();s.repo.create({name:'Unit fixture',category:'Chocolate',price:1},2);
 assert.equal(s.rows().length,1);assert.equal(s.rows()[0].image,'/server-confirmed-image.webp');assert.equal(s.events()[0].detail.action,'created');assert.equal(s.events()[0].detail.ownerId,'owner-fixture');
});
test('confirmed edit also updates parent without a page reload',()=>{
 const s=setup();s.repo.create({name:'Unit fixture',category:'Chocolate',price:1},2);s.repo.update('prd_new-product-fixture',{name:'Updated fixture'},{},'owner-fixture');
 assert.equal(s.rows()[0].name,'Updated fixture');assert.equal(s.events().at(-1).detail.action,'updated');
});
test('failed backend save does not publish a success or change parent records',()=>{
 const s=setup({failure:true});assert.throws(()=>s.repo.create({name:'Unit fixture',category:'Chocolate',price:1},2),/Backend rejected/);assert.equal(s.events().length,0);assert.equal(s.localEvents().length,0);assert.equal(s.rows().length,0);
});
test('different parent account never receives product data',()=>{
 const s=setup({parentId:'other-owner'});s.repo.create({name:'Unit fixture',category:'Chocolate',price:1},2);assert.equal(s.events().length,0);assert.equal(s.rows().length,0);
});
