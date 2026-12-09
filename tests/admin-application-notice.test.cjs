const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
test('existing notifications seed baseline; only a new request renders a non-overlay banner',async()=>{
 const full=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/Admin/admin.js/admin-shell.js'),'utf8'),source=full.slice(full.indexOf('/* Refresh authorized SQL notifications'));
 let rows=[{id:'old',type:'PROVIDER_APPLICATION',read:false}],notice=null,delay=0,events={};
 const header={after:node=>notice=node},main={querySelector:()=>header};
 const document={hidden:false,addEventListener(k,f){events[k]=f;},getElementById:()=>notice,querySelector:()=>main,createElement:()=>({setAttribute(){},replaceChildren(){},append(...nodes){this.children=nodes;}})};
 const window={EventBoxAuth:{current:()=>({role:'Admin'})},EloraServerState:{accept(){}},addEventListener(k,f){events[k]=f;}};
 vm.runInNewContext(source,{window,document,fetch:async()=>({ok:true,json:async()=>({authenticated:true,keys:{'eb.notifications.v1':rows}})}),setInterval(){},clearTimeout(){},setTimeout(fn,ms){delay=ms;},console});
 events.DOMContentLoaded();await new Promise(setImmediate);assert.equal(notice,null);
 rows=[...rows,{id:'new',type:'PROVIDER_APPLICATION',read:false,title:'New request',message:'Fixture'}];await events.focus();assert(notice);assert.equal(notice.hidden,false);assert.equal(delay,4000);assert.equal(rows[0].read,false);
});
