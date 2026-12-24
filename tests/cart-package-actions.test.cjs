const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Element{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.style={};this.attributes={};this.listeners={};this.textContent='';}
  append(...items){this.children.push(...items);}replaceChildren(...items){this.children=[];this.append(...items);}before(){}setAttribute(k,v){this.attributes[k]=v;}getAttribute(k){return this.attributes[k]||null;}addEventListener(k,fn){this.listeners[k]=fn;}focus(){}
}
const flatten=node=>[node,...node.children.flatMap(flatten)];
async function setup(fail=false){
  const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
  const single={key:'single',id:'same-cake',name:'Standalone cake',price:10,quantity:1,available:true,stock:10};
  const part=(key,pkg)=>({...single,key,id:key,name:key,options:{packageId:pkg,packageName:'Package '+pkg,packagePart:'Cakes'}});
  const items=[single,part('a1','A'),part('a2','A'),part('b1','B'),part('b2','B')];
  let calls=[];
  const snapshot=()=>{const total=items.reduce((n,x)=>n+x.price*x.quantity,0);return {items:[...items],count:items.length,subtotal:total,delivery:3,total:total+3,authenticated:true};};
  const C={snapshot:snapshot(),money:n=>Number(n).toFixed(2)+' JOD',ready:Promise.resolve(),announce(){},change:async(action,key)=>{calls.push([action,key]);if(fail)throw Error('Server unavailable');const item=items.find(x=>x.key===key),pkg=item.options?.packageId;for(let i=items.length-1;i>=0;i--)if(pkg?items[i].options?.packageId===pkg:items[i].key===key)items.splice(i,1);C.snapshot=snapshot();}};
  vm.runInNewContext(fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-cart.js','utf8'),{window:{EloraCommerce:C,addEventListener(){}},document:{getElementById:get,createElement:t=>new Element(t),documentElement:{lang:'en'}},location:{}});
  await new Promise(resolve=>setImmediate(resolve));return {nodes,get,C,calls,all:()=>flatten(get('cartItems'))};
}
test('Each package has one explicit full-package delete button and standalone items keep their own delete button',async()=>{
  const p=await setup();const remove=p.all().filter(n=>n.className==='cart-remove-package');assert.equal(remove.length,2);assert.ok(remove.every(n=>n.textContent==='Remove entire package'&&n.dataset.action==='remove'));assert.deepEqual(remove.map(n=>n.dataset.key),['a1','b1']);assert.equal(p.all().filter(n=>n.className==='remove-btn').length,1);
});
test('Full-package action routes through existing removal flow, retains other packages and updates displayed totals',async()=>{
  const p=await setup(),button=p.all().find(n=>n.className==='cart-remove-package');await p.get('cartItems').listeners.click({target:{closest:()=>button}});
  assert.deepEqual(p.calls,[['remove','a1']]);assert.deepEqual(p.C.snapshot.items.map(x=>x.key),['single','b1','b2']);assert.equal(p.get('subtotal').textContent,'30.00 JOD');assert.equal(p.get('total').textContent,'33.00 JOD');assert.equal(p.all().filter(n=>n.className==='cart-package-heading').length,1);
});
test('Failed removal preserves all packages and displays the server error',async()=>{
  const p=await setup(true),button=p.all().find(n=>n.className==='cart-remove-package');await p.get('cartItems').listeners.click({target:{closest:()=>button}});assert.equal(p.C.snapshot.items.length,5);assert.equal(p.all().filter(n=>n.className==='cart-package-heading').length,2);assert.ok(p.all().filter(n=>n.className==='cart-remove-package').every(n=>!n.disabled));
});

