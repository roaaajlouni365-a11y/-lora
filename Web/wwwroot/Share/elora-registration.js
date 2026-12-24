/* Shared presentation and safe Back navigation for the three existing registration pages. */
(() => {
    'use strict';
    if (!document.body.classList.contains('reg-unified')) return;
    const iconPaths = {
        name: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3Z"/>',
        businessName: '<path d="M4 10v11h16V10M3 4h18l1 6a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2l1-6ZM9 21v-6h6v6"/>',
        phone: '<path d="m5 3 4 5-2 3c2 3 3 4 6 6l3-2 5 4c-1 4-5 3-8 1A23 23 0 0 1 4 11C2 7 2 4 5 3Z"/>',
        city: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
        email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
        password: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v2"/>',
        description: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
        calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-11 4h.01M12 15h.01M16 15h.01M8 18h.01M12 18h.01"/>'
    };
    function icon(name) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = iconPaths[name];
        return svg;
    }
    function language() {
        let value = document.documentElement.lang;
        try { value = localStorage.getItem('eb-lang') || value; } catch (_) {}
        return value === 'ar' ? 'ar' : 'en';
    }
    function syncLanguage() {
        const arabic = language() === 'ar';
        const direction = arabic ? 'rtl' : 'ltr';
        if (document.documentElement.dir !== direction) document.documentElement.dir = direction;
        const label = document.querySelector('[data-registration-back-label]');
        if (label) label.textContent = arabic ? 'رجوع' : 'Back';
    }
    function enhanceCoordinator() {
        if (document.body.dataset.page !== 'register' || !document.getElementById('coordinatorApp')) return;
        const page = document.querySelector('.auth-page');
        const aside = page?.querySelector('.auth-aside');
        const panel = page?.querySelector('.auth-main');
        if (!page || !aside || !panel) return;
        page.classList.add('reg-layout', 'reg-frame');
        aside.classList.add('reg-intro');
        panel.classList.add('reg-panel');
        aside.querySelector('.brand')?.remove();
        aside.querySelector('.eyebrow').textContent = 'EVENT COORDINATOR PORTAL';
        const card = panel.querySelector('.auth-card');
        card.querySelector('h2').textContent = 'Apply to join Élora';
        card.querySelector('a[href*="customer-home"]').textContent = 'Return to Élora';
        const emblem = document.createElement('div');
        emblem.className = 'reg-emblem'; emblem.setAttribute('aria-hidden', 'true');
        emblem.append(icon('calendar')); card.prepend(emblem);
        const form = document.getElementById('authForm');
        form.querySelectorAll('input,textarea').forEach(input => {
            const name = input.name;
            if (!input.id) input.id = 'coordinatorRegister-' + name;
            const field = input.closest('.field');
            const label = field.querySelector('label');
            label.htmlFor = input.id;
            const wrapper = document.createElement('div');
            wrapper.className = 'reg-input' + (input.tagName === 'TEXTAREA' ? ' reg-textarea' : '');
            input.before(wrapper); wrapper.append(icon(name), input);
            if (name === 'description') input.placeholder = 'Describe the event planning services you offer...';
            else if (name === 'phone') input.placeholder = '+962 7X XXX XXXX';
            else if (!input.placeholder) input.placeholder = ({ name: 'Enter your name', businessName: 'Enter your business name', email: 'Enter your email address', password: 'Create a password' })[name] || '';
            if (name === 'password') {
                const toggle = document.createElement('button');
                toggle.type = 'button'; toggle.className = 'reg-password-toggle notranslate';
                toggle.setAttribute('translate', 'no');
                toggle.setAttribute('aria-controls', input.id);
                const update = () => {
                    const visible = input.type === 'text';
                    toggle.textContent = language() === 'ar' ? (visible ? 'إخفاء' : 'إظهار') : (visible ? 'Hide' : 'Show');
                    toggle.setAttribute('aria-pressed', String(visible));
                };
                toggle.addEventListener('click', () => { input.type = input.type === 'password' ? 'text' : 'password'; update(); });
                update(); wrapper.append(toggle);
            }
        });
    }
    function init() {
        enhanceCoordinator();
        document.querySelectorAll('[data-registration-back]').forEach(link => {
            link.addEventListener('click', event => {
                let suitable = false;
                try {
                    const previous = new URL(document.referrer);
                    suitable = previous.origin === location.origin && previous.pathname !== ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) &&
                        !/(customer|shopowner|coordinator)-register\.html$/i.test(previous.pathname);
                } catch (_) {}
                if (suitable && history.length > 1) { event.preventDefault(); history.back(); }
                // The existing role-login href remains the ordinary fallback, with or without JS.
            });
        });
        syncLanguage();
        new MutationObserver(syncLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
