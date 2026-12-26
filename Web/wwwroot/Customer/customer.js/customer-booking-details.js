// Booking details for the signed-in Customer (a coordinator service booking).
// The running MVC host may still serve an older compiled Razor view.
// Ensure this page receives its stylesheet and scope even before the host is rebuilt.
document.body.classList.add('booking-detail-view');
if (new URLSearchParams(location.search).get('view') === 'history')
    document.body.classList.add('booking-history-view');
if (!document.querySelector('link[rel="stylesheet"][href*="customer-price-offer.css"]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = '/Customer/customer.css/customer-price-offer.css?v=request-history-3';
    document.head.append(style);
}
document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    const auth = window.EventBoxAuth;
    const customer = auth && auth.customerLoggedIn && auth.customerLoggedIn() ? auth.current() : null;
    if (!customer) { window.location.href = "customer-login.html"; return; }

    const $ = id => document.getElementById(id);
    const content = $("detailsContent"), loading = $("detailsLoading"), notFound = $("detailsNotFound");
    const bookingId = new URLSearchParams(window.location.search).get("id") || "";

    const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const key = status => String(status || "Pending").trim().toLowerCase().replace(/\s+/g, "-");
    const safeImage = src => typeof src === "string" && /^(data:image\/(png|jpe?g|webp|gif);|https?:\/\/|\.\.?\/|\/)/i.test(src) ? src : "";
    const validDate = d => d instanceof Date && !Number.isNaN(d.getTime());
    const locale = () => localStorage.getItem('eb-lang') === 'ar' ? 'ar-JO' : 'en-GB';
    const fmtDate = d => validDate(d) ? d.toLocaleDateString(locale(), { weekday: "long", day: "2-digit", month: "long", year: "numeric" }) : locale()==='ar-JO'?'التاريخ غير محدد':'Date not set';
    const fmtTime = d => validDate(d) ? d.toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit", hour12:true }) : "";
    const fmtStamp = v => { const d = new Date(v); return validDate(d) ? d.toLocaleString(locale(), { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) : ""; };
    function fmtDuration(minutes) {
        if (!(minutes > 0)) return "Not set";
        const h = Math.floor(minutes / 60), m = minutes % 60;
        return [h ? h + (h === 1 ? " hour" : " hours") : "", m ? m + " min" : ""].filter(Boolean).join(" ");
    }
    const statusIcon = { pending: "fa-hourglass-half", confirmed: "fa-circle-check", "in-progress": "fa-spinner", completed: "fa-flag-checkered", rejected: "fa-circle-xmark", cancelled: "fa-ban" };

    function find() {
        const b = window.EventBoxCustomerRecords.bookings().find(x => String(x.id) === bookingId);
        if (!b || b.productId || b.shopOwnerId || String(b.providerRole || "") === "ShopOwner") return null;
        return b;
    }

    function bookingDialog(t, options) {
        return new Promise(resolve => {
            const previous = document.activeElement;
            const dialog = document.createElement('dialog');
            dialog.className = 'booking-confirm-dialog';
            dialog.setAttribute('aria-labelledby','bookingDialogTitle');
            dialog.setAttribute('aria-describedby','bookingDialogMessage');
            dialog.dir = localStorage.getItem('eb-lang') === 'ar' ? 'rtl' : 'ltr';
            dialog.innerHTML = `<form>
              <h2 id="bookingDialogTitle"></h2><p id="bookingDialogMessage"></p>
              ${options.reason ? '<label for="bookingDialogReason"></label><textarea id="bookingDialogReason" required maxlength="1000" rows="4"></textarea>' : ''}
              <div class="booking-dialog-actions"><button type="button" data-dismiss></button><button type="submit" class="price-offer-accept"></button></div>
            </form>`;
            dialog.querySelector('h2').textContent = options.title;
            dialog.querySelector('p').textContent = options.message;
            const field = dialog.querySelector('textarea');
            if (field) dialog.querySelector('label').textContent = t('Reason','السبب');
            const dismiss = dialog.querySelector('[data-dismiss]');
            dismiss.textContent = t('Go back','رجوع');
            dialog.querySelector('[type="submit"]').textContent = options.submit;
            let answer = null;
            dismiss.addEventListener('click',()=>dialog.close());
            dialog.querySelector('form').addEventListener('submit',event=>{
                event.preventDefault();
                if (field && !field.value.trim()) {
                    field.setCustomValidity(t('Enter a reason.','اكتب السبب.'));
                    field.reportValidity();
                    return;
                }
                answer = field ? field.value.trim() : '';
                dialog.close();
            });
            field?.addEventListener('input',()=>field.setCustomValidity(''));
            dialog.addEventListener('close',()=>{
                dialog.remove();
                if (previous?.isConnected) previous.focus();
                resolve(answer);
            },{once:true});
            document.body.append(dialog);
            dialog.showModal();
            (field || dismiss).focus();
        });
    }

    function render() {
        let b;
        try { b = find(); } catch (_) { b = null; }
        loading.hidden = true;
        if (!b) { content.hidden = true; notFound.hidden = false; return; }
        notFound.hidden = true;

        const ar=localStorage.getItem('eb-lang')==='ar',t=(en,arabic)=>window.EventBoxMarketplace.providerText(ar?arabic:en, b.coordinatorId ?? b.providerId);
        const service = (window.EventBoxMarketplace?.services?.(true) || []).find(s => String(s.id) === String(b.serviceId)) || null;
        const coordinator = (auth.users ? auth.users() : []).find(u => u.role === "EventCoordinator" &&
            [u.id, u.providerId].some(id => id != null && String(id) === String(b.coordinatorId ?? b.providerId))) || null;
        const coordinatorId = coordinator?.id ?? b.coordinatorId ?? b.providerId;
        const start = new Date(b.startAt || ((b.bookingDate || "") + "T" + (b.bookingTime || "00:00")));
        const end = b.endAt ? new Date(b.endAt) : null;
        const minutes = validDate(start) && validDate(end) ? Math.round((end - start) / 60000) : Number(b.durationMinutes) || 0;
        const s = key(b.status);
        const price = b.price != null && b.price !== "" && Number(b.price) > 0 ? Number(b.price).toFixed(2) + " JOD" : t('Price to be agreed with coordinator','السعر بالاتفاق مع المنسق');
        const image = safeImage(service?.image || service?.imageUrl || (Array.isArray(service?.images) ? service.images[0] : ""));
        const reviewed = (auth.read("reviews", []) || []).some(r => String(r.customerId) === String(customer.id) && String(r.bookingId || "") === String(b.id) && !r.isDemo);
        // Saved automatically when nobody wrote a reason; it tells the reader nothing.
        const written = reason => reason && reason !== 'Booking details updated';
        const quote=b.quote;
        const rescheduleUrl='customer-coordinator-details.html?id='+encodeURIComponent(coordinator?.providerId||b.providerId)+'&service='+encodeURIComponent(b.serviceId)+'&reschedule='+encodeURIComponent(b.id);
        const offersSent = (Array.isArray(b.quoteHistory) ? b.quoteHistory : []).filter(h=>h.action==='SendQuote' && h.timestamp);
        const history = [
            // An offer is saved in both lists; show it once, as in Request history.
            ...(Array.isArray(b.statusHistory) ? b.statusHistory : []).filter(h=>h.status!=='Pending' || !h.reason || !offersSent.some(q=>Math.abs(Date.parse(q.timestamp)-Date.parse(h.timestamp))<2000)),
            ...offersSent.map(h=>({
                ...h, label:t('Price offer sent','تم إرسال عرض السعر')
            }))
        ].sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
        const statusLabel = value => ({
            Pending:t('Pending','قيد الانتظار'), Confirmed:t('Confirmed','مؤكد'),
            'In Progress':t('In Progress','قيد التنفيذ'), Completed:t('Completed','مكتمل'),
            Rejected:t('Rejected','مرفوض'), Cancelled:t('Cancelled','ملغى'),
            Offered:t('Offered','عرض مرسل'), Accepted:t('Accepted','مقبول'), Declined:t('Declined','مرفوض'), Closed:t('Closed','مغلق')
        })[value] || value;
        const row = (label,value,icon) => `<div class="booking-info-row"><i class="${icon}" aria-hidden="true"></i><span>${label}</span><strong>${value}</strong></div>`;
        const offered = quote?.status === 'Offered' && b.status === 'Pending';
        const inclusions = Array.isArray(service?.includedServices) ? service.includedServices : [];
        const historyUrl = new URL(location.href);
        historyUrl.searchParams.set('view','history');
        if (document.body.classList.contains('booking-history-view')) {
            const back = new URL(location.href);
            back.searchParams.delete('view');
            const actions = {
                SendQuote:t('Price offer sent','تم إرسال عرض السعر'),
                RescheduleRequest:t('Booking rescheduled','تمت إعادة جدولة الحجز'),
                AcceptQuote:t('Offer accepted','تم قبول العرض'),
                DeclineQuote:t('Offer declined','تم رفض العرض')
            };
            const quotes = (Array.isArray(b.quoteHistory)?b.quoteHistory:[]).filter(h=>h.timestamp && actions[h.action]);
            const states = (Array.isArray(b.statusHistory)?b.statusHistory:[]).filter(h=>
                !quotes.some(q=>Math.abs(Date.parse(q.timestamp)-Date.parse(h.timestamp))<2000 && h.status==='Pending'));
            const entries = [
                ...states.map((h,i)=>({...h, title:i===0 && h.status==='Pending'?t('Booking request created','تم إنشاء طلب الحجز'):statusLabel(h.status),icon:'fa-calendar-check'})),
                ...quotes.map((h,i)=>({...h,title:h.action==='SendQuote'&&quotes.slice(0,i).some(q=>q.action==='SendQuote')?t('New price offer sent','تم إرسال عرض سعر جديد'):actions[h.action],icon:h.action==='SendQuote'?'fa-envelope':h.action==='RescheduleRequest'?'fa-calendar-days':'fa-check'}))
            ].sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
            content.innerHTML = `<a class="history-back" href="${esc(back.href)}"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${t('Back to Booking Details','العودة إلى تفاصيل الحجز')}</a>
              <section class="request-history-card">
                <h1>${t('Request history','سجل الطلب')}</h1>
                <p class="request-history-intro">${t('Track updates to your booking.','تابع تحديثات حجزك.')}</p>
                ${entries.length ? `<ol class="request-history-list">${entries.map((h,i)=>`<li>
                  <span class="request-history-icon"><i class="fa-solid ${h.icon}" aria-hidden="true"></i></span>
                  <div class="request-history-entry">
                    <div class="request-history-title"><h2>${esc(h.title)}</h2>${i===entries.length-1?`<span class="booking-heading-status">${esc(statusLabel(b.status))}</span>`:''}</div>
                    <time>${esc(fmtStamp(h.timestamp))}</time>
                    ${h.action==='SendQuote' && h.quote?.price!=null ? `<div class="history-offer"><strong>${esc(Number(h.quote.price).toFixed(2))} JOD</strong><span dir="auto">${esc(h.quote.terms||'')}</span></div>` : written(h.reason)?`<p dir="auto">${esc(h.reason)}</p>`:''}
                  </div>
                </li>`).join('')}</ol>` : `<p>${t('No history recorded yet.','لا يوجد سجل بعد.')}</p>`}
                ${offered?`<p class="history-awaiting">${t('Awaiting your response','بانتظار ردك')}</p>`:''}
              </section>`;
            content.hidden = false;
            return;
        }
        content.innerHTML = `
          <header class="booking-page-heading">
            <a class="booking-breadcrumb" href="customer-bookings.html">${t('My Bookings','حجوزاتي')}</a>
            <div><h1>${t('Booking Details','تفاصيل الحجز')}</h1><span class="booking-heading-status status-${esc(s)}"><i class="fa-regular fa-clock" aria-hidden="true"></i> ${esc(statusLabel(b.status || 'Pending'))}</span></div>
          </header>
          ${b.subscriptionPaused?'<p class="booking-subscription-notice" role="status">'+t("This pending request is paused until the provider renews their subscription. Your request and offer history are preserved. You can cancel at any time.","هذا الطلب المنتظر متوقف حتى يجدد مقدم الخدمة اشتراكه. الطلب وسجل العروض محفوظان، ويمكنك إلغاء الطلب.")+'</p>':''}
          <div class="booking-detail-columns">
            <section class="booking-event-card">
              <span class="booking-eyebrow">${t('Event','المناسبة')}</span>
              <h2>${esc(b.serviceName || service?.name || t('Event service','خدمة مناسبات'))}</h2>
              <div class="booking-info-list">
                ${row(t('Date','التاريخ'),esc(fmtDate(start)),'fa-regular fa-calendar')}
                ${row(t('Time','الوقت'),esc(validDate(start)?fmtTime(start)+(validDate(end)?' – '+fmtTime(end):''):t('Not set','غير محدد')),'fa-regular fa-clock')}
                ${row(t('Guests','الضيوف'),esc(b.guestCount || t('Not recorded','غير مسجل')),'fa-solid fa-users')}
                ${row(t('Duration','المدة'),esc(fmtDuration(minutes)),'fa-regular fa-hourglass-half')}
                ${row(t('Location','المكان'),esc(b.location || t('Not provided','غير محدد')),'fa-solid fa-location-dot')}
                ${row(t('Coordinator','المنسق'),esc(coordinator?.businessName || b.providerName || t('Event coordinator','منسق مناسبات')),'fa-solid fa-user-tie')}
                ${row(t('Starting price','السعر الابتدائي'),service?.startingPrice!=null?esc(Number(service.startingPrice).toFixed(2)+' JOD'):t('Not specified','غير محدد'),'fa-solid fa-tag')}
                ${row(t('Agreed price','السعر المتفق عليه'),esc(price),'fa-solid fa-tag')}
              </div>
            </section>
            ${quote ? `<section class="price-offer-card" aria-labelledby="priceOfferTitle">
              <h2 id="priceOfferTitle" class="booking-eyebrow">${t('Price offer','عرض السعر')}</h2>
              <div class="offer-price-line"><strong class="price-offer-amount">${esc(Number(quote.price).toFixed(2))} <bdi>JOD</bdi></strong><span class="price-offer-badge">${esc(statusLabel(quote.status))}</span></div>
              ${quote.description ? `<p dir="auto">${esc(quote.description)}</p>` : ''}
              ${inclusions.length ? `<h3>${t('Published service inclusions','الخدمات المشمولة المنشورة')}</h3><ul class="offer-inclusions">${inclusions.map(item=>`<li><i class="fa-solid fa-circle-check" aria-hidden="true"></i><span dir="auto">${esc(item)}</span></li>`).join('')}</ul>` : ''}
              <div class="offer-terms"><h3>${t('Terms','الشروط')}</h3><p dir="auto">${esc(quote.terms)}</p></div>
            </section>` : `<section class="booking-event-card"><h2>${t('Price offer','عرض السعر')}</h2><p>${t('No current offer.','لا يوجد عرض سعر حالي.')}</p></section>`}
          </div>
          ${offered ? `<div class="price-offer-actions">
            <button class="price-offer-accept" type="button" id="acceptPriceOffer" ${b.subscriptionPaused?'disabled':''}><i class="fa-solid fa-check" aria-hidden="true"></i> ${t('Accept offer & confirm','قبول العرض وتأكيد الحجز')}</button>
            <button class="price-offer-decline" type="button" id="declinePriceOffer"><i class="fa-solid fa-xmark" aria-hidden="true"></i> ${t('Decline offer','رفض العرض')}</button>
            <button class="price-offer-decline" type="button" id="requestOfferChanges"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${t('Request changes','طلب تعديل')}</button>
            <p>${t('Availability is checked again before confirmation.','يُعاد التحقق من توفر الموعد قبل التأكيد.')}</p>
          </div>` : ''}
          <p id="quoteActionFeedback" role="status" aria-live="polite"></p>
          <a class="history-back" href="${esc(historyUrl.href)}"><i class="fa-solid fa-clock-rotate-left" aria-hidden="true"></i> ${t('Request history','سجل الطلب')}</a>
          ${b.notes ? `<section class="booking-event-card"><h2>${t('Your event details','تفاصيل مناسبتك')}</h2><p dir="auto">${esc(b.notes)}</p></section>` : ''}
          ${history.length ? `<section class="booking-timeline"><h2>${t('Status history','سجل الحالة')}</h2><ol>${history.map(h=>`<li><strong>${esc(h.label || statusLabel(h.status))}</strong><span>${esc(fmtStamp(h.timestamp))}</span>${written(h.reason)?`<p dir="auto">${esc(h.reason)}</p>`:''}</li>`).join('')}</ol></section>` : ''}
          <div class="booking-actions details-actions">
            ${coordinatorId ? `<a class="action-secondary" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(coordinatorId)}&booking=${encodeURIComponent(b.id)}">${t('Message Coordinator','مراسلة المنسق')}</a>` : ''}
            ${s==='completed'&&!reviewed ? `<a class="action-secondary" href="customer-reviews.html?providerId=${encodeURIComponent(coordinatorId||'')}&bookingId=${encodeURIComponent(b.id)}&serviceId=${encodeURIComponent(b.serviceId||'')}">${t('Leave a Review','إضافة تقييم')}</a>` : ''}
            ${s==='pending' ? `<a class="action-secondary" href="${esc(rescheduleUrl)}">${t('Choose another date & resend request','اختيار موعد آخر وإعادة إرسال الطلب')}</a>` : ''}
            ${s==='pending'||s==='confirmed' ? `<button type="button" class="action-danger" id="cancelThisBooking">${t('Cancel booking','إلغاء الحجز')}</button>` : ''}
          </div>`;
        content.hidden = false;
        const respond = async action => {
          const decline = action === 'DeclineQuote';
          const answer = await bookingDialog(t, {
            title: decline?t('Decline offer','رفض العرض'):t('Confirm offer','تأكيد العرض'),
            message: decline?t('Declining this offer will cancel the booking. Please enter the reason.','رفض العرض سيؤدي إلى إلغاء الحجز. يرجى كتابة السبب.'):t('Accept the final price and terms? Availability will be checked before confirmation.','هل توافقين على السعر والشروط؟ سيتم التحقق من الموعد قبل التأكيد.'),
            reason: decline, submit: decline?t('Decline offer','رفض العرض'):t('Accept offer & confirm','قبول العرض وتأكيد الحجز')
          });
          if (answer === null) return;
          const buttons = content.querySelectorAll('#acceptPriceOffer,#declinePriceOffer,#requestOfferChanges');
          buttons.forEach(button=>button.disabled=true);
          const result = window.EventBoxTransactions.bookingAction(b.id,action,{quoteId:quote.id,quoteResponseReason:answer});
          if(result.ok) render();
          else { $('quoteActionFeedback').textContent=result.message+' '+t('If unavailable, choose another date below.','إذا تعذر الموعد، اختاري موعداً آخر أدناه.'); buttons.forEach(button=>button.disabled=false); }
        };
        $('acceptPriceOffer')?.addEventListener('click',()=>respond('AcceptQuote'));
        $('requestOfferChanges')?.addEventListener('click',()=>{ location.href=rescheduleUrl; });
        $('declinePriceOffer')?.addEventListener('click',()=>respond('DeclineQuote'));
        $('cancelThisBooking')?.addEventListener('click',async()=>{
          const reason=await bookingDialog(t,{title:t('Cancel booking','إلغاء الحجز'),message:t('Provide a reason for cancellation.','اكتبي سبب الإلغاء.'),reason:true,submit:t('Cancel booking','إلغاء الحجز')});
          if(reason===null)return;
          const result=window.EventBoxTransactions.updateBooking(b.id,'Cancelled',reason);
          if(!result.ok){$('quoteActionFeedback').textContent=result.message||t('Could not cancel booking.','تعذر إلغاء الحجز');return;}
          render();
        });
    }

    for (const name of ["storage", "eventbox:data-changed", "focus"]) window.addEventListener(name, render);
    render();
});
