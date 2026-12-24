(() => {
  'use strict';
  const ar=localStorage.getItem('eb-lang')==='ar', t=(en,sa)=>ar?sa:en;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label=s=>({Pending:t('Pending approval','بانتظار الموافقة'),Published:t('Published','منشور'),Approved:t('Published','منشور'),Rejected:t('Rejected','مرفوض'),Hidden:t('Hidden','مخفي'),Reported:t('Reported','مبلّغ عنه')})[s]||s;
  const group=s=>['Published','Approved'].includes(s)?'Published':s;
  const read=()=>{const rows=window.EventBoxAuth?.read('reviews',[]);return Array.isArray(rows)?rows.filter(r=>!r.isDemo):[]};
  const date=v=>v&&!Number.isNaN(Date.parse(v))?new Date(v).toLocaleDateString(ar?'ar-JO':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
  document.addEventListener('DOMContentLoaded',()=>{
    if(!window.EventBoxAuth?.requireRole('Admin'))return;
    const main=document.querySelector('main');if(!main)return;
    const header=main.querySelector('header');
    if(header){const h=header.querySelector('h1'),p=header.querySelector('p');if(h)h.textContent=t('Review Moderation','إدارة التقييمات');if(p)p.textContent=t('Manage customer feedback and publication status.','إدارة آراء العملاء وحالة النشر.');}
    [...main.children].filter(el=>el!==header).forEach(el=>el.remove());
    const area=document.createElement('section');area.className='admin-review-queue';area.dir=ar?'rtl':'ltr';
    main.append(area);
    if(!document.querySelector('link[href*="admin-review-queue.css"]')){
      const css=document.createElement('link');css.rel='stylesheet';css.href='/Admin/admin.css/admin-review-queue.css?v=2';document.head.append(css);
    }
    // The previous page template placed unused dialogs and a toast outside main.
    document.querySelectorAll('body > .modal-overlay, body > #toast').forEach(el=>el.remove());
    area.innerHTML=`<div class="ar-stats"></div><section class="ar-panel"><h2>${t('Review queue','قائمة التقييمات')}</h2>
      <div class="ar-filters"><input type="search" id="arSearch" aria-label="${t('Search reviews','البحث في التقييمات')}" placeholder="${t('Search customer, service or booking reference…','ابحث بالعميل أو الخدمة أو مرجع الحجز…')}">
      <label>${t('Status','الحالة')} <select id="arFilter"><option value="Pending">${label('Pending')}</option><option value="Published">${label('Published')}</option><option value="Rejected">${label('Rejected')}</option><option value="All">${t('All statuses','كل الحالات')}</option></select></label></div>
      <div class="ar-list" aria-live="polite"></div></section>`;
    const dialog=document.createElement('dialog');dialog.className='ar-dialog';dialog.dir=area.dir;dialog.setAttribute('aria-labelledby','arDialogTitle');document.body.append(dialog);
    const search=area.querySelector('input'),filter=area.querySelector('select'),list=area.querySelector('.ar-list');
    function render(){
      const rows=read();
      area.querySelector('.ar-stats').innerHTML=['Pending','Published','Rejected'].map(s=>`<article><span class="ar-stat-icon">${({Pending:'◷',Published:'✓',Rejected:'×'})[s]}</span><div>${label(s)}<strong>${rows.filter(r=>group(r.status)===s).length}</strong></div></article>`).join('');
      const q=search.value.trim().toLowerCase();
      const filtered=rows.filter(r=>(filter.value==='All'||group(r.status)===filter.value)&&[r.customerName,r.providerName,r.targetName,r.bookingReference,r.bookingId,r.comment].join(' ').toLowerCase().includes(q)).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
      list.innerHTML=filtered.map(r=>`<article class="ar-card"><span class="ar-avatar" aria-hidden="true">${esc((r.customerName||'?').trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase())}</span>
        <div class="ar-card-body"><div class="ar-card-head"><h3>${esc(r.customerName||t('Customer review','تقييم العميل'))}</h3><span class="ar-status" data-status="${esc(group(r.status))}">${esc(label(r.status))}</span></div>
        <div class="ar-stars" aria-label="${Number(r.rating)} / 5">${[1,2,3,4,5].map(n=>n<=Number(r.rating)?'★':'☆').join('')}</div>
        <div class="ar-meta"><span><b>${t('Service / product','الخدمة / المنتج')}:</b> ${esc(r.targetName||'—')}</span><span><b>${t('Provider','مقدم الخدمة')}:</b> ${esc(r.providerName||'—')}</span><span><b>${t('Booking reference','مرجع الحجز')}:</b> ${esc(r.bookingReference||r.bookingId||'—')}</span></div>
        <p dir="auto">${esc(r.comment)}</p><div class="ar-card-foot"><time>${date(r.createdAt)}</time><div><button data-action="details" data-id="${esc(r.id)}">${t('View details','التفاصيل')}</button>
        ${r.status==='Pending'?`<button data-action="reject" data-id="${esc(r.id)}">${t('Reject','رفض')}</button><button class="ar-primary" data-action="approve" data-id="${esc(r.id)}">${t('Approve','موافقة')}</button>`:''}</div></div></article>`).join('')||`<p class="ar-empty">${t('No reviews match this view.','لا توجد تقييمات مطابقة.')}</p>`;
    }
    function open(id,action){
      const r=read().find(x=>String(x.id)===id);if(!r)return;
      const reject=action==='reject',approve=action==='approve';
      dialog.innerHTML=`<form><h2 id="arDialogTitle">${reject?t('Reject review','رفض التقييم'):approve?t('Publish review','نشر التقييم'):t('Review details','تفاصيل التقييم')}</h2>
        <p>${esc(r.customerName)} · ${esc(r.providerName)} · ${esc(r.targetName)}</p>
        <p>${label(r.status)} · ${Number(r.rating)} / 5 · ${date(r.createdAt)}</p>
        <p>${t('Booking reference','مرجع الحجز')}: ${esc(r.bookingReference||r.bookingId||'—')}</p>
        <p dir="auto">${esc(r.comment)}</p>${r.adminNote?`<p>${t('Moderation note','ملاحظة المراجعة')}: ${esc(r.adminNote)}</p>`:''}
        ${reject?`<label>${t('Reason for rejection','سبب الرفض')}<textarea required maxlength="1000" rows="3"></textarea></label>`:''}
        <p role="status" class="ar-feedback"></p><div class="ar-dialog-actions"><button type="button" data-close>${t('Close','إغلاق')}</button>
        ${reject||approve?`<button class="ar-primary" type="submit">${reject?t('Confirm rejection','تأكيد الرفض'):t('Confirm publication','تأكيد النشر')}</button>`:''}</div></form>`;
      dialog.querySelector('[data-close]').onclick=()=>dialog.close();
      dialog.querySelector('form').onsubmit=async e=>{
        e.preventDefault();if(!reject&&!approve)return;
        const note=dialog.querySelector('textarea')?.value.trim()||'';
        const item=read().find(x=>String(x.id)===id);
        const feedback=dialog.querySelector('.ar-feedback');
        if(!item||item.status!=='Pending'){feedback.textContent=t('This review has changed. Close and refresh.','تغير التقييم. أغلق النافذة وحدّث الصفحة.');return;}
        if(reject&&!note){feedback.textContent=t('Enter a reason.','أدخل سبب الرفض.');return;}
        const submit=dialog.querySelector('[type="submit"]');
        if(submit.disabled)return;
        submit.disabled=true;feedback.textContent=t('Saving…','جارٍ الحفظ…');
        try {
          const token=document.cookie.split('; ').find(c=>c.startsWith('XSRF-TOKEN-Admin='))?.split('=').slice(1).join('=');
          const response=await fetch('/Admin/api/review-moderation',{method:'POST',credentials:'same-origin',
            headers:{'Content-Type':'application/json','Accept':'application/json',...(token?{'X-XSRF-TOKEN':decodeURIComponent(token)}:{})},
            body:JSON.stringify({id,decision:reject?'Rejected':'Published',reason:reject?note:null})});
          const data=await response.json().catch(()=>null);
          if(!response.ok||!data?.ok) {
            feedback.textContent=response.status===403||response.status===401?t('Please sign in as an administrator.','يرجى تسجيل الدخول كأدمن.'):
              data?.message==='This review is no longer pending. Refresh the page.'?t('This review has changed. Refresh the page.','تغير التقييم. حدّث الصفحة.'):
              t('Could not save the review. Please refresh or try again.','تعذر حفظ التقييم. حدّث الصفحة أو حاول مجددًا.');
            return;
          }
          if(data.keys)window.EloraServerState?.accept(data.keys);
          window.EventBoxAuth.broadcast?.('reviews');dialog.close();render();
          if(!data.keys||!window.EloraServerState)window.location.reload();
        } catch (_) {
          feedback.textContent=t('Could not connect to the server. Please try again.','تعذر الاتصال بالخادم. حاول مجددًا.');
        } finally {submit.disabled=false;}
      };
      dialog.showModal();
    }
    list.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b)open(b.dataset.id,b.dataset.action)});
    search.addEventListener('input',render);filter.addEventListener('change',render);
    window.addEventListener('eventbox:data-changed',render);render();
  });
})();
