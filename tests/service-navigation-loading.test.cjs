const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
test('services renders an initial loading region and withholds the footer',()=>{
 const bridge=read('Web/wwwroot/js/eventbox-server-bridge.js');
 const catalogue=read('Web/wwwroot/Customer/customer.js/customer-category-shop.js');
 assert.match(bridge,/html\.service-state-pending \.footer\{display:none!important\}/);
 assert.match(bridge,/if \(cataloguePage\) document\.documentElement\.classList\.add\('service-state-pending'\)/);
 assert.match(catalogue,/if\(pending\(\)&&!document\.querySelector\('\.catalogue-loading'\)\)/);
 assert.match(catalogue,/class="catalogue-loading" role="status"/);
});
test('services waits for server state before rendering and exposes failure',()=>{
 const bridge=read('Web/wwwroot/js/eventbox-server-bridge.js');
 const catalogue=read('Web/wwwroot/Customer/customer.js/customer-category-shop.js');
 assert.match(bridge,/catalogueStateReady/);
 assert.match(catalogue,/catalogueStateReady/);
 assert.match(catalogue,/catalogue-load-error/);
});
