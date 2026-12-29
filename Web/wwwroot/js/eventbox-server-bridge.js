/* Event Box (Lamma) server bridge - added by the ASP.NET Core MVC migration.
 *
 * The approved page scripts are unchanged and still read and write browser storage. This file makes the
 * SQL Server database the source of truth for the keys the server manages:
 *   1. Before any page script runs, it loads this area's data from /{area}/api/state into localStorage.
 *   2. When a page saves a managed key, the write is sent to /{area}/api/sync and the stored value is
 *      replaced by what the server accepted (ownership, prices, stock and roles are checked there).
 *   3. Sign-in, registration and checkout functions are routed to ASP.NET Core Identity and OrderService.
 * Keys the server does not manage yet stay in the browser exactly as before.
 */
(function (window) {
  'use strict';
  var AREAS = [['/Customer/', 'Customer'], ['/shopOwner/', 'ShopOwner'], ['/EventCoordinator/', 'EventCoordinator'], ['/Admin/', 'Admin']];
  var ROLE_SESSION_KEY = { Customer: 'currentCustomer', ShopOwner: 'currentShopOwner', EventCoordinator: 'currentEventCoordinator', Admin: 'currentAdmin' };

  function areaOf(pathname) {
    for (var i = 0; i < AREAS.length; i++) if (pathname.indexOf(AREAS[i][0]) === 0) return { prefix: AREAS[i][0], role: AREAS[i][1] };
    return null;
  }
  // The shared popup host (admin-product-details.html?ebTarget=...) renders pages of other areas.
  var pagePath = ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname);
  try {
    var target = new URLSearchParams(window.location.search).get('ebTarget');
    if (target) { var t = new URL(target, window.location.href); if (t.origin === window.location.origin) pagePath = t.pathname; }
  } catch (_) { }
  var area = areaOf(pagePath);
  if (!area) return;

  var ls;
  try { ls = window.localStorage; } catch (_) { return; }
  var api = area.prefix + 'api/';
  var proto = window.Storage.prototype, nativeSet = proto.setItem, nativeRemove = proto.removeItem;
  var managed = [], prefixes = [], browserOnly = [], browserOnlyPrefixes = [], lastSynced = {}, applying = false, ready = false, serverUser = null, stale = false;
  // Business snapshots live only in this page's memory. SQL remains authoritative.
  var businessMemory=Object.create(null),diskSet=nativeSet,diskRemove=nativeRemove;
  nativeSet={call:function(storage,key,value){if(storage===ls&&String(key).indexOf('eb@')===0){businessMemory[key]=String(value);return;}return diskSet.call(storage,key,value);},apply:function(storage,args){return diskSet.apply(storage,args);}};
  nativeRemove={call:function(storage,key){delete businessMemory[key];return diskRemove.call(storage,key);},apply:function(storage,args){return diskRemove.apply(storage,args);}};
  var OWNER_KEY = 'eb.bridge.owner';
  // Each area keeps its server data under its own prefix in localStorage (eb@Customer:eb.users.v1, ...).
  // Before, all four roles shared the same keys: a Customer tab and a Coordinator tab kept overwriting
  // each other's data and re-downloading everything every few seconds, so pages flickered and froze.
  // Page scripts still use the plain key names; only the stored name is different.
  var NS = 'eb@' + area.role + ':';
  function sk(key) { return NS + key; }

  function cookie(name) {
    var parts = document.cookie ? document.cookie.split('; ') : [];
    for (var i = 0; i < parts.length; i++) { var p = parts[i].split('='); if (p[0] === name) return decodeURIComponent(p.slice(1).join('=')); }
    return null;
  }
  // Synchronous on purpose: the page scripts are synchronous and expect storage to be up to date
  // before their next line runs (and before navigation to the next page).
  function call(method, path, body) {
    var xhr = new XMLHttpRequest();
    try {
      xhr.open(method, api + path, false);
      xhr.setRequestHeader('Accept', 'application/json');
      if (body !== undefined) xhr.setRequestHeader('Content-Type', 'application/json');
      var token = cookie('XSRF-TOKEN-' + area.role);
      if (token) xhr.setRequestHeader('X-XSRF-TOKEN', token);
      xhr.send(body === undefined ? null : JSON.stringify(body));
    } catch (_) { return { ok: false, status: 0, data: null }; }
    var data = null;
    try { data = JSON.parse(xhr.responseText); } catch (_) { }
    return { ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, data: data };
  }
  function isManaged(key) {
    if (key === 'elora.coordinator-directory.view') return false;
    if (managed.indexOf(key) >= 0) return true;
    for (var i = 0; i < prefixes.length; i++) if (key.indexOf(prefixes[i]) === 0 && key.length > prefixes[i].length) return true;
    return isStored(key);
  }
  // Every other page data key is kept in the database as well (ClientRecords). Only sign-in session copies,
  // UI preferences and one-step page hand-offs stay in the browser.
  function isStored(key) {
    if (key === 'elora.coordinator-directory.view') return false;
    if (key === OWNER_KEY || !/^[A-Za-z][A-Za-z0-9_.-]{1,99}$/.test(key) || browserOnly.indexOf(key) >= 0) return false;
    for (var i = 0; i < browserOnlyPrefixes.length; i++) if (key.indexOf(browserOnlyPrefixes[i]) === 0) return false;
    for (var j = 0; j < prefixes.length; j++) if (key.indexOf(prefixes[j]) === 0) return false;
    return true;
  }
  function ownerMarker() { return area.prefix + '|' + (serverUser ? serverUser.id : ''); }
  function applyKeys(keys, announce) {
    if (!keys) return;
    // Public catalogue rows are already visibility-scoped by the server. Keep a
    // direct snapshot for service cards during asynchronous page hydration.
    if (area.role === 'Customer') {
      ['eventCoordinatorServices', 'shopServices'].forEach(function (key) {
        if (Array.isArray(keys[key])) {
          window.EloraPublicServiceCatalog = window.EloraPublicServiceCatalog || {};
          window.EloraPublicServiceCatalog[key] = keys[key];
        }
      });
    }
    applying = true;
    try {
      nativeSet.call(ls, sk(OWNER_KEY), ownerMarker());
      Object.keys(keys).forEach(function (key) {
        var text = JSON.stringify(keys[key]);
        lastSynced[key] = text;
        try { nativeSet.call(ls, sk(key), text); } catch (e) { console.warn('Event Box: browser storage is full; ' + key + ' could not be refreshed.', e); }
      });
    } finally { applying = false; }
    if (announce) Object.keys(keys).forEach(function (key) {
      window.dispatchEvent(new CustomEvent('eventbox:data-changed', { detail: key }));
      try { window.EventBoxAuth && window.EventBoxAuth.broadcast && window.EventBoxAuth.broadcast(key); } catch (_) { }
    });
  }
  // Data that is not in the database for this user must not linger in the browser from an earlier session.
  function clearUnsaved(keys) {
    var stale = [];
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i); k = k && k.indexOf(NS) === 0 ? k.slice(NS.length) : null; if (k && managed.indexOf(k) < 0 && isStored(k) && !Object.prototype.hasOwnProperty.call(keys, k)) stale.push(k); }
    stale.forEach(function (k) { try { nativeRemove.call(ls, sk(k)); } catch (_) { } delete lastSynced[k]; });
  }
  // Copies saved before the per-area prefix existed are shared by all roles and no longer read; remove them.
  function removeSharedCopies() {
    var old = [];
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && (k === OWNER_KEY || managed.indexOf(k) >= 0 || isStored(k))) old.push(k); }
    old.forEach(function (k) { try { nativeRemove.call(ls, k); } catch (_) { } });
  }
  function acceptState(data, announce) {
    if (!data) return false;
    managed = []; prefixes = [];
    (data.managed || []).forEach(function (m) { (m.prefix ? prefixes : managed).push(m.key); });
    browserOnly = data.browserOnly || [];
    browserOnlyPrefixes = data.browserOnlyPrefixes || [];
    serverUser = data.user || null;
    clearUnsaved(data.keys || {});
    removeSharedCopies();
    applyKeys(data.keys, announce);
    ready = true;
    stale = false;
    return true;
  }
  function hydrate(announce) {
    var r = call('GET', 'state' + (area.role==='Customer' ? '?compactMedia=true' + (/customer-(wishlist|account|notifications)\.html$/.test(pagePath) ? '&accountMenuPage=true' : '') + (/customer-orders\.html$/.test(pagePath) ? '&pagedOrders=true' : '') : ''));
    if (!r.ok || !r.data) { console.error('Élora: server data is unavailable; no browser database fallback is used.'); return false; }
    return acceptState(r.data, announce);
  }

  // ----- storage writes -------------------------------------------------------------------------
  function withoutDemoAccounts(key, value) {
    // eventbox-core.js seeds fictional demo accounts with plain-text passwords on every page load.
    // They are not real accounts, so they never stay in storage and never reach the server.
    if (key !== 'eb.users.v1') return value;
    try {
      var list = JSON.parse(value);
      if (!Array.isArray(list)) return value;
      var kept = list.filter(function (u) { return !(u && /^usr_demo_/.test(String(u.id || ''))); }).map(function (u) {
        if (u && typeof u === 'object' && 'password' in u) { u = Object.assign({}, u); delete u.password; }
        return u;
      });
      return JSON.stringify(kept);
    } catch (_) { return value; }
  }
  // ----- one browser, several roles ---------------------------------------------------------------
  // Every area (Customer, Shop Owner, Coordinator, Admin) uses the same localStorage keys. When a tab of
  // another role loads, it fills those keys with *its* data (e.g. eb.users.v1 without this Admin). This tab
  // then read the other role's data, EventBoxAuth.current() could no longer find its own user, and the next
  // click redirected to the login page although the server session was still valid. Before any read of a
  // server-backed key, make sure the stored data belongs to this tab's area and user; if not, reload this
  // tab's own data from the server first (one request). Guards, roles and the server session are unchanged.
  var diskGet=proto.getItem;
  var nativeGet={call:function(storage,key){if(storage===ls&&String(key).indexOf(NS)===0)return Object.prototype.hasOwnProperty.call(businessMemory,key)?businessMemory[key]:null;return diskGet.call(storage,key);},apply:function(storage,args){return diskGet.apply(storage,args);}};
  var rehydrating = false, lastRehydrateFailure = 0;
  function ensureOwnData() {
    var owner = null;
    try { owner = nativeGet.call(ls, sk(OWNER_KEY)); } catch (_) { }
    if (owner === ownerMarker()) return;
    if (Date.now() - lastRehydrateFailure < 3000) return; // server unreachable: do not retry on every read
    rehydrating = true;
    try { if (!hydrate(false)) lastRehydrateFailure = Date.now(); }
    finally { rehydrating = false; }
  }
  proto.getItem = function (key) {
    if (this === ls && ready && !applying && !rehydrating && key !== OWNER_KEY && isManaged(String(key))) ensureOwnData();
    if (this === ls && (String(key) === OWNER_KEY || isManaged(String(key)))) return nativeGet.call(this, sk(String(key)));
    return nativeGet.apply(this, arguments);
  };

  proto.setItem = function (key, value) {
    if(this===ls&&!ready&&!applying&&isManaged(String(key)))throw new Error('Server data is unavailable. Reload before saving.');
    if (this === ls && applying && isManaged(String(key))) return nativeSet.call(this, sk(String(key)), value);
    if (this !== ls || !isManaged(String(key))) return nativeSet.apply(this, arguments);
    key = String(key);
    if (!rehydrating) ensureOwnData();
    value = withoutDemoAccounts(key, String(value));
    nativeSet.call(this, sk(key), value);
    if (lastSynced[key] === value) return;
    var parsed;
    try { parsed = JSON.parse(value); } catch (_) { return; }
    var r = call('POST', 'sync', { key: key, value: parsed });
    if (r.ok && r.data && r.data.keys) applyKeys(r.data.keys, false);
    else if (lastSynced[key] != null) { applying = true; try { nativeSet.call(ls, sk(key), lastSynced[key]); } finally { applying = false; } }
    if (!r.ok || !r.data || r.data.ok !== true) {
      var message = (r.data && r.data.message) || 'The server could not be reached. Your change was not saved.';
      // Product editors own an inline error region; preserve error propagation without a popup.
      if (key !== 'shopProducts') try { window.alert(message); } catch (_) { }
      throw new Error(message);
    }
  };

  proto.removeItem = function (key) {
    key = String(key);
    if (this === ls && isManaged(key)) { if (applying || !ready || !isStored(key)) return nativeRemove.call(this, sk(key)); }
    if (this !== ls || !isStored(key)) return nativeRemove.apply(this, arguments);
    nativeRemove.call(this, sk(key));
    delete lastSynced[key];
    var r = call('POST', 'sync', { key: key, value: null });
    if (r.ok && r.data && r.data.keys) { delete r.data.keys[key]; applyKeys(r.data.keys, false); }
  };

  // ----- session ----------------------------------------------------------------------------------
  function establish(A, user) {
    if (!user) return;
    A.write(A.KEYS.session, { userId: user.id, role: user.role, issuedAt: new Date().toISOString(), customerAuthVersion: user.role === 'Customer' ? 2 : undefined });
    try {
      var safe = JSON.stringify(user);
      A.sessionData.setItem(ROLE_SESSION_KEY[user.role], safe);
      if (user.role !== 'Customer') A.sessionData.setItem('currentUser', safe);
    } catch (_) { }
    window.dispatchEvent(new CustomEvent('eventbox:session-changed'));
  }
  function reconcileSession(A) {
    var local = null;
    try { local = A.current(); } catch (_) { }
    if (!serverUser) {
      if (local && local.role === area.role) A.__ebOriginalLogout();
      return;
    }
    var expired = serverUser.role === 'Customer' && !A.customerLoggedIn();
    if (!local || local.id !== serverUser.id || expired) establish(A, serverUser);
  }
  function result(r, fallback) {
    if (!r.ok || !r.data) return { ok: false, message: (r.status === 429 ? 'Too many attempts. Please wait a minute and try again.' : (r.data && r.data.message) || (r.status === 400 || r.status === 401 ? 'Your session needs refreshing. Reload the page and sign in again.' : fallback)) || 'The server could not be reached. Please try again.' };
    if (r.data.keys) applyKeys(r.data.keys, true);
    return r.data;
  }

  function patchAuth(A) {
    if (!A || A.__ebBridge) return;
    A.__ebBridge = true;
    A.__ebOriginalLogout = A.logout;
    // Revalidate the cookie before restoring a lost tab snapshot. Never restore
    // from the cached user alone: logout/expiry on the server must still win.
    var recoveringSession = false;
    A.restoreServerSession = function () {
      if (recoveringSession) return false;
      recoveringSession = true;
      try {
        if (!hydrate(false) || !serverUser || serverUser.role !== area.role) return false;
        reconcileSession(A);
        return !!A.current();
      } finally { recoveringSession = false; }
    };
    A.seed = function () { };
    // Reuse the authenticated state returned by password sign-in.
    A.acceptServerLogin = function (data) {
      if (!data || !data.user || data.user.role !== area.role) return false;
      serverUser = data.user;
      if (data.keys) applyKeys(data.keys, false);
      else {
        var users;
        try { users = JSON.parse(nativeGet.call(ls, sk(A.KEYS.users)) || '[]'); } catch (_) { users = []; }
        if (!Array.isArray(users)) users = [];
        users = users.filter(function (u) { return u && u.id !== serverUser.id; });
        users.push(serverUser);
        applyKeys({ [A.KEYS.users]: users }, false);
      }
      establish(A, serverUser);
      return !!A.current();
    };
    A.restoreServerSessionAsync = async function () {
      try {
        var response = await fetch(api + 'state?compactMedia=true', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
        if (!response.ok) return false;
        var data = await response.json();
        if (!data.authenticated || !data.user || data.user.role !== area.role) return false;
        managed = []; prefixes = [];
        (data.managed || []).forEach(function (m) { (m.prefix ? prefixes : managed).push(m.key); });
        browserOnly = data.browserOnly || []; browserOnlyPrefixes = data.browserOnlyPrefixes || [];
        serverUser = data.user;
        clearUnsaved(data.keys || {}); removeSharedCopies();
        applyKeys(data.keys, false); ready = true; stale = false;
        establish(A, serverUser);
        return !!A.current();
      } catch (_) { return false; }
    };
    A.login = function (email, password, role) {
      var data = result(call('POST', 'account/login', { email: email, password: password, role: role || area.role }));
      if (!data.ok) return { ok: false, code: data.code, message: data.message };
      serverUser = data.user;
      establish(A, data.user);
      var out = { ok: true, user: data.user };
      if (data.nextPage) out.nextPage = data.nextPage;
      return out;
    };
    A.logout = function () {
      var response = call('POST', 'account/logout', {});
      if (!response.ok) throw new Error('Could not sign out. Check your connection and try again.');
      if (area.role === 'Customer') {
        if (!response.ok) throw new Error('Could not sign out. Check your connection and try again.');
        serverUser = null;
        A.__ebOriginalLogout();
        return; // Navigate away without rehydrating the protected booking page.
      }
      serverUser = null;
      A.__ebOriginalLogout();
      // The caller navigates to sign-in. Do not reload protected state after logout.
    };
    A.registerCustomer = function (data) {
      var d = result(call('POST', 'account/register-customer', data));
      return d.ok ? { ok: true, user: d.user } : { ok: false, message: d.message };
    };
    A.registerEventCoordinator = async function (data) {
      try {
        const root = '/EventCoordinator/api/account';
        const csrf = await fetch(root + '/csrf', { credentials: 'same-origin', cache: 'no-store' });
        if (!csrf.ok) return { ok: false, message: 'Unable to validate the session. Please retry.' };
        const token = document.cookie.split('; ').find(v => v.startsWith('XSRF-TOKEN-EventCoordinator='));
        const response = await fetch(root + '/register-coordinator', { method: 'POST', credentials: 'same-origin', body: data,
          headers: token ? { 'X-XSRF-TOKEN': decodeURIComponent(token.split('=').slice(1).join('=')) } : {} });
        const d = await response.json().catch(() => ({}));
        return response.ok && d.ok ? { ok: true, user: d.user } : { ok: false, message: d.message || 'The PDF or application could not be saved. Please retry.' };
      } catch (_) { return { ok: false, message: 'Connection failed. Your application has not been confirmed. Please retry.' }; }
    };
    A.beginProviderRegistration = function (data) {
      var d = result(call('POST', 'account/register-provider', data));
      if (!d.ok) return { ok: false, message: d.message };
      serverUser = d.user;
      establish(A, d.user);
      return { ok: true, user: d.user };
    };
    A.saveProviderOnboarding = function (data) {
      var d = result(call('POST', 'account/provider-onboarding', data));
      if (!d.ok) return { ok: false, message: d.message };
      serverUser = d.user;
      establish(A, d.user);
      window.dispatchEvent(new CustomEvent('eventbox:data-changed', { detail: A.KEYS.users }));
      return d.message ? { ok: true, user: d.user, alreadySubmitted: true, message: d.message } : { ok: true, user: d.user };
    };
    listen();
    reconcileSession(A);
  }

  function orderReply(r) {
    var d = result(r);
    return d.ok ? { ok: true, order: d.order, alreadySaved: !!d.alreadySaved } : { ok: false, message: d.message };
  }
  window.EloraServerState={accept:function(keys){if(keys)applyKeys(keys,false);},
    async saveBookingOffer(booking) {
      try {
        const response = await fetch(api + 'sync', { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': cookie('XSRF-TOKEN-' + area.role) || '' },
          body: JSON.stringify({ key: 'eb.bookings', value: [booking] }) });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.ok) return { ok: false, message: data?.message || (response.status === 400 || response.status === 401 ? 'Your session needs refreshing. Reload the page and sign in again if prompted.' : 'The offer could not be saved. Please try again.') };
        if (data.keys) applyKeys(data.keys, true);
        return { ok: true };
      } catch (_) { return { ok: false, message: 'Cannot reach the server. Check the connection and try again.' }; }
    }
  };
  function patchTransactions(T) {
    if (!T || T.__ebBridge) return;
    T.__ebBridge = true;
    if(area.role==='Customer')T.addToCart=function(item){var r=call('POST','cart',{action:'add',item:{id:item.id??item.productId,variantId:item.variantId,quantity:item.quantity??1,options:item.options,customization:item.customization}});if(!r.ok||!r.data?.ok)return {ok:false,message:r.data?.message||'Your cart could not be saved.'};window.EloraCommerce?.accept(r.data);if(r.data.keys)applyKeys(r.data.keys,false);return {ok:true,cart:r.data.items,total:r.data.total};};
    T.createOrder = function (input) { return orderReply(call('POST', 'orders', input || {})); };
    T.placeOrder = function (input) { return Promise.resolve(T.createOrder(input)); };
    T.transitionOrder = function (id, status, reason, providerId, trackingNumber) {
      return orderReply(call('POST', 'orders/' + encodeURIComponent(id) + '/transition', { status: status, reason: reason || '', providerId: providerId || null, trackingNumber: trackingNumber == null ? null : String(trackingNumber) }));
    };
    T.transitionFulfillment = function (id, ownerId, status, reason, metadata) {
      var r = T.transitionOrder(id, status, reason, ownerId, metadata && metadata.trackingNumber);
      if (!r.ok) throw new Error(r.message);
      return r.order;
    };
    T.cancelOrder = function (id, reason) { return orderReply(call('POST', 'orders/' + encodeURIComponent(id) + '/cancel', { reason: reason || 'Cancelled by Customer' })); };
  }

  function trap(name, patch) {
    var value = window[name];
    try {
      Object.defineProperty(window, name, {
        configurable: true, enumerable: true,
        get: function () { return value; },
        set: function (v) { value = v; if (v && ready) { try { patch(v); } catch (e) { console.error('Event Box bridge:', e); } } }
      });
    } catch (_) { }
    if (value && ready) patch(value);
  }

  // ----- other tabs --------------------------------------------------------------------------------
  // All areas share one localStorage. When another area's tab loads its own data, this tab ignores those
  // storage events and reloads its own data from the server the next time it becomes visible.
  // Called once per execution of eventbox-core.js (the popup host re-runs the page scripts after
  // document.open(), which removes earlier listeners). It runs before core adds its own storage listener.
  var backgroundHydration = null;
  function hydrateInBackground() {
    if (backgroundHydration || !window.fetch) return backgroundHydration;
    var keys = Object.keys(lastSynced);
    if (!keys.length) return null;
    backgroundHydration = window.fetch(api + 'state?compactMedia=true&requestedKeys=' + encodeURIComponent(keys.join(',')), {
      credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('State refresh failed');
      return response.json();
    }).then(function (data) {
      if (!data || data.role !== area.role) return;
      if (!!data.authenticated !== !!serverUser || (serverUser && (!data.user || data.user.id !== serverUser.id))) {
        window.location.reload();
        return;
      }
      if (data.keys) {
        var changed = {};
        Object.keys(data.keys).forEach(function (key) {
          if (JSON.stringify(data.keys[key]) !== lastSynced[key]) changed[key] = data.keys[key];
        });
        applyKeys(changed, true);
      }
    }).catch(function () { /* Keep the current page usable while offline. */ })
      .then(function () { backgroundHydration = null; });
    return backgroundHydration;
  }
  function listen() {
    window.addEventListener('storage', function (event) {
      if (!event.key) return;
      if (event.key.indexOf('eb@') === 0) {
        // Namespaced data: other areas never concern this tab; this area's changes are re-announced by plain key.
        event.stopImmediatePropagation();
        if (event.key.indexOf(NS) !== 0) return;
        var plain = event.key.slice(NS.length);
        if (plain === OWNER_KEY) { var owner = null; try { owner = nativeGet.call(ls, event.key); } catch (_) { } if (owner !== ownerMarker()) stale = true; return; }
        window.dispatchEvent(new CustomEvent('eventbox:data-changed', { detail: plain }));
        return;
      }
      if (event.key === OWNER_KEY || isManaged(event.key)) event.stopImmediatePropagation();
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && stale) hydrateInBackground(); });
    window.addEventListener('pageshow', function (event) {
      // A page fetched ahead of the click may be a few minutes old, so it takes the newest data as soon as it is shown.
      var visit = performance.getEntriesByType('navigation')[0];
      if (event.persisted || visit && visit.deliveryType === 'navigational-prefetch') hydrateInBackground();
    });
  }

  // ----- live updates ------------------------------------------------------------------------------
  // New notifications and coordinator messages arrive without a reload: every 15 s (visible tab only) the
  // server is asked for just these keys. Only keys whose stored value really changed are applied and
  // announced, so pages re-render only when something new arrived. Nothing is applied while the user is
  // typing, so a half-written message is never lost to a page refresh.
  var LIVE_KEYS = area.role === 'Customer' || area.role === 'EventCoordinator'
    ? ['eb.notifications.v1', 'eb.coordinatorMessages', 'supportMessages', 'customerShopMessages'] : area.role === 'ShopOwner' ? ['eb.notifications.v1', 'supportMessages', 'shopOwnerMessages'] : ['eb.notifications.v1'];
  if (area.role === 'EventCoordinator') LIVE_KEYS.push('reviews');
  var polling = false;
  function typing() {
    var el = document.activeElement;
    return !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|email|url|tel|)$/i.test(el.type || ''))) && String(el.value || '').trim() !== '';
  }
  function poll() {
    if (polling || !serverUser || document.visibilityState !== 'visible' || typing() || !window.fetch) return;
    var owner = null;
    try { owner = ls.getItem(OWNER_KEY); } catch (_) { }
    if (owner !== ownerMarker()) return;
    polling = true;
    window.fetch(api + 'state/refresh?keys=' + encodeURIComponent(LIVE_KEYS.filter(k=>!(area.role==='Customer'&&/customer-orders\.html$/.test(pagePath)&&k==='eb.orders')).join(',')), { credentials: 'same-origin', headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.authenticated || !data.keys || typing()) return;
        var changed = {};
        Object.keys(data.keys).forEach(function (key) {
          var text = JSON.stringify(data.keys[key]), current = null;
          try { current = ls.getItem(key); } catch (_) { }
          if (text !== current) changed[key] = data.keys[key];
        });
        if (Object.keys(changed).length) applyKeys(changed, true);
      })
      .catch(function () { /* offline or server restarting: try again on the next tick */ })
      .then(function () { polling = false; });
  }
  function startLiveUpdates() {
    var inFrame = false;
    try { inFrame = window.top !== window; } catch (_) { inFrame = true; }
    if (inFrame) return;
    window.setInterval(poll, 15000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') poll(); });
  }

  function startBridge() {
    trap('EventBoxAuth', patchAuth);
    trap('EventBoxTransactions', patchTransactions);
    startLiveUpdates();
  }
  var cataloguePage = /customer-(?:services|categories)\.html$/i.test(pagePath);
  var customerLoginPage = /customer-login\.html$/i.test(pagePath);
  var initial = document.getElementById('elora-page-state');
  if (initial) {
    try {
      if (acceptState(JSON.parse(initial.textContent), false)) {
        window.catalogueStateReady = Promise.resolve(true);
        document.documentElement.classList.remove('service-state-pending');
        startBridge();
        return;
      }
    } catch (error) { console.error('Unable to read initial page state.', error); }
  }
  if (area.role === 'Customer' && (cataloguePage || customerLoginPage)) {
    // The server may still be serving an older compiled Razor view. Hide its
    // footer before the body is parsed, even when it lacks the pending class.
    if (cataloguePage) document.documentElement.classList.add('service-state-pending');
    var critical = document.createElement('style');
    critical.textContent = 'html.service-state-pending .footer{display:none!important}html.service-state-pending .products-section{min-height:65vh}';
    document.head.appendChild(critical);
    window.catalogueStateReady = fetch(api + (customerLoginPage ? 'state?loginPage=true' : 'state?compactMedia=true'), {
      credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (!response.ok) throw new Error('Service catalogue unavailable');
      return response.json();
    }).then(function (data) {
      if (!acceptState(data, false)) throw new Error('Invalid catalogue state');
      startBridge();
      return true;
    }).catch(function (error) {
      console.error('Élora: service catalogue could not be loaded.', error);
      return false;
    });
  } else if (hydrate(false)) {
    startBridge();
  }
})(window);
