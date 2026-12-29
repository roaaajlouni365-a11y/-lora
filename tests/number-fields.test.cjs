const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
// Number fields show 0-9 in every browser language only on pages that load the shared script.
function views(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?views(path.join(dir,e.name)):e.name.endsWith('.cshtml')?[path.join(dir,e.name)]:[]);}
test('every page that loads the shared theme also loads the number fields script',()=>{
  const pages=['Web/Areas','Web/Views'].flatMap(views).filter(p=>/<script[^>]*elora-theme\.js/.test(fs.readFileSync(p,'utf8')));
  assert.ok(pages.length>100);
  for(const page of pages)assert.match(fs.readFileSync(page,'utf8'),/<script src="\/Share\/elora-number-fields\.js\?v=\d+"><\/script>/,page);
});
test('the pop-up host adds it to the windows it writes',()=>assert.match(fs.readFileSync('Web/wwwroot/Admin/admin.js/admin-popup-host.js','utf8'),/elora-number-fields\.js/));
test('page scripts do not rely on features only a native number field has',()=>{
  const scripts=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?scripts(path.join(dir,e.name)):/\.js$/.test(e.name)&&!/bundle|templates/.test(e.name)?[path.join(dir,e.name)]:[]);
  for(const file of ['Admin','Customer','shopOwner','EventCoordinator','Share','js'].flatMap(d=>scripts('Web/wwwroot/'+d)))assert.doesNotMatch(fs.readFileSync(file,'utf8'),/valueAsNumber|\.step(?:Up|Down)\(/,file);
});
