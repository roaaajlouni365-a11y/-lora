const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const bridge=fs.readFileSync('Web/wwwroot/js/eventbox-server-bridge.js','utf8');
function run(fetch){
 class Storage {getItem(){return null} setItem(){} removeItem(){} key(){return null} get length(){return 0}}
 const window={Storage,localStorage:new Storage(),location:{pathname:'/Customer/customer.html/customer-services.html',search:'?category=Photography',origin:'http://localhost',href:'http://localhost/Customer/customer.html/customer-services.html?category=Photography'},addEventListener(){},setInterval(){}};window.top=window;
 const document={cookie:'',addEventListener(){},getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}},documentElement:{classList:{add(){},remove(){}}}};
 vm.runInNewContext(bridge,{window,document,fetch,URL,URLSearchParams,console:{error(){},warn(){}},CustomEvent:class{}});
 return window.catalogueStateReady;
}
test('service navigation waits for a successful state response',async()=>{
 let finish;const ready=run(()=>new Promise(resolve=>{finish=resolve}));
 finish({ok:true,json:async()=>({keys:{},managed:[],user:null})});assert.equal(await ready,true);
});
test('service navigation reports network and HTTP failures',async()=>{
 assert.equal(await run(async()=>{throw Error('offline')}),false);
 assert.equal(await run(async()=>({ok:false})),false);
});
