const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
function element() { return {value:'',textContent:'',hidden:false,dataset:{},options:[],listeners:{},setAttribute(){},add(v){this.options.push(v);},addEventListener(k,f){this.listeners[k]=f;},prepend(){},querySelectorAll(){return [];},reportValidity(){return true;},focus(){},closest(){return null;}}; }
function profile(ok=true,route='shopowner-profile') {
  const view=fs.readFileSync(path.join(root,`Web/Areas/ShopOwner/Views/Pages/${route}.cshtml`),'utf8');
  const nodes=Object.fromEntries([...view.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],element()]));
  const owner={id:'isolated-unit-fixture',role:'ShopOwner',businessName:'Fixture business',businessCategory:'Chocolate',description:'Fixture description',businessEmail:'fixture@example.invalid',businessPhone:'0790000000',city:'Amman',accountApprovalStatus:'Approved'};
  const doc={getElementById:id=>nodes[id]||null,createElement:()=>element(),addEventListener(k,f){if(k==='DOMContentLoaded')this.ready=f;}};
  const auth={current:()=>owner,updateUser(id,patch){if(ok)Object.assign(owner,patch);return ok;},sessionData:{getItem(){throw Error('Stale session mirror must not be read');}}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'Web/wwwroot/shopOwner/shopowner.js/shopowner-business-profile.js'),'utf8'),{document:doc,EventBoxAuth:auth,window:{location:{}},Option:function(text,value){return{text,value};},URL});
  doc.ready();return{nodes,owner};
}
test('actual profile markup loads canonical owner fields and preview without a session mirror',()=>{
  const {nodes}=profile();assert.equal(nodes.businessName.value,'Fixture business');assert.equal(nodes.businessCategory.value,'Chocolate');assert.equal(nodes.businessDescription.value,'Fixture description');assert.equal(nodes.previewBusinessName.textContent,'Fixture business');assert.equal(nodes.providerStatus.textContent,'Approved');
});
test('business onboarding profile route retains compatible IDs and loads the same owner',()=>{
  const {nodes}=profile(true,'shopowner-business-profile');assert.equal(nodes.businessName.value,'Fixture business');assert.equal(nodes.description.value,'Fixture description');assert.equal(nodes.previewName.textContent,'Fixture business');
});
test('successful save and Reset use the confirmed canonical record',()=>{
  const {nodes,owner}=profile();nodes.businessName.value='Updated fixture';nodes.profileForm.listeners.submit({preventDefault(){}});assert.equal(owner.businessName,'Updated fixture');nodes.businessName.value='Unsaved';nodes.resetBtn.listeners.click();assert.equal(nodes.businessName.value,'Updated fixture');
});
test('failed save preserves entered values and existing owner',()=>{
  const {nodes,owner}=profile(false);nodes.businessName.value='Unsaved';nodes.profileForm.listeners.submit({preventDefault(){}});assert.equal(nodes.businessName.value,'Unsaved');assert.equal(owner.businessName,'Fixture business');
});
test('pending sidebar badges ignore notification read state and disappear after approval',async()=>{
  const links=[element(),element()],hiddenCopy=element();for(const l of [...links,hiddenCopy]){l.querySelector=()=>l.badge;l.append=b=>l.badge=b;}
  const rows=[{role:'ShopOwner',accountAccessStatus:'Active',accountApprovalStatus:'Pending',applicationStage:'PendingApproval'},{role:'ShopOwner',accountAccessStatus:'Active',accountApprovalStatus:'Pending',applicationStage:'BusinessOnboarding'},{role:'EventCoordinator',accountAccessStatus:'Active',accountApprovalStatus:'Pending'}];
  const events={};const A={current:()=>({role:'Admin'}),users:()=>rows};const doc={hidden:false,createElement:()=>element(),addEventListener(k,f){events[k]=f;},querySelector:q=>!q.includes('nav ')?hiddenCopy:q.includes('admin-providers')?links[0]:links[1]};
  vm.runInNewContext(fs.readFileSync(path.join(root,'Web/wwwroot/Admin/admin.js/admin-pending-badges.js'),'utf8'),{document:doc,window:{EventBoxAuth:A,addEventListener(k,f){events[k]=f;}},fetch:async()=>({ok:false}),setInterval(){}});
  events.DOMContentLoaded();assert.equal(links[0].badge.textContent,'1');assert.equal(links[1].badge.textContent,'1');rows[0].accountApprovalStatus='Approved';events['eventbox:data-changed']();assert.equal(links[0].badge.hidden,true);
});
