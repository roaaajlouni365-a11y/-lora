const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('Web/wwwroot/EventCoordinator/coordinator.js/coordinator-app.js','utf8');
const start=source.indexOf("    const galleryFiles=$('#svcGalleryFiles')");
const end=source.indexOf('    const resetServiceForm =',start);
function setup(){
  const nodes=new Map();
  const node=id=>{if(!nodes.has(id))nodes.set(id,{handlers:{},value:'',innerHTML:'',textContent:'',addEventListener(type,fn){this.handlers[type]=fn;}});return nodes.get(id);};
  const context={ $:node,URL,esc:String,safeImage:String,serviceText:s=>s,submitButton:{},FileReader:class{
    readAsDataURL(file){this.result=file.data;this.onload();}
  }};
  vm.runInNewContext(source.slice(start,end)+'\nwindowResult={get:()=>gallery,set:setGallery};',context);
  return {node,...context.windowResult};
}
test('upload, choose cover, reorder, remove and restore existing gallery',async()=>{
  const t=setup();
  t.set({image:'https://example.com/cover.jpg',images:['https://example.com/second.jpg']});
  const files=t.node('#svcGalleryFiles');
  files.files=[{type:'image/png',size:10,data:'data:image/png;base64,AAAA'}];
  await files.handlers.change();
  assert.equal(t.get().length,3);
  const click=(action,index)=>t.node('#svcGalleryPreview').handlers.click({target:{closest:()=>({dataset:{galleryAction:action,index:String(index)}})}});
  click('cover',2);
  assert.equal(t.get()[0],'data:image/png;base64,AAAA');
  click('down',0);
  assert.equal(t.get()[1],'data:image/png;base64,AAAA');
  click('remove',2);
  assert.equal(t.get().length,2);
});
test('reject oversized upload without losing existing photos',async()=>{
  const t=setup();t.set({image:'https://example.com/cover.jpg'});
  const files=t.node('#svcGalleryFiles');
  files.files=[{type:'image/png',size:1048577}];
  await files.handlers.change();
  assert.equal(t.get().length,1);
  assert.ok(t.node('#serviceError').textContent);
});
