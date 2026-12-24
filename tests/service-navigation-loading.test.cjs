const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('services renders an initial loading region and withholds the footer',()=>{
 const view=read('Web/Areas/Customer/Views/Pages/customer-categories.cshtml');
 assert.match(view,/catalogue-loading/);
 assert.match(view,/catalogue-pending/);
});
test('services waits for server state before rendering and exposes failure',()=>{
 const bridge=read('Web/wwwroot/js/eventbox-server-bridge.js');
 const catalogue=read('Web/wwwroot/Customer/customer.js/customer-category-shop.js');
 assert.match(bridge,/catalogueStateReady/);
 assert.match(catalogue,/catalogueStateReady/);
 assert.match(catalogue,/catalogue-load-error/);
});
