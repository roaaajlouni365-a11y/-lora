/* Display only: canonical account identity, verified store references, no storage writes. */
(function (window, document) {
    'use strict';
    const text = value => typeof value === 'string' ? value.trim() : '';
    const key = value => ['string', 'number'].includes(typeof value) ? String(value).trim() : '';
    const aliases = user => [user.id, user.providerId, user.ownerId, user.shopOwnerId, user.storeId].map(key).filter(Boolean);
    function records(name) {
        try { const value = JSON.parse(window.localStorage.getItem(name) || '[]'); return Array.isArray(value) ? value : []; }
        catch (_) { return []; }
    }
    function linked(record, owner, users) {
        if (!record || typeof record !== 'object' || Array.isArray(record)) return false;
        const fields = ['canonicalUserId', 'userId', 'ownerId', 'providerId', 'shopOwnerId', 'storeId'];
        const claims = fields.map(field => key(record[field])).filter(Boolean);
        // Some historical provider mirrors use the canonical provider/account ID as their record ID.
        if (key(record.id) && users.some(user => aliases(user).includes(key(record.id)))) claims.push(key(record.id));
        return claims.length > 0 && claims.every(claim => {
            const matches = users.filter(user => aliases(user).includes(claim));
            return matches.length === 1 && key(matches[0].id) === key(owner.id);
        });
    }
    function profile() {
        const fallback = {name:'Shop Owner', store:'Store information unavailable', image:''};
        try {
            const auth = window.EventBoxAuth, owner = auth?.current();
            if (!owner || owner.role !== 'ShopOwner' || owner.deletedAt || owner.accountAccessStatus !== 'Active' || owner.accountApprovalStatus !== 'Approved') return fallback;
            const users = auth.users().filter(user => user && user.role === 'ShopOwner');
            if (!key(owner.id) || users.filter(user => key(user.id) === key(owner.id)).length !== 1) return fallback;
            const name = text(owner.name) || text(owner.fullName) || [text(owner.firstName), text(owner.lastName)].filter(Boolean).join(' ') || fallback.name;
            let store;
            for (const source of ['providers', 'shopOwners']) {
                const matches = records(source).filter(record => linked(record, owner, users));
                if (matches.length > 1) break; // Ambiguous mirrors are never selected arbitrarily.
                if (matches.length === 1) { store = matches[0]; break; }
            }
            return {name, store:text(store?.businessName) || text(store?.shopName) || text(owner.businessName) || text(owner.shopName) || fallback.store,
                image:text(owner.profileImage) || text(owner.avatar) || text(owner.profilePicture)};
        } catch (_) { return fallback; }
    }
    // One shared header: reuse the page's chip (or add the standard one) and pin it top-right.
    function mount() {
        if (document.querySelector('.so-header')) return document.querySelector('.so-header');
        const main = document.querySelector('main');
        let framed = false; try { framed = window.top !== window; } catch (_) { framed = true; }
        if (!main || framed || document.documentElement.classList.contains('eb-in-popup')) return null;
        let chip = document.querySelector('main .owner-profile, main .owner-info, main .inventory-owner-profile');
        if (!chip) {
            chip = document.createElement('div');
            chip.className = 'owner-profile';
            chip.innerHTML = '<a href="shopowner-notifications.html" class="notification" aria-label="Notifications" title="Notifications"><i class="fa-regular fa-bell" aria-hidden="true"></i><span hidden></span></a><div class="owner-avatar" aria-hidden="true">S</div><div class="owner-copy"><strong id="ownerName">Shop Owner</strong><span>Store information</span></div><i class="fa-solid fa-chevron-down profile-chevron" aria-hidden="true"></i>';
            document.body.classList.add('so-header-added');
        }
        const origin = chip.parentElement;
        chip.classList.add('so-header');
        chip.querySelector('.inventory-notification')?.classList.add('notification');
        chip.querySelector('.inventory-avatar')?.classList.add('owner-avatar');
        const bell = chip.querySelector('.notification');
        if (bell && !bell.querySelector('span')) bell.appendChild(Object.assign(document.createElement('span'), {hidden: true}));
        document.body.appendChild(chip);
        if (origin && origin !== document.body && !origin.children.length) origin.classList.add('so-header-origin-empty');
        document.body.classList.add('so-has-header');
        return chip;
    }
    function render() {
        mount();
        const nameNode = document.getElementById('ownerName');
        if (!nameNode) return;
        const header = nameNode.closest('.so-header, .owner-profile, .owner-info');
        if (!header) return;
        const value = profile(), avatar = header.querySelector('.owner-avatar');
        const control=header.querySelector('.notification');
        if(control?.querySelector){const user=window.EventBoxAuth?.current();let unread=0;try{unread=user?.role==='ShopOwner'?(window.EventBoxMarketplace?EventBoxMarketplace.notifications().filter(n=>!n.read).length:EventBoxAuth.unreadCount(user.id)):0;}catch(_){}const badge=control.querySelector('span');if(badge){badge.textContent=unread?String(unread):'';badge.style.display=unread?'':'none';badge.hidden=!unread;}if(control.tagName==='A')control.href='shopowner-notifications.html';else if(!control.dataset.profileNotifications){control.dataset.profileNotifications='1';control.tabIndex=0;control.setAttribute('role','link');const open=()=>{location.href='shopowner-notifications.html'};control.addEventListener('click',open);control.addEventListener('keydown',event=>{if(event.key==='Enter')open();});}}
        nameNode.textContent = value.name;
        const subtitle = nameNode.nextElementSibling;
        if (subtitle && /^(SPAN|P)$/.test(subtitle.tagName)) subtitle.textContent = value.store;
        if (!avatar) return;
        avatar.textContent = Array.from(value.name)[0].toLocaleUpperCase();
        if (!value.image) return;
        let url;
        try { url = new URL(value.image, document.baseURI); } catch (_) { return; }
        if (!['http:', 'https:'].includes(url.protocol) && !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value.image)) return;
        const img = document.createElement('img');
        img.alt = value.name; img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit';
        img.addEventListener('error', () => { if (img.parentNode === avatar) avatar.textContent = Array.from(value.name)[0].toLocaleUpperCase(); });
        img.src = value.image; avatar.replaceChildren(img);
    }
    // Run after existing page initialization, including legacy header writers.
    const refresh = () => window.queueMicrotask(render);
    document.addEventListener('DOMContentLoaded', refresh);
    for (const event of ['storage', 'focus', 'pageshow', 'eventbox:data-changed', 'eventbox:profile-updated', 'eventbox:session-changed']) window.addEventListener(event, refresh);
    window.EventBoxShopOwnerHeader = Object.freeze({render});
    if (document.readyState !== 'loading') refresh();
})(window, document);
