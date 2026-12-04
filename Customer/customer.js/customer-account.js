document.addEventListener('DOMContentLoaded', function () {
    const auth = window.EventBoxAuth;
    if (!auth || !auth.requireCustomer('customer-account.html')) return;
    const dashboard = document.querySelector('.customer-account-dashboard');
    const details = document.getElementById('accountProfileDetails');
    const profile = document.getElementById('accountProfile');
    const template = document.getElementById('accountSectionFrame');
    const links = Array.from(document.querySelectorAll('[data-account-section]'));
    const frames = new Map();
    let activeFrame = null;
    let pageOverflow = null;

    function renderProfile() {
        const user = auth.current();
        if (!user) return;
        details.replaceChildren();
        const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.name;
        [['Full Name', name], ['Email Address', user.email], ['Phone Number', user.phone], ['City', user.city], ['Date of Birth', user.dateOfBirth], ['Gender', user.gender]].forEach(([label, value]) => {
            const block = document.createElement('div');
            const dt = document.createElement('dt');
            const dd = document.createElement('dd');
            dt.textContent = label;
            dd.textContent = value || 'Not provided';
            block.append(dt, dd);
            details.append(block);
        });
    }

    function navbarOffset() {
        const height = Math.ceil(document.querySelector('header.navbar')?.getBoundingClientRect().height || 0);
        dashboard.style.setProperty('--account-nav-offset', (height + 16) + 'px');
        return height;
    }

    function setModalLock(locked) {
        if (locked && pageOverflow === null) {
            pageOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        } else if (!locked && pageOverflow !== null) {
            document.body.style.overflow = pageOverflow;
            pageOverflow = null;
        }
    }

    function prepareFrame(frame) {
        try {
            const doc = frame.contentDocument;
            const main = doc?.querySelector('main');
            if (!main) throw new Error('Missing section');
            const style = doc.createElement('style');
            style.textContent = 'header.navbar,footer,.profile-menu,.public-head{display:none!important}html,body{height:auto!important;min-height:0!important;max-height:none!important}body{background:#fff!important}body>main{margin:0!important;padding:0!important;max-width:none!important;height:auto!important;max-height:none!important;overflow:visible!important}.profile-layout{display:block!important}.profile-hero{padding:16px!important}.modal-overlay{overflow-y:auto!important;box-sizing:border-box}.modal-overlay>.modal,.modal-overlay>.modal-card{max-height:100%;overflow-y:auto;box-sizing:border-box}';
            doc.head.append(style);
            let scheduled = false;
            function update() {
                scheduled = false;
                if (frame.hidden) return;
                // Measure flow content, not scrollHeight (which includes the iframe viewport).
                const bounds = main.getBoundingClientRect();
                const height = Math.max(650, Math.ceil(bounds.bottom + frame.contentWindow.scrollY + parseFloat(frame.contentWindow.getComputedStyle(main).marginBottom || 0)));
                if (frame.style.height !== height + 'px') frame.style.height = height + 'px';
                let modalOpen = false;
                doc.querySelectorAll('.modal-overlay').forEach(overlay => {
                    if (frame.contentWindow.getComputedStyle(overlay).display === 'none') return;
                    modalOpen = true;
                    const top = Math.max(0, navbarOffset() - frame.getBoundingClientRect().top);
                    overlay.style.top = top + 'px';
                    overlay.style.bottom = 'auto';
                    overlay.style.height = Math.max(1, Math.min(window.innerHeight - Math.max(navbarOffset(), frame.getBoundingClientRect().top), height - top)) + 'px';
                });
                setModalLock(modalOpen);
            }
            function schedule() {
                if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
            }
            frame.accountRefresh = schedule;
            const resize = new ResizeObserver(schedule);
            resize.observe(main);
            const changes = new MutationObserver(schedule);
            changes.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
            doc.addEventListener('load', schedule, true);
            doc.addEventListener('click', event => {
                const anchor = event.target.closest('a[href]');
                if (!anchor) return;
                const match = links.find(link => new URL(link.href).pathname === new URL(anchor.href).pathname);
                if (match) { event.preventDefault(); navigate(match, match === links[0]); }
            });
            frame.accountCleanup = () => { resize.disconnect(); changes.disconnect(); };
            schedule();
        } catch (error) {
            if (frame !== activeFrame) return;
            document.getElementById('accountSectionError').hidden = false;
            document.getElementById('accountSectionFallback').href = frame.src;
        }
    }

    function select(link, edit = false) {
        links.forEach(item => {
            if (item === link) item.setAttribute('aria-current', 'page');
            else item.removeAttribute('aria-current');
        });
        const isProfile = link.dataset.accountSection === 'profile' && !edit;
        profile.hidden = !isProfile;
        frames.forEach(frame => { frame.hidden = true; });
        document.getElementById('accountSectionError').hidden = true;
        activeFrame = null;
        setModalLock(false);
        if (isProfile) { renderProfile(); return; }
        const key = edit ? 'profile/edit' : link.dataset.accountSection;
        let frame = frames.get(key);
        if (!frame) {
            frame = frames.size === 0 ? template : document.createElement('iframe');
            if (frames.size) { frame.removeAttribute('id'); template.parentNode.append(frame); }
            frame.title = edit ? 'Edit Profile' : link.textContent.trim();
            frame.addEventListener('load', () => { frame.accountCleanup?.(); prepareFrame(frame); });
            frames.set(key, frame);
            frame.src = link.getAttribute('href');
        }
        frame.hidden = false;
        activeFrame = frame;
        frame.accountRefresh?.();
        frame.contentWindow?.dispatchEvent(new Event('eventbox:account-activated'));
    }

    function navigate(link, edit = false) {
        const hash = '#' + link.dataset.accountSection + (edit ? '/edit' : '');
        if (location.hash !== hash) history.pushState(null, '', hash);
        select(link, edit);
        const main = document.getElementById('accountMain');
        const top = main.getBoundingClientRect().top;
        if (top < navbarOffset() || top > window.innerHeight) {
            window.scrollTo({ top: Math.max(0, window.scrollY + top - navbarOffset() - 16), behavior: 'instant' });
        }
    }
    function restore() {
        const [section, mode] = location.hash.slice(1).split('/');
        const link = links.find(item => item.dataset.accountSection === section) || links[0];
        select(link, link === links[0] && mode === 'edit');
    }
    links.forEach(link => link.addEventListener('click', event => { event.preventDefault(); navigate(link); }));
    document.getElementById('accountEditProfile').addEventListener('click', event => { event.preventDefault(); navigate(links[0], true); });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    window.addEventListener('storage', renderProfile);
    window.addEventListener('eventbox:data-changed',renderProfile);
    window.addEventListener('resize', () => { navbarOffset(); activeFrame?.accountRefresh?.(); });
    window.addEventListener('scroll', () => activeFrame?.accountRefresh?.(), { passive: true });
    const navbar = document.querySelector('header.navbar');
    if (navbar) new ResizeObserver(navbarOffset).observe(navbar);
    navbarOffset();
    restore();
});
