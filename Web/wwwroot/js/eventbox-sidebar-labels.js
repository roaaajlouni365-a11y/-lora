(function () {
  'use strict';
  const src = document.currentScript.src;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('eventbox-sidebar-labels.css?v=1', src).href;
  document.head.appendChild(css);
  const arabic = {
    Dashboard:'لوحة التحكم', Customers:'العملاء', 'Shop Owners':'أصحاب المتاجر',
    Providers:'مقدمو الخدمات', Products:'المنتجات', Services:'الخدمات', Orders:'الطلبات',
    Bookings:'الحجوزات', Payments:'المدفوعات', Analytics:'التحليلات', Subscriptions:'الاشتراكات',
    Profile:'الملف الشخصي', Settings:'الإعدادات', Inventory:'المخزون', Categories:'الفئات',
    Reviews:'التقييمات', Notifications:'الإشعارات', Subscription:'الاشتراك',
    Calendar:'التقويم', Messages:'الرسائل', 'My Profile':'ملفي الشخصي',
    'My Bookings':'حجوزاتي', 'My Orders':'طلباتي', Wishlist:'المفضلة', 'My Reviews':'تقييماتي',
    'Provider Verification':'التحقق من مقدمي الخدمات', Complaints:'الشكاوى', Payouts:'المستحقات',
    Support:'الدعم', Availability:'التوفر', 'Service Requests':'طلبات الخدمات'
  };
  function init() {
    const navs = document.querySelectorAll('.sidebar nav, .account-side');
    const tip = document.createElement('div');
    tip.className = 'eb-sidebar-tooltip';
    tip.setAttribute('aria-hidden', 'true');
    tip.hidden = true;
    document.body.appendChild(tip);
    let current = null;
    function label(link) {
      const original = link.dataset.sidebarLabel || '';
      return localStorage.getItem('eb-lang') === 'ar' ? (arabic[original] || original) : original;
    }
    function hide() { current = null; tip.hidden = true; }
    function show(link) {
      // Shop owner navigation already displays its labels; no floating hover/focus tip.
      if (document.body.classList.contains('shopowner-shell') || document.documentElement.classList.contains('tulip-owner')) { hide(); return; }
      current = link;
      tip.textContent = label(link);
      tip.dir = localStorage.getItem('eb-lang') === 'ar' ? 'rtl' : 'ltr';
      tip.hidden = false;
      const r = link.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      const rtl = tip.dir === 'rtl';
      tip.style.left = Math.max(4, Math.min(innerWidth - w - 4, rtl ? r.left - w - 8 : r.right + 8)) + 'px';
      tip.style.top = Math.max(4, Math.min(innerHeight - h - 4, r.top + (r.height - h)/2)) + 'px';
    }
    navs.forEach(nav => {
      const links = Array.from(nav.querySelectorAll('a[href]'));
      if (!links.length) return;
      links.forEach(link => {
        const clone = link.cloneNode(true);
        clone.querySelectorAll('i,svg').forEach(icon => icon.remove());
        link.dataset.sidebarLabel = clone.textContent.trim().replace(/\s+/g, ' ');
        if (!link.dataset.sidebarLabel) return;
        const url = new URL(link.href);
        const active = link.classList.contains('active') || link.getAttribute('aria-current') === 'page' ||
          (url.pathname === ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) && (!url.search || url.search === location.search));
        if (active) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
        link.setAttribute('aria-label', label(link));
        link.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(link); });
        link.addEventListener('pointerleave', hide);
      });
      nav.addEventListener('focusin', e => { const link = e.target.closest('a[href]'); if (link) show(link); });
      nav.addEventListener('focusout', hide);
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'eb-sidebar-label-toggle';
      toggle.textContent = localStorage.getItem('eb-lang') === 'ar' ? 'أسماء الصفحات' : 'Navigation labels';
      toggle.setAttribute('aria-expanded', 'false');
      const panel = document.createElement('div');
      panel.className = 'eb-sidebar-label-panel';
      panel.hidden = true;
      links.forEach(link => {
        const item = document.createElement('a');
        item.href = link.href;
        item.textContent = label(link);
        if (link.getAttribute('aria-current') === 'page') item.setAttribute('aria-current', 'page');
        panel.appendChild(item);
      });
      toggle.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
        hide();
      });
      nav.before(toggle, panel);
      panel.addEventListener('keydown', e => {
        if (e.key === 'Escape') { panel.hidden = true; toggle.setAttribute('aria-expanded','false'); toggle.focus(); }
      });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    window.addEventListener('pageshow', hide);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
