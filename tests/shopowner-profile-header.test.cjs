const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'fixtures/legacy-ui');
const source = fs.readFileSync(path.join(root, 'shopOwner/shopowner.js/shopowner-profile-header.js'), 'utf8');
const a = {id:'A', providerId:'store-A', role:'ShopOwner', name:'Alice Owner', businessName:'Canonical A', accountAccessStatus:'Active', accountApprovalStatus:'Approved'};
const b = {...a, id:'B', providerId:'store-B', name:'Bob Owner', businessName:'Canonical B'};
function setup(owner = a, stores = [{id:'store-B', businessName:'Store B'}, {id:'store-A', businessName:'Store A'}], users = [a,b]) {
    const events = {}, tasks = [], data = {providers:JSON.stringify(stores)};
    const avatar = {textContent:'S', replaceChildren(img){this.image=img; img.parentNode=this;}};
    const subtitle = {tagName:'SPAN',textContent:'Event Box Partner'};
    const header = {querySelector(){return avatar;}};
    const name = {textContent:'Shop Owner',nextElementSibling:subtitle,closest(){return header;}};
    const document = {readyState:'complete',baseURI:'http://example.invalid/shopOwner/shopowner.html/shopowner-dashboard.html',getElementById(){return name;},addEventListener(type,fn){events[type]=fn;},createElement(){return {style:{},addEventListener(type,fn){this[type]=fn;}};}};
    const window = {EventBoxAuth:{current:()=>owner,users:()=>users},localStorage:{getItem:key=>data[key]??null},queueMicrotask:fn=>tasks.push(fn),addEventListener(type,fn){events[type]=fn;}};
    vm.runInNewContext(source,{window,document,URL});
    const flush=()=>{while(tasks.length)tasks.shift()();};flush();
    return {name,subtitle,avatar,data,events,flush,switch(value){owner=value;},render:window.EventBoxShopOwnerHeader.render};
}
test('A and B display their own canonical names and stable linked stores; refresh persists',()=>{
    const ui=setup();assert.equal(ui.name.textContent,'Alice Owner');assert.equal(ui.subtitle.textContent,'Store A');assert.equal(ui.avatar.textContent,'A');
    ui.switch(b);ui.events.storage();ui.flush();assert.equal(ui.name.textContent,'Bob Owner');assert.equal(ui.subtitle.textContent,'Store B');assert.equal(ui.avatar.textContent,'B');
    assert.equal(setup(b).subtitle.textContent,'Store B');
});
test('profile updates refresh display without writing storage',()=>{
    const ui=setup();ui.data.providers=JSON.stringify([{id:'store-A',businessName:'Updated A'}]);const before=JSON.stringify(ui.data);ui.events['eventbox:data-changed']();ui.flush();assert.equal(ui.subtitle.textContent,'Updated A');assert.equal(JSON.stringify(ui.data),before);
});
test('missing name and store use clear fallbacks; legacy identity is ignored',()=>{
    const ui=setup({...a,name:'',businessName:''},[{name:'Alice Owner',businessName:'Unverified store'}]);assert.equal(ui.name.textContent,'Shop Owner');assert.equal(ui.subtitle.textContent,'Store information unavailable');
});
test('conflicting, duplicate and shared provider identities never leak another store',()=>{
    for(const stores of [[{id:'store-A',ownerId:'B',businessName:'Wrong'}],[{id:'store-A',businessName:'First'},{ownerId:'A',businessName:'Second'}]])assert.equal(setup(a,stores).subtitle.textContent,'Canonical A');
    assert.equal(setup(a,[{id:'store-A',businessName:'Shared'}],[a,{...b,providerId:'store-A'}]).subtitle.textContent,'Canonical A');
});
test('logout, suspended/rejected owners and other roles clear previous identity',()=>{
    const ui=setup();for(const owner of [null,{...a,role:'Customer'},{...a,role:'Admin'},{...a,accountAccessStatus:'Suspended'},{...a,accountApprovalStatus:'Rejected'}]){ui.switch(owner);ui.render();assert.equal(ui.name.textContent,'Shop Owner');assert.equal(ui.subtitle.textContent,'Store information unavailable');}
});
test('existing profile image is used with initial fallback on error; unsafe URL rejected',()=>{
    const ui=setup({...a,profileImage:'https://example.invalid/avatar.png'});assert.equal(ui.avatar.image.src,'https://example.invalid/avatar.png');ui.avatar.image.error();assert.equal(ui.avatar.textContent,'A');
    assert.equal(setup({...a,profileImage:'javascript:alert(1)'}).avatar.image,undefined);
});
test('all matching Owner headers load exactly one shared renderer after page scripts',()=>{
    const dir=path.resolve(__dirname,'../Web/Areas/ShopOwner/Views/Pages');let count=0;
    for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.cshtml'))){const html=fs.readFileSync(path.join(dir,file),'utf8');if(!html.includes('id="ownerName"'))continue;count++;assert.equal((html.match(/shopowner-profile-header\.js/g)||[]).length,1,file);assert.ok(html.indexOf('shopowner-profile-header.js')>html.indexOf('eventbox-core.js'),file);}
    assert.equal(count,19,'current Razor owner headers covered');
});
