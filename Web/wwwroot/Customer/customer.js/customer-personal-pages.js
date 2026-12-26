/* Layout for the recipient and reminder account pages. Existing controls retain their handlers. */
(() => {
    function init() {
        const recipients = document.querySelector('.recipients-hero');
        const reminders = document.querySelector('.reminders-hero');
        const hero = recipients || reminders;
        if (!hero) return;
        document.body.classList.add('el-personal-reference');
        hero.querySelector('p')?.remove();
        document.querySelectorAll('.recipient-back,.account-shared-back').forEach(el => el.hidden = true);
        const icon = name => {
            const el = document.createElement('i');
            el.className = 'fa-solid fa-' + name;
            el.setAttribute('aria-hidden', 'true');
            return el;
        };
        const menuFor = (card, selector, existing) => {
            if (existing) return existing;
            const menu = document.createElement('details');
            menu.className = 'personal-actions-menu';
            const summary = document.createElement('summary');
            summary.textContent = '•••';
            summary.setAttribute('aria-label', 'More actions');
            menu.append(summary);
            card.querySelectorAll(selector).forEach(button => menu.append(button));
            return menu;
        };
        if (recipients) {
            const toolbar = document.querySelector('.recipients-section .toolbar');
            hero.append(document.getElementById('addRecipientBtn'));
            const recipientSummary = toolbar.querySelector('#recipientSummary')?.parentElement; if (recipientSummary) recipientSummary.hidden = true;
            document.getElementById('recipientSearch').placeholder = 'Search by name…';
            document.getElementById('recipientSearch').setAttribute('aria-label', 'Search recipients');
            document.getElementById('relationshipFilter').setAttribute('aria-label', 'Filter by relationship');
            function decorate() {
                document.querySelectorAll('.recipient-card:not([data-person-layout])').forEach(card => {
                    card.dataset.personLayout = 'true';
                    const menu = menuFor(card, '[data-edit],[data-delete]', card.querySelector('.recipient-menu'));
                    menu.classList.add('personal-actions-menu');
                    const heading = card.querySelector('.person-heading');
                    const info = card.querySelector('.recipient-info');
                    const tags = card.querySelector('.interests');
                    const actions = card.querySelector('.card-actions');
                    const find = actions.querySelector('.details-btn');
                    const ai = find.cloneNode(false);
                    ai.className = 'card-btn recipient-ai';
                    ai.append(icon('wand-magic-sparkles'), ' AI Gift Suggestions');
                    find.classList.add('recipient-find');
                    if (!find.querySelector('i')) find.prepend(icon('gift'), ' ');
                    const reminder = actions.querySelector('[data-reminder]');
                    if (!reminder.querySelector('i')) reminder.prepend(icon('bell'), ' ');
                    actions.insertBefore(ai, reminder);
                    const preferences = document.createElement('div');
                    preferences.className = 'recipient-preferences';
                    const title = document.createElement('h4');
                    title.textContent = 'Interests & Preferences';
                    preferences.append(title, tags);
                    if (info) {
                        info.hidden = false;
                        info.querySelector('.birthday-countdown')?.remove();
                        const badge = document.createElement('span');
                        const linked = getLinkedReminder(menu.querySelector('[data-edit]')?.dataset.edit);
                        badge.className = 'recipient-reminder-status';
                        badge.textContent = linked ? 'Active' : 'Not set';
                        info.append(badge);
                    }
                    const row = document.createElement('div');
                    row.className = 'recipient-detail-row';
                    row.append(heading, info, preferences, menu);
                    card.prepend(row);
                });
            }
            function getLinkedReminder(id) {
                try {
                    const records = JSON.parse(localStorage.getItem('customerReminders') || '[]');
                    return !!id && records.some(r => String(r.recipientId) === String(id) && r.status === 'Active' && window.EventBoxCustomerRecords.owns(r, JSON.parse(EventBoxAuth.sessionData.getItem('currentCustomer'))));
                } catch { return false; }
            }
            new MutationObserver(decorate).observe(document.getElementById('recipientsGrid'), {childList:true});
            decorate();
        } else {
            const section = document.querySelector('.reminders-section');
            const controls = document.querySelector('.occasion-view-controls');
            const filters = section.querySelector('.filters');
            const search = document.getElementById('reminderSearch');
            const oldFilter = document.getElementById('reminderFilter');
            hero.querySelector('.section-label')?.remove();
            const reminderSummary = section.querySelector('#reminderSummary')?.parentElement; if (reminderSummary) reminderSummary.hidden = true;
            const bar = document.createElement('div');
            bar.className = 'reminder-controls';
            // Above the calendar too, so the view buttons stay in place when the view changes.
            (document.querySelector('.occasion-calendar') || section).before(bar);
            bar.append(controls, filters);
            search.placeholder = 'Search a reminder…';
            search.setAttribute('aria-label', 'Search reminders');
            oldFilter.hidden = true;
            oldFilter.value = 'all';
            const occasion = document.createElement('select');
            occasion.setAttribute('aria-label', 'Filter by occasion');
            filters.append(occasion);
            let selected = 'all';
            function options(rows) {
                const values = [...new Set(rows.map(r => r.occasion).filter(Boolean))].sort();
                occasion.replaceChildren(new Option('All Occasions', 'all'), ...values.map(v => new Option(v,v)));
                if (values.includes(selected)) occasion.value = selected;
                else selected = 'all';
            }
            document.addEventListener('elora:reminders', e => options(e.detail));
            occasion.onchange = () => { selected = occasion.value; search.dispatchEvent(new Event('input')); };
            function decorate() {
                document.querySelectorAll('.reminder-card:not([data-person-layout])').forEach(card => {
                    card.dataset.personLayout = 'true';
                    const top = card.querySelector('.reminder-top');
                    const date = card.querySelector('.date-box');
                    const dateText = date.querySelector('strong').textContent.trim();
                    const parts = dateText.match(/^(\d+)\s+(\S+)\s+(\d{4})$/);
                    if (parts) {
                        const day = document.createElement('strong'); day.textContent = parts[1];
                        const month = document.createElement('span'); month.textContent = parts[2].slice(0,3) + ' ' + parts[3];
                        date.replaceChildren(day, month);
                    }
                    const meta = card.querySelector('.reminder-meta');
                    meta.firstElementChild?.remove();
                    const metaIcons = ['gift','arrows-rotate','bell'];
                    [...meta.children].forEach((el,i) => el.prepend(icon(metaIcons[i] || 'circle')));
                    const actions = card.querySelector('.reminder-actions');
                    const status = top.querySelector('.status-badge');
                    const ai = actions.querySelector('[data-ai]');
                    ai.prepend(icon('wand-magic-sparkles'), ' ');
                    const menu = menuFor(card, '[data-toggle],[data-edit],[data-delete]');
                    actions.append(menu);
                    const right = document.createElement('div');
                    right.className = 'reminder-card-actions';
                    right.append(status, actions);
                    card.prepend(date, top, meta, right);
                    card.classList.toggle('occasion-filtered', selected !== 'all' && top.querySelector('h3').textContent.trim() !== selected);
                });
            }
            new MutationObserver(decorate).observe(document.getElementById('remindersGrid'), {childList:true});
            search.dispatchEvent(new Event('input'));
            decorate();
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
