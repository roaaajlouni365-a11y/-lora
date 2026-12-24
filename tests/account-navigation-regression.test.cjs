const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const core=fs.readFileSync('Web/wwwroot/js/eventbox-core.js','utf8');
test('My Account opens the overview without forcing a profile hash',()=>{
 assert(!/link\.hash\s*=\s*['"]profile['"]/.test(core));
});
test('account menu retains session validation before navigation',()=>{
 assert(core.includes('EventBoxAuth.requireCustomer(destination.pathname+destination.search+destination.hash)'));
});
test('overview stays on the account page while legacy profile links still redirect',()=>{
 const vm=require('node:vm');
 const script=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-account.js','utf8');
 function navigate(hash){
   let ready,redirect=null;
   vm.runInNewContext(script,{document:{addEventListener:(_,fn)=>ready=fn},
     location:{hash,replace:url=>redirect=url}});
   ready();
   return redirect;
 }
 assert.equal(navigate(''),null);
 assert.equal(navigate('#profile'),'customer-profile.html');
});
