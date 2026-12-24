const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('hero playback pauses offscreen, hidden and reduced motion; resumes only when visible',()=>{
  const src=fs.readFileSync('Web/wwwroot/Customer/customer.js/customer-home-showcases.js','utf8');
  const logic=src.slice(src.indexOf('// Hero background preview:'),src.indexOf('// Keep the hero exactly'));
  let observer;const events={},motionEvents={};
  const video={paused:true,removeAttribute(){},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()}};
  const motion={matches:false,addEventListener(k,fn){motionEvents[k]=fn}};
  const document={hidden:false,getElementById:()=>video,addEventListener(k,fn){events[k]=fn}};
  function IntersectionObserver(fn){observer=fn;this.observe=()=>{}};
  vm.runInNewContext(logic,{document,window:{matchMedia:()=>motion,IntersectionObserver},IntersectionObserver});
  assert.equal(video.paused,false);
  observer([{isIntersecting:false}]);assert.equal(video.paused,true);
  document.hidden=true;events.visibilitychange();observer([{isIntersecting:true}]);assert.equal(video.paused,true);
  document.hidden=false;events.visibilitychange();assert.equal(video.paused,false);
  motion.matches=true;motionEvents.change();assert.equal(video.paused,true);
});
