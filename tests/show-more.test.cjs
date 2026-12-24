const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
class Element {
  constructor(tag='div') { this.tagName=tag.toUpperCase(); this.children=[]; this.dataset={}; this.style={}; this.attributes={}; this.hidden=false; this.isConnected=true; this.events={}; const classes=new Set(); this.classList={add:x=>classes.add(x),contains:x=>classes.has(x)}; }
  setAttribute(k,v){this.attributes[k]=v;}
  removeAttribute(k){delete this.attributes[k];}
  append(...items){this.children.push(...items); for(const n of items)if(typeof n==='object')n.parentElement=this;}
  replaceChildren(...items){this.children=[];this.append(...items);}
  addEventListener(k,fn){this.events[k]=fn;}
  querySelector(){return null;}
  closest(){return null;}
  after(n){this.afterNode=n;}
  remove(){this.isConnected=false;}
}
function setup({arabic=false,rows=0}={}){
  const list=new Element();list.id='inventoryGrid';for(let n=0;n<rows;n++)list.append(new Element());
  const callbacks={},observers=[];
  const document={readyState:'loading',documentElement:{lang:arabic?'ar':'en'},head:new Element('head'),body:new Element('body'),createElement:t=>new Element(t),querySelectorAll:()=>rows&&list.isConnected?[list]:[],addEventListener:(k,fn)=>callbacks[k]=fn};
  const location={pathname:'/ShopOwner/shopowner.html/shopowner-inventory.html'},window={location};vm.runInNewContext(fs.readFileSync('Web/wwwroot/Share/elora-show-more.js','utf8'),{window,document,localStorage:{getItem:()=>null},location,MutationObserver:class{constructor(fn){observers.push(fn)}observe(){}},requestAnimationFrame:fn=>fn()});
  return {window,document,list,callbacks,observers};
}
test('Show more retains original items and their listeners across three cumulative batches',()=>{
  const s=setup({rows:30});s.callbacks.DOMContentLoaded();const first=s.list.children[0];let clicked=false;first.events.click=()=>clicked=true;
  const shown=()=>s.list.children.filter(r=>!('data-eb-more-hidden' in r.attributes)).length;
  assert.equal(shown(),12);s.list.afterNode.children[2].events.click();assert.equal(shown(),24);s.list.afterNode.children[2].events.click();assert.equal(shown(),30);
  assert.equal(s.list.afterNode.children.length,2);assert.equal(s.list.children[0],first);first.events.click();assert.equal(clicked,true);
});
test('Filtering resets visible limit and counts only matching records',()=>{
  const s=setup({rows:30});s.callbacks.DOMContentLoaded();s.list.afterNode.children[2].events.click();
  s.list.children.slice(0,15).forEach(r=>r.hidden=true);s.observers[0]([{type:'attributes',target:s.list.children[0]}]);
  assert.equal(s.list.afterNode.children[0].textContent,'Showing 12 of 15');
  s.list.afterNode.children[2].events.click();assert.equal(s.list.afterNode.children[0].textContent,'Showing 15 of 15');
});
test('Replacing data resets the limit; disconnected lists remove orphan controls',()=>{
  const s=setup({rows:30});s.callbacks.DOMContentLoaded();s.list.afterNode.children[2].events.click();s.observers[0]([{type:'childList',target:s.list}]);
  assert.equal(s.list.afterNode.children[0].textContent,'Showing 12 of 30');s.list.isConnected=false;s.observers[0]([{type:'childList',target:s.document.body}]);assert.equal(s.list.afterNode.isConnected,false);
});
test('Empty sets and short lists do not expose unnecessary Show more buttons',()=>{
  const s=setup({rows:4});s.callbacks.DOMContentLoaded();assert.equal(s.list.afterNode.hidden,true);const host=new Element();s.window.EloraShowMore.render(host,0,0,()=>{});assert.equal(host.hidden,true);assert.equal(host.children.length,0);
});
test('Arabic labels, accessible progress and processing lock are supported',()=>{
  const s=setup({arabic:true}),host=new Element();s.window.EloraShowMore.render(host,12,30,()=>{},true);
  assert.equal(host.children[0].textContent,'عرض 12 من 30');assert.equal(host.children[1].value,12);assert.equal(host.children[1].max,30);assert.equal(host.children[2].disabled,true);assert.equal(host.children[2].textContent,'جارٍ التحميل…');
});
test('Shared component is included in every runtime page with the shared theme',()=>{
  const path=require('node:path');function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)])}
  for(const p of walk('Web/Areas').filter(p=>p.endsWith('.cshtml'))){const s=fs.readFileSync(p,'utf8');if(s.includes('/Share/elora-theme.js'))assert.ok(s.includes('/Share/elora-show-more.js'),p);}
});

