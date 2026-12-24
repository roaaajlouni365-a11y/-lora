const {test}=require('node:test'),assert=require('node:assert/strict');
const {summary,eligible}=require('../Web/wwwroot/Customer/customer.js/customer-reviews.js');
test('summary handles empty and valid ratings',()=>{
 assert.equal(summary([]).average,null);
 const s=summary([{rating:5},{rating:3},{rating:0}]);
 assert.equal(s.average,4);assert.equal(s.total,2);assert.equal(s.counts[5],1);
});
test('eligibility excludes incomplete and previously reviewed bookings',()=>{
 const bookings=[{id:'a',status:'Completed'},{id:'b',status:'Pending'},{id:'c',status:'Completed'}];
 const rows=eligible(bookings,[],[{bookingId:'c'}]);
 assert.deepEqual(rows.map(r=>r.bookingId),['a']);
});
