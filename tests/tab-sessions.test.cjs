// Multiple browser-like VM contexts: shared localStorage, isolated sessionStorage,
// queued storage/BroadcastChannel delivery. These are not interactive browser tests.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'fixtures/legacy-ui'),source=fs.readFileSync(path.join(root,'js/eventbox-core.js'),'utf8');
const copy=x=>JSON.parse(JSON.stringify(x));
const owner={id:'owner',providerId:'store',name:'Owner',phone:'0791234567',businessName:'Fixture Store',email:'owner@eventbox.demo',password:'FixtureOnly123!',role:'ShopOwner',accountApprovalStatus:'Approved',accountAccessStatus:'Active',passwordOnboardingStatus:'Complete',subscriptionStatus:'Active'};
const admin={...owner,id:'admin',providerId:undefined,name:'Admin',email:'admin@eventbox.demo',role:'Admin'};
const customer={...owner,id:'customer',providerId:undefined,name:'Customer',email:'customer@eventbox.demo',role:'Customer'};
const business={businessName:'Application Store',businessCategory:'Gifts',city:'Amman',businessPhone:'0791234567',businessEmail:'business@example.invalid',description:'Fictional full application description for this integration test.',offerings:['Products']};
function uiElement(){const classes=new Set(),e={value:'',checked:false,hidden:false,disabled:false,dataset:{},options:[],children:[],events:{},style:{setProperty(){},cssText:''},classList:{add:v=>classes.add(v),remove:v=>classes.delete(v),contains:v=>classes.has(v),toggle(v,on){if(on===undefined)on=!classes.has(v);on?classes.add(v):classes.delete(v);return on;}},textContent:'',innerHTML:'',addEventListener(k,fn){(this.events[k]??=[]).push(fn)},setAttribute(){},getAttribute(){return''},removeAttribute(){},append(...xs){this.children.push(...xs);this.options.push(...xs)},appendChild(x){this.append(x);return x},prepend(...xs){this.children.unshift(...xs)},replaceChildren(...xs){this.children=[];this.options=[];this.append(...xs)},querySelector(){return uiElement()},querySelectorAll(){return[]},closest(){return uiElement()},contains(){return false},reset(){},focus(){},scrollTo(){},replaceWith(){},reportValidity(){return true}};return e;}
function mockUI(t){const nodes={};t.c.document.getElementById=id=>nodes[id]??=uiElement();t.c.document.createElement=()=>uiElement();t.c.document.querySelector=()=>uiElement();t.c.document.body=uiElement();t.c.document.documentElement=uiElement();t.c.Option=function(text,value){return{value,textContent:text}};t.c.document.getElementById('periodFilter').value='all';return nodes;}
function fixture(options={}){
 const shared=new Map([['eb.users.v1',JSON.stringify([owner,admin,customer])],['shopProducts',JSON.stringify([{id:'p',name:'Product',providerId:'store',shopOwnerId:'owner',stock:5,stockQuantity:5,price:10}])],['shopServices',JSON.stringify([{id:'fixture-service',providerId:'store',shopOwnerId:'owner',name:'Fixture Service',category:'Photography',price:30,duration:60,status:'Active'}])],['eb.orders','[]'],['eb.bookings','[]']]),tabs=[],messages=[],channels=[];
 function flush(){let budget=10000;while(messages.length){if(!--budget)throw Error('event loop');messages.shift()();}}
 function tab({session=new Map(),name='',url='http://fixture/shopOwner/shopowner.html/shopowner-login.html',opener=null,blocked=false,top=null}={}){
  const events={},domEvents={},alerts=[],elements={};let address=new URL(url),closed=false;
  const c={name,opener,console,URL,URLSearchParams,Date,Math,alert:m=>alerts.push(m),confirm:()=>true,queueMicrotask:fn=>messages.push(fn),setTimeout:fn=>messages.push(fn),clearTimeout(){},requestAnimationFrame:fn=>messages.push(fn),scrollTo(){},CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt?.detail}},addEventListener(k,fn){(events[k]??=[]).push(fn)},dispatchEvent(event){for(const fn of events[event.type]||[])fn(event)}};
  c.location={get href(){return address.href},set href(value){address=new URL(value,address);},get pathname(){return address.pathname},get search(){return address.search},assign(value){this.href=value},reload(){throw Error('Unexpected browser-wide session reload')}};
  const document={readyState:'loading',addEventListener(k,fn){(domEvents[k]??=[]).push(fn)},querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>elements[id]??null,createElement(){return{style:{},children:[],appendChild(x){this.children.push(x)},append(...xs){this.children.push(...xs)},setAttribute(){},addEventListener(){}}}};c.document=document;
  const local={getItem:key=>shared.get(key)??null,setItem(key,value){const oldValue=shared.get(key)??null;shared.set(key,String(value));for(const t of tabs)if(t.c!==c&&!t.closed)messages.push(()=>t.fire('storage',{key,oldValue,newValue:String(value),storageArea:t.c.localStorage}));},removeItem(key){const oldValue=shared.get(key)??null;shared.delete(key);for(const t of tabs)if(t.c!==c&&!t.closed)messages.push(()=>t.fire('storage',{key,oldValue,newValue:null,storageArea:t.c.localStorage}));}};c.localStorage=local;
  c.sessionStorage={getItem(key){if(blocked)throw Error('disabled');return session.get(key)??null},setItem(key,value){if(blocked)throw Error('disabled');session.set(key,String(value));},removeItem(key){if(blocked)throw Error('disabled');session.delete(key)}};
  if(options.broadcast!==false)c.BroadcastChannel=class{constructor(name){this.name=name;channels.push(this)}postMessage(data){for(const other of channels)if(other!==this&&!other.closed&&other.name===this.name)messages.push(()=>{if(!other.closed)other.onmessage?.({data:copy(data)})});}close(){this.closed=true}};
  c.window=c;c.top=top||c;vm.createContext(c);
  const t={c,session,alerts,elements,events,domEvents,get closed(){return closed},fire(type,detail={}){c.dispatchEvent({type,...detail})},init(){for(const fn of domEvents.DOMContentLoaded||[])fn();flush()},load(file){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file})},login(user){return c.EventBoxAuth.login(user.email,user.password,user.role)},navigate(url){this.fire('pagehide');closed=true;return tab({session,name:c.name,url:new URL(url,address).href,opener})},snapshot:()=>JSON.stringify([...session])};tabs.push(t);vm.runInContext(source,c,{filename:'eventbox-core.js'});t.load('js/eventbox-marketplace.js');t.load('js/eventbox-transactions.js');return t;
 }
 return {shared,tabs,tab,flush,read:key=>JSON.parse(shared.get(key)),write(t,key,value){t.c.localStorage.setItem(key,JSON.stringify(value));flush()}};
}
test('three role sessions survive login, switching focus, refresh, navigation and isolated logout',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-login.html'}),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-login.html'});
 for(const [t,u]of[[a,admin],[o,owner],[c,customer]])assert.equal(t.login(u).ok,true);f.flush();
 assert.equal(f.shared.has('eb.session.v1'),false);
 for(let i=0;i<3;i++)for(const [t,u]of[[a,admin],[o,owner],[c,customer]]){t.fire('focus');assert.equal(t.c.EventBoxAuth.current().id,u.id);}
 const a2=a.navigate('admin-dashboard.html'),o2=o.navigate('shopowner-dashboard.html'),c2=c.navigate('customer-home.html');f.flush();
 for(const [t,u]of[[a2,admin],[o2,owner],[c2,customer]]){assert.equal(t.c.EventBoxAuth.current().id,u.id);assert.equal(t.c.EventBoxAuth.requireRole(u.role).id,u.id);}
 const a3=a2.navigate(a2.c.location.href),o3=o2.navigate(o2.c.location.href),c3=c2.navigate(c2.c.location.href);
 c3.c.EventBoxAuth.logout();f.flush();assert.equal(c3.c.EventBoxAuth.current(),null);assert.equal(a3.c.EventBoxAuth.current().id,'admin');assert.equal(o3.c.EventBoxAuth.current().id,'owner');
 o3.c.EventBoxAuth.logout();f.flush();assert.equal(a3.c.EventBoxAuth.current().id,'admin');assert.equal(c3.login(customer).ok,true);assert.equal(o3.login(owner).ok,true);f.flush();assert.equal(a3.c.EventBoxAuth.current().id,'admin');
});
test('old browser-wide sessions and identity snapshots are ignored and left byte-for-byte intact',()=>{
 const f=fixture();f.shared.set('eb.session.v1',JSON.stringify({userId:'admin',role:'Admin'}));f.shared.set('currentUser',JSON.stringify(admin));const old=[...f.shared];const t=f.tab();f.flush();assert.equal(t.c.EventBoxAuth.current(),null);assert.equal(t.c.EventBoxAuth.sessionData.getItem('currentUser'),null);assert.deepEqual([...f.shared],old);assert.equal(t.login(owner).ok,true);t.c.EventBoxAuth.logout();assert.equal(f.shared.get('eb.session.v1'),old.find(([k])=>k==='eb.session.v1')[1]);
});
test('fresh tabs do not inherit opener authentication, while reload and same-tab navigation retain it',()=>{
 const f=fixture(),o=f.tab();o.login(owner);const clone=f.tab({session:new Map(o.session),opener:o.c});f.flush();assert.equal(clone.c.EventBoxAuth.current(),null);assert.equal(o.c.EventBoxAuth.current().id,'owner');assert.equal(o.navigate('shopowner-dashboard.html').c.EventBoxAuth.current().id,'owner');
});
test('a duplicated window-name/sessionStorage pair is detected without replacing the original session',()=>{
 const f=fixture(),o=f.tab();o.login(owner);const clone=f.tab({session:new Map(o.session),name:o.c.name});f.flush();assert.equal(clone.c.EventBoxAuth.current(),null);assert.equal(o.c.EventBoxAuth.current().id,'owner');assert.notEqual(clone.c.name,o.c.name);
});
test('normal opener handling and independent sessions also work without BroadcastChannel',()=>{
 const f=fixture({broadcast:false}),o=f.tab();o.login(owner);const c=f.tab({session:new Map(o.session),opener:o.c});assert.equal(c.c.EventBoxAuth.current(),null);c.login(customer);assert.equal(o.c.EventBoxAuth.current().id,'owner');
});
test('Admin approval/rejection/suspension/reactivation is shared while session identities stay isolated',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-providers.html'});a.login(admin);a.load('Admin/admin.js/admin-provider-approval.js');
 const o=f.tab({url:'http://fixture/shopOwner/shopowner.html/shopowner-register.html'}),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});c.login(customer);
 const result=o.c.EventBoxAuth.beginProviderRegistration({ownerName:'Applicant',shopName:'Application Store',email:'application@example.invalid',password:'FixtureOnly123!',phone:'0791234567'});assert.equal(result.ok,true);
 o.c.location.href='shopowner-onboarding.html';assert.equal(o.c.EventBoxAuth.saveProviderOnboarding(business).ok,true);f.flush();
 const repo=a.c.EventBoxAdminProviders,row=repo.list({includeDrafts:true}).find(p=>p.canonicalUserId===result.user.id);assert(row);assert.equal(row.status,'Pending');assert.equal(a.c.EventBoxAuth.current().id,'admin');
 o.c.location.href='shopowner-dashboard.html';assert.equal(o.c.EventBoxAuth.requireRole('ShopOwner'),null);
 repo.decide(row.id,'Approved','Reviewed');f.flush();assert.equal(o.c.EventBoxAuth.requireRole('ShopOwner').id,result.user.id);
 o.c.location.href='shopowner-dashboard.html';repo.decide(row.id,'Suspended','Review needed');f.flush();assert.equal(o.c.EventBoxAuth.current(),null);assert.equal(c.c.EventBoxAuth.current().id,'customer');assert.equal(a.c.EventBoxAuth.current().id,'admin');
 repo.decide(row.id,'Reactivated','Explicitly restore');assert.equal(o.c.EventBoxAuth.login('application@example.invalid','FixtureOnly123!','ShopOwner').ok,true);repo.decide(row.id,'Rejected','Application withdrawn');f.flush();o.c.location.href='shopowner-dashboard.html';assert.equal(o.c.EventBoxAuth.requireRole('ShopOwner'),null);assert.equal(o.c.EventBoxAuth.login('application@example.invalid','FixtureOnly123!','ShopOwner').ok,false);
});
test('products, orders, bookings, notifications and account requests use one shared repository',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-dashboard.html'}),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});a.login(admin);o.login(owner);c.login(customer);a.init();o.init();c.init();
 const keys=['shopProducts','eb.orders','eb.bookings','eb.notifications.v1'];for(const key of keys){const value=[{id:key,customerId:'customer',providerId:'store'}];assert.equal(c.c.EventBoxAuth.write(key,value),true);f.flush();assert.deepEqual(copy(a.c.EventBoxAuth.read(key,[])),value);assert.deepEqual(copy(o.c.EventBoxAuth.read(key,[])),value);assert.equal(a.c.EventBoxAuth.current().id,'admin');}
 assert.equal(a.session.has('shopProducts'),false);assert.equal(o.session.has('eb.orders'),false);
});
test('role guards and canonical changes reject mismatched, deleted, suspended and ambiguous users',()=>{
 const f=fixture(),o=f.tab();o.login(owner);assert.equal(o.c.EventBoxAuth.requireRole('Admin'),null);assert.equal(o.c.EventBoxAuth.current().id,'owner');
 for(const patch of [{accountAccessStatus:'Suspended'},{deletedAt:'2026-10-17T00:00:00Z'}]){f.shared.set('eb.users.v1',JSON.stringify([{...owner,...patch},admin,customer]));assert.equal(o.c.EventBoxAuth.requireRole('ShopOwner'),null);assert.equal(o.c.EventBoxAuth.current(),null);f.shared.set('eb.users.v1',JSON.stringify([owner,admin,customer]));o.login(owner);}
 f.shared.set('eb.users.v1',JSON.stringify([owner,{...owner},admin,customer]));assert.equal(o.c.EventBoxAuth.current(),null);
});
test('public Customer pages retain Owner login; legacy snapshots cannot authenticate a guest or change role',()=>{
 const f=fixture(),o=f.tab();o.login(owner);const home=o.navigate('../../Customer/customer.html/customer-home.html');assert.equal(home.c.EventBoxAuth.current().id,'owner');assert.equal(home.c.EventBoxAuth.customerLoggedIn(),false);assert.equal(home.c.EventBoxAuth.sessionData.getItem('currentCustomer'),null);
 assert.throws(()=>home.c.EventBoxAuth.sessionData.setItem('currentUser',JSON.stringify(admin)),/changed/);
 const guest=f.tab();guest.session.set('currentCustomer',JSON.stringify(customer));assert.equal(guest.c.EventBoxAuth.current(),null);assert.equal(guest.c.EventBoxAuth.sessionData.getItem('currentCustomer'),null);
});
test('pending customer login actions are tab-scoped and logout snapshots contain no password',()=>{
 const f=fixture(),a=f.tab(),b=f.tab();a.c.EventBoxAuth.write('eb.pendingShopping',{returnUrl:'customer-product-details.html?id=p'});assert.equal(b.c.EventBoxAuth.read('eb.pendingShopping',null),null);a.login(customer);const snapshot=JSON.parse(a.c.EventBoxAuth.sessionData.getItem('currentCustomer'));assert.equal(snapshot.password,undefined);a.c.EventBoxAuth.sessionData.removeItem('currentCustomer');assert.equal(a.c.EventBoxAuth.current(),null);
});
test('sessionStorage failure cannot silently fall back to shared localStorage authentication',()=>{
 const f=fixture(),t=f.tab({blocked:true});assert.equal(t.login(owner).ok,false);assert.equal(t.c.EventBoxAuth.current(),null);assert.equal(f.shared.has('eb.session.v1'),false);
});
test('legacy session storage events cannot replace identity or trigger reload; business changes still emit updates',()=>{
 const f=fixture(),t=f.tab();t.login(owner);t.init();let changed=0;t.c.addEventListener('eventbox:data-changed',()=>changed++);t.fire('storage',{key:'eb.session.v1',storageArea:t.c.localStorage});assert.equal(t.c.EventBoxAuth.current().id,'owner');assert.equal(changed,0);t.fire('storage',{key:'shopProducts',storageArea:t.c.localStorage});assert.equal(changed,1);
});
test('real shared order/booking creation remains visible to Customer, Owner and Admin with inventory changes',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-dashboard.html'}),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});a.login(admin);o.login(owner);c.login(customer);
 o.load('shopOwner/shopowner.js/shopowner-product-repository.js');o.load('shopOwner/shopowner.js/shopowner-order-repository.js');
 c.c.EventBoxAuth.saveCart('customer',[{id:'p',name:'Product',price:10,quantity:2}]);
 assert.equal(f.read('eb.orders').length,0);
 const result=c.c.EventBoxAuth.createOrder({items:c.c.EventBoxAuth.getCart('customer'),subtotal:20,total:20,paymentMethod:'Cash on Delivery',delivery:{city:'Amman',address:'Fixture address'}});assert.equal(result.ok,true);f.flush();
 assert.equal(a.c.EventBoxAuth.read('eb.orders',[])[0].id,result.order.id);assert.equal(o.c.EventBoxShopOrders.list('owner')[0].id,result.order.id);assert.equal(c.c.EventBoxCustomerRecords.orders()[0].id,result.order.id);assert.equal(o.c.EventBoxShopProducts.list('owner')[0].stockQuantity,3);
 const booking=c.c.EventBoxAuth.createBooking({serviceId:'fixture-service',providerId:'store',startAt:'2027-01-10T12:00:00Z'});assert.equal(booking.ok,true);f.flush();assert.equal(o.c.EventBoxAuth.read('eb.bookings',[])[0].id,booking.booking.id);assert.equal(a.c.EventBoxAuth.read('eb.bookings',[])[0].id,booking.booking.id);assert.equal(c.c.EventBoxCustomerRecords.bookings()[0].id,booking.booking.id);
 assert.equal(o.c.EventBoxAuth.current().id,'owner');assert.equal(a.c.EventBoxAuth.current().id,'admin');
});
test('actual Customer/Admin/Owner login forms all use the same isolated session authority',()=>{
 const f=fixture();
 for(const [user,folder,file,formId]of[[admin,'Admin/admin','admin-login','adminLoginForm'],[owner,'shopOwner/shopowner','shopowner-login','shopOwnerLoginForm'],[customer,'Customer/customer','customer-login','customerLoginForm']]){
  const t=f.tab({url:'http://fixture/'+folder+'.html/'+file+'.html'});
  const element=value=>({value,dataset:{},type:'password',events:{},addEventListener(type,fn){this.events[type]=fn}});
  for(const [id,value]of Object.entries({email:user.email,password:user.password,[formId]:''}))t.elements[id]=element(value);
  t.load(folder+'.js/'+file+'.js');t.init();
  assert(t.elements[formId].events.submit,formId);t.elements[formId].events.submit({preventDefault(){}});assert.equal(t.c.EventBoxAuth.current().id,user.id);
 }
 f.flush();assert.deepEqual(f.tabs.map(t=>t.c.EventBoxAuth.current().role),['Admin','ShopOwner','Customer']);
});
test('captured logout closes only its tab session and suppresses duplicate legacy handlers',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-dashboard.html'}),o=f.tab();a.login(admin);o.login(owner);
 const event={target:{closest:selector=>selector.includes('#logoutBtn')?{}:null},preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true}};
 const handler=a.domEvents.click[0];handler(event);assert.equal(event.stopped,true);assert.equal(a.c.EventBoxAuth.current(),null);assert.equal(o.c.EventBoxAuth.current().id,'owner');assert(a.c.location.href.endsWith('admin-login.html'));
});
test('Customer session expiry is still enforced without changing unrelated tab sessions',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-account.html'}),o=f.tab();c.login(customer);o.login(owner);const saved=JSON.parse(c.session.get('eb.session.v1'));saved.issuedAt='2000-01-01T00:00:00Z';c.session.set('eb.session.v1',JSON.stringify(saved));assert.equal(c.c.EventBoxAuth.customerLoggedIn(),false);assert.equal(c.c.EventBoxAuth.requireRole('Customer'),null);assert.equal(o.c.EventBoxAuth.current().id,'owner');
});
test('all role pages use the canonical session adapter for legacy identity keys',()=>{
 for(const dir of ['Customer/customer.js','Admin/admin.js','shopOwner/shopowner.js'])for(const name of fs.readdirSync(path.join(root,dir))){if(!name.endsWith('.js'))continue;const source=fs.readFileSync(path.join(root,dir,name),'utf8');assert(!/localStorage\.(?:getItem|setItem|removeItem)\(\s*(['"])(?:currentUser|currentCustomer|currentShopOwner|currentAdmin|eb.session.v1)\1/.test(source),name);}
});
test('actual Customer registration creates its session through canonical login without replacing other tabs',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-dashboard.html'}),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-register.html'});a.login(admin);o.login(owner);
 const source=fs.readFileSync(path.join(root,'Customer/customer.js/customer-register.js'),'utf8');
 for(const match of source.matchAll(/getElementById\("([^"]+)"\)/g))c.elements[match[1]]={value:'',checked:false,events:{},classList:{add(){},remove(){},toggle(){}},addEventListener(type,fn){this.events[type]=fn;}};
 for(const [key,value]of Object.entries({firstName:'New',lastName:'Customer',email:'new-customer@example.invalid',phone:'0791234567',password:'FixtureOnly123!',confirmPassword:'FixtureOnly123!'}))c.elements[key].value=value;
 c.elements.acceptTerms.checked=true;c.load('Customer/customer.js/customer-register.js');c.init();c.elements.registerForm.events.submit({preventDefault(){}});f.flush();
 assert.equal(c.c.EventBoxAuth.customerLoggedIn(),true);assert.equal(c.c.EventBoxAuth.current().email,'new-customer@example.invalid');assert.equal(JSON.parse(c.c.EventBoxAuth.sessionData.getItem('currentCustomer')).password,undefined);assert.equal(a.c.EventBoxAuth.current().id,'admin');assert.equal(o.c.EventBoxAuth.current().id,'owner');
});
test('same-tab account iframes share authentication without clearing or duplicating the parent session',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-account.html'});c.login(customer);const before=c.snapshot();
 for(const page of ['customer-profile.html','customer-orders.html','customer-bookings.html','customer-reminders.html','customer-payment-methods.html']){const frame=f.tab({session:c.session,top:c.c,url:'http://fixture/Customer/customer.html/'+page});f.flush();assert.equal(frame.c.EventBoxAuth.current().id,'customer');assert.equal(frame.c.EventBoxAuth.requireRole('Customer').id,'customer');assert.equal(c.c.EventBoxAuth.current().id,'customer');assert.equal(c.snapshot(),before);}
});
test('Admin Customer list/details share canonical stable string IDs and never expose credentials',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-customers.html'});a.login(admin);const rows=a.c.EventBoxMarketplace.customers();assert.equal(rows.length,1);assert.equal(rows[0].id,'customer');assert.equal(rows[0].password,undefined);assert.equal(a.c.EventBoxMarketplace.unique(rows,'customer').email,customer.email);
 a.c.EventBoxMarketplace.setCustomerStatus('customer','Suspended','Review');assert.equal(f.read('eb.users.v1').find(u=>u.id==='customer').accountAccessStatus,'Suspended');assert.equal(a.c.EventBoxAuth.current().id,'admin');
});
test('Customer profile edits persist canonically and cannot change identity, role or approval state',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-profile.html'});c.login(customer);const saved=c.c.EventBoxMarketplace.saveCustomerProfile({name:'Updated Customer',firstName:'Updated',lastName:'Customer',email:customer.email,phone:'0791111111',id:'admin',role:'Admin',accountApprovalStatus:'Rejected'});assert.equal(saved.id,'customer');assert.equal(saved.role,'Customer');assert.equal(saved.accountApprovalStatus,'Approved');assert.equal(saved.name,'Updated Customer');const reload=c.navigate(c.c.location.href);assert.equal(reload.c.EventBoxAuth.current().name,'Updated Customer');
});
test('Owner product creation, Admin edits/images/archive and Owner reads share one metadata-preserving record',()=>{
 const f=fixture(),o=f.tab(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-products.html'});o.login(owner);a.login(admin);o.load('shopOwner/shopowner.js/shopowner-product-repository.js');
 const p=o.c.EventBoxShopProducts.create({name:'تنسيق حفلة',category:'Gifts',price:22,description:'Original description',image:'../../Share/events.png'},8,'owner');const records=f.read('shopProducts');records.find(r=>r.id===p.id).unknown={preserve:['nested metadata']};f.shared.set('shopProducts',JSON.stringify(records));
 const beforeLegacy=f.shared.get('adminProducts');assert(a.c.EventBoxMarketplace.products().some(r=>r.id===p.id));const updated=a.c.EventBoxMarketplace.updateProduct(p.id,{name:'Updated event product',category:'Gifts',price:22,stock:7,images:['../../Share/events.png','../../Share/gifts.png'],image:'../../Share/gifts.png'},'shopProducts');assert.equal(updated.stock,7);assert.equal(updated.stockQuantity,7);assert.deepEqual(copy(updated.unknown),{preserve:['nested metadata']});assert.equal(updated.providerId,'store');assert.equal(o.c.EventBoxShopProducts.get(p.id,'owner').images.length,2);
 a.c.EventBoxMarketplace.updateProduct(p.id,{status:'Archived'},'shopProducts');assert.equal(f.read('shopProducts').length,2);assert.equal(a.c.EventBoxMarketplace.catalogueVisible(a.c.EventBoxMarketplace.product(p.id,'shopProducts')),false);assert.equal(f.shared.get('adminProducts'),beforeLegacy);assert.deepEqual(copy(o.c.EventBoxShopProducts.get(p.id,'owner').unknown),{preserve:['nested metadata']});
});
test('Admin product owner selection uses only eligible unique canonical shops and string IDs',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-add-product.html'});a.login(admin);const repo=a.c.EventBoxMarketplace;const p=repo.addProduct({name:'Admin product',category:'Gifts',price:5,stock:8,providerId:'owner',image:'../../Share/gifts.png'});assert.equal(p.providerId,'store');assert.equal(p.shopOwnerId,'owner');assert.equal(f.shared.has('adminProviders'),false);
 const users=f.read('eb.users.v1');users.find(u=>u.id==='owner').accountApprovalStatus='Pending';f.shared.set('eb.users.v1',JSON.stringify(users));assert.equal(repo.shops(true).length,0);assert.throws(()=>repo.addProduct({name:'Forbidden',category:'Gifts',price:5,stock:1,providerId:'owner'}),/approved/);
});
test('ambiguous products are not silently selected and unrelated account data is protected',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-products.html'}),o=f.tab();a.login(admin);o.login(owner);f.shared.set('adminProducts',JSON.stringify([{id:'p',name:'Different legacy product',stock:4,price:9}]));assert.equal(a.c.EventBoxMarketplace.product('p'),null);assert.throws(()=>a.c.EventBoxMarketplace.updateProduct('p',{name:'No',category:'Gifts',price:1,stock:1}),/ambiguous/);assert.throws(()=>o.c.EventBoxMarketplace.customers(),/Admin/);assert.throws(()=>o.c.EventBoxMarketplace.updateProduct('p',{name:'Wrong'},'shopProducts'),/Admin/);
});
test('checkout rolls back products/orders/movements and preserves cart when any persistence step fails',()=>{
 for(const failKey of ['eb.orders','eb.inventoryMovements','eb.notifications.v1','eb.cart.customer']){const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-checkout.html'});c.login(customer);const input={items:[{id:'p',quantity:2,price:10}],delivery:{city:'Amman',address:'Fixture address'}};c.c.EventBoxAuth.saveCart('customer',input.items);const before=JSON.stringify([...f.shared]),write=c.c.localStorage.setItem;c.c.localStorage.setItem=(key,value)=>{if(key===failKey)throw Error('quota');write(key,value);};const result=c.c.EventBoxAuth.createOrder(input);assert.equal(result.ok,false,failKey);assert.match(result.message,/Unable to save/);assert.equal(JSON.stringify([...f.shared]),before,failKey);}
});
test('checkout idempotency, cumulative variant quantities and immutable snapshots use actual product data',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-checkout.html'});c.login(customer);const input={requestId:'one-intent',items:[{id:'p',quantity:2,price:10,providerId:'wrong',name:'Wrong name',options:{giftMessage:'Hello'}}],delivery:{city:'Amman',address:'Fixture address'}};const first=c.c.EventBoxAuth.createOrder(input),again=c.c.EventBoxAuth.createOrder(input);assert.equal(first.ok,true);assert.equal(again.order.id,first.order.id);assert.equal(f.read('eb.orders').length,1);assert.equal(f.read('shopProducts')[0].stockQuantity,3);assert.equal(first.order.items[0].name,'Product');assert.equal(first.order.items[0].providerId,'store');assert.equal(first.order.total,23);assert.equal(first.order.paymentStatus,'Unpaid');
 const records=f.read('shopProducts');records[0].name='Later product name';f.shared.set('shopProducts',JSON.stringify(records));assert.equal(f.read('eb.orders')[0].items[0].name,'Product');
 const invalid=c.c.EventBoxAuth.createOrder({...input,requestId:'new-intent',items:[{id:'p',quantity:2,price:10},{id:'p',quantity:2,price:10}]});assert.equal(invalid.ok,false);assert.equal(f.read('shopProducts')[0].stockQuantity,3);
});
test('store rejection restores only its reserved stock once and all three role order views synchronize',()=>{
 const f=fixture(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-orders.html'}),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-checkout.html'});a.login(admin);o.login(owner);c.login(customer);o.load('shopOwner/shopowner.js/shopowner-product-repository.js');o.load('shopOwner/shopowner.js/shopowner-order-repository.js');const result=c.c.EventBoxAuth.createOrder({items:[{id:'p',quantity:2,price:10}],delivery:{city:'Amman',address:'Fixture address'}});assert.equal(result.ok,true);assert.throws(()=>o.c.EventBoxShopOrders.transition(result.order.id,'Rejected','','owner'),/reason/);o.c.EventBoxShopOrders.transition(result.order.id,'Rejected','Unavailable','owner');f.flush();assert.equal(f.read('shopProducts')[0].stockQuantity,5);assert.equal(a.c.EventBoxMarketplace.orders()[0].status,'Rejected');assert.equal(c.c.EventBoxCustomerRecords.orders()[0].fulfillments.owner.history.at(-1).reason,'Unavailable');assert.throws(()=>o.c.EventBoxShopOrders.transition(result.order.id,'Rejected','Again','owner'),/Invalid/);assert.equal(f.read('shopProducts')[0].stockQuantity,5);
});
test('Customer cancellation restores a multi-shop reservation atomically and never restores twice',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-checkout.html'});c.login(customer);const b={...owner,id:'owner-b',providerId:'store-b',email:'b@example.invalid'};f.shared.set('eb.users.v1',JSON.stringify([owner,b,admin,customer]));const records=f.read('shopProducts');records.push({...records[0],id:'p-b',providerId:'store-b',shopOwnerId:'owner-b'});f.shared.set('shopProducts',JSON.stringify(records));const result=c.c.EventBoxAuth.createOrder({items:[{id:'p',quantity:1,price:10},{id:'p-b',quantity:2,price:10}],delivery:{city:'Amman',address:'Fixture address'}});assert.equal(result.ok,true);const cancelled=c.c.EventBoxAuth.cancelOrder(result.order.id);assert.equal(cancelled.ok,true);assert.equal(cancelled.order.status,'Cancelled');assert.deepEqual(f.read('shopProducts').map(p=>p.stockQuantity),[5,5]);assert.equal(c.c.EventBoxAuth.cancelOrder(result.order.id).ok,false);assert.deepEqual(f.read('shopProducts').map(p=>p.stockQuantity),[5,5]);
});
test('actual Admin data controllers initialize against shared records without missing functions',()=>{
 const pages=[['admin-customers','customer'],['admin-customer-details','customer'],['admin-products','p'],['admin-product-details','p'],['admin-add-product',''],['admin-orders',''],['admin-bookings',''],['admin-payments',''],['admin-analytics',''],['admin-subscriptions',''],['admin-services',''],['admin-service-details','fixture-service']];
 for(const [name,id]of pages){const f=fixture(),t=f.tab({url:'http://fixture/Admin/admin.html/'+name+'.html'+(id?'?id='+id:'')});t.login(admin);mockUI(t);t.load('Admin/admin.js/'+name+'.js');assert.doesNotThrow(()=>t.init(),name);}
});
test('service creation/booking/confirmation/rejection use real IDs and shared role views',()=>{
 const f=fixture(),o=f.tab(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-bookings.html'}),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});o.login(owner);a.login(admin);c.login(customer);const service=o.c.EventBoxMarketplace.saveService(null,{name:'Real service',category:'Photography',description:'Actual saved service',price:25,duration:60,status:'Active'});assert.equal(service.providerId,'store');assert(a.c.EventBoxMarketplace.services().some(s=>s.id===service.id));const result=c.c.EventBoxAuth.createBooking({providerId:'store',serviceId:service.id,startAt:'2027-02-01T12:00:00Z'});assert.equal(result.ok,true);assert.equal(result.booking.status,'Pending');assert.equal(result.booking.paymentStatus,'Unpaid');assert.equal(o.c.EventBoxMarketplace.bookings()[0].id,result.booking.id);assert.equal(a.c.EventBoxMarketplace.bookings()[0].id,result.booking.id);
 assert.equal(o.c.EventBoxAuth.updateBooking(result.booking.id,'Confirmed').ok,true);assert.equal(c.c.EventBoxCustomerRecords.bookings()[0].status,'Confirmed');assert.equal(o.c.EventBoxAuth.updateBooking(result.booking.id,'Pending').ok,false);
 const rejected=c.c.EventBoxAuth.createBooking({providerId:'store',serviceId:service.id,startAt:'2027-02-02T12:00:00Z'});assert.equal(o.c.EventBoxAuth.updateBooking(rejected.booking.id,'Rejected',null,'Not available').ok,true);assert.equal(c.c.EventBoxCustomerRecords.bookings().find(b=>b.id===rejected.booking.id).reason,'Not available');
});
test('booking conflicts, stale ownership, unavailable services and duplicate submissions are rejected safely',()=>{
 const f=fixture(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});c.login(customer);const input={providerId:'store',serviceId:'fixture-service',startAt:'2027-03-01T12:00:00Z'},first=c.c.EventBoxAuth.createBooking(input),again=c.c.EventBoxAuth.createBooking(input);assert.equal(first.ok,true);assert.equal(again.booking.id,first.booking.id);assert.equal(f.read('eb.bookings').length,1);assert.equal(c.c.EventBoxAuth.createBooking({...input,startAt:'2027-03-01T12:30:00Z'}).ok,false);assert.equal(c.c.EventBoxAuth.createBooking({...input,providerId:'wrong'}).ok,false);assert.equal(c.c.EventBoxAuth.createBooking({...input,serviceId:'not-saved'}).ok,false);
 const rows=f.read('shopServices');rows[0].status='Archived';f.shared.set('shopServices',JSON.stringify(rows));assert.equal(c.c.EventBoxAuth.createBooking({...input,startAt:'2027-03-02T12:00:00Z'}).ok,false);assert.equal(f.read('eb.bookings').length,1);
});
test('demo payment failure/pending never activate; success is idempotent and visible in Admin',()=>{
 const f=fixture(),o=f.tab(),a=f.tab({url:'http://fixture/Admin/admin.html/admin-payments.html'});o.login(owner);a.login(admin);const users=f.read('eb.users.v1');users.find(u=>u.id==='owner').subscriptionStatus='Pending';f.shared.set('eb.users.v1',JSON.stringify(users));o.c.EventBoxAuth.plans();
 for(const [outcome,status]of[['fail','Failed'],['pending','Pending']]){const result=o.c.EventBoxAuth.paySubscription('owner','starter','Demo test',outcome,outcome);assert.equal(result.payment.status,status);assert.equal(o.c.EventBoxAuth.current().subscriptionStatus,'Pending');assert.equal(f.shared.has('shopSubscriptions'),false);}
 const success=o.c.EventBoxAuth.paySubscription('owner','starter','Demo test','success','success'),again=o.c.EventBoxAuth.paySubscription('owner','starter','Demo test','success','success');assert.equal(success.ok,true);assert.equal(success.payment.status,'Succeeded');assert.equal(again.payment.id,success.payment.id);assert.equal(f.read('eb.payments').length,3);assert.equal(f.read('shopSubscriptions').length,1);assert.equal(o.c.EventBoxAuth.current().subscriptionStatus,'Active');assert(a.c.EventBoxMarketplace.payments().some(p=>p.id===success.payment.id&&p.status==='Paid'));assert.equal(a.c.EventBoxMarketplace.subscriptions()[0].paymentStatus,'Paid');assert.equal('cardNumber'in success.payment,false);assert.equal('cvv'in success.payment,false);

});

