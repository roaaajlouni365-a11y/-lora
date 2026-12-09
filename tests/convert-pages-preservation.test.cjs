'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
test('Legacy importer preserves customized MVC views and requires scoped overwrite',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'elora-converter-'));
 try{
  const web=path.join(root,'Web');fs.mkdirSync(path.join(web,'tools'),{recursive:true});fs.copyFileSync(path.resolve(__dirname,'../Web/tools/convert-pages.cjs'),path.join(web,'tools/convert-pages.cjs'));
  for(const [area,folder] of [['Customer','Customer/customer.html'],['Admin','Admin/admin.html'],['ShopOwner','shopOwner/shopowner.html'],['Coordinator','EventCoordinator/coordinator.html']]){fs.mkdirSync(path.join(root,folder),{recursive:true});fs.mkdirSync(path.join(web,'Areas',area,'Views','Pages'),{recursive:true})}
  const html=path.join(root,'Customer/customer.html/customer-test.html'),view=path.join(web,'Areas/Customer/Views/Pages/customer-test.cshtml');fs.writeFileSync(html,'<html><head></head><body>Legacy</body></html>');const custom='<html><head></head><body>@await Html.PartialAsync("_CustomerNavbar")<button id="restoredAction">Current UI</button></body></html>';fs.writeFileSync(view,custom);
  const run=(args=[])=>cp.spawnSync(process.execPath,[path.join(web,'tools/convert-pages.cjs'),...args],{encoding:'utf8'});
  assert.equal(run().status,0);assert.equal(fs.readFileSync(view,'utf8'),custom,'default importer overwrote customized UI');assert.equal(run(['--check']).status,0);assert.notEqual(run(['--overwrite']).status,0,'bulk overwrite must fail');assert.equal(fs.readFileSync(view,'utf8'),custom);
  fs.writeFileSync(path.join(root,'Customer/customer.html/customer-new.html'),'<html><head></head><body>New</body></html>');assert.equal(run().status,0);assert.ok(fs.existsSync(path.join(web,'Areas/Customer/Views/Pages/customer-new.cshtml')));assert.equal(fs.readFileSync(view,'utf8'),custom);
  assert.equal(run(['--overwrite','--page','customer-test']).status,0);const backupRoot=path.join(web,'obj/page-import-backups');let backups=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);e.isDirectory()?walk(p):backups.push(p)}}walk(backupRoot);assert.ok(backups.some(p=>fs.readFileSync(p,'utf8')===custom),'explicit overwrite must preserve backup');
 }finally{const resolved=path.resolve(root),temp=path.resolve(os.tmpdir());if(path.dirname(resolved)!==temp||!path.basename(resolved).startsWith('elora-converter-'))throw Error('Unsafe cleanup path');fs.rmSync(resolved,{recursive:true,force:true})}
});
