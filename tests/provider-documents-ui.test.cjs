const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/shopOwner/shopowner.js/shopowner-documents.js'),'utf8');
function node(){return{children:[],listeners:{},classList:{toggle(){}},setAttribute(){},append(...v){this.children.push(...v);},replaceChildren(...v){this.children=v;},addEventListener(k,f){this.listeners[k]=f;},querySelector(){return null;},value:'',files:[]};}
async function setup({fail=false,failUpload=false,rows=[]}={}){
 const nodes=Object.fromEntries(['businessDocuments','businessDocumentList','businessDocumentMessage','retryBusinessDocuments','onboardingForm'].map(k=>[k,node()]));let calls=[];
 const document={cookie:'XSRF-TOKEN-ShopOwner=test-token',documentElement:{lang:'en'},getElementById:k=>nodes[k],createElement:node,addEventListener(k,fn){if(k==='DOMContentLoaded')this.ready=fn;}};
 const fetch=async(url,options)=>{calls.push({url,options});return{ok:!fail&&!(failUpload&&options.method==='POST'),json:async()=>options.method==='POST'?{document:{id:'fixture',name:'fixture.pdf',size:20,url:'/shopOwner/api/provider-documents/fixture'},message:'Rejected upload'}:{documents:rows,canEdit:true,message:'Unavailable'}};};
 vm.runInNewContext(source,{document,fetch,FormData});document.ready();await new Promise(setImmediate);return{nodes,calls};
}
test('existing SQL document metadata loads on page entry without browser business storage',async()=>{
 const s=await setup({rows:[{id:'fixture',name:'Saved fixture.pdf',size:20,url:'/shopOwner/api/provider-documents/fixture'}]});assert.equal(s.nodes.businessDocumentList.children.length,1);assert.equal(s.nodes.businessDocuments.disabled,false);assert.equal(s.calls[0].options.credentials,'same-origin');
});
test('failed document loading blocks submission and offers retry',async()=>{
 const s=await setup({fail:true});let blocked=false;s.nodes.onboardingForm.listeners.submit({preventDefault(){blocked=true;},stopImmediatePropagation(){}});assert.equal(blocked,true);assert.equal(s.nodes.retryBusinessDocuments.hidden,false);
});
test('upload uses authenticated multipart and anti-forgery header; only success adds the row',async()=>{
 const s=await setup();s.nodes.businessDocuments.files=[new File(['%PDF-1.4\n%%EOF'],'fixture.pdf',{type:'application/pdf'})];await s.nodes.businessDocuments.onchange();assert.equal(s.nodes.businessDocumentList.children.length,1);assert.equal(s.calls.at(-1).options.headers['X-XSRF-TOKEN'],'test-token');assert(s.calls.at(-1).options.body instanceof FormData);
});
test('rejected upload leaves no success row and displays inline failure',async()=>{
 const s=await setup({failUpload:true});s.nodes.businessDocuments.files=[new File(['%PDF-1.4\n%%EOF'],'fixture.pdf',{type:'application/pdf'})];await s.nodes.businessDocuments.onchange();assert.equal(s.nodes.businessDocumentList.children.length,0);assert.equal(s.nodes.businessDocumentMessage.textContent,'Rejected upload');assert.equal(s.nodes.businessDocuments.disabled,false);
});
