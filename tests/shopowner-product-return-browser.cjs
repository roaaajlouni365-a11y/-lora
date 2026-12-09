// Isolated navigation test: runs the production popup module, without accounts or business records.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const core=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/js/eventbox-core.js'),'utf8');
const popup=core.slice(core.indexOf('// Open existing record/detail'),core.indexOf('// Card payments (Stripe Checkout)'));
const list='/shopOwner/shopowner.html/shopowner-products.html';
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:8083');res.setHeader('Content-Type','text/html');
 if(url.pathname==='/js/eventbox-core.js'){res.setHeader('Content-Type','text/javascript');res.end(popup);return;}
 if(url.pathname===list){res.end(`<!doctype html><html><head><title>Product return navigation test</title></head><body><h1>Product return navigation test</h1><p>Isolated navigation fixture. No business records.</p><label>Search products<input id="search" value="Preserve this filter"></label><a href="shopowner-add-product.html?id=navigation-test">Edit product test dialog</a><script src="/js/eventbox-core.js"></script></body></html>`);return;}
 if(url.pathname==='/Admin/admin.html/admin-product-details.html'){
 res.end(`<!doctype html><html><head><title>Edit product navigation fixture</title></head><body><h1>Edit Product</h1><p>Navigation only. No product saved.</p><a class="back-btn" href="${list}">Back to Products</a> <a class="cancel-btn" href="${list}">Cancel</a></body></html>`);return;}
 res.writeHead(404).end();
}).listen(8083,'127.0.0.1',()=>console.log('Isolated navigation test: http://127.0.0.1:8083'+list));
