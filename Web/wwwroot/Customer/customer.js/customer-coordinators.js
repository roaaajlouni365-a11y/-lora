document.addEventListener('DOMContentLoaded', () => {
  const host = document.getElementById('coordinatorDirectory');
  const search = document.getElementById('coordinatorSearch');
  const city = document.getElementById('coordinatorCity');
  const specialty = document.getElementById('coordinatorSpecialty');
  const sort = document.getElementById('coordinatorSort');
  const filterToggle = document.getElementById('coordinatorFilterToggle');
  const filterPanel = document.getElementById('coordinatorFilters');
  const filterCount = document.getElementById('coordinatorFilterCount');
  const resultCount = document.getElementById('coordinatorResultCount');
  const clearFilters = document.getElementById('clearCoordinatorFilters');
  const requestedType=new URLSearchParams(location.search).get('type');
  const type=['Photographer','EventCoordinator','ActivityProvider'].includes(requestedType)?requestedType:null;
  const directoryAr=localStorage.getItem('eb-lang')==='ar';
  const directoryName=type==='Photographer'?(directoryAr?'المصورون':'Photographers'):type==='ActivityProvider'?(directoryAr?'مقدمو الأنشطة':'Activity Providers'):(directoryAr?'المنسقون':'Coordinators');

  const fallbackImage = '../../Share/events.png';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  function safeImage(value) {
    if (!value) return fallbackImage;
    try {
      const url = new URL(value, location.href);
      if (['http:', 'https:'].includes(url.protocol)) return url.href;
      if (url.protocol === 'data:' && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) return url.href;
    } catch (_) { /* Use the local EventBox fallback below. */ }
    return fallbackImage;
  }


  let data = [];
  if(!document.querySelector('link[href*="customer-directory-layout.css"]')){const style=document.createElement('link');style.rel='stylesheet';style.href='/Customer/customer.css/customer-directory-layout.css?v=2';document.head.append(style);}
  const heading=document.getElementById('directoryTitle');if(heading)heading.textContent=type?directoryName:localStorage.getItem('eb-lang')==='ar'?'اختاري منسّق مناسبتك':'Find your event coordinator';
  if(type==='Photographer'){document.title='Élora | '+directoryName;search.placeholder=directoryAr?'ابحثي عن مصوّر أو خدمة أو مدينة':'Search photographers, services, or city';search.setAttribute('aria-label',directoryAr?'ابحثي عن مصوّر':'Search photographers');}
  if(type==='ActivityProvider'){document.title='Élora | '+directoryName;search.placeholder=directoryAr?'ابحثي عن مقدّم نشاط أو خدمة أو مدينة':'Search activity providers, services, or city';search.setAttribute('aria-label',directoryAr?'ابحثي عن مقدّم نشاط':'Search activity providers');}
  const viewKey='elora.coordinator-directory.view';
  const ar=localStorage.getItem('eb-lang')==='ar';
  const switcher=document.createElement('div');switcher.className='directory-view-switch';switcher.setAttribute('role','group');switcher.setAttribute('aria-label',ar?'طريقة العرض':'Display layout');
  switcher.innerHTML='<button type="button" data-layout="grid" aria-controls="coordinatorDirectory"><i class="fa-solid fa-border-all" aria-hidden="true"></i> '+(ar?'بطاقات':'Grid')+'</button><button type="button" data-layout="list" aria-controls="coordinatorDirectory"><i class="fa-solid fa-list" aria-hidden="true"></i> '+(ar?'قائمة':'List')+'</button>';
  document.querySelector('.directory-search-row').append(switcher);
  document.querySelector('.directory-intro p')?.remove();
  const setLayout=(layout,persist=false)=>{layout=layout==='list'?'list':'grid';host.dataset.layout=layout;switcher.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.layout===layout)));if(persist){try{localStorage.setItem(viewKey,layout);sessionStorage.setItem(viewKey,layout);}catch{}}};
  switcher.addEventListener('click',event=>{const button=event.target.closest('[data-layout]');if(button)setLayout(button.dataset.layout,true);});
  let savedLayout='grid';try{savedLayout=sessionStorage.getItem(viewKey)||localStorage.getItem(viewKey)||'grid';}catch{}setLayout(savedLayout);

  function refresh() {
    const services = EventBoxMarketplace.services(true);
    data = EventBoxMarketplace.coordinators().filter(person=>!type||person.providerSubtype===type).map(person => ({
      ...person,
      specialtyName: person.specialization || person.category || 'Event planning',
      services: services.filter(service => String(EventBoxMarketplace.ownerFor(service)?.id) === String(person.canonicalOwnerId))
    }));

    const cities = [...new Set(data.map(person => person.city).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const specialties = [...new Set(data.map(person => person.specialtyName).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const currentCity = city.value;
    const currentSpecialty = specialty.value;
    city.innerHTML = '<option value="">All cities</option>' + cities.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('');
    specialty.innerHTML = '<option value="">All specialties</option>' + specialties.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('');
    city.value = cities.includes(currentCity) ? currentCity : '';
    specialty.value = specialties.includes(currentSpecialty) ? currentSpecialty : '';
    render();
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const rows = data.filter(person => {
      const serviceText = person.services.map(service => `${service.name || ''} ${service.category || ''} ${service.description || ''}`).join(' ');
      const searchable = `${person.businessName} ${person.ownerName} ${person.city} ${person.description} ${person.specialtyName} ${serviceText}`.toLowerCase();
      return (!city.value || person.city === city.value)
        && (!specialty.value || person.specialtyName === specialty.value)
        && searchable.includes(query);
    });

    rows.sort((first, second) => sort.value === 'services'
      ? second.services.length - first.services.length || first.businessName.localeCompare(second.businessName)
      : first.businessName.localeCompare(second.businessName));

    const activeFilters = Number(Boolean(city.value)) + Number(Boolean(specialty.value)) + Number(Boolean(query));
    filterCount.textContent = String(activeFilters);
    filterCount.hidden = activeFilters === 0;
    resultCount.textContent = type&&!directoryAr&&rows.length===1 ? '1 '+directoryName.slice(0,-1) : type ? rows.length+' '+directoryName : `${rows.length} ${rows.length === 1 ? 'coordinator' : 'coordinators'}`;

    if (!rows.length) {
      host.innerHTML = '<section class="directory-empty"><span class="directory-empty-icon"><i class="fa-regular fa-calendar-xmark" aria-hidden="true"></i></span><h2>No coordinators found</h2><p>Try another name, city, or specialty, or clear your filters.</p><button class="clear-empty-filters" type="button">Clear filters</button></section>';
      if(type)host.querySelector('h2').textContent=directoryAr?'لا توجد نتائج مطابقة':'No '+directoryName.toLowerCase()+' found';
      host.querySelector('.clear-empty-filters').addEventListener('click', resetFilters);
      return;
    }

    host.innerHTML = rows.map(person => {
      const serviceNames = [...new Set(person.services.map(service => service.name || service.category).filter(Boolean))].slice(0, 3);
      const serviceTags = serviceNames.length
        ? serviceNames.map(name => `<span>${esc(name)}</span>`).join('')
        : `<span>${esc(person.specialtyName)}</span>`;
      const providerId = person.id;
      const profileUrl = `customer-coordinator-details.html?id=${encodeURIComponent(providerId)}`;
      return `<article class="coordinator-card">
        <div class="coordinator-card-cover"><img src="${esc(safeImage(person.coverImage || person.image))}" alt="" data-directory-image><span class="approved-badge"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Approved</span></div>
        <div class="coordinator-card-content">
          <div class="coordinator-card-heading"><img class="coordinator-avatar" src="${esc(safeImage(person.image))}" alt="" data-directory-image><div class="coordinator-card-name"><h2>${esc(person.businessName)}</h2><p>${esc(person.specialtyName)}</p></div></div>
          <div class="coordinator-card-meta"><span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${esc(person.city || 'Jordan')}</span><span><i class="fa-regular fa-calendar-check" aria-hidden="true"></i>${person.services.length} ${person.services.length === 1 ? 'service' : 'services'}</span></div>
          <p class="coordinator-card-description">${esc(person.description || (person.providerSubtype==='Photographer' ? (directoryAr?'تصوير لمناسبتك.':'Photography for your celebration.') : person.providerSubtype==='ActivityProvider' ? (directoryAr?'أنشطة وورش لمناسبتك.':'Activities and workshops for your celebration.') : 'Personal event planning and coordination, tailored to your celebration.'))}</p>
          <div class="coordinator-service-tags">${serviceTags}</div>
          <footer class="coordinator-card-footer"><strong>Discuss your event</strong><a class="btn small" href="${profileUrl}">View profile <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></footer>
        </div>
      </article>`;
    }).join('');

    host.querySelectorAll('[data-directory-image]').forEach(image => {
      image.addEventListener('error', () => {
        if (image.dataset.fallbackApplied) return;
        image.dataset.fallbackApplied = 'true';
        image.src = fallbackImage;
      }, { once: true });
    });
  }

  function resetFilters() {
    search.value = '';
    city.value = '';
    specialty.value = '';
    sort.value = 'name';
    render();
  }

  filterToggle.addEventListener('click', () => {
    const expanded = filterToggle.getAttribute('aria-expanded') === 'true';
    filterToggle.setAttribute('aria-expanded', String(!expanded));
    filterPanel.hidden = expanded;
  });
  search.addEventListener('input', render);
  city.addEventListener('change', render);
  specialty.addEventListener('change', render);
  sort.addEventListener('change', render);
  clearFilters.addEventListener('click', resetFilters);
  window.addEventListener('eventbox:data-changed', refresh);
  window.addEventListener('storage', event => {
    if (!event.key || ['eb.users.v1', 'eventCoordinatorServices'].includes(event.key)) refresh();
  });
  refresh();
});
