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

  function refresh() {
    const services = EventBoxMarketplace.services(true);
    data = EventBoxMarketplace.coordinators().map(person => ({
      ...person,
      specialtyName: person.specialization || person.category || 'Event planning',
      services: services.filter(service => String(service.coordinatorId) === String(person.canonicalOwnerId))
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
    resultCount.textContent = `${rows.length} ${rows.length === 1 ? 'coordinator' : 'coordinators'}`;

    if (!rows.length) {
      host.innerHTML = '<section class="directory-empty"><span class="directory-empty-icon"><i class="fa-regular fa-calendar-xmark" aria-hidden="true"></i></span><h2>No coordinators found</h2><p>Try another name, city, or specialty, or clear your filters.</p><button class="clear-empty-filters" type="button">Clear filters</button></section>';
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
          <p class="coordinator-card-description">${esc(person.description || 'Personal event planning and coordination, tailored to your celebration.')}</p>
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
