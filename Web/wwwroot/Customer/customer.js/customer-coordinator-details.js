document.addEventListener("DOMContentLoaded", () => {
  const host = document.getElementById("coordinatorProfile");
  if (!host || !window.EventBoxMarketplace || !window.EventBoxAuth) return;

  const params = new URLSearchParams(location.search);
  const coordinatorId = params.get("id");
  const rescheduleId=params.get('reschedule');
  const rescheduleBooking=rescheduleId?(EventBoxAuth.read('eb.bookings',[])||[]).find(b=>String(b.id)===rescheduleId&&String(b.customerId)===String(EventBoxAuth.current()?.id)&&b.status==='Pending'):null;
  const person = EventBoxMarketplace.coordinators().find(
    coordinator => [coordinator.id, coordinator.canonicalOwnerId].some(id => id != null && String(id) === String(coordinatorId))
  );

  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  const mediaUrl = value => {
    if (!value) return "";
    try {
      const url = new URL(value, location.href);
      if (["http:", "https:"].includes(url.protocol)) return url.href;
      if (url.protocol === "data:" && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) return url.href;
    } catch (_) {}
    return "";
  };

  const localDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  };

  if (!person) {
    host.innerHTML = `
      <section class="panel coordinator-unavailable">
        <div class="empty">
          <i class="fa-solid fa-user-slash" aria-hidden="true"></i>
          <p>This approved coordinator profile is not available.</p>
          <a class="btn" href="customer-coordinators.html">Browse coordinators</a>
        </div>
      </section>`;
    return;
  }

  const canBook = EventBoxAuth.users().find(u=>String(u.id)===String(person.canonicalOwnerId))?.canReceiveBookings === true;
  const services = EventBoxMarketplace.services(true).filter(
    service => String(EventBoxMarketplace.ownerFor(service)?.id) === String(person.canonicalOwnerId)
  );
  const portfolio = Array.isArray(person.portfolio) ? person.portfolio : [];
  const businessName = escapeHtml(person.businessName);
  const portrait = mediaUrl(person.image);

  const portfolioMarkup = portfolio.length
    ? portfolio.map((item, index) => item.kind === "video"
      ? `<video class="portfolio-video" data-media-kind="video" controls preload="metadata" src="${escapeHtml(item.src)}" aria-label="Portfolio video ${index + 1}"></video>`
      : `<button type="button" class="portfolio-photo" data-media-kind="photo" data-photo="${mediaUrl(item.src)}" aria-label="Open portfolio photo ${index + 1}"><img loading="lazy" src="${mediaUrl(item.src)}" alt="${escapeHtml(item.name || EventBoxMarketplace.providerText("Coordinator portfolio photo",person))}"></button>`
    ).join("")
    : `<p class="muted portfolio-empty">No portfolio media has been shared yet.</p>`;

  const serviceAr=localStorage.getItem('eb-lang')==='ar';
  const providerText=text=>EventBoxMarketplace.providerText(text,person);
  const serviceLabel=(en,ar)=>providerText(serviceAr?ar:en);
  const presentation=window.EloraCoordinatorPublicData.presentation(person.providerSubtype,serviceAr);
  host.dataset.providerType=presentation.type;
  document.title=person.businessName+" | Élora";
  const inclusionLabels={'Photography Coverage':'تغطية تصوير','Photo Editing':'تعديل الصور','Digital Gallery':'معرض رقمي','Materials':'المواد','Instructor':'المدرّب','Equipment':'المعدات','Event Planning & Coordination':'تخطيط وتنسيق المناسبة','Venue Coordination':'تنسيق المكان','Floral Arrangements':'تنسيق الزهور','Decoration & Styling':'الديكور والتصميم','Photography Coordination':'تنسيق التصوير','Catering Coordination':'تنسيق الطعام والضيافة','Lighting & Sound Coordination':'تنسيق الإضاءة والصوت','On-site Supervision':'الإشراف في الموقع'};
  const stats=window.EloraCoordinatorPublicData.summarize(person,services,EventBoxMarketplace.read('reviews'));
  const description=String(person.description||'').trim(),shortDescription=description.length>190?description.slice(0,190).trim()+'…':description;
  const reviewsMarkup=stats.reviews.length?stats.reviews.map(r=>{
    const rating=Number(r.rating),date=new Date(r.createdAt);
    const dateLabel=Number.isNaN(date.getTime())?'':date.toLocaleDateString(serviceAr?'ar-JO':'en-US',{year:'numeric',month:'short',day:'numeric'});
    const serviceName=r.targetName||r.serviceName||services.find(s=>String(s.id)===String(r.serviceId))?.name||'';
    return `<article class="coordinator-review">
      <div class="review-author"><div class="review-stars" role="img" aria-label="${rating} / 5">${'★'.repeat(rating)}<span>${'★'.repeat(5-rating)}</span></div>
      <strong>${escapeHtml(r.customerName||serviceLabel('Customer','عميل'))}</strong><time>${escapeHtml(dateLabel)}</time></div>
      <div class="review-content">${serviceName?'<span class="review-service">'+escapeHtml(serviceLabel('Service: ','الخدمة: ')+serviceName)+'</span>':''}
      ${r.title&&r.title!==serviceName?'<h3>'+escapeHtml(r.title)+'</h3>':''}<p>${escapeHtml(r.comment||'')}</p>
      ${r.providerReply?'<div class="coordinator-review-reply"><strong>'+serviceLabel('Provider reply','رد مقدم الخدمة')+'</strong><p>'+escapeHtml(r.providerReply)+'</p></div>':''}</div>
    </article>`;
  }).join(''):`<div class="coordinator-review-empty"><h3>${serviceLabel('No reviews yet','لا توجد تقييمات بعد')}</h3><p>${serviceLabel('Published customer reviews will appear here.','ستظهر هنا تقييمات العملاء المنشورة.')}</p></div>`;
  const priceLabel=service=>service.startingPrice!=null?serviceLabel('Starting at ','يبدأ من ')+Number(service.startingPrice).toFixed(2)+' JOD':Number(service.price)>0?Number(service.price).toFixed(2)+' JOD':serviceLabel('Request a quote','طلب عرض سعر');
  const hoursText=n=>serviceAr?(n===1?'ساعة واحدة':n===2?'ساعتان':n+(Number.isInteger(n)&&n<=10?' ساعات':' ساعة')):n+(n===1?' hour':' hours');
  const serviceFacts=service=>`<div class="event-service-facts"><span><i class="fa-solid fa-coins" aria-hidden="true"></i><strong>${escapeHtml(priceLabel(service))}</strong></span>${Number(service.durationMinutes)>0?'<span><i class="fa-regular fa-clock" aria-hidden="true"></i>'+escapeHtml(hoursText(service.durationMinutes/60))+'</span>':''}${Number(service.maxGuestCapacity)>0?'<span><i class="fa-solid fa-users" aria-hidden="true"></i>'+serviceLabel('Up to ','حتى ')+escapeHtml(service.maxGuestCapacity)+' '+serviceLabel('guests','ضيف')+'</span>':''}</div>`;
  const servicesMarkup=services.length?services.map(service=>`<article class="public-service"><img src="${escapeHtml(mediaUrl(service.image))}" alt="${escapeHtml(service.name)}" loading="lazy"><div class="public-service-body"><h3>${escapeHtml(service.name)}</h3><p class="event-service-summary">${escapeHtml(service.description||'')}</p>${serviceFacts(service)}</div><a class="btn event-view-service" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}&amp;service=${encodeURIComponent(service.id)}">${serviceLabel('View Service →','عرض الخدمة ←')}</a></article>`).join(''):`<div class="panel service-empty">${serviceLabel('No active services published yet.','لم يتم نشر خدمات فعّالة بعد.')}</div>`;

  const serviceOptions = services.map(service => `
    <option value="${escapeHtml(service.id)}">${escapeHtml(service.name)}</option>`
  ).join("");

  host.innerHTML = `
    <section class="coordinator-public-hero notranslate" translate="no" aria-labelledby="coordinatorName">
      ${mediaUrl(person.coverImage)?`<img class="coordinator-cover" src="${escapeHtml(mediaUrl(person.coverImage))}" alt="" fetchpriority="high">`:''}
      <div class="coordinator-hero-content">
        <img class="coordinator-avatar" src="${escapeHtml(portrait)}" alt="${businessName}">
        <div class="coordinator-hero-copy">
          <div class="coordinator-name-row"><h1 id="coordinatorName">${businessName}</h1><span class="coordinator-verified" title="${serviceLabel('Approved coordinator','منسّق معتمد')}"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${serviceLabel('Verified','معتمد')}</span></div>
          <div class="coordinator-public-meta"><span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(person.city||serviceLabel('Location not provided','الموقع غير محدد'))}</span><span>${stats.rating==null?serviceLabel('No reviews yet','لا توجد تقييمات بعد'):'★ '+stats.rating.toFixed(1)+' / 5 · '+stats.reviewCount+' '+serviceLabel(stats.reviewCount===1?'review':'reviews','تقييمات')}</span><span>${stats.serviceCount} ${serviceLabel(stats.serviceCount===1?'active service':'active services',stats.serviceCount===1?'خدمة فعّالة':'خدمات فعّالة')}</span></div>
          ${'<div class="coordinator-specialties"><span><i class="fa-solid '+presentation.icon+'" aria-hidden="true"></i> '+escapeHtml(window.EloraCoordinatorPublicData.categoryLabel(person,serviceAr))+'</span></div>'}
          ${description?'<p id="coordinatorShortBio">'+escapeHtml(shortDescription)+'</p>':''}
          ${description.length>190?'<button class="coordinator-read-more" type="button" aria-expanded="false" aria-controls="coordinatorShortBio">'+serviceLabel('Read more','قراءة المزيد')+'</button>':''}
        </div>
        <div class="coordinator-hero-actions">
          <a class="btn secondary coordinator-message-btn" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(person.canonicalOwnerId)}"><i class="fa-regular fa-comment-dots" aria-hidden="true"></i> ${escapeHtml(presentation.message)}</a>
          <button type="button" class="btn coordinator-availability-btn" data-open-dialog="bookingDialog" ${canBook?'':'disabled'}><i class="fa-regular fa-calendar-check" aria-hidden="true"></i> ${canBook?serviceLabel('Check Availability','التحقق من التوفر'):serviceLabel('Booking unavailable','الحجز غير متاح')}</button>
        </div>
      </div>
    </section>

    <nav class="coordinator-profile-tabs notranslate" translate="no" aria-label="${serviceLabel("Coordinator profile sections","أقسام ملف المنسّق")}">
      <a href="#services">${serviceLabel("Services","الخدمات")}</a>
      ${presentation.type==="Photographer"?`<a href="#portfolio">${serviceLabel("Portfolio","معرض الأعمال")}</a>`:""}
      <a href="#overview">${serviceLabel("About","نبذة")}</a>
      <a href="#reviews">${serviceLabel("Reviews","التقييمات")} (${stats.reviewCount})</a>
    </nav>

    <section id="reviews" class="panel coordinator-public-reviews notranslate" translate="no"><h2>${serviceLabel("Customer reviews","تقييمات العملاء")}</h2>${reviewsMarkup}</section>
    <section id="overview" class="panel coordinator-about">
      <div>
        <span class="eyebrow">${serviceLabel("GET TO KNOW THE PROVIDER","تعرّف على مقدم الخدمة")}</span>
        <h2>${serviceLabel("About","نبذة")}</h2>
        <p>${escapeHtml(person.description || serviceLabel("Tell us about your event and the coordinator will help you plan the next steps.","احكي لنا عن مناسبتك، والمنسّق بيساعدك بالخطوات التالية."))}</p>
      </div>
      <div class="coordinator-about-meta">
        <span><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${escapeHtml(person.city || "Location not provided")}</span>
        ${person.specialization?`<span>${escapeHtml(person.specialization)}</span>`:""}
        ${person.experience?`<span>${escapeHtml(person.experience)}</span>`:""}
        ${person.ownerName ? `<span><i class="fa-regular fa-user" aria-hidden="true"></i> ${escapeHtml(person.ownerName)}</span>` : ""}
        ${person.phone ? `<span><i class="fa-solid fa-phone" aria-hidden="true"></i> ${escapeHtml(person.phone)}</span>` : ""}
      </div>
    </section>

    <section id="portfolio" class="panel coordinator-portfolio">
      <div class="section-heading">
        <div>
          <span class="eyebrow">${serviceLabel("REAL WORK","أعمال سابقة")}</span>
          <h2>${serviceLabel("Portfolio","معرض الأعمال")}</h2>
          <p class="muted">${portfolio.length ? providerText(`${portfolio.length} ${portfolio.length === 1 ? "item" : "items"} from previous events shared by this coordinator.`) : serviceLabel("Photos and videos shared by this coordinator.","صور وفيديوهات شاركها هذا المنسّق.")}</p>
        </div>
        <div class="portfolio-filters" role="group" aria-label="Filter portfolio media">
          <button type="button" data-portfolio-filter="all" aria-pressed="true">All</button>
          <button type="button" data-portfolio-filter="photo" aria-pressed="false">Photos</button>
          <button type="button" data-portfolio-filter="video" aria-pressed="false">Videos</button>
        </div>
      </div>
      <div class="portfolio-grid">${portfolioMarkup}</div>
    </section>

    <section id="services" class="coordinator-services-section">
      <div class="section-heading services-heading">
        <div><span class="eyebrow">${serviceLabel("SERVICES & PACKAGES","الخدمات والباقات")}</span><h2>${serviceLabel("Services & Packages","الخدمات والباقات")}</h2></div>
      </div>
      <div class="public-services">${servicesMarkup}</div>
    </section>

    <dialog class="coordinator-dialog" id="contactDialog" aria-labelledby="contactDialogTitle">
      <div class="coordinator-dialog-head"><div><span class="eyebrow">START A CONVERSATION</span><h2 id="contactDialogTitle">${serviceLabel("Contact the Coordinator","تواصلي مع المنسّق")}</h2></div><button type="button" class="dialog-close" data-close-dialog aria-label="Close contact form">&times;</button></div>
      <p class="muted">Share the occasion and ask any questions before you book.</p>
      <form id="contactForm">
        <div class="field"><label for="contactMessage">Your message <span aria-hidden="true">*</span></label><textarea id="contactMessage" name="body" maxlength="2000" required placeholder="We are planning a birthday for about 30 guests…"></textarea></div>
        <p id="contactError" class="form-error" role="alert"></p>
        <div class="dialog-actions"><a class="btn secondary" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(person.canonicalOwnerId)}">My conversations</a><button class="btn" type="submit">Send message</button></div>
      </form>
    </dialog>

    <dialog class="coordinator-dialog notranslate" translate="no" dir="${serviceAr?'rtl':'ltr'}" id="bookingDialog" aria-labelledby="bookingDialogTitle">
      <div class="coordinator-dialog-head"><div><h2 id="bookingDialogTitle">${serviceLabel("Check Availability","التحقق من التوفر")}</h2></div><button type="button" class="dialog-close" data-close-dialog aria-label="${serviceLabel('Close booking form','إغلاق طلب الحجز')}">&times;</button></div>
      <p class="muted">${serviceLabel("Choose a day and time that work for you.","حددي اليوم والوقت المناسبين.")}</p>
      <form id="bookingForm">
        <div class="field"><label for="serviceId">${serviceLabel("Service","الخدمة")} <span aria-hidden="true">*</span></label><select name="serviceId" id="serviceId" required><option value="">${serviceLabel("Choose a service","اختاري الخدمة")}</option>${serviceOptions}</select></div>
        <section class="booking-availability" aria-label="Choose an available booking date and time">
          <div class="booking-calendar-head">
            <div><h3 id="bookingMonthLabel">Choose a date</h3><p id="bookingAvailabilityHint" class="muted" aria-live="polite">Select a service to view the schedule.</p></div>
            <div class="booking-calendar-nav"><button type="button" id="bookingPrevMonth" aria-label="${serviceLabel('Previous month','الشهر السابق')}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" id="bookingNextMonth" aria-label="${serviceLabel('Next month','الشهر التالي')}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>
          </div>
          <div class="booking-calendar-legend"><span><i class="available-dot" aria-hidden="true"></i>${serviceLabel('Available','متاح')}</span><span><i class="closed-dot" aria-hidden="true"></i>${serviceLabel('Unavailable','غير متاح')}</span></div>
          <div class="booking-calendar-weekdays" aria-hidden="true">${(serviceAr?['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']).map(d=>'<span>'+d+'</span>').join('')}</div>
          <div id="bookingCalendarDays" class="booking-calendar-days" role="group" aria-label="Available dates"></div>
          <input id="bookingDate" name="bookingDate" type="hidden">
          <div class="booking-time-section"><div class="booking-time-heading"><strong id="bookingTimeLabel">${serviceLabel("Available times","الأوقات المتاحة")}</strong><span id="bookingSelectedDate" class="muted"></span></div><div id="bookingTimeSlots" class="booking-time-slots" role="group" aria-label="Available start times"><p class="muted">Choose an available date first.</p></div></div>
          <input id="bookingTime" name="bookingTime" type="hidden">
        </section>
        <div class="field"><label for="bookingLocation">${serviceLabel("Location or venue","الموقع أو القاعة")}</label><input id="bookingLocation" name="location" maxlength="300" placeholder="${serviceLabel('City or venue','المدينة أو القاعة')}"></div>
        <div class="field"><label for="bookingNotes">${serviceLabel("Additional requirements (optional)","متطلبات إضافية (اختياري)")}</label><textarea id="bookingNotes" name="notes" maxlength="2000" placeholder="${serviceLabel('Anything the coordinator should know.','أي تفاصيل تحتاجين إخبار المنسّق بها.')}" aria-describedby="bookingImagesHint"></textarea><small id="bookingImagesHint" class="muted">${serviceLabel('Have reference images? Send them in the chat after you send the request.','عندك صور مرجعية؟ ابعتيها بالمحادثة بعد إرسال الطلب.')}</small></div>
        <div id="bookingSelectionSummary" class="booking-selection-summary" aria-live="polite" hidden></div>
        <p id="bookingError" class="form-error" role="alert"></p>
        <div class="dialog-actions"><button class="btn" type="submit"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i> ${EventBoxAuth.customerLoggedIn()?serviceLabel("Send booking request","إرسال طلب الحجز"):serviceLabel("Sign in to send request","تسجيل الدخول لإرسال الطلب")}</button></div><p class="booking-confirmation-note">${serviceLabel("Your booking is confirmed only after provider approval.","يتم تأكيد الحجز بعد موافقة مقدم الخدمة.")}</p>
      </form>
    </dialog>`;

  const selectedServiceId=params.get('service');
  const detailedService=services.find(service=>String(service.id)===String(selectedServiceId));
  if(selectedServiceId){
    host.classList.add('event-service-view');
    if(!detailedService){host.insertAdjacentHTML('afterbegin',`<section class="event-service-detail"><h1>${serviceLabel('Service unavailable','الخدمة غير متاحة')}</h1><a href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}">${serviceLabel('Back to coordinator','العودة إلى المنسّق')}</a></section>`);}
    else{
      const gallery=[...new Set([detailedService.image,...(Array.isArray(detailedService.images)?detailedService.images.map(i=>typeof i==='string'?i:i?.src||i?.url||i?.image):[])].map(mediaUrl).filter(Boolean))];
      host.insertAdjacentHTML('afterbegin',`<article class="event-service-detail notranslate" translate="no"><a class="event-service-back" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}">${serviceLabel('← Back to ','العودة إلى ')}${businessName}</a><div class="event-service-top"><div class="event-service-media">${gallery.length?'<img class="event-service-main-image" src="'+escapeHtml(gallery[0])+'" alt="'+escapeHtml(detailedService.name)+'">':'<div class="event-service-no-image">'+serviceLabel('No service image','لا توجد صورة للخدمة')+'</div>'}${gallery.length>1?'<div class="event-service-gallery">'+gallery.map((src,i)=>'<button type="button" data-service-image="'+escapeHtml(src)+'" aria-label="'+serviceLabel('View image ','عرض الصورة ')+(i+1)+'" aria-pressed="'+(i===0)+'"><img src="'+escapeHtml(src)+'" alt=""></button>').join('')+'</div>':''}</div><div class="event-service-intro"><h1>${escapeHtml(detailedService.name)}</h1><a class="event-service-coordinator" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}">${businessName} <i class="fa-solid fa-circle-check" aria-label="${serviceLabel('Verified','معتمد')}"></i></a>${serviceFacts(detailedService)}<div class="event-service-actions"><button type="button" class="btn secondary" data-open-dialog="contactDialog">${serviceLabel('Message','مراسلة المنسّق')}</button><button type="button" class="btn" data-select-service="${escapeHtml(detailedService.id)}" ${canBook && detailedService.bookingAvailable!==false?'':'disabled'}>${canBook && detailedService.bookingAvailable!==false?serviceLabel('Check Availability & Book','التوفر وطلب الحجز'):serviceLabel('Booking unavailable','الحجز غير متاح')}</button></div><small>${serviceLabel('Requests are confirmed after coordinator approval.','يتم تأكيد الطلب بعد موافقة المنسّق.')}</small></div></div><div class="event-service-sections"><section><h2>${serviceLabel('Service Details','تفاصيل الخدمة')}</h2><p>${escapeHtml(detailedService.description||serviceLabel('Contact the coordinator for details.','تواصلي مع المنسّق للتفاصيل.'))}</p>${detailedService.city?'<p>'+serviceLabel('City: ','المدينة: ')+escapeHtml(detailedService.city)+'</p>':''}</section>${Array.isArray(detailedService.includedServices)&&detailedService.includedServices.length?'<section><h2>'+serviceLabel('Included Services','الخدمات المشمولة')+'</h2><ul>'+detailedService.includedServices.map(v=>'<li>'+escapeHtml(serviceAr?(inclusionLabels[v]||v):v)+'</li>').join('')+'</ul></section>':''}</div></article>`);
      const media=host.querySelector('.event-service-media'), main=media.querySelector('.event-service-main-image');
      if(main){
        const stage=document.createElement('div');stage.className='service-gallery-stage';main.before(stage);stage.append(main);
        const label=(en,ar)=>serviceLabel(en,ar);
        const makeButton=(text,cls,action)=>{const button=document.createElement('button');button.type='button';button.className=cls;button.textContent=text;button.addEventListener('click',action);return button;};
        let index=0;
        const count=document.createElement('span');count.className='service-gallery-count';stage.append(count);
        const dialog=document.createElement('dialog');dialog.className='service-gallery-dialog';dialog.setAttribute('aria-label',label('Photo gallery','معرض الصور'));
        const full=document.createElement('img');full.alt=label('Service photo','صورة الخدمة');
        const thumbs=Array.from(media.querySelectorAll('[data-service-image]'));
        const update=n=>{index=(n+gallery.length)%gallery.length;main.src=gallery[index];full.src=gallery[index];count.textContent=(index+1)+' / '+gallery.length;thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));};
        if(gallery.length>1){
          const prev=makeButton('‹','service-gallery-prev',()=>update(index-1));prev.setAttribute('aria-label',label('Previous photo','الصورة السابقة'));
          const next=makeButton('›','service-gallery-next',()=>update(index+1));next.setAttribute('aria-label',label('Next photo','الصورة التالية'));stage.append(prev,next);
          thumbs.forEach((button,i)=>button.addEventListener('click',()=>update(i)));
        }
        const open=makeButton(label('View full screen','عرض بملء الشاشة'),'service-gallery-expand',()=>{update(index);dialog.showModal();});
        stage.append(open);
        const close=makeButton('×','service-gallery-close',()=>dialog.close());close.setAttribute('aria-label',label('Close gallery','إغلاق المعرض'));
        dialog.append(close,full);
        if(gallery.length>1){
          const controls=document.createElement('div');controls.className='service-gallery-dialog-controls';
          const prev=makeButton('‹','',()=>update(index-1));prev.setAttribute('aria-label',label('Previous photo','الصورة السابقة'));
          const next=makeButton('›','',()=>update(index+1));next.setAttribute('aria-label',label('Next photo','الصورة التالية'));controls.append(prev,next);dialog.append(controls);
        }
        const keys=event=>{if(gallery.length<2)return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();update(index+(event.key==='ArrowRight'?1:-1));}};
        stage.addEventListener('keydown',keys);dialog.addEventListener('keydown',keys);
        dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
        dialog.addEventListener('close',()=>open.focus());media.append(dialog);update(0);
      }
    }
  }
  const openDialog = dialogId => {
    const dialog = host.querySelector(`#${dialogId}`);
    if (dialogId === "bookingDialog") { setBookingStep(1); loadBusyTimes(); }
    if (dialog && !dialog.open) dialog.showModal();
  };

  const bookingForm = host.querySelector("#bookingForm");
  const serviceSelect = host.querySelector("#serviceId");
  if (detailedService) serviceSelect.value=String(detailedService.id);
  else if (services.length === 1) serviceSelect.value = String(services[0].id);
  const dateInput = host.querySelector("#bookingDate");
  const timeInput = host.querySelector("#bookingTime");
  const calendarDays = host.querySelector("#bookingCalendarDays");
  const timeSlots = host.querySelector("#bookingTimeSlots");
  const bookingDialog = host.querySelector("#bookingDialog");
  bookingDialog.classList.add('booking-wizard');
  const progress=document.createElement('div');progress.className='booking-wizard-progress';progress.innerHTML='<span data-step-label="1">1. '+serviceLabel('Date & time','التاريخ والوقت')+'</span><span data-step-label="2">2. '+serviceLabel('Event details & review','تفاصيل المناسبة والمراجعة')+'</span>';bookingForm.before(progress);
  const stepOne=document.createElement('div');stepOne.className='booking-step-one';bookingForm.prepend(stepOne);
  const calendarPanel=host.querySelector('.booking-availability');stepOne.append(calendarPanel);stepOne.before(serviceSelect.closest('.field'));
  const timesPanel=host.querySelector('.booking-time-section');stepOne.append(timesPanel);
  const summaryPanel=document.createElement('aside');summaryPanel.className='booking-service-summary';stepOne.append(summaryPanel);
  const stepTwo=document.createElement('div');stepTwo.className='booking-step-two';stepOne.after(stepTwo);
  [host.querySelector('#bookingLocation').closest('.field'),host.querySelector('#bookingNotes').closest('.field')].forEach(field=>stepTwo.append(field));
  const guestField=document.createElement('div');guestField.className='field';guestField.innerHTML='<label for="bookingGuests">'+(person.providerSubtype==='ActivityProvider'?serviceLabel('Participants','عدد المشاركين'):serviceLabel('Guest count','عدد الضيوف'))+' *</label><input id="bookingGuests" name="guestCount" type="number" min="1" step="1" required>';stepTwo.prepend(guestField);
  stepTwo.append(host.querySelector('#bookingSelectionSummary'));host.querySelector('#bookingNotes').required=false;
  const footer=host.querySelector('#bookingForm .dialog-actions'),send=footer.querySelector('[type=submit]');
  const cancel=document.createElement('button');cancel.type='button';cancel.className='btn secondary';cancel.textContent=serviceLabel('Cancel','إلغاء');cancel.onclick=()=>bookingDialog.close();
  const back=document.createElement('button');back.type='button';back.className='btn secondary';back.textContent=serviceLabel('Back','رجوع');back.onclick=()=>setBookingStep(1);
  const next=document.createElement('button');next.type='button';next.className='btn';next.textContent=serviceLabel('Continue to event details →','متابعة إلى تفاصيل المناسبة ←');next.onclick=()=>{refreshBookingAvailability();if(!next.disabled)setBookingStep(2);};footer.prepend(cancel,back,next);
  let wizardStep=1;
  const validSelection=()=>{const service=activeService(),date=dateInput.value?new Date(dateInput.value+'T12:00:00'):null,{records,settings}=coordinatorSettings();return !!(service&&date&&timeInput.value&&records.length===1&&slotsForDate(service,settings,date).some(slot=>slot.value===timeInput.value));};
  const syncWizard=()=>{const service=activeService();next.disabled=!validSelection();const guests=host.querySelector('#bookingGuests');if(service?.maxGuestCapacity)guests.max=service.maxGuestCapacity;else guests.removeAttribute('max');summaryPanel.innerHTML=service?(mediaUrl(service.image)?'<img src="'+escapeHtml(mediaUrl(service.image))+'" alt="">':'')+'<h3>'+escapeHtml(service.name)+'</h3>'+serviceFacts(service):'<p>'+serviceLabel('Select a service','اختاري الخدمة')+'</p>';const summary=host.querySelector('#bookingSelectionSummary');if(summary&&!summary.hidden&&service)summary.textContent=service.name+' · '+summary.textContent;};
  function setBookingStep(step){wizardStep=step;serviceSelect.closest('.field').hidden=step!==1;stepOne.hidden=step!==1;stepTwo.hidden=step!==2;next.hidden=step!==1;send.hidden=step!==2;back.hidden=step!==2;cancel.hidden=step!==1;host.querySelector('#bookingGuests').disabled=step!==2;host.querySelector('#bookingLocation').disabled=step!==2;host.querySelector('#bookingNotes').disabled=step!==2;progress.querySelectorAll('[data-step-label]').forEach(label=>{label.classList.toggle('is-active',Number(label.dataset.stepLabel)===step);label.setAttribute('aria-current',Number(label.dataset.stepLabel)===step?'step':'false');});if(step===2)host.querySelector('#bookingGuests').focus();}
  setBookingStep(1);
  bookingDialog.addEventListener('close',()=>setBookingStep(1));
  if(rescheduleBooking){serviceSelect.value=rescheduleBooking.serviceId;serviceSelect.disabled=true;host.querySelector('#bookingGuests').value=rescheduleBooking.guestCount||'';host.querySelector('#bookingLocation').value=rescheduleBooking.location||'';host.querySelector('#bookingNotes').value=rescheduleBooking.notes||'';}
  host.querySelector('.coordinator-read-more')?.addEventListener('click',event=>{const button=event.currentTarget,open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));host.querySelector('#coordinatorShortBio').textContent=open?description:shortDescription;button.textContent=open?serviceLabel('Read less','عرض أقل'):serviceLabel('Read more','قراءة المزيد');});
  const availabilityHint = host.querySelector("#bookingAvailabilityHint");
  const monthLabel = host.querySelector("#bookingMonthLabel");
  const selectedDateLabel = host.querySelector("#bookingSelectedDate");
  let visibleMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const parseClock = value => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
  };
  const serviceDuration = service => {
    if (Number(service?.durationMinutes) > 0) return Number(service.durationMinutes);
    const value = parseFloat(service?.duration);
    const unit = service?.durationUnit || service?.duration || "";
    return Number.isFinite(value) && value > 0 ? value * (/day/i.test(unit) ? 1440 : /hour/i.test(unit) ? 60 : 1) : 60;
  };
  const activeService = () => services.find(service => String(service.id) === String(serviceSelect.value));
  const belongsToCoordinator = record => {
    const directId = record.coordinatorId ?? record.eventCoordinatorId;
    return directId != null && String(directId).trim() !== ""
      ? String(directId) === String(person.canonicalOwnerId)
      : String(EventBoxMarketplace.ownerFor(record)?.id) === String(person.canonicalOwnerId);
  };
  const coordinatorSettings = () => {
    const records = EventBoxAuth.read("eventCoordinatorAvailability", []).filter(belongsToCoordinator);
    return { records, settings: records[0] || null };
  };
  let busyIntervals=[], busyState='idle', busyRequest=0;
  async function loadBusyTimes(){
    const service=activeService(),request=++busyRequest;
    busyIntervals=[];busyState='loading';refreshBookingAvailability();
    if(!service){busyState='error';refreshBookingAvailability();return false;}
    const first=new Date(visibleMonth.getFullYear(),visibleMonth.getMonth(),1);
    const from=new Date(first.getFullYear(),first.getMonth(),1-first.getDay());
    const to=new Date(from.getFullYear(),from.getMonth(),from.getDate()+42);
    const query=new URLSearchParams({from:from.toISOString(),to:to.toISOString()});
    try{
      const response=await fetch('/Customer/api/service-availability/'+encodeURIComponent(service.id)+'?'+query,{cache:'no-store'});
      if(!response.ok)throw Error('Availability unavailable');
      const rows=await response.json();
      if(!Array.isArray(rows))throw Error('Invalid availability');
      if(request!==busyRequest)return false;
      busyIntervals=rows.map(row=>({start:Date.parse(row.start),end:Date.parse(row.end)})).filter(row=>Number.isFinite(row.start)&&Number.isFinite(row.end)&&row.end>row.start);
      busyState='ready';refreshBookingAvailability();return true;
    }catch{
      if(request!==busyRequest)return false;
      busyState='error';refreshBookingAvailability();return false;
    }
  }
  const slotOptionsForDate = (service, settings, date, ignoreBookings = false) => {
    const dayName = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][date.getDay()];
    const schedule = settings?.weeklySchedule?.find(item => String(item.day).toLowerCase() === dayName);
    if (!schedule || schedule.enabled === false || settings.acceptBookings === false) return [];
    const startMinute = parseClock(schedule.start), endMinute = parseClock(schedule.end), duration = serviceDuration(service);
    if (!Number.isFinite(startMinute) || !Number.isFinite(endMinute) || duration <= 0 || endMinute <= startMinute) return [];
    const key = dateKey(date);
    if ((settings.blockedDates || []).some(item => String(item.date || item) === key)) return [];

    if (!ignoreBookings && busyState !== "ready") return [];
    const now = Date.now();
    const firstSlot = Math.ceil(startMinute / 30) * 30;
    const slots = [];
    for (let minute = firstSlot; minute + duration <= endMinute; minute += 30) {
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minute / 60), minute % 60);
      const end = new Date(start.getTime() + duration * 60000);
      if (start.getTime() <= now || end.getDate() !== start.getDate()) continue;
      const manuallyBlocked = (settings.blockedSlots || []).some(block => block.date === key && minute < parseClock(block.end) && minute + duration > parseClock(block.start));
      const overlaps = ignoreBookings ? [] : busyIntervals.filter(interval =>
        start.getTime() < interval.end && end.getTime() > interval.start);
      const booked = manuallyBlocked || overlaps.length > 0;
      slots.push({
        value: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        booked,
        busy: manuallyBlocked,
        limited: !booked && overlaps.length > 0
      });
    }
    return slots;
  };
  const slotsForDate = (service, settings, date) => slotOptionsForDate(service, settings, date).filter(slot => !slot.booked);
  const bookingLocale=serviceAr?'ar-JO':'en-US';
  const updateBookingSummary=()=>{const summary=host.querySelector('#bookingSelectionSummary');summary.hidden=!(dateInput.value&&timeInput.value);summary.textContent=summary.hidden?'':new Date(dateInput.value+'T'+timeInput.value).toLocaleString(bookingLocale,{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});};
  const emptySlots = message => { timeSlots.innerHTML = `<p class="muted">${escapeHtml(message)}</p>`; };
  const renderTimeSlots = () => {
    updateBookingSummary();
    const service = activeService();
    const date = dateInput.value ? new Date(`${dateInput.value}T12:00:00`) : null;
    if (!service || !date) { selectedDateLabel.textContent = ""; emptySlots(serviceLabel("Choose an available date first.","اختاري يوماً متاحاً أولاً.")); return; }
    selectedDateLabel.textContent = date.toLocaleDateString(localStorage.getItem("eb-lang")==="ar"?"ar-JO":"en-US", { weekday: "short", month: "short", day: "numeric" });
    if(busyState!=='ready'){
      emptySlots(busyState==='error'?serviceLabel('Could not load availability. Close and reopen to retry.','تعذر تحميل التوفر. أغلقي النافذة وافتحيها للمحاولة مجدداً.'):serviceLabel('Loading available times…','جار تحميل الأوقات المتاحة…'));return;
    }
    const { records, settings } = coordinatorSettings();
    if (records.length !== 1) { emptySlots(records.length ? serviceLabel("Availability needs to be reviewed by the coordinator.","يحتاج جدول التوفر إلى مراجعة المنسّق.") : serviceLabel("The coordinator has not published availability yet.","لم ينشر المنسّق مواعيده المتاحة بعد.")); return; }
    const slots = slotOptionsForDate(service, settings, date);
    if (!slots.length) { emptySlots(serviceLabel("No remaining times on this date. Choose another day.","لا توجد أوقات متبقية في هذا اليوم. اختاري يوماً آخر.")); return; }
    const hasSelection = slots.some(slot => slot.value === timeInput.value && !slot.booked);
    if (timeInput.value && !hasSelection) {
      timeInput.value = "";
      host.querySelector("#bookingError").textContent = serviceLabel("That time was just booked. Please choose another available time.","تم حجز هذا الوقت. اختاري وقتاً آخر.");
    }
    updateBookingSummary();
    timeSlots.innerHTML = slots.filter(slot=>!slot.booked).map(slot => {
      const label = new Date(`2000-01-01T${slot.value}`).toLocaleTimeString(bookingLocale, { hour: "numeric", minute: "2-digit" });
      const status = slot.busy ? " · Busy" : slot.booked ? " · Booked" : slot.limited ? serviceLabel(" · Few spots"," · أماكن محدودة") : "";
      const endLabel=new Date(new Date('2000-01-01T'+slot.value).getTime()+serviceDuration(service)*60000).toLocaleTimeString(bookingLocale,{hour:'numeric',minute:'2-digit'});
      return `<button type="button" class="booking-time-slot${slot.booked ? " is-booked" : slot.limited ? " is-limited" : ""}" data-time-slot="${slot.value}" ${slot.booked ? "disabled aria-label=\"" + escapeHtml(`${label}, ${slot.busy ? 'busy' : 'booked'}`) + `\" title=\"${slot.busy ? 'Busy' : 'Booked'}\"` : `aria-pressed="${timeInput.value === slot.value}"`}><span class="slot-radio" aria-hidden="true"></span>${label} – ${endLabel}${status}</button>`;
    }).join("");
  };
  const refreshBookingAvailability = () => {
    const service = activeService();
    const { records, settings } = coordinatorSettings();
    const now = new Date();
    if (visibleMonth < new Date(now.getFullYear(), now.getMonth(), 1)) visibleMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    monthLabel.textContent = visibleMonth.toLocaleDateString(bookingLocale, { month: "long", year: "numeric" });
    host.querySelector("#bookingPrevMonth").disabled = visibleMonth.getFullYear() === now.getFullYear() && visibleMonth.getMonth() === now.getMonth();
    if (!service) {
      availabilityHint.textContent = serviceLabel("Choose a service above first. Its available dates will appear here.","اختاري الخدمة أولاً لعرض الأيام المتاحة.");
    } else if (records.length > 1) {
      availabilityHint.textContent = serviceLabel("The coordinator’s availability needs review. Booking times are temporarily unavailable.","يحتاج جدول المنسّق للمراجعة. المواعيد غير متاحة مؤقتاً.");
    } else if (settings?.acceptBookings === false) {
      availabilityHint.textContent = serviceLabel('This coordinator has paused new booking requests. Message the coordinator for assistance.','المنسّق أوقف استقبال طلبات الحجز الجديدة مؤقتاً. تواصلي معه للمساعدة.');
    } else if (!settings || !Array.isArray(settings.weeklySchedule) || !settings.weeklySchedule.some(day => day.enabled)) {
      availabilityHint.textContent = serviceLabel("The coordinator has not published available times yet.","لم ينشر المنسّق مواعيده المتاحة بعد.");
    } else if (!settings.weeklySchedule.some(day => day.enabled && parseClock(day.end) - parseClock(day.start) >= serviceDuration(service))) {
      availabilityHint.textContent = serviceLabel("This service takes longer than the coordinator’s working hours on any day. Message the coordinator to arrange a time.","مدة الخدمة أطول من ساعات العمل المتاحة. تواصلي مع المنسّق لترتيب موعد.");
    } else {
      availabilityHint.textContent = serviceLabel("Choose a day to see its open times. Booked times are marked and cannot be selected.","اختاري يوماً متاحاً لعرض أوقاته.");
    }

    const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const gridStart = new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - firstDay.getDay());
    const cells = [];
    for (let i = 0; i < Math.ceil((firstDay.getDay()+new Date(firstDay.getFullYear(),firstDay.getMonth()+1,0).getDate())/7)*7; i++) {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const inMonth = date.getMonth() === visibleMonth.getMonth();
      const isPast = dateKey(date) < dateKey(now);
      const canReadSchedule = service && settings && records.length === 1;
      const slots = canReadSchedule && !isPast ? slotsForDate(service, settings, date) : [];
      const scheduledSlots = canReadSchedule && !isPast ? slotOptionsForDate(service, settings, date, true) : [];
      const timeOptions = canReadSchedule && !isPast ? slotOptionsForDate(service, settings, date) : [];
      const bookedSlots = timeOptions.filter(slot => slot.booked).length;
      const busySlots = timeOptions.filter(slot => slot.busy).length;
      const schedule = settings?.weeklySchedule?.find(item => String(item.day).toLowerCase() === ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][date.getDay()]);
      const isBlocked = (settings?.blockedDates || []).some(item => String(item.date || item) === dateKey(date));
      const isClosed = !schedule || schedule.enabled === false || settings?.acceptBookings === false || isBlocked;
      const isBooked = !isPast && !isClosed && scheduledSlots.length > 0 && slots.length === 0 && bookedSlots > 0;
      const disabled = !inMonth || isPast || isClosed || !scheduledSlots.length || !slots.length;
      const selected = dateKey(date) === dateInput.value;
      const limited = slots.length > 0 && slots.every(slot => slot.limited);
      const state = slots.length ? (bookedSlots ? `${bookedSlots} times unavailable, ${slots.length} available` : limited ? "Few spots left" : "Available") : isPast ? "Past date" : isBlocked ? "Unavailable" : isBooked ? busySlots ? "Busy" : "Fully booked" : isClosed ? "Closed" : canReadSchedule ? "No remaining times" : "Select a service";
      const stateText=serviceAr?(slots.length?('متاح — '+slots.length+' أوقات متاحة'):isPast?'تاريخ سابق':isBlocked?'غير متاح':isBooked?'محجوز':isClosed?'مغلق':'لا توجد أوقات متبقية'):state;
      const stateClass = slots.length ? "is-available" : isBooked ? "is-booked" : isBlocked ? "is-blocked" : isPast ? "is-past" : "is-closed";
      cells.push(`<button type="button" class="booking-day${inMonth ? "" : " is-outside"} ${stateClass}${limited ? " is-limited" : ""}${bookedSlots && slots.length ? " is-part-booked" : ""}${selected ? " is-selected" : ""}${dateKey(date) === dateKey(now) ? " is-today" : ""}" data-booking-day="${dateKey(date)}" ${disabled ? "disabled" : ""} aria-pressed="${selected}" aria-label="${date.toLocaleDateString(bookingLocale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}: ${stateText}" title="${stateText}"><span>${date.getDate()}</span><i aria-hidden="true"></i></button>`);
    }
    calendarDays.innerHTML = cells.join("");
    renderTimeSlots(); syncWizard();
  };

  serviceSelect.addEventListener("change", () => {
    dateInput.value = "";
    timeInput.value = "";
    host.querySelector("#bookingError").textContent = "";
    loadBusyTimes();
  });
  host.querySelector("#bookingPrevMonth").addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    loadBusyTimes();
  });
  host.querySelector("#bookingNextMonth").addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    loadBusyTimes();
  });
  bookingForm.addEventListener("change", event => {
    if (event.target.matches("#bookingDate, #bookingTime")) refreshBookingAvailability();
  });

  const refreshOpenBookingDialog = key => {
    if (!bookingDialog?.open) return;
    if (!key || key === "eb.bookings") loadBusyTimes();
    else if (["eventCoordinatorAvailability", "shopAvailability"].includes(key)) refreshBookingAvailability();
  };
  window.addEventListener("eventbox:data-changed", event => refreshOpenBookingDialog(event.detail));
  window.addEventListener("storage", event => refreshOpenBookingDialog(event.key));
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&bookingDialog.open)loadBusyTimes();});

  host.addEventListener("click", event => {
    const dayButton = event.target.closest("[data-booking-day]");
    if (dayButton && !dayButton.disabled) {
      dateInput.value = dayButton.dataset.bookingDay;
      timeInput.value = "";
      host.querySelector("#bookingError").textContent = "";
      refreshBookingAvailability();
      return;
    }

    const slotButton = event.target.closest("[data-time-slot]");
    if (slotButton && !slotButton.disabled) {
      timeInput.value = slotButton.dataset.timeSlot;
      updateBookingSummary(); syncWizard();
      host.querySelectorAll("[data-time-slot]").forEach(button => button.setAttribute("aria-pressed", String(button === slotButton)));
      host.querySelector("#bookingError").textContent = "";
      return;
    }

    const openButton = event.target.closest("[data-open-dialog]");
    if (openButton) {
      if (openButton.disabled || openButton.dataset.openDialog === "bookingDialog" && !canBook) return;
      openDialog(openButton.dataset.openDialog);
      return;
    }

    const closeButton = event.target.closest("[data-close-dialog]");
    if (closeButton) {
      closeButton.closest("dialog")?.close();
      return;
    }

    const filterButton = event.target.closest("[data-portfolio-filter]");
    if (filterButton) {
      const filter = filterButton.dataset.portfolioFilter;
      host.querySelectorAll("[data-media-kind]").forEach(media => {
        media.hidden = filter !== "all" && media.dataset.mediaKind !== filter;
      });
      host.querySelectorAll("[data-portfolio-filter]").forEach(button => {
        button.setAttribute("aria-pressed", String(button === filterButton));
      });
      return;
    }

    const serviceButton = event.target.closest("[data-select-service]");
    if (serviceButton) {
      if (!canBook || serviceButton.disabled) return;
      host.querySelector("#serviceId").value = serviceButton.dataset.selectService;
      openDialog("bookingDialog");
      return;
    }

    const photoButton = event.target.closest("[data-photo]");
    if (photoButton) {
      const dialog = document.createElement("dialog");
      dialog.className = "portfolio-lightbox";
      const photos = [...host.querySelectorAll(".portfolio-grid [data-photo]")].filter(el => !el.hidden && el.offsetParent !== null).map(el => el.dataset.photo);
      let index = Math.max(0, photos.indexOf(photoButton.dataset.photo));
      dialog.innerHTML = `<button type="button" class="lb-close" aria-label="Close photo">&times;</button><button type="button" class="lb-prev" aria-label="Previous photo">&#8249;</button><img alt="${providerText("Coordinator portfolio photo")}"><button type="button" class="lb-next" aria-label="Next photo">&#8250;</button><span class="lb-count"></span>`;
      const show = () => { dialog.querySelector("img").src = photos[index]; dialog.querySelector(".lb-count").textContent = `${index + 1} / ${photos.length}`; };
      const step = d => { index = (index + d + photos.length) % photos.length; show(); };
      document.body.append(dialog);
      show();
      dialog.showModal();
      if (photos.length < 2) dialog.querySelectorAll(".lb-prev,.lb-next").forEach(b => { b.hidden = true; });
      dialog.querySelector(".lb-prev").addEventListener("click", () => step(-1));
      dialog.querySelector(".lb-next").addEventListener("click", () => step(1));
      dialog.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
      dialog.querySelector(".lb-close").addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener("close", () => dialog.remove(), { once: true });
      return;
    }

    if (event.target.matches("dialog.coordinator-dialog")) event.target.close();
  });

  // Text typed before sign-in is kept in this tab only, so the visitor does not fill the form twice.
  const draftKey = "eb.coordinatorDraft";
  const saveDraft = draft => { if (EventBoxAuth.customerLoggedIn()) return; try { sessionStorage.setItem(draftKey, JSON.stringify({ ...draft, personId: String(person.id), savedAt: Date.now() })); } catch (_) {} };
  async function restoreDraft() {
    if (!EventBoxAuth.customerLoggedIn()) return;
    let draft = null;
    try { draft = JSON.parse(sessionStorage.getItem(draftKey) || "null"); sessionStorage.removeItem(draftKey); } catch (_) {}
    if (!draft || draft.personId !== String(person.id) || Date.now() - draft.savedAt > 30 * 60 * 1000) return;
    if (!canBook || rescheduleId || !draft.booking || !services.some(item => String(item.id) === String(draft.booking.serviceId))) return;
    const saved = draft.booking;
    serviceSelect.value = saved.serviceId;
    dateInput.value = saved.bookingDate || "";
    timeInput.value = saved.bookingTime || "";
    host.querySelector("#bookingGuests").value = saved.guestCount || "";
    host.querySelector("#bookingLocation").value = saved.location || "";
    host.querySelector("#bookingNotes").value = saved.notes || "";
    const day = new Date(saved.bookingDate + "T12:00:00");
    if (Number.isFinite(day.getTime())) visibleMonth = new Date(day.getFullYear(), day.getMonth(), 1);
    openDialog("bookingDialog");
    if (await loadBusyTimes() && validSelection()) setBookingStep(2);
  }

  function sendMessage(body) {
    if (!EventBoxAuth.requireCustomer(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split("/").pop() + location.search)) return false;
    const text = String(body || "").trim();
    if (!text) {
      host.querySelector("#contactError").textContent = "Write a message before sending.";
      return false;
    }

    const user = EventBoxAuth.current();
    const rows = EventBoxAuth.read("eb.coordinatorMessages", []);
    rows.push({
      id: EventBoxAuth.id("msg"),
      coordinatorId: person.canonicalOwnerId,
      customerId: user.id,
      customerName: user.name,
      senderId: user.id,
      body: text,
      createdAt: EventBoxAuth.now(),
      readByCoordinator: false,
      readByCustomer: true
    });
    if (!EventBoxAuth.write("eb.coordinatorMessages", rows)) return false;
    EventBoxAuth.broadcast?.("eb.coordinatorMessages");
    EventBoxAuth.notify(person.canonicalOwnerId, "EventCoordinator", "NEW_MESSAGE", "New customer inquiry", `${user.name} sent you an event-planning inquiry.`, rows[rows.length - 1].id);
    return true;
  }

  host.querySelector("#contactForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!sendMessage(new FormData(event.currentTarget).get("body"))) return;
    alert("Your message was sent. You can continue the conversation from My conversations.");
    location.href = `customer-coordinator-messages.html?coordinator=${encodeURIComponent(person.canonicalOwnerId)}`;
  });

  host.querySelector("#bookingForm").addEventListener("submit", async event => {
    event.preventDefault();
    if(bookingForm.dataset.submitting==='true')return;
    if(wizardStep!==2){next.click();return;}
    if(!bookingForm.reportValidity())return;
    saveDraft({ booking: Object.fromEntries(new FormData(bookingForm)) });
    if (!EventBoxAuth.requireCustomer(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split("/").pop() + location.search)) return;

    const data = Object.fromEntries(new FormData(event.currentTarget));
    const service = services.find(item => String(item.id) === String(rescheduleBooking?rescheduleBooking.serviceId:data.serviceId));
    const error = host.querySelector("#bookingError");
    if (!service) {
      error.textContent = serviceLabel("Choose one of this coordinator’s available services.","اختاري إحدى خدمات هذا المنسّق المتاحة.");
      return;
    }

    const guestCount=Number(data.guestCount);if(!Number.isInteger(guestCount)||guestCount<1||(Number(service.maxGuestCapacity)>0&&guestCount>Number(service.maxGuestCapacity))){error.textContent=serviceLabel('Enter a guest count within service capacity.','أدخلي عدد ضيوف ضمن سعة الخدمة.');return;}
    const start = new Date(`${data.bookingDate}T${data.bookingTime}`);
    if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now()) {
      error.textContent = "Choose a future date and time.";
      return;
    }

    const { records, settings } = coordinatorSettings();
    bookingForm.dataset.submitting="true";send.disabled=true;
    if (!await loadBusyTimes()) { delete bookingForm.dataset.submitting;send.disabled=false;host.querySelector("#bookingError").textContent = serviceLabel("Could not verify availability. Please try again.","تعذر التحقق من التوفر. حاولي مجدداً."); return; }
    const currentSlots = records.length === 1 && settings ? slotsForDate(service, settings, start) : [];
    if (!currentSlots.some(slot => slot.value === data.bookingTime)) {
      delete bookingForm.dataset.submitting;send.disabled=false;
      error.textContent = serviceLabel("That time is no longer available. Please choose another date or time.","هذا الوقت لم يعد متاحاً. اختاري موعداً آخر.");
      dateInput.value = "";
      timeInput.value = "";
      refreshBookingAvailability();
      return;
    }

    const bookingInput = {
      providerId: person.id,
      serviceId: service.id,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
      startAt: start.toISOString(),
      guestCount,
      notes: data.notes,
      location: data.location
    };
    const result=rescheduleId?(!rescheduleBooking||String(service.id)!==String(rescheduleBooking.serviceId)?{ok:false,message:serviceLabel("This request cannot be rescheduled.","لا يمكن تغيير موعد هذا الطلب.")}:window.EventBoxTransactions.bookingAction(rescheduleId,"RescheduleRequest",bookingInput)):EventBoxAuth.createBooking(bookingInput);
    if (!result.ok) {
      delete bookingForm.dataset.submitting;send.disabled=false;
      error.textContent = providerText(result.message);
      return;
    }

    alert(result.alreadySaved
      ? "You already have this request recorded."
      : serviceLabel("Request sent. It will show as pending until the coordinator confirms it.","تم إرسال الطلب. سيبقى قيد الانتظار حتى يؤكده المنسّق."));
    location.href = rescheduleBooking?"customer-booking-details.html?id="+encodeURIComponent(rescheduleBooking.id):result.booking?.id?"customer-booking-details.html?id="+encodeURIComponent(result.booking.id):"customer-bookings.html";
  });
  if(rescheduleBooking){serviceSelect.value=rescheduleBooking.serviceId;const submit=bookingForm.querySelector('[type=submit]');if(submit)submit.textContent=serviceLabel('Resend booking request','إعادة إرسال طلب الحجز');openDialog('bookingDialog');}
  else restoreDraft();

});

