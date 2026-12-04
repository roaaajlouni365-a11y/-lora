const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const areas={Customer:'Customer/customer.html',ShopOwner:'shopOwner/shopowner.html',Coordinator:'EventCoordinator/coordinator.html',Admin:'Admin/admin.html'};
const urls=Object.entries(areas).flatMap(([area,folder])=>fs.readdirSync(path.join(root,'Areas',area,'Views','Pages')).filter(f=>f.endsWith('.cshtml')).map(f=>`http://localhost:5050/${folder}/${f.replace('.cshtml','.html')}`));
const results=[];
async function worker(){while(urls.length){const url=urls.shift();try{const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});await response.text();results.push({url,status:response.status,location:response.headers.get('location')});}catch(error){results.push({url,error:error.message});}}}
Promise.all(Array.from({length:4},worker)).then(()=>{fs.writeFileSync(path.join(root,'tools/page-response-audit.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({checked:results.length,ok:results.filter(r=>r.status===200).length,redirects:results.filter(r=>r.status>=300&&r.status<400).length,failures:results.filter(r=>r.error||r.status>=400)},null,2));});
