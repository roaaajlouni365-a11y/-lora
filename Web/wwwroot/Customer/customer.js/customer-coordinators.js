document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const byId = id => document.getElementById(id);
  const host = byId('coordinatorDirectory');
  const search = byId('coordinatorSearch');
  const clearSearch = byId('coordinatorSearchClear');
  const city = byId('coordinatorCity');
  const specialty = byId('coordinatorSpecialty');
  const sort = byId('coordinatorSort');
  const filterToggle = byId('coordinatorFilterToggle');
  const filterPanel = byId('coordinatorFilters');
  const filterCount = byId('coordinatorFilterCount');
  const resultCount = byId('coordinatorResultCount');
  const tabs = [...byId('coordinatorTabs').querySelectorAll('[role="tab"]')];
  const results = byId('findResults');

  const ar = localStorage.getItem('eb-lang') === 'ar';
  const say = (en, arabic) => ar ? arabic : en;
  const params = new URLSearchParams(location.search);
  const requestedType = params.get('type');
  // The Services menu opens this page for one kind of provider.
  const kinds = {
    EventCoordinator: { title: say('Find an event coordinator', 'ابحث عن منسّق مناسبات'), many: say('Coordinators', 'المنسقون'), one: 'coordinator' },
    Photographer: { title: say('Find a photographer', 'ابحث عن مصوّر'), many: say('Photographers', 'المصورون'), one: 'photographer' },
    ActivityProvider: { title: say('Find an activity provider', 'ابحث عن مقدّم أنشطة'), many: say('Activity providers', 'مقدمو الأنشطة'), one: 'activity provider' }
  };
  const type = Object.hasOwn(kinds, requestedType || '') ? requestedType : null;
  const kind = kinds[type || 'EventCoordinator'];

  let people = [];
  let services = [];
  let tab = ['top', 'people', 'services'].includes(params.get('tab')) ? params.get('tab') : 'people';

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  function safeImage(value) {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      if (['http:', 'https:'].includes(url.protocol)) return url.href;
      if (url.protocol === 'data:' && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value)) return url.href;
    } catch (_) { /* The initials are shown instead. */ }
    return '';
  }

  const initials = name => String(name || '').trim().split(/\s+/).filter(word => /^[\p{L}\p{N}]/u.test(word)).slice(0, 2).map(word => [...word][0].toUpperCase()).join('') || 'É';
  // Some profiles save "Irbid, Jordan" and others "Irbid"; both are the same city.
  const cityName = value => String(value || '').replace(/\s*,\s*Jordan\s*$/i, '').trim();
  // Arabic is compared without vowel marks and letter variants, so عمان finds عمّان.
  const plain = value => String(value || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  // The page shows some wording in Arabic, so both wordings can be searched.
  const searchable = values => plain(values.filter(Boolean).flatMap(value => [value, window.EloraArabicWord?.(value)]).filter(Boolean).join(' '));
  const terms = () => plain(search.value).trim().split(/\s+/).filter(Boolean);
  const matches = (text, words) => words.every(word => text.includes(word));
  const unique = values => [...new Set(values.filter(Boolean))];

  function refresh() {
    const all = EventBoxMarketplace.services(true);
    people = EventBoxMarketplace.coordinators().filter(person => !type || person.providerSubtype === type).map(person => {
      const own = all.filter(service => String(EventBoxMarketplace.ownerFor(service)?.id) === String(person.canonicalOwnerId));
      const view = {
        id: person.id,
        name: person.businessName || person.ownerName || '',
        image: safeImage(person.image),
        city: cityName(person.city),
        specialty: person.specialization || person.category || 'Event planning',
        services: own
      };
      view.main = searchable([view.name, person.ownerName, view.city, view.specialty, ...own.flatMap(service => [service.name, service.category])]);
      view.text = [view.main, searchable([person.city, person.description, ...own.map(service => service.description)])].join(' ');
      return view;
    });
    services = people.flatMap(person => person.services.map(service => ({
      person,
      name: service.name || service.category,
      category: service.category || '',
      main: searchable([service.name, service.category, person.name, person.city]),
      text: searchable([service.name, service.category, service.description, person.name, person.city])
    })));

    fill(city, say('All cities', 'كل المدن'), unique(people.map(person => person.city)));
    fill(specialty, say('All specialties', 'كل التخصصات'), unique(people.map(person => person.specialty)));
    render();
  }

  function fill(select, first, values) {
    const current = select.value;
    values.sort((a, b) => a.localeCompare(b));
    select.replaceChildren(new Option(first, ''), ...values.map(value => new Option(value, value)));
    select.value = values.includes(current) ? current : '';
  }

  const details = values => `<span class="find-meta">${values.filter(Boolean).map(value => `<span>${esc(value)}</span>`).join(' ')}</span>`;

  function row(person, title, meta) {
    const image = person.image ? `<img src="${esc(person.image)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : '';
    return `<li><a class="find-row" href="customer-coordinator-details.html?id=${encodeURIComponent(person.id)}">
      <span class="find-avatar" aria-hidden="true"><b translate="no">${esc(initials(person.name))}</b>${image}</span>
      <span class="find-copy">${title}${details(meta)}</span>
      <svg class="find-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg>
    </a></li>`;
  }

  function personRow(person, words) {
    const names = unique(person.services.map(service => service.name || service.category));
    // Services that match the search come first, so the reason for the result is visible.
    const hit = name => words.some(word => searchable([name]).includes(word)) ? 0 : 1;
    names.sort((a, b) => hit(a) - hit(b));
    return row(person, `<strong class="find-name" translate="no">${esc(person.name)}</strong>`, [person.specialty, person.city, names.slice(0, 2).join(', ')]);
  }

  const serviceRow = service => row(service.person, `<strong class="find-name">${esc(service.name)}</strong>`,
    [service.person.name, service.category, service.person.city]);

  function render() {
    const words = terms();
    const allowed = person => (!city.value || person.city === city.value) && (!specialty.value || person.specialty === specialty.value);
    // A match in the name, service or city comes before one found only in a description.
    const rank = item => matches(item.main, words) ? 0 : 1;
    const byName = (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name);
    const foundPeople = people.filter(person => allowed(person) && matches(person.text, words))
      .sort((a, b) => sort.value === 'services' ? b.services.length - a.services.length || byName(a, b) : byName(a, b));
    const foundServices = services.filter(service => allowed(service.person) && matches(service.text, words)).sort(byName);

    const active = Number(Boolean(city.value)) + Number(Boolean(specialty.value));
    filterCount.textContent = String(active);
    filterCount.hidden = active === 0;
    filterToggle.setAttribute('aria-label', active ? say(`Filters, ${active} active`, `الفلاتر، ${active} مفعّلة`) : say('Filters', 'الفلاتر'));
    clearSearch.hidden = !search.value;

    for (const button of tabs) {
      const selected = button.dataset.tab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      if (selected) results.setAttribute('aria-labelledby', button.id);
    }

    const showPeople = tab !== 'services', showServices = tab !== 'people';
    const total = (showPeople ? foundPeople.length : 0) + (showServices ? foundServices.length : 0);
    const noun = tab === 'people' ? kind.one : tab === 'services' ? 'service' : 'result';
    resultCount.textContent = ar ? `عدد النتائج: ${total}` : `${total} ${noun}${total === 1 ? '' : 's'}`;
    host.setAttribute('aria-busy', 'false');

    if (!total) {
      const filtered = Boolean(search.value.trim() || active);
      host.innerHTML = `<li class="find-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
        <h2>${filtered ? say('No matches found', 'لا توجد نتائج مطابقة') : say('Nothing to show yet', 'لا يوجد شيء لعرضه بعد')}</h2>
        <p>${filtered ? say('Try another name, service or city.', 'جرّب اسماً أو خدمة أو مدينة أخرى.') : say('Please check back soon.', 'يرجى المحاولة لاحقاً.')}</p>
        ${filtered ? `<button class="find-reset" type="button">${say('Clear search and filters', 'مسح البحث والفلاتر')}</button>` : ''}
      </li>`;
      host.querySelector('button')?.addEventListener('click', () => { reset(true); search.focus(); });
    } else {
      const heading = text => tab === 'top' ? `<li class="find-heading"><h2>${esc(text)}</h2></li>` : '';
      host.innerHTML = (showPeople && foundPeople.length ? heading(kind.many) + foundPeople.map(person => personRow(person, words)).join('') : '')
        + (showServices && foundServices.length ? heading(say('Services', 'الخدمات')) + foundServices.map(serviceRow).join('') : '');
      // A photo that fails to load leaves the initials behind it.
      host.querySelectorAll('.find-avatar img').forEach(image => image.addEventListener('error', () => image.remove(), { once: true }));
    }
    remember();
  }

  // Keeps the search in the address, so Back from a profile returns to the same results.
  function remember() {
    const next = new URLSearchParams(location.search);
    const set = (key, value) => value ? next.set(key, value) : next.delete(key);
    set('q', search.value.trim());
    set('tab', tab === 'people' ? '' : tab);
    set('city', city.value);
    set('specialty', specialty.value);
    set('sort', sort.value === 'name' ? '' : sort.value);
    const query = next.toString();
    const address = location.pathname + (query ? '?' + query : '');
    if (address !== location.pathname + location.search) history.replaceState(history.state, '', address);
  }

  function reset(withSearch) {
    if (withSearch) search.value = '';
    city.value = '';
    specialty.value = '';
    sort.value = 'name';
    render();
  }

  function selectTab(button, focus) {
    tab = button.dataset.tab;
    render();
    if (focus) button.focus();
  }

  document.title = 'Élora | ' + kind.title;
  byId('directoryTitle').textContent = kind.title;
  byId('findTabPeople').textContent = kind.many;
  if (ar) {
    search.placeholder = 'ابحث بالاسم أو الخدمة أو المدينة';
    search.setAttribute('aria-label', search.placeholder);
    clearSearch.setAttribute('aria-label', 'مسح البحث');
    byId('coordinatorTabs').setAttribute('aria-label', 'نوع النتائج');
    byId('findTabTop').textContent = 'الأبرز';
    byId('findTabServices').textContent = 'الخدمات';
    [[city, 'المدينة'], [specialty, 'التخصص'], [sort, 'الترتيب']].forEach(([select, text]) => { select.previousElementSibling.textContent = text; });
    sort.options[0].textContent = 'الاسم';
    sort.options[1].textContent = 'الأكثر خدمات';
    byId('clearCoordinatorFilters').textContent = 'مسح الفلاتر';
  }

  filterToggle.addEventListener('click', () => {
    filterPanel.hidden = !filterPanel.hidden;
    filterToggle.setAttribute('aria-expanded', String(!filterPanel.hidden));
  });
  search.addEventListener('input', render);
  clearSearch.addEventListener('click', () => { search.value = ''; render(); search.focus(); });
  [city, specialty, sort].forEach(select => select.addEventListener('change', render));
  byId('clearCoordinatorFilters').addEventListener('click', () => reset(false));
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => selectTab(button));
    button.addEventListener('keydown', event => {
      const forward = getComputedStyle(button).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const step = event.key === forward ? 1 : ['ArrowLeft', 'ArrowRight'].includes(event.key) ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      selectTab(tabs[(index + step + tabs.length) % tabs.length], true);
    });
  });
  window.addEventListener('eventbox:data-changed', refresh);
  window.addEventListener('storage', event => {
    if (!event.key || ['eb.users.v1', 'eventCoordinatorServices'].includes(event.key)) refresh();
  });

  search.value = params.get('q') || '';
  sort.value = params.get('sort') === 'services' ? 'services' : 'name';
  // The saved choices exist as options only after the data is read, so keep them until then.
  for (const [select, key] of [[city, 'city'], [specialty, 'specialty']]) {
    const value = params.get(key);
    if (value) { select.add(new Option(value, value)); select.value = value; }
  }
  refresh();
});
