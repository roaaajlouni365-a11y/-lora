const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../Web/wwwroot/Admin/admin.js/admin-shop-review.js'),'utf8');
function actions(approval,access='Active'){const start=source.indexOf('const actions='),end=source.indexOf('\n',start);return Array.from(vm.runInNewContext(source.slice(start,end)+';actions.map(a=>a[0]);',{p:{accountApprovalStatus:approval,accountAccessStatus:access}}));}
test('pending application offers only approval and rejection',()=>assert.deepEqual(actions('Pending'),['Approved','Rejected']));
test('approved store offers only suspension or reactivation',()=>{assert.deepEqual(actions('Approved'),['Suspended']);assert.deepEqual(actions('Approved','Suspended'),['Reactivated']);});
test('rejected application has no decision action and unsupported request changes is absent',()=>{assert.deepEqual(actions('Rejected'),[]);assert(!source.includes('Request Changes'));});
