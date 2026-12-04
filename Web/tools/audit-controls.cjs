const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
function walk(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]); }
const context={window:{}}; vm.runInNewContext(fs.readFileSync(path.join(root,'wwwroot/Share/eventbox-popup-templates.js'),'utf8'),context);
const templates=context.window.EventBoxPopupTemplates;
const areas={Customer:'Customer/customer.html',ShopOwner:'shopOwner/shopowner.html',Coordinator:'EventCoordinator/coordinator.html',Admin:'Admin/admin.html'};
const pages=[];
for(const [area,folder] of Object.entries(areas)) for(const file of walk(path.join(root,'Areas',area,'Views','Pages')).filter(f=>f.endsWith('.cshtml'))) pages.push({url:'/'+folder+'/'+path.basename(file,'.cshtml')+'.html',text:fs.readFileSync(file,'utf8'),file:path.relative(root,file)});
for(const [name,text] of Object.entries(templates)){const folder=name.startsWith('customer-')?areas.Customer:name.startsWith('shopowner-')?areas.ShopOwner:areas.Admin;pages.push({url:'/'+folder+'/'+name,text,file:'popup:'+name});}
const known=new Set(pages.map(p=>p.url.toLowerCase())); const issues=[];
let scripts=0, links=0, buttons=0;
for(const file of walk(path.join(root,'wwwroot')).filter(f=>f.endsWith('.js'))){scripts++;try{new vm.Script(fs.readFileSync(file,'utf8'),{filename:file});}catch(e){issues.push({type:'syntax',file:path.relative(root,file),message:e.message});}}
for(const page of pages){buttons+=(page.text.match(/<button\b/gi)||[]).length;for(const match of page.text.matchAll(/\b(href|src)\s*=\s*["']([^"']+)["']/gi)){
 const value=match[2];if(/^(https?:|data:|mailto:|tel:|javascript:|#|\/\/)/i.test(value)||value.includes('${')||value.includes('@'))continue;
 const url=new URL(value,'http://local'+page.url); links++;
 if(url.pathname.endsWith('.html')){if(!known.has(url.pathname.toLowerCase()))issues.push({type:'missing-page',file:page.file,target:url.pathname});}
 else if(/\.(js|css)$/.test(url.pathname)&&!fs.existsSync(path.join(root,'wwwroot',decodeURIComponent(url.pathname))))issues.push({type:'missing-asset',file:page.file,target:url.pathname});
}}
const report={pages:pages.length,scripts,links,buttons,issues};fs.writeFileSync(path.join(root,'tools/control-audit.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
