const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-category-shop.js','utf8');
const catalogue=source.slice(source.indexOf(' const catalogue='),source.indexOf('\n const occasions='));
function listings(isService){
  const M={
    productCategoryNames:()=>['Gifts','Cakes','Chocolate','Flowers'],
    products:()=>[{id:'gift',category:'Gifts',owner:'approved'},{id:'cake',category:'Cakes',owner:'approved'},{id:'hidden',category:'Flowers',owner:'approved',hidden:true},{id:'inactive-shop',category:'Chocolate',owner:'inactive'}],
    shops:()=>[{id:'approved'}],ownerFor:p=>({id:p.owner}),
    coordinators:()=>[{id:'public-coordinator',canonicalOwnerId:'coordinator',businessName:'Fixture business'}],
    catalogueVisible:p=>!p.hidden,
    serviceGroup:Function('scalar',fs.readFileSync('Web/wwwroot/js/eventbox-marketplace.js','utf8').match(/function serviceGroup\(s\)\{.*\}/)[0]+'return serviceGroup;')(v=>v==null?'':String(v).trim()),
    // The marketplace applies provider approval itself when asked for the public list.
    services:publicView=>[{id:'photo',coordinatorId:'coordinator',category:'Photography'},{id:'workshop',coordinatorId:'coordinator',category:'Handmade workshop'},{id:'venue',coordinatorId:'coordinator',category:'Venue'},{id:'planning',coordinatorId:'coordinator',category:'Event planning'},{id:'hidden-service',coordinatorId:'coordinator',category:'Photography',hidden:true},{id:'unapproved',coordinatorId:'other',category:'Photography'}].filter(s=>publicView!==true||s.coordinatorId==='coordinator')
  };
  return JSON.parse(JSON.stringify(vm.runInNewContext(catalogue+';catalogue();',{M,window:{},isService,visible:p=>!p.hidden})));
}
test('Shop contains only visible physical products from available shops',()=>{
  assert.deepEqual(listings(false).map(x=>x.id),['gift','cake']);
});
test('Services contains approved coordinator listings only and preserves service identity',()=>{
  const rows=listings(true);assert.deepEqual(rows.map(x=>x.category),['Photography','Activities','Venues','Events']);
  assert.ok(rows.every(x=>x.kind==='service'&&x.coordinatorId==='coordinator'));
});
test('Search, category and scroll preferences are isolated between shop and services',()=>{
  assert.ok(source.includes("const preferenceKey='eb.ui.marketplace.'+(isService?'services':'shop')"));
  assert.ok(source.includes('sessionStorage.getItem(preferenceKey'));
  assert.ok(source.includes('sessionStorage.setItem(preferenceKey'));
});
test('Both catalogue routes share the original layout with separate category sets',async()=>{
  for(const [page,mode,categories] of [['customer-categories','shop',['All','Gifts','Cakes','Chocolate','Flowers']],['customer-services','services',['All','Events','Photography','Venues','Activities']]]){
    const r=await fetch('http://localhost:5050/Customer/customer.html/'+page+'.html');assert.equal(r.status,200);
    const html=await r.text();assert.ok(html.includes('data-catalogue-mode="'+mode+'"'));
    assert.deepEqual([...html.matchAll(/data-shop-category="([^"]+)"/g)].map(x=>x[1]),categories);
    assert.ok(html.includes('customer-category-shop.js'));assert.ok(html.includes('/Share/elora-dark-theme.css'));
  }
});
test('Legacy service links preserve query parameters and resolve to the services page',async()=>{
  for(const page of ['customer-category-products','customer-categories']){
    const r=await fetch('http://localhost:5050/Customer/customer.html/'+page+'.html?category=Photography&from=home-inspiration',{redirect:'manual'});
    assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/Customer/'+page+'?category=Photography&from=home-inspiration');
    const next=await fetch('http://localhost:5050'+r.headers.get('location'),{redirect:'manual'});
    assert.equal(next.status,302);assert.equal(next.headers.get('location'),'/Customer/customer-services?category=Photography&from=home-inspiration');
  }
});
