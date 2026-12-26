/* Shop Owner product integrity adapter. Frontend demo authorization only.
 * Uses shopProducts exclusively. Reading never writes or migrates records.
 */
(function (window) {
    'use strict';
    const KEY = 'shopProducts';
    const ownershipFields = ['providerId', 'shopOwnerId', 'ownerId', 'storeId'];
    const editableFields = new Set(['name', 'category', 'price', 'description', 'image', 'images', 'sku', 'status','occasions']);
    const key = value => (typeof value === 'string' || typeof value === 'number') && String(value).trim() !== '' ? String(value).trim() : null;
    function fail(message) { throw new Error(message); }
    function account(expectedOwner) {
        const auth = window.EventBoxAuth;
        if (!auth) fail('Account verification is unavailable. Reload before managing products.');
        const user = auth.current();
        const session = auth.read(auth.KEYS.session, null);
        const users = auth.users();
        if (!user || user.role !== 'ShopOwner' || !key(user.id) || !session || session.role !== 'ShopOwner' || String(session.userId) !== String(user.id) || user.deletedAt || user.accountAccessStatus !== 'Active' || user.accountApprovalStatus !== 'Approved') fail('An active, approved Shop Owner session is required.');
        if (users.filter(item => key(item.id) === key(user.id)).length !== 1) fail('Account identity is ambiguous. Product changes are blocked.');
        if (expectedOwner != null && String(expectedOwner) !== String(user.id)) fail('Your account changed. Reload this page before managing products.');
        return user;
    }
    function read() {
        let records;
        try { const raw = localStorage.getItem(KEY); records = raw === null ? [] : JSON.parse(raw); }
        catch (_) { fail('Saved product data cannot be read. Nothing has been changed.'); }
        if (!Array.isArray(records)) fail('Saved product data is invalid. Nothing has been changed.');
        return records;
    }
    function recordId(product) {
        if (!product || typeof product !== 'object' || Array.isArray(product)) return null;
        if (key(product.id) && key(product.productId) && key(product.id) !== key(product.productId)) return null;
        return key(product.id) || key(product.productId);
    }
    function belongsTo(product, owner) {
        if (!product || typeof product !== 'object' || Array.isArray(product)) return false;
        const claims = ownershipFields.filter(field => product[field] != null && product[field] !== '').map(field => key(product[field]));
        if (!claims.length || claims.some(value => value === null)) return false;
        const users = window.EventBoxAuth.users().filter(user => user.role === 'ShopOwner');
        return claims.every(claim => {
            const matches = users.filter(user => [user.id, ...ownershipFields.map(field => user[field])].some(value => key(value) === claim));
            return matches.length === 1 && key(matches[0].id) === key(owner.id);
        });
    }
    function stock(product) {
        const value = product.stockQuantity ?? product.stock ?? product.inventory ?? 0;
        if (!['string', 'number'].includes(typeof value) || String(value).trim() === '') return null;
        const amount = Number(value);
        return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
    }
    function list(expectedOwner) {
        const owner = account(expectedOwner), records = read();
        const counts = new Map();
        records.forEach(record => { const id = recordId(record); if (id) counts.set(id, (counts.get(id) || 0) + 1); });
        return records.filter(record => counts.get(recordId(record)) === 1 && belongsTo(record, owner));
    }
    function locate(records, id, owner) {
        const indexes = [];
        records.forEach((record, index) => {
            if (record && (key(record.id) === key(id) || key(record.productId) === key(id))) indexes.push(index);
        });
        if (!key(id) || indexes.length !== 1 || recordId(records[indexes[0]]) !== key(id)) fail('Product not found or its ID is ambiguous. No changes were made.');
        const index = indexes[0];
        if (!belongsTo(records[index], owner)) fail('Product ownership cannot be verified for your account. No changes were made.');
        return index;
    }
    function get(id, expectedOwner) {
        const owner = account(expectedOwner), records = read();
        return records[locate(records, id, owner)];
    }
    function quantity(value) {
        if (value == null || String(value).trim() === '' || !Number.isSafeInteger(Number(value)) || Number(value) < 0 || Number(value) > 1000000) fail('Stock must be a whole number from 0 to 1,000,000.');
        return Number(value);
    }
    function validatePatch(patch) {
        for (const field of Object.keys(patch)) if (!editableFields.has(field)) fail('This product field cannot be changed here: ' + field);
        if ('name' in patch && !String(patch.name).trim()) fail('Enter a product name.');
        if ('category' in patch && !String(patch.category).trim()) fail('Select a category.');
        if ('price' in patch && (patch.price == null || String(patch.price).trim() === '' || !Number.isFinite(Number(patch.price)) || Number(patch.price) < 0)) fail('Enter a valid non-negative price.');
        return {...patch};
    }
    function allowedCategories(expectedOwner) {
        const owner = account(expectedOwner);
        if (!window.EventBoxCategories?.approvedForShop) fail('Category verification is unavailable. Reload before saving.');
        return window.EventBoxCategories.approvedForShop(owner);
    }
    function adjustStock(record, amount, owner, reason) {
        const next = {...record}, value = quantity(amount);
        if (record.stockAdjustmentHistory !== undefined && !Array.isArray(record.stockAdjustmentHistory)) fail('Existing stock history needs review. It has not been overwritten.');
        const previous = {};
        for (const field of ['stockQuantity', 'stock', 'inventory', 'availability']) if (field in record) previous[field] = record[field];
        next.stockQuantity = value;
        next.stock = value;
        if ('inventory' in record && (typeof record.inventory === 'number' || typeof record.inventory === 'string')) next.inventory = value;
        if (value === 0) next.availability = false;
        else if (record.availability == null || record.availability === true || stock(record) === 0) next.availability = true;
        next.stockAdjustmentHistory = [...(record.stockAdjustmentHistory || []), {previous, quantity:value, reason, actorId:owner.id, timestamp:new Date().toISOString()}];
        return next;
    }
    function commit(records, expectedOwner, change) {
        account(expectedOwner);
        try { localStorage.setItem(KEY, JSON.stringify(records)); }
        catch (error) { fail(error.message || 'Unable to save this product. Your saved products were preserved.'); }
        const detail = {ownerId: expectedOwner, ...change};
        // Each window has its own server-backed in-memory snapshot. A storage event
        // cannot refresh the list behind an iframe editor.
        try {
            const host = window.top;
            const parentOwner = host !== window && host?.EventBoxAuth?.current();
            if (parentOwner?.role === 'ShopOwner' && String(parentOwner.id) === String(expectedOwner) && host.EloraServerState?.accept) {
                host.EloraServerState.accept({[KEY]: read()}); // Re-read the canonical server response, not the submitted draft.
                host.dispatchEvent(new host.CustomEvent('eventbox:shop-products-changed', {detail}));
            }
        } catch (error) { console.warn('The saved product could not refresh its parent list.', error); }
        window.dispatchEvent(new CustomEvent('eventbox:shop-products-changed', {detail}));
    }
    function create(fields, amount, expectedOwner) {
        const owner = account(expectedOwner), records = read(), patch = validatePatch(fields);
        if (!patch.name || !patch.category || patch.price == null) fail('Name, category and price are required.');
        if (!allowedCategories(owner.id).includes(patch.category)) fail('Choose one of your approved business activities.');
        const providerId = key(owner.providerId) || key(owner.id);
        const identity = {providerId, shopOwnerId:owner.id};
        if (!belongsTo(identity, owner)) fail('A unique store identity could not be verified. Nothing was saved.');
        let id;
        do { id = 'prd_' + (window.crypto?.randomUUID ? window.crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
        while (records.some(record => record && (key(record.id) === id || key(record.productId) === id)));
        const now = new Date().toISOString();
        const product = adjustStock({...patch, id, ...identity, providerName:owner.businessName || owner.shopName || owner.name, createdAt:now, updatedAt:now}, amount, owner, 'Product created');
        records.push(product);
        commit(records, owner.id, {action:'created', productId:id});
        return product;
    }
    function update(id, fields, options, expectedOwner) {
        const owner = account(expectedOwner), records = read(), index = locate(records, id, owner);
        const patch = validatePatch(fields);
        if (!allowedCategories(owner.id).includes(patch.category ?? records[index].category)) fail('This product category is not approved for your shop. Contact Admin for review.');
        let product = {...records[index], ...patch};
        if (options && Object.prototype.hasOwnProperty.call(options, 'stock')) product = adjustStock(product, options.stock, owner, options.reason || 'Shop Owner stock adjustment');
        product.updatedAt = new Date().toISOString();
        records[index] = product;
        commit(records, owner.id, {action:'updated', productId:id});
        return product;
    }
    function archived(product) { return product.archived===true || Boolean(product.archivedAt || product.deletedAt) || ['Archived','Deleted'].includes(product.status); }
    function archiveState(id, restore, expectedOwner) {
        const owner=account(expectedOwner),records=read(),index=locate(records,id,owner),product=records[index];
        if(restore && (!product.archivedAt || product.deletedAt || ['Archived','Deleted'].includes(product.status) || product.archiveHistory?.at(-1)?.action!=='Archived'))fail('This product has no reversible archive operation. Manual review is required.');
        if(!restore && archived(product))fail('This product is already archived.');
        if(product.archiveHistory!==undefined && !Array.isArray(product.archiveHistory))fail('Existing archive history needs review. Nothing was changed.');
        const entry={action:restore?'Restored':'Archived',actorId:owner.id,timestamp:new Date().toISOString()};
        records[index]={...product,archived:!restore,archivedAt:restore?null:entry.timestamp,archivedBy:restore?null:owner.id,archiveHistory:[...(product.archiveHistory||[]),entry]};
        commit(records,owner.id);return records[index];
    }
    function remove(id,expectedOwner){return archiveState(id,false,expectedOwner);}
    function restore(id,expectedOwner){return archiveState(id,true,expectedOwner);}
    function view(record) {
        return {...record, id:recordId(record), name:record.name ?? record.productName ?? 'Unnamed Product', category:record.category ?? record.categoryName ?? 'Gifts', price:record.price ?? record.productPrice ?? 0, stock:stock(record), image:record.image ?? record.imageUrl ?? '🎁'};
    }
    window.EventBoxShopProducts = Object.freeze({account, allowedCategories, list, get, create, update, remove, restore, archived, stock, view});
})(window);
