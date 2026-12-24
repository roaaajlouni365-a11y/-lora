const test=require('node:test'),assert=require('node:assert/strict');
const data=require('../Web/wwwroot/Customer/customer.js/coordinator-public-data.js');
test('provider presentation follows the account subtype',()=>{
 for(const [type,back,message] of [['Photographer','Back to Photographers','Message Photographer'],['EventCoordinator','Back to Coordinators','Message Coordinator'],['ActivityProvider','Back to Activity Providers','Message Activity Provider']]){
  const labels=data.presentation(type,false);
  assert.equal(labels.back,back);assert.equal(labels.message,message);assert.equal(labels.type,type);
  assert.notEqual(data.presentation(type,true).back,back);
 }
 assert.equal(data.presentation('unknown',false).type,'EventCoordinator');
});
test('public reviews exclude pending, hidden and unrelated records',()=>{
 const p={id:'p'},services=[{id:'s'}];
 const reviews=['Published','Pending','Hidden','Approved'].map((status,i)=>({id:String(i),status,rating:5,providerId:'p'}));
 reviews.push({id:'other',status:'Published',rating:1,providerId:'other'});
 assert.deepEqual(data.summarize(p,services,reviews).reviews.map(r=>r.id),['0','3']);
});
test('category labels follow the profile and translate known categories',()=>{
 assert.equal(data.categoryLabel({providerSubtype:'Photographer',category:'Photography'},true),'التصوير');
 assert.equal(data.categoryLabel({providerSubtype:'ActivityProvider'},false),'Activities & Workshops');
 assert.equal(data.categoryLabel({providerSubtype:'EventCoordinator',specialization:'Weddings'},false),'Weddings');
});
