const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/js/eventbox-core.js'),'utf8');
const moduleSource=source.slice(source.indexOf('// Open existing record/detail'),source.indexOf('// Card payments (Stripe Checkout)'));
const LEGACY='/shopOwner/shopowner.html/shopowner-products.html',CURRENT='/shopOwner/shopowner-products';
function setup(listPath=LEGACY){
 const elements={};
 function element(){const classes=new Set();return {listeners:{},classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)},addEventListener(k,fn){this.listeners[k]=fn;},setAttribute(){},appendChild(){},focus(){this.focused=true;},isConnected:true};}
 const frame=element(),close=element(),back=element(),title=element(),layer=element();
 layer.querySelector=q=>({'iframe':frame,'.eb-dialog-close':close,'.eb-dialog-back':back,'#ebDialogTitle':title})[q];
 const base='http://localhost:5050',href=base+listPath+'?category=Chocolate';
 const location=new URL(href);location.reload=()=>{throw Error('Unexpected list reload');};
 const body=element(),document={body,head:element(),readyState:'complete',scripts:[{src:base+'/js/eventbox-core.js'}],createElement:tag=>tag==='div'?layer:element(),getElementById:()=>null,addEventListener(k,fn){elements[k]=fn;}};
 const window={addEventListener(){}};window.top=window;window.location=location;
 // The server reports the older address of the page whichever address opened it.
 window.EloraPagePath=()=>LEGACY;
 vm.runInNewContext(moduleSource,{window,document,location,URL});
 const opener=element();opener.href=base+'/shopOwner/shopowner.html/shopowner-add-product.html?id=test-only';opener.textContent='Edit';opener.hasAttribute=()=>false;
 const click=link=>({target:{closest:()=>link},button:0,preventDefault(){this.prevented=true;}});
 elements.click(click(opener));
 function loaded(url){const doc={location:{href:url},head:element(),addEventListener(k,fn){this[k]=fn;}};frame.contentDocument=doc;frame.contentWindow={performance:{getEntriesByType:()=>[{name:url}]}};frame.listeners.load();return doc;}
 const doc=loaded(opener.href);
 return{frame,layer,body,opener,doc,click,loaded,href,location};
}
for(const listPath of [LEGACY,CURRENT])for(const label of ['Back to Products','Cancel'])test(label+' closes the editor instead of loading the list in its iframe: '+listPath,()=>{
 const s=setup(listPath);const event=s.click({href:s.href,hasAttribute:()=>false});s.doc.click(event);
 assert.equal(event.prevented,true);assert.equal(s.frame.src,'about:blank');s.frame.listeners.load();
 assert.equal(s.layer.classList.contains('is-open'),false);assert.equal(s.body.classList.contains('eb-dialog-open'),false);assert.equal(s.opener.focused,true);assert.equal(s.location.href,s.href);
});
for(const listPath of [LEGACY,CURRENT])test('programmatic navigation to the parent product list also closes the dialog: '+listPath,()=>{const s=setup(listPath);s.loaded(s.href);assert.equal(s.frame.src,'about:blank');s.frame.listeners.load();assert.equal(s.layer.classList.contains('is-open'),false);});
test('other navigation is not intercepted as a return to products',()=>{const s=setup(),event=s.click({href:'http://localhost:5050/shopOwner/shopowner.html/shopowner-dashboard.html'});s.doc.click(event);assert.equal(event.prevented,undefined);assert.equal(s.layer.classList.contains('is-open'),true);});
