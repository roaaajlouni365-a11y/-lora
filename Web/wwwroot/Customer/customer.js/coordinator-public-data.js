(function(root){
  'use strict';
  const published = status => ['Approved','Published'].includes(status);
  const idsFor = person => new Set([person?.id,person?.canonicalOwnerId,person?.providerId].filter(Boolean).map(String));
  const valid = r => r && !r.isDemo && r.id && Number.isInteger(Number(r.rating)) && Number(r.rating)>=1 && Number(r.rating)<=5;
  function providerRows(person,bookings,reviews){
    const ids=idsFor(person), seen=new Set();
    const owned=new Map((bookings||[]).filter(b=>b.status==='Completed' &&
      [b.providerId,b.coordinatorId,b.ownerId].some(id=>id && ids.has(String(id)))).map(b=>[String(b.id),b]));
    return (Array.isArray(reviews)?reviews:[]).filter(r=>{
      if(!valid(r)||!['Pending','Approved','Published','Hidden'].includes(r.status)||seen.has(String(r.id)))return false;
      const booking=owned.get(String(r.bookingId||''));
      if(!booking)return false;
      if(r.providerId&&![...ids,booking.providerId,booking.coordinatorId,booking.ownerId].filter(Boolean).map(String).includes(String(r.providerId)))return false;
      if(r.serviceId&&booking.serviceId&&String(r.serviceId)!==String(booking.serviceId))return false;
      seen.add(String(r.id));return true;
    });
  }
  function summarize(person,services,reviews){
    const ids=idsFor(person),serviceIds=new Set(services.map(s=>String(s.id))),seen=new Set();
    const rows=(Array.isArray(reviews)?reviews:[]).filter(r=>{
      if(!valid(r)||!published(r.status))return false;
      const owner=r.providerId||r.coordinatorId;
      if(!(owner?ids.has(String(owner)):serviceIds.has(String(r.serviceId)))||seen.has(String(r.id)))return false;
      seen.add(String(r.id));return true;
    }).sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0));
    return {reviews:rows,reviewCount:rows.length,rating:rows.length?rows.reduce((sum,r)=>sum+Number(r.rating),0)/rows.length:null,
      serviceCount:services.length,specialties:[...new Set([person.specialization,...services.map(s=>s.category)].filter(Boolean))]};
  }
  function presentation(value,ar=false){
    const type=['Photographer','ActivityProvider','EventCoordinator'].includes(value)?value:'EventCoordinator';
    const labels={
      Photographer:['Back to Photographers','Message Photographer','Photography','العودة إلى المصورين','مراسلة المصور','التصوير'],
      EventCoordinator:['Back to Coordinators','Message Coordinator','Event Planning','العودة إلى المنسقين','مراسلة المنسق','تنسيق المناسبات'],
      ActivityProvider:['Back to Activity Providers','Message Activity Provider','Activities & Workshops','العودة إلى مقدمي الأنشطة','مراسلة مقدم النشاط','الأنشطة وورش العمل']
    }[type];
    return {type,back:labels[ar?3:0],message:labels[ar?4:1],category:labels[ar?5:2],icon:type==='Photographer'?'fa-camera':type==='ActivityProvider'?'fa-shapes':'fa-calendar-days'};
  }
  function categoryLabel(person,ar=false){
    const fallback=presentation(person?.providerSubtype,ar).category;
    const category=person?.specialization||person?.category;
    if(!category)return fallback;
    const translations={'Photography':'التصوير','Event Photography':'تصوير المناسبات','Event Planning':'تنسيق المناسبات','Activities & Workshops':'الأنشطة وورش العمل'};
    return ar?(translations[category]||category):category;
  }
  const api={summarize,providerRows,presentation,categoryLabel};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.EloraCoordinatorPublicData=api;
})(typeof window==='undefined'?{}:window);
