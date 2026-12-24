(function () {
  'use strict';
  function summary(rows) {
    const counts = {1:0,2:0,3:0,4:0,5:0};
    let total=0, sum=0;
    rows.forEach(r=>{const n=Number(r.rating);if(Number.isInteger(n)&&n>=1&&n<=5){counts[n]++;total++;sum+=n;}});
    return {counts,total,average:total?sum/total:null};
  }
  function eligible(bookings, orders, reviews) {
    const result=[];
    bookings.filter(b=>b.status==='Completed'&&b.id).forEach(b=>{
      if(!reviews.some(r=>String(r.bookingId||'')===String(b.id)))
        result.push({key:'b:'+b.id,type:'Service',bookingId:b.id,serviceId:b.serviceId,providerId:b.providerId||b.coordinatorId,name:b.serviceName||'',image:b.image});
    });
    orders.forEach(o=>(Array.isArray(o.items)?o.items:[]).forEach(i=>{
      const productId=i.productId||i.id, providerId=i.shopOwnerId||i.providerId;
      const status=o.fulfillments?.[providerId]?.status||o.status;
      if(!o.id||!productId||!['Delivered','Completed'].includes(status))return;
      if(reviews.some(r=>String(r.orderId||'')===String(o.id)&&String(r.productId||r.targetId||'')===String(productId)))return;
      if(!result.some(r=>r.key==='o:'+o.id+':'+productId))
        result.push({key:'o:'+o.id+':'+productId,type:'Product',orderId:o.id,productId,providerId,name:i.name||i.productName||'',image:i.image});
    }));
    return result;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={summary,eligible};
  if(typeof document==='undefined')return;
  if(!document.querySelector('link[href*="customer-reviews-design.css"]')){
    const css=document.createElement('link');css.rel='stylesheet';css.href='/Customer/customer.css/customer-reviews-design.css?v=1';document.head.append(css);
  }
  function boot(){
    const auth=window.EventBoxAuth;
    if(!auth?.customerLoggedIn()){location.href='customer-login.html';return;}
    const user=auth.current(), records=window.EventBoxCustomerRecords;
    const ar=localStorage.getItem('eb-lang')==='ar', t=(en,arabic)=>ar?arabic:en;
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const read=()=>{const a=auth.read('reviews',[]);return Array.isArray(a)?a:[]};
    const mine=()=>read().filter(r=>!r.isDemo&&String(r.customerId)===String(user.id));
    const bookings=()=>records.bookings(), orders=()=>records.orders();
    const available=()=>eligible(bookings(),orders(),mine());
    const main=document.querySelector('main');if(!main)return;
    document.body.classList.add('customer-reviews-view');
    document.documentElement.dir=ar?'rtl':'ltr';
    main.innerHTML=`
      <div class="reviews-content">
        <header class="reviews-heading"><div><h1>${t('My Reviews','تقييماتي')}</h1></div>
        <button type="button" class="reviews-primary" id="writeReviewBtn"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${t('Write a review','اكتب تقييماً')}</button></header>
        <section class="reviews-summary" id="reviewsSummary" aria-label="${t('Rating summary','ملخص التقييمات')}"></section>
        <section class="reviews-activity"><div class="reviews-toolbar"><h2>${t('Review activity','نشاط التقييمات')}</h2>
          <div class="reviews-filters"><label>${t('Type','النوع')} <select id="reviewTypeFilter"><option value="all">${t('All types','كل الأنواع')}</option><option value="Service">${t('Service','خدمة')}</option><option value="Product">${t('Product','منتج')}</option><option value="Provider">${t('Provider','مقدم الخدمة')}</option></select></label>
          <label>${t('Rating','التقييم')} <select id="reviewRatingFilter"><option value="all">${t('All ratings','كل التقييمات')}</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></label></div>
        </div><div class="reviews-navigation"><div class="reviews-type-tabs" role="group" aria-label="${t('Review types','أنواع التقييمات')}"></div></div><div id="reviewActivityList" aria-live="polite"></div></section>
      </div>`;
    const $=s=>main.querySelector(s);
    const filters=$('.reviews-filters');$('.reviews-navigation').append(filters);
    $('#reviewTypeFilter').closest('label').hidden=true;
    const statusLabel=document.createElement('label');statusLabel.append(document.createTextNode(t('Status: ','الحالة: ')));
    const statusFilter=document.createElement('select');statusFilter.id='reviewStatusFilter';statusFilter.setAttribute('aria-label',t('Review status','حالة التقييم'));
    for(const [value,label] of [['all',t('All statuses','كل الحالات')],['Published',t('Published','منشور')],['Pending',t('Pending approval','بانتظار الموافقة')],['Rejected',t('Rejected','مرفوض')]])statusFilter.add(new Option(label,value));statusLabel.append(statusFilter);filters.append(statusLabel);statusFilter.addEventListener('change',render);
    const stars=n=>`<span class="review-stars" aria-label="${esc(n)} / 5">${[1,2,3,4,5].map(i=>`<span aria-hidden="true">${i<=n?'★':'☆'}</span>`).join('')}</span>`;
    const date=v=>v&&!Number.isNaN(Date.parse(v))?new Date(v).toLocaleDateString(ar?'ar-JO':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
    const safeImage=v=>/^(https?:\/\/|\/(?!\/)|\.\.?\/|data:image\/(png|jpeg|webp);base64,)/i.test(v||'')?v:'';
    function source(r){
      if(r.bookingId){const b=bookings().find(x=>String(x.id)===String(r.bookingId)&&x.status==='Completed');
        const s=b&&window.EventBoxMarketplace?.services(true).find(x=>String(x.id)===String(b.serviceId));
        return {verified:!!b,type:'Service',name:b?.serviceName||r.targetName||r.title,image:s?.image||s?.imageUrl||s?.images?.[0]};}
      if(r.orderId){const o=orders().find(x=>String(x.id)===String(r.orderId));const i=o?.items?.find(x=>String(x.productId||x.id)===String(r.productId||r.targetId));
        const status=o?.fulfillments?.[i?.shopOwnerId||i?.providerId]?.status||o?.status;
        return {verified:!!i&&['Delivered','Completed'].includes(status),type:'Product',name:i?.name||r.targetName||r.title,image:i?.image};}
      return {type:r.type||r.targetType,name:r.targetName||r.title,image:r.image,verified:false};
    }
    function render(){
      const rows=mine(), s=summary(rows);
      $('#reviewsSummary').innerHTML=`<div class="review-average"><strong>${s.average===null?'—':s.average.toFixed(1)}</strong>${stars(s.average===null?0:Math.round(s.average))}<span>${t('Average rating','متوسط التقييم')}</span></div>
        <div class="review-distribution">${[5,4,3,2,1].map(n=>{const pct=s.total?Math.round(s.counts[n]*100/s.total):0;return `<div><span>${n} <b>★</b></span><meter min="0" max="100" value="${pct}" aria-label="${n} stars"></meter><small>${s.counts[n]} (${pct}%)</small></div>`}).join('')}</div>
        <div class="review-total"><i class="fa-regular fa-comment" aria-hidden="true"></i><strong>${rows.length}</strong><span>${t('Reviews written','التقييمات المكتوبة')}</span></div>`;
      const type=$('#reviewTypeFilter').value, rating=$('#reviewRatingFilter').value;
      const typed=rows.map(r=>({r,s:source(r)}));
      const tabs=$('.reviews-type-tabs');tabs.replaceChildren();
      for(const [value,label] of [['all',t('All reviews','كل التقييمات')],['Product',t('Products','المنتجات')],['Service',t('Services','الخدمات')]]){const button=document.createElement('button');button.type='button';button.textContent=label+' ('+typed.filter(x=>value==='all'||(value==='Service'?x.s.type!=='Product':x.s.type===value)).length+')';button.setAttribute('aria-pressed',String(type===value));button.onclick=()=>{$('#reviewTypeFilter').value=value;render()};tabs.append(button);}
      const filtered=typed.filter(x=>(type==='all'||(type==='Service'?x.s.type!=='Product':x.s.type===type))&&(rating==='all'||Number(x.r.rating)===Number(rating))&&(statusFilter.value==='all'||(statusFilter.value==='Published'?['Published','Approved'].includes(x.r.status):x.r.status===statusFilter.value))).sort((a,b)=>Date.parse(b.r.createdAt)-Date.parse(a.r.createdAt));
      $('#reviewActivityList').innerHTML=filtered.length?filtered.map(({r,s})=>`<article class="review-activity-card" data-review-status="${esc(r.status||'Pending')}">
        <div class="review-image">${safeImage(s.image)?`<img src="${esc(safeImage(s.image))}" alt="" loading="lazy">`:`<i class="fa-regular fa-${s.type==='Product'?'bag-shopping':'calendar'}" aria-hidden="true"></i>`}</div>
        <div class="review-card-body"><div class="review-card-title"><h3>${esc(s.name||r.title||t('Review','تقييم'))}</h3>
        ${s.verified?`<span class="review-verified">✓ ${s.type==='Product'?t('Verified purchase','عملية شراء موثقة'):t('Verified booking','حجز موثق')}</span>`:''}<time>${esc(date(r.createdAt))}</time></div>
        ${stars(Number(r.rating)||0)}<p dir="auto">${esc(r.comment)}</p><small>${esc(r.status==='Pending'?t('Pending approval','بانتظار الموافقة'):r.status||'')}</small></div></article>`).join(''):
        `<div class="review-empty"><i class="fa-regular fa-comments" aria-hidden="true"></i><h3>${rows.length?t('No matching reviews','لا توجد تقييمات مطابقة'):t('No reviews yet','لا توجد تقييمات بعد')}</h3><p>${rows.length?t('Try changing the filters.','جرّب تغيير الفلاتر.'):t('Your feedback will appear here after you review a completed booking or purchase.','ستظهر تقييماتك هنا بعد تقييم حجز مكتمل أو عملية شراء.')}</p></div>`;
    }
    const dialog=document.createElement('dialog');dialog.className='reviews-form-dialog';dialog.setAttribute('aria-labelledby','reviewsFormTitle');document.body.append(dialog);
    let choices=[],rating=0;
    function open(){
      choices=available();rating=0;
      const params=new URLSearchParams(location.search), bid=params.get('bookingId'),oid=params.get('orderId');
      const selected=choices.find(c=>(bid&&String(c.bookingId)===bid)||(oid&&String(c.orderId)===oid));
      dialog.innerHTML=`<form><h2 id="reviewsFormTitle">${t('Write a review','اكتب تقييماً')}</h2>
        <label for="reviewChoice">${t('Completed booking or purchase','الحجز أو الشراء المكتمل')}</label>
        <select id="reviewChoice" required><option value="">${t('Select an item','اختر عنصراً')}</option>${choices.map(c=>`<option value="${esc(c.key)}" ${c===selected?'selected':''}>${esc(c.name||c.key)}</option>`).join('')}</select>
        <fieldset><legend>${t('Rating','التقييم')}</legend><div class="review-star-picker">${[1,2,3,4,5].map(n=>`<button type="button" data-star="${n}" aria-label="${n} / 5" aria-pressed="false">☆</button>`).join('')}</div></fieldset>
        <label for="reviewText">${t('Comment','التعليق')}</label><textarea id="reviewText" required minlength="5" maxlength="2000" rows="4"></textarea>
        <p class="review-form-feedback" role="status"></p><div class="review-form-actions"><button type="button" data-close>${t('Cancel','إلغاء')}</button><button class="reviews-primary" type="submit" ${choices.length?'':'disabled'}>${t('Submit review','إرسال التقييم')}</button></div>
        ${choices.length?'':`<p>${t('No eligible completed bookings or purchases.','لا توجد حجوزات أو مشتريات مكتملة مؤهلة.')}</p>`}</form>`;
      dialog.showModal();
    }
    dialog.addEventListener('click',e=>{
      if(e.target.closest('[data-close]')){dialog.close();return;}
      const star=e.target.closest('[data-star]');if(!star)return;
      rating=Number(star.dataset.star);
      dialog.querySelectorAll('[data-star]').forEach(b=>{const on=Number(b.dataset.star)<=rating;b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',String(Number(b.dataset.star)===rating));});
    });
    dialog.addEventListener('submit',e=>{
      e.preventDefault();const choice=available().find(c=>c.key===dialog.querySelector('#reviewChoice').value);
      const comment=dialog.querySelector('textarea').value.trim(), feedback=dialog.querySelector('.review-form-feedback');
      if(!choice||!rating||comment.length<5){feedback.textContent=t('Choose an eligible item, rating and a comment of at least 5 characters.','اختر عنصراً مؤهلاً وتقييماً واكتب تعليقاً من 5 أحرف على الأقل.');return;}
      const {key,image,name,...fields}=choice;
      const review={...fields,id:auth.id('review'),customerId:user.id,targetType:choice.type,targetName:name,targetId:choice.productId||choice.serviceId||choice.providerId,title:name,rating,comment,status:'Pending',createdAt:auth.now()};
      try{const rows=read();rows.push(review);if(!auth.write('reviews',rows))throw Error(t('Could not save review.','تعذر حفظ التقييم.'));auth.broadcast?.('reviews');dialog.close();render();}
      catch(err){feedback.textContent=err.message||t('Could not save review.','تعذر حفظ التقييم.');}
    });
    $('#writeReviewBtn').addEventListener('click',open);
    $('#reviewTypeFilter').addEventListener('change',render);$('#reviewRatingFilter').addEventListener('change',render);
    window.addEventListener('eventbox:data-changed',render);window.addEventListener('focus',render);
    render();
    const params=new URLSearchParams(location.search);
    if(params.get('bookingId')||params.get('orderId'))open();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