test('notification updates are recipient-scoped and stale views preserve newer notifications',()=>{
 const f=fixture(),o=f.tab(),c=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});o.login(owner);c.login(customer);
 const raw=[{id:'own',recipientId:'owner',recipientRole:'ShopOwner',type:'ORDER_NEW',read:false},{id:'foreign',recipientId:'customer',recipientRole:'Customer',read:false}];f.shared.set('eb.notifications.v1',JSON.stringify(raw));const stale=o.c.EventBoxMarketplace.notifications();raw.push({id:'new',recipientId:'owner',recipientRole:'ShopOwner',read:false});f.shared.set('eb.notifications.v1',JSON.stringify(raw));stale[0].read=true;o.c.EventBoxMarketplace.saveNotifications(stale);assert.equal(f.read('eb.notifications.v1').find(n=>n.id==='new').dismissed,undefined);assert.equal(c.c.EventBoxMarketplace.notifications().length,1);assert.throws(()=>o.c.EventBoxMarketplace.dismissNotification('foreign'));o.c.EventBoxMarketplace.dismissNotification('own');assert.equal(o.c.EventBoxMarketplace.notifications().length,1);assert.equal(f.read('eb.notifications.v1').length,3);
});
test('guest cart writes are blocked; string product IDs and variants retain separate quantities',()=>{
 const f=fixture(),t=f.tab({url:'http://fixture/Customer/customer.html/customer-home.html'});assert.equal(t.c.EventBoxTransactions.addToCart({id:'p',quantity:1}).ok,false);assert.equal(f.shared.has('eb.cart.customer'),false);t.login(customer);const p=f.read('shopProducts')[0];p.variants=[{id:'red',stockQuantity:2,price:12},{id:'blue',stockQuantity:3,price:10}];f.shared.set('shopProducts',JSON.stringify([p]));assert.equal(t.c.EventBoxTransactions.addToCart({id:'p',quantity:2,variantId:'red'}).ok,true);assert.equal(t.c.EventBoxTransactions.addToCart({id:'p',quantity:1,variantId:'red'}).ok,false);assert.equal(t.c.EventBoxTransactions.addToCart({id:'p',quantity:1,variantId:'blue'}).ok,true);const cart=f.read('eb.cart.customer');assert.equal(cart.length,2);assert.equal(cart[0].price,12);assert.equal(cart[0].quantity,2);assert.equal(t.navigate('customer-cart.html').c.EventBoxAuth.getCart('customer').length,2);
});
test('controlled execution clock expires subscriptions and successful renewal restores access',()=>{
 const f=fixture(),t=f.tab();t.login(owner);t.c.EventBoxAuth.plans();const users=f.read('eb.users.v1'),u=users.find(u=>u.id==='owner');u.subscriptionId='existing';u.subscriptionExpiresAt='2026-10-18T12:00:00Z';f.shared.set('eb.users.v1',JSON.stringify(users));const RealDate=Date;t.c.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['2026-10-19T12:00:00Z']))}static now(){return RealDate.parse('2026-10-19T12:00:00Z')}};
 assert.equal(t.c.EventBoxAuth.subscriptionValid(t.c.EventBoxAuth.current()),false);assert.equal(f.read('eb.users.v1').find(u=>u.id==='owner').subscriptionStatus,'Expired');const result=t.c.EventBoxAuth.paySubscription('owner','starter','Demo test','success','renew');assert.equal(result.ok,true);assert.equal(t.c.EventBoxAuth.subscriptionValid(t.c.EventBoxAuth.current()),true);assert.equal(t.c.EventBoxTransactions.calendarEnd('2027-01-31T12:00:00Z',{durationMonths:1}),'2027-02-28T12:00:00.000Z');
});
test('payment save failure rolls back subscription and transaction records',()=>{
 const f=fixture(),t=f.tab();t.login(owner);t.c.EventBoxAuth.plans();const before=f.shared.get('eb.users.v1'),set=t.c.localStorage.setItem;t.c.localStorage.setItem=(key,value)=>{if(key==='shopSubscriptions')throw Error('quota');set(key,value);};const result=t.c.EventBoxAuth.paySubscription('owner','starter','Demo test','success','quota');assert.equal(result.ok,false);assert.equal(f.shared.get('eb.users.v1'),before);assert.equal(f.shared.has('eb.payments'),false);assert.equal(f.shared.has('shopSubscriptions'),false);
});
