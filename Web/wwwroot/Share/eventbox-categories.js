(function (window) {
    'use strict';

    const productCategories = Object.freeze([
        Object.freeze({ name: 'Gifts', description: 'Thoughtful gifts for every occasion.', icon: 'fa-gift' }),
        Object.freeze({ name: 'Cakes', description: 'Cakes for birthdays and celebrations.', icon: 'fa-cake-candles' }),
        Object.freeze({ name: 'Chocolate', nameAr: 'الشوكولاتة', description: 'Chocolate gifts and sweet selections.', icon: 'fa-cookie-bite' }),
        Object.freeze({ name: 'Flowers', description: 'Fresh bouquets and floral arrangements.', icon: 'fa-seedling' })
    ]);
    const canonicalNames = new Map(productCategories.map(category => [category.name.toLowerCase(), category.name]));
    const legacyNames = new Map([
        ['birthday gifts', 'Gifts'],
        ['gift boxes', 'Gifts'],
        ['الشوكولاتة', 'Chocolate']
    ]);

    function normalizeProductCategory(value) {
        const name = String(value ?? '').trim();
        const key = name.toLowerCase();
        return legacyNames.get(key) || canonicalNames.get(key) || name;
    }

    function migrateProductRecords() {
        let changed = false;
        for (const storageKey of ['shopProducts', 'adminProducts', 'shopOwnerProducts', 'products']) {
            let records;
            try {
                const raw = window.localStorage.getItem(storageKey);
                if (raw === null) continue;
                records = JSON.parse(raw);
            } catch (_) {
                continue;
            }
            if (!Array.isArray(records)) continue;

            let keyChanged = false;
            const normalized = records.map(record => {
                if (!record || typeof record !== 'object' || Array.isArray(record)) return record;
                const current = record.category || record.categoryName;
                const next = normalizeProductCategory(current);
                if (next === String(current ?? '').trim()) return record;
                keyChanged = true;
                const copy = { ...record };
                if (Object.prototype.hasOwnProperty.call(copy, 'category') || !Object.prototype.hasOwnProperty.call(copy, 'categoryName')) copy.category = next;
                if (Object.prototype.hasOwnProperty.call(copy, 'categoryName')) copy.categoryName = next;
                return copy;
            });

            if (keyChanged) {
                try {
                    window.localStorage.setItem(storageKey, JSON.stringify(normalized));
                    changed = true;
                } catch (_) {
                    // Keep the existing records intact if the browser cannot save the normalization.
                }
            }
        }

        if (changed) {
            window.dispatchEvent(new CustomEvent('eventbox:shop-products-changed'));
            window.dispatchEvent(new CustomEvent('eventbox:data-changed'));
        }
        return changed;
    }

    function approvedForShop(owner) {
        if (owner?.role !== 'ShopOwner' || owner.accountApprovalStatus !== 'Approved') return [];
        const values = Array.isArray(owner.approvedProductCategories) ? owner.approvedProductCategories : [owner.businessCategory || owner.category];
        return [...new Set(values.map(normalizeProductCategory).filter(name => productCategories.some(category => category.name === name)))];
    }
    function populateSelect(select, preserveOther = false, allowedNames = null) {
        if (!select) return;
        const selected = select.value;
        const current = Array.from(select.options);
        const extras = preserveOther ? current.filter(option => option.value && !productCategories.some(c => c.name === normalizeProductCategory(option.value))) : [];
        const placeholder = current.find(option => !option.value);
        select.replaceChildren();
        if (placeholder) select.appendChild(placeholder);
        const arabic = window.localStorage.getItem('eb-lang') === 'ar';
        for (const category of productCategories) {
            if (allowedNames && !allowedNames.includes(category.name)) continue;
            const option = document.createElement('option');
            option.value = category.name; option.textContent = arabic && category.nameAr ? category.nameAr : category.name;
            if (category.nameAr) { option.className = 'notranslate'; option.translate = false; }
            select.appendChild(option);
        }
        extras.forEach(option => select.appendChild(option));
        select.value = selected;
    }
    if (typeof document !== 'undefined') {
        const mount = () => document.querySelectorAll('select#businessCategory').forEach(select => populateSelect(select, !/\/shopOwner\//i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))));
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
    }

    window.EventBoxCategories = Object.freeze({
        productCategories,
        approvedForShop,
        populateSelect,
        normalizeProductCategory,
        migrateProductRecords
    });
})(window);
