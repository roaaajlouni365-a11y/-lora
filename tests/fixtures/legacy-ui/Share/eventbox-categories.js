(function (window) {
    'use strict';

    const productCategories = Object.freeze([
        Object.freeze({ name: 'Gifts', description: 'Thoughtful gifts for every occasion.', icon: 'fa-gift' }),
        Object.freeze({ name: 'Flowers', description: 'Fresh bouquets and floral arrangements.', icon: 'fa-seedling' }),
        Object.freeze({ name: 'Cakes', description: 'Cakes for birthdays and celebrations.', icon: 'fa-cake-candles' })
    ]);
    const canonicalNames = new Map(productCategories.map(category => [category.name.toLowerCase(), category.name]));
    const legacyNames = new Map([
        ['birthday gifts', 'Gifts'],
        ['gift boxes', 'Gifts']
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

    window.EventBoxCategories = Object.freeze({
        productCategories,
        normalizeProductCategory,
        migrateProductRecords
    });
})(window);
