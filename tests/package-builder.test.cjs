const test=require('node:test'),assert=require('node:assert/strict');
const B=require('../Web/wwwroot/Customer/customer.js/customer-package-builder.js');
const owner={role:'ShopOwner',accountApprovalStatus:'Approved',accountAccessStatus:'Active'};
const market={ownerFor:p=>p.owner||owner,catalogueVisible:p=>p.visible!==false};
const normalize=x=>x;
const cake={id:'cake',__source:'shopProducts',name:'Fixture cake',category:'Cakes',price:20,stockQuantity:4};
const flowers={id:'flowers',__source:'shopProducts',name:'Fixture flowers',category:'Flowers',price:10,stockQuantity:2};
const selection={Cakes:{id:'cake',source:'shopProducts'},Flowers:{id:'flowers',source:'shopProducts'}};
test('Package contains chosen real product identities and grouping metadata, not preset templates',()=>{
  const rows=B.buildLines([cake,flowers],selection,market,normalize,'pkg-fixture','Custom gift package','Happy birthday');
  assert.deepEqual(rows.map(x=>[x.id,x.price,x.quantity]),[['cake',20,1],['flowers',10,1]]);
  assert.ok(rows.every(x=>x.options.packageId==='pkg-fixture'&&x.options.giftMessage==='Happy birthday'));
  assert.deepEqual(rows.map(x=>x.options.packagePart),['Cakes','Flowers']);
});
test('Variants require an explicit available choice and use its current price',()=>{
  const p={...cake,variants:[{id:'blue',name:'Blue',price:25,stockQuantity:2},{id:'red',price:30,stockQuantity:0},{id:'off',price:1,stock:2,available:false}]};
  assert.equal(B.resolve([p],selection.Cakes,'Cakes',market),null);
  assert.deepEqual(B.availableVariants(p).map(x=>x.id),['blue']);
  assert.equal(B.resolve([p],{...selection.Cakes,variantId:'blue'},'Cakes',market).price,25);
  assert.equal(B.resolve([p],{...selection.Cakes,variantId:'red'},'Cakes',market),null);
});
test('Stale prices from saved selections are ignored and zero prices stay valid',()=>{
  const saved={...selection,Cakes:{...selection.Cakes,price:0.01}};
  const rows=B.buildLines([{...cake,price:27},flowers],saved,market,normalize,'pkg','Package','');assert.equal(rows[0].price,27);
  assert.equal(B.resolve([{...cake,price:0}],selection.Cakes,'Cakes',market).price,0);
});
test('Unavailable products, inactive shops, invalid amounts and wrong source identities are rejected',()=>{
  for(const p of [{...cake,stock:0,stockQuantity:0},{...cake,availability:false},{...cake,visible:false},{...cake,price:-1},{...cake,price:'bad'},{...cake,owner:{...owner,accountAccessStatus:'Suspended'}},{...cake,owner:{...owner,accountApprovalStatus:'Pending'}}])assert.equal(B.eligible(p,market),false);
  assert.equal(B.resolve([cake],{...selection.Cakes,source:'other'},'Cakes',market),null);
});
test('All four shopping categories are supported while services cannot be packaged as products',()=>{
  for(const category of B.categories)assert.ok(B.eligible({...cake,category},market));
  assert.equal(B.eligible({...cake,category:'Photography'},market),false);
});
test('Incomplete and stale packages fail before any cart save can be attempted',()=>{
  assert.throws(()=>B.buildLines([cake],{Cakes:selection.Cakes},market,normalize,'pkg','Package',''),/at least two/);
  assert.throws(()=>B.buildLines([cake,{...flowers,stockQuantity:0}],selection,market,normalize,'pkg','Package',''),/no longer available/);
});