;document.addEventListener('DOMContentLoaded',()=>{const host=document.getElementById('coordinatorProfile');if(!host?.querySelector('.coordinator-public-hero'))return;document.body.classList.add('coordinator-refined');const services=host.querySelector('#services');host.querySelector('.coordinator-profile-tabs').after(services);const portfolio=host.querySelector('#portfolio');if(portfolio&&!host.querySelector('.coordinator-profile-tabs a[href="#portfolio"]'))host.querySelector('#overview').append(portfolio);const back=document.createElement('a');const labels=window.EloraCoordinatorPublicData.presentation(host.dataset.providerType,localStorage.getItem('eb-lang')==='ar');back.href='customer-coordinators.html?type='+encodeURIComponent(labels.type);back.className='coordinator-back';back.textContent=(localStorage.getItem('eb-lang')==='ar'?'→ ':'← ')+labels.back;host.prepend(back);host.querySelectorAll('img').forEach(img=>{if(!img.getAttribute('src')){img.hidden=true;if(img.classList.contains('coordinator-avatar')){const initials=document.createElement('span');initials.className='coordinator-avatar coordinator-initials';initials.textContent=host.querySelector('h1').textContent.trim().split(/\s+/).slice(0,2).map(p=>p[0]).join('');img.after(initials)}}else img.onerror=()=>{img.hidden=true;if(img.classList.contains('coordinator-avatar')){const initials=document.createElement('span');initials.className='coordinator-avatar coordinator-initials';initials.textContent=host.querySelector('h1').textContent.trim().split(/\s+/).slice(0,2).map(p=>p[0]).join('');img.after(initials)}}});const links=[...host.querySelectorAll('.coordinator-profile-tabs a')];const tablist=host.querySelector('.coordinator-profile-tabs');tablist.setAttribute('role','tablist');
const activate=(id,updateUrl=false)=>{if(!links.some(link=>link.hash==='#'+id))id='services';links.forEach((link,index)=>{const selected=link.hash==='#'+id,panel=host.querySelector(link.hash);link.id='coordinator-tab-'+index;link.setAttribute('role','tab');link.setAttribute('aria-controls',panel.id);link.setAttribute('aria-selected',String(selected));link.tabIndex=selected?0:-1;link.toggleAttribute('aria-current',selected);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',link.id);panel.hidden=!selected;if(!selected)panel.querySelectorAll('video').forEach(video=>video.pause());});if(updateUrl)history.replaceState(null,'',((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)+location.search+'#'+id);};
links.forEach((link,index)=>{link.addEventListener('click',event=>{event.preventDefault();activate(link.hash.slice(1),true);});link.addEventListener('keydown',event=>{const rtl=document.documentElement.dir==='rtl';let next;if(event.key==='Home')next=0;else if(event.key==='End')next=links.length-1;else if(event.key==='ArrowRight')next=(index+(rtl?-1:1)+links.length)%links.length;else if(event.key==='ArrowLeft')next=(index+(rtl?1:-1)+links.length)%links.length;else return;event.preventDefault();activate(links[next].hash.slice(1),true);links[next].focus();});});activate(location.hash.slice(1));window.addEventListener('hashchange',()=>activate(location.hash.slice(1)));document.documentElement.dir=localStorage.getItem('eb-lang')==='ar'?'rtl':'ltr';});
