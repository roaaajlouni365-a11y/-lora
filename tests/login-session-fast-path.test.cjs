const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('password login accepts the server user without another synchronous state request', async () => {
  class Storage {
    constructor() { this.data = new Map(); }
    get length() { return this.data.size; }
    key(i) { return [...this.data.keys()][i] ?? null; }
    getItem(k) { return this.data.get(String(k)) ?? null; }
    setItem(k,v) { this.data.set(String(k),String(v)); }
    removeItem(k) { this.data.delete(String(k)); }
  }
  const requests = [];
  class XHR {
    open(method,url) { requests.push([method,url]); }
    setRequestHeader() {}
    send() {
      this.status=200;
      this.responseText=JSON.stringify({user:null,keys:{'eb.users.v1':[]},managed:[{key:'eb.users.v1'}]});
    }
  }
  const storage=new Storage(), session=new Map();
  const auth={
    KEYS:{users:'eb.users.v1',session:'eb.session.v1'},
    write(k,v){session.set(k,v);return true;},
    current(){const s=session.get('eb.session.v1');return s ? JSON.parse(storage.getItem('eb.users.v1')).find(u=>u.id===s.userId) : null;},
    sessionData:{setItem(){}}, __ebOriginalLogout(){}
  };
  const document={cookie:'',visibilityState:'visible',addEventListener(){},getElementById:()=>null,
    createElement:()=>({}),head:{appendChild(){}},documentElement:{classList:{add(){},remove(){}}}};
  const window={Storage,localStorage:storage,EventBoxAuth:auth,location:{pathname:'/Customer/customer.html/customer-login.html',search:''},
    addEventListener(){},dispatchEvent(){},setInterval(){},CustomEvent:class{}};
  window.top=window;
  const fetch=async url=>{requests.push(['GET',url]);return {ok:true,json:async()=>({user:null,keys:{'eb.users.v1':[]},managed:[{key:'eb.users.v1'}]})};};
  const context=vm.createContext({fetch,window,document,XMLHttpRequest:XHR,CustomEvent:window.CustomEvent,URL,URLSearchParams,console});
  vm.runInContext(fs.readFileSync('Web/wwwroot/js/eventbox-server-bridge.js','utf8'),context);
  assert.equal(await window.catalogueStateReady,true);
  const initial=requests.length;
  assert.equal(auth.acceptServerLogin({user:{id:'test-user',role:'Customer'},keys:null}),true);
  assert.equal(requests.length,initial);
  assert.equal(auth.current().id,'test-user');
});
