const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-coordinator-details.js','utf8');
const start=source.indexOf('  const slotOptionsForDate =');
const end=source.indexOf('  const bookingLocale=',start);
function setup(){
  const context={
    busyState:'ready',busyIntervals:[],
    parseClock:s=>Number(s.slice(0,2))*60+Number(s.slice(3,5)),
    serviceDuration:()=>60,
    dateKey:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  };
  vm.runInNewContext(source.slice(start,end)+';this.slots=slotsForDate;',context);
  return context;
}
test('cancelled booking disappears from occupancy and its time becomes selectable',()=>{
  const c=setup(),day=new Date(2099,11,31,12),service={id:'service'};
  const settings={weeklySchedule:[{day:['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][day.getDay()],enabled:true,start:'09:00',end:'13:00'}]};
  const start=new Date(2099,11,31,11).getTime(),end=new Date(2099,11,31,12).getTime();
  c.busyIntervals=[{start,end}];
  assert.equal(c.slots(service,settings,day).some(s=>s.value==='11:00'),false);
  c.busyIntervals=[]; // Server no longer returns the cancelled booking.
  assert.equal(c.slots(service,settings,day).some(s=>s.value==='11:00'),true);
  c.busyState='loading';
  assert.equal(c.slots(service,settings,day).length,0);
});
