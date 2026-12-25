/* How It Works, "More Than Shopping": choosing a line on the list shows its picture and link. */
(function(){
'use strict';
const section=document.getElementById('moreThanShopping');if(!section)return;
const list=section.querySelector('.ms-list'),tabs=[...section.querySelectorAll('.ms-tab')],panels=[...section.querySelectorAll('.ms-panel')];
// Without this script every panel simply stays visible, so the tab roles are only added here.
section.classList.add('ms-live');
list.setAttribute('role','tablist');list.setAttribute('aria-orientation','vertical');list.setAttribute('aria-labelledby','moreTitle');
tabs.forEach(tab=>tab.setAttribute('role','tab'));panels.forEach(panel=>panel.setAttribute('role','tabpanel'));
function choose(index){
 tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
 panels.forEach((panel,i)=>panel.classList.toggle('is-on',i===index));
}
tabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>choose(index));
 tab.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')choose(index);});
 tab.addEventListener('keydown',event=>{
  const next={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:tabs.length-1}[event.key];
  if(next===undefined)return;
  event.preventDefault();const to=(next+tabs.length)%tabs.length;choose(to);tabs[to].focus();
 });
});
choose(0);
})();
