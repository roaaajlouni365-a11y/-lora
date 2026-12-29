/* Event Box business logic core. Frontend demo only: never use these credentials or storage patterns in production. */
(function (window) {
  "use strict";
  // Authentication screens must always own the browser tab, even if a stale or
  // manually constructed link opens one inside an in-page details dialog.
  try {
    if (window.top !== window && /(?:login|register|forgot-password)\.html$/i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))) {
      window.top.location.replace(window.location.href);
      return;
    }
  } catch (_) {}
  const KEYS = { users: "eb.users.v1", session: "eb.session.v1", audit: "eb.audit.v1", notifications: "eb.notifications.v1" };
  const now = () => new Date().toISOString();
  const id = (prefix) => prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  // Identity is tab-scoped. Business repositories continue to use localStorage.
  // Old browser-wide sessions are deliberately not imported: their intended tab is unknown.
  const legacyIdentityKeys = ['currentUser', 'currentCustomer', 'currentShopOwner', 'currentEventCoordinator', 'currentAdmin'];
  const pendingSessionKeys = ['eb.pendingCustomerAction', 'eb.pendingShopping'];
  const TAB_KEY = 'eb.tab.v2', NAME_MARKER = '\n__eventbox_tab__=';
  // Account sections run in same-origin iframes: they belong to their top-level
  // tab and share its sessionStorage, rather than being separate browser tabs.
  const tabWindow = (() => {
    try { if (window.top && window.top !== window) { void window.top.document; return window.top; } } catch (_) {}
    return window;
  })();
  let tabId = null;
  function tabStorage() { try { return window.sessionStorage; } catch (_) { return null; } }
  function clearTabIdentity() {
    const storage = tabStorage();
    if (!storage) return;
    [KEYS.session, ...legacyIdentityKeys].forEach(key => storage.removeItem(key));
  }
  function initializeTab() {
    try {
      const storage = tabStorage();
      if (!storage) return;
      const saved = storage.getItem(TAB_KEY), name = String(tabWindow.name || ''), inherited = !!tabWindow.opener;
      // Detach only the initial opener so later navigation in this same tab is retained.
      if (inherited) tabWindow.opener = null;
      if (!inherited && saved && name.endsWith(NAME_MARKER + saved)) { tabId = saved; return; }
      // A new window may inherit sessionStorage, but not this tab's window-name binding.
      clearTabIdentity();
      pendingSessionKeys.forEach(key => storage.removeItem(key));
      tabId = id('tab');
      storage.setItem(TAB_KEY, tabId);
      tabWindow.name = name.split(NAME_MARKER)[0] + NAME_MARKER + tabId;
    } catch (_) { tabId = null; }
  }
  initializeTab();
  const sessionData = {
    getItem(key) {
      if (!legacyIdentityKeys.includes(key)) return null;
      const user = current();
      const role = key === 'currentCustomer' ? 'Customer' : key === 'currentShopOwner' ? 'ShopOwner' : key === 'currentEventCoordinator' ? 'EventCoordinator' : key === 'currentAdmin' ? 'Admin' : null;
      if (!user || user.deletedAt || user.accountAccessStatus !== 'Active' || (role && user.role !== role) || (user.role === 'Customer' && !customerLoggedIn())) return null;
      const storage = tabStorage();
      if (!storage) return null;
      let saved;
      try { saved = JSON.parse(storage.getItem(key)); } catch (_) {}
      // Preserve same-account display edits, but canonical identity/access fields always win.
      const safe = saved && saved.id === user.id && saved.role === user.role ? {...saved, ...user} : {...user};
      for (const field of ['id','role','accountAccessStatus','accountApprovalStatus','deletedAt','providerId']) safe[field] = user[field];
      delete safe.password;
      return JSON.stringify(safe);
    },
    setItem(key, value) {
      if (!legacyIdentityKeys.includes(key)) throw new Error('Not a session identity key.');
      const user = current(), saved = JSON.parse(value);
      if (!user || saved?.id !== user.id || saved.role !== user.role) throw new Error('The active account changed. Reload before saving.');
      const safe = {...saved}; delete safe.password;
      const storage = tabStorage(); if (!storage) throw new Error('Tab session storage is unavailable.');
      storage.setItem(key, JSON.stringify(safe));
    },
    removeItem(key) { if (legacyIdentityKeys.includes(key)) logout(); }
  };
  function storageFor(key) {
    if (legacyIdentityKeys.includes(key)) return sessionData;
    return key === KEYS.session || pendingSessionKeys.includes(key) ? tabStorage() : localStorage;
  }
  function read(key, fallback) { try { const value = JSON.parse(storageFor(key).getItem(key)); return value == null ? fallback : value; } catch (_) { return fallback; } }
  function write(key, value) { try {
    if (key === KEYS.session) {
      if (!tabId) throw new Error('Tab session storage is unavailable.');
      value = {...value, sessionVersion:2, tabId};
    }
    storageFor(key).setItem(key, JSON.stringify(value));
    // Only the latest task waits for sign-in; an abandoned earlier one must not take its place.
    if (pendingSessionKeys.includes(key)) pendingSessionKeys.filter(other => other !== key).forEach(other => tabStorage().removeItem(other));
    return true;
  } catch (error) { if(key === "shopProducts") throw error; alert("Unable to save this change. Your browser storage may be full or unavailable."); return false; } }
  function normalize(user) { return Object.assign({ accountApprovalStatus: "Approved", accountAccessStatus: "Active", subscriptionStatus: "NotRequired", passwordOnboardingStatus: "Complete", deletedAt: null }, user); }
  function users() { const value=read(KEYS.users,[]); return Array.isArray(value)?value:[]; }
  function saveUsers(value) { try{const raw=localStorage.getItem(KEYS.users);if(raw!==null&&!Array.isArray(JSON.parse(raw)))return false;}catch(_){alert('Saved account data needs review. No account was overwritten.');return false;}return write(KEYS.users,value); }
  function seed() { /* No browser-created demo accounts. */ }
  let cachedAccountList, cachedAccountId, cachedAccount;
  function current() {
    const s = read(KEYS.session, null);
    if (!tabId || !s || s.sessionVersion !== 2 || s.tabId !== tabId || !s.userId) return null;
    try {
      const raw = storageFor(KEYS.users).getItem(KEYS.users);
      if (raw !== cachedAccountList || s.userId !== cachedAccountId) {
        const list = JSON.parse(raw);
        const matches = Array.isArray(list) ? list.filter(u => u && u.id === s.userId) : [];
        cachedAccount = matches.length === 1 ? matches[0] : null;
        cachedAccountId = s.userId;
        cachedAccountList = raw;
      }
      return cachedAccount?.role === s.role ? structuredClone(cachedAccount) : null;
    } catch (_) { return null; }
  }
  function customerLoggedIn() {
    const session=read(KEYS.session,null), user=current();
    return !!(session && session.customerAuthVersion===2 && session.role==='Customer' &&
      Number.isFinite(Date.parse(session.issuedAt)) && Date.parse(session.issuedAt)<=Date.now() &&
      Date.now()-Date.parse(session.issuedAt)<24*60*60*1000 && user &&
      user.role==='Customer' && user.accountAccessStatus==='Active' && !user.deletedAt);
  }
  function requireCustomer(returnUrl) { if(customerLoggedIn()) return true; if(window.EventBoxAuth?.restoreServerSession?.() && customerLoggedIn()) return true; write("eb.pendingCustomerAction", {returnUrl:returnUrl || ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) + location.search, createdAt:now()}); location.href="customer-login.html"; return false; }
  function wishlistKey(customerId) { return "eb.wishlist." + customerId; }
  function getWishlist(customerId) { return read(wishlistKey(customerId), []); }
  function saveWishlist(customerId, items) { return write(wishlistKey(customerId), items); }
  function clearLegacySessions() { const storage=tabStorage(); if(storage)legacyIdentityKeys.forEach(k => storage.removeItem(k)); }
  function startSession(user) {
    if (!write(KEYS.session,{userId:user.id,role:user.role,issuedAt:now(),customerAuthVersion:user.role==='Customer'?2:undefined})) return false;
    try {
      clearLegacySessions();
      const safe={...user};delete safe.password;
      sessionData.setItem(user.role==='Customer'?'currentCustomer':user.role==='Admin'?'currentAdmin':user.role==='EventCoordinator'?'currentEventCoordinator':'currentShopOwner',JSON.stringify(safe));
      if(user.role!=='Customer')sessionData.setItem('currentUser',JSON.stringify(safe));
      window.dispatchEvent(new CustomEvent('eventbox:session-changed'));
      return true;
    } catch (_) { logout(); return false; }
  }
  function login(email, password, role) {
    if(role==='ShopOwner')return loginOwner(email,password);
    seed();const address=String(email).trim().toLowerCase();let list=users(),matches=list.filter(u=>u&&String(u.email||'').trim().toLowerCase()===address&&!u.deletedAt&&u.accountAccessStatus!=='Deleted');
    if(!matches.length&&role==='Customer'){
      let legacy;try{const raw=localStorage.getItem('customers');legacy=raw===null?[]:JSON.parse(raw);}catch(_){return{ok:false,message:'Historical account data needs review. No account was changed.'};}if(!Array.isArray(legacy))return{ok:false,message:'Historical account data needs review.'};const candidates=legacy.filter(c=>c&&String(c.email||'').toLowerCase()===address&&!c.deletedAt&&c.status!=='Deleted');
      if(candidates.length===1){const previous=candidates[0],status=previous.accountAccessStatus||previous.status||'Active';if(previous.id==null||legacy.filter(c=>String(c?.id)===String(previous.id)).length!==1||list.some(u=>String(u.id)===String(previous.id))||previous.role&&previous.role!=='Customer'||!['Active','Suspended','Deleted'].includes(status))return{ok:false,message:'Historical account identity needs review; no association was guessed.'};if(previous.password===password&&password){const migrated=normalize({...previous,role:'Customer',accountAccessStatus:status});if(!saveUsers(list.concat(migrated)))return{ok:false,message:'The verified demo account could not be imported.'};list=users();matches=list.filter(u=>u.id===migrated.id);}}
    }
    if(matches.length>1)return{ok:false,message:'Account identity is ambiguous. Request Admin review.'};
    const user=matches.length===1&&matches[0].password===password&&(!role||matches[0].role===role)?matches[0]:null;
    if (!user) return { ok: false, message: role === "Admin" ? "Invalid Admin credentials. Use admin@eventbox.demo and Admin123! for the fictional demo account." : "Invalid demo credentials or account role." };
    if (user.deletedAt || user.accountAccessStatus === "Deleted") return { ok: false, message: "This account has been deleted." };
    if (user.accountAccessStatus === "Suspended") return { ok: false, message: "This account is suspended. Contact Élora support." };
    if (user.role === "ShopOwner" && user.accountApprovalStatus !== "Approved") return { ok: false, message: user.accountApprovalStatus === "Rejected" ? "This provider application was rejected." : "This provider account is awaiting admin approval." };
    if(!startSession(user))return {ok:false,message:"The tab login session could not be saved. Please try again."};
    write(KEYS.audit, read(KEYS.audit, []).concat({ id: id("audit"), type: "LOGIN", actorId: user.id, timestamp: now() }));
    return { ok: true, user: normalize(user) };
  }
  // Existing canonical account verification only: no seeding, repairs, role coercion or password resets.
  function loginOwner(email,password){
    let records;try{records=JSON.parse(localStorage.getItem(KEYS.users)||'[]');}catch(_){return {ok:false,code:'STORAGE_INVALID',message:'Saved account data cannot be read. No account was changed. Request a reviewed data repair.'};}
    if(!Array.isArray(records))return {ok:false,code:'STORAGE_INVALID',message:'Saved account data needs review. No account was changed.'};
    const address=String(email||'').trim().toLowerCase();
    const matches=records.filter(user=>user&&String(user.email||'').trim().toLowerCase()===address&&!user.deletedAt&&user.accountAccessStatus!=='Deleted');
    if(matches.length!==1)return {ok:false,code:matches.length?'AMBIGUOUS_ACCOUNT':'INVALID_CREDENTIALS',message:matches.length?'Multiple saved records use this email. Admin identity review is required; no record was changed.':'Invalid demo credentials. The account must exist in this browser origin.'};
    const user=matches[0];
    if(typeof password!=='string'||!password||user.password!==password)return {ok:false,code:'INVALID_CREDENTIALS',message:'Invalid demo credentials. Existing passwords have not been reset by this update.'};
    if(user.role!=='ShopOwner')return {ok:false,code:'ROLE_MISMATCH',message:'The saved account is not a Shop Owner account. Admin identity review is required; its role has not been changed.'};
    if(records.filter(record=>record&&String(record.id)===String(user.id)).length!==1||!user.id)return {ok:false,code:'AMBIGUOUS_ACCOUNT',message:'Saved account identity is ambiguous. No account was changed.'};
    if(user.accountAccessStatus!=='Active')return {ok:false,code:'ACCESS_BLOCKED',message:user.accountAccessStatus==='Suspended'?'This account is suspended. Contact Élora support.':'This account is not active. Contact Élora support.'};
    if(user.accountApprovalStatus==='Rejected')return {ok:false,code:'REJECTED',message:'This provider application was rejected.'+(user.rejectionReason?' '+user.rejectionReason:'')};
    if(!['Approved','Pending','PendingAdminApproval'].includes(user.accountApprovalStatus))return {ok:false,code:'APPROVAL_REVIEW',message:'The saved approval state needs Admin review. No approval was changed.'};
    const nextPage=user.accountApprovalStatus!=='Approved'?(user.applicationStage==='BusinessOnboarding'?'shopowner-onboarding.html':'shopowner-pending-approval.html'):user.passwordOnboardingStatus!=='Complete'?'shopowner-onboarding.html':!subscriptionValid(user)?'shopowner-subscription.html':'shopowner-dashboard.html';
    if(!startSession(user))return {ok:false,code:'STORAGE_UNAVAILABLE',message:'The tab login session could not be saved.'};
    const safe={...user};delete safe.password;
    write(KEYS.audit,read(KEYS.audit,[]).concat({id:id('audit'),type:'LOGIN',actorId:user.id,timestamp:now()}));
    return {ok:true,user:safe,nextPage};
  }
  function logout() { clearTabIdentity(); window.dispatchEvent(new CustomEvent('eventbox:session-changed')); if(tabWindow!==window)tabWindow.dispatchEvent(new tabWindow.CustomEvent('eventbox:session-changed')); }
  window.EventBoxCustomerSignOut = function () {
    try {
      window.EventBoxAuth.logout();
      tabWindow.location.replace(new URL('/Customer/customer.html/customer-home.html', window.location.origin).href);
    } catch (error) { window.alert(error.message || 'Could not sign out. Please try again.'); }
  };
  function requireRole(role) {
    let user = current();
    if (!user || (role === 'Customer' && !customerLoggedIn())) {
      window.EventBoxAuth?.restoreServerSession?.();
      user = current();
    }
    const loginPage = role === "Admin" ? "admin-login.html" : role === "ShopOwner" ? "shopowner-login.html" : role === "EventCoordinator" ? "coordinator-login.html" : "customer-login.html";
    const homePage = account => account.role === "Admin" ? "../../Admin/admin.html/admin-dashboard.html" : account.role === "ShopOwner" ? "../../shopOwner/shopowner.html/shopowner-dashboard.html" : account.role === "EventCoordinator" ? "../../EventCoordinator/coordinator.html/coordinator-dashboard.html" : "../../Customer/customer.html/customer-home.html";
    if (!user) { window.location.href = loginPage; return null; }
    if (user.role !== role) { window.location.href = homePage(user); return null; }
    // Approved shops offering services use their own service management pages.
    // Event appointments and coordinator calendars remain outside the shop area.
    // Popup pages run inside a shared host, so check their requested target too.
    let requestedPath = ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname), popupTarget = new URLSearchParams(location.search).get("ebTarget");
    if (popupTarget) { try { const target = new URL(popupTarget, location.href); if (target.origin === location.origin) requestedPath = target.pathname; } catch (_) {} }
    const shopServicePage = /\/shopowner\.html\/shopowner-(?:services|service-packages|service-details|add-service)\.html$/i.test(requestedPath);
    const shopAppointmentPage = /\/shopowner\.html\/shopowner-(?:bookings|booking-details|calendar|availability)\.html$/i.test(requestedPath);
    const shopOffersServices = user.accountApprovalStatus === 'Approved' && Array.isArray(user.offerings) && user.offerings.includes('Services');
    if (role === "ShopOwner" && (shopAppointmentPage || (shopServicePage && !shopOffersServices))) {
      window.location.replace(popupTarget ? "../../shopOwner/shopowner.html/shopowner-dashboard.html" : "shopowner-dashboard.html");
      return null;
    }
    if (user.accountAccessStatus !== "Active" || user.deletedAt) { logout(); alert("Your account is no longer active."); window.location.href=loginPage; return null; }
    if (role === 'Customer' && !customerLoggedIn()) { logout(); window.location.href='customer-login.html'; return null; }
    if (role === "ShopOwner" && user.accountApprovalStatus !== "Approved" && !/shopowner-(onboarding|pending-approval)\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))) { window.location.href = "shopowner-pending-approval.html"; return null; }
    if (role === "EventCoordinator" && user.accountApprovalStatus !== "Approved" && !/coordinator-pending-approval\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))) { window.location.href = "coordinator-pending-approval.html"; return null; }
    if(role==='ShopOwner'&&user.subscriptionId&&!/shopowner-(subscription|payment|payment-history|profile|settings|notifications|onboarding|pending-approval)\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))&&!subscriptionValid(user)){location.href='shopowner-subscription.html';return null;}
    return user;
  }
  function registerCustomer(data) { seed(); const list = users(); const email = String(data.email || "").trim().toLowerCase(); if (!email || !data.password || !data.name) return { ok:false, message:"Name, email and password are required." }; if (list.some(u => String(u.email).toLowerCase() === email && !u.deletedAt)) return { ok:false, message:"An active account already uses this email." }; const user = normalize(Object.assign({}, data, { id:id("usr"), email, role:"Customer", accountApprovalStatus:"Approved", accountAccessStatus:"Active", subscriptionStatus:"NotRequired", passwordOnboardingStatus:"Complete" })); list.push(user); if(!saveUsers(list))return {ok:false,message:"The account could not be saved. Existing records were preserved."}; return { ok:true, user }; }
  function registerEventCoordinator(data) {
    seed(); const list=users(),email=String(data.email||'').trim().toLowerCase(),name=String(data.name||'').trim(),businessName=String(data.businessName||'').trim(),phone=String(data.phone||'').trim(),city=String(data.city||'').trim(),description=String(data.description||'').trim();
    if(!name||!businessName||!phone||!city||description.length<30||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof data.password!=='string'||data.password.length<8)return{ok:false,message:'Complete all required fields, write at least 30 characters about your services, and use a valid email and password of 8 or more characters.'};
    if(list.some(u=>String(u.email||'').trim().toLowerCase()===email&&!u.deletedAt&&u.accountAccessStatus!=='Deleted'))return{ok:false,message:'An active account already uses this email.'};
    let userId,providerId;do{userId=id('usr');}while(list.some(u=>u&&u.id===userId));do{providerId=id('coord');}while(list.some(u=>u&&u.providerId===providerId));
    const user=normalize({...data,id:userId,role:'EventCoordinator',name,businessName,phone,city,description,email,providerId,category:'Event Planning',accountApprovalStatus:'Pending',accountAccessStatus:'Active',subscriptionStatus:'NotRequired',passwordOnboardingStatus:'Complete',createdAt:now(),applicationHistory:[{type:'Submitted',timestamp:now(),actorId:userId}]});
    list.push(user);if(!saveUsers(list))return{ok:false,message:'The coordinator application could not be saved. Existing accounts were preserved.'};
    notifyOnceForCoordinator(user);return{ok:true,user};
  }
  function notifyOnceForCoordinator(user){users().filter(u=>u?.role==='Admin'&&u.accountAccessStatus==='Active'&&!u.deletedAt).forEach(admin=>notify(admin.id,'Admin','COORDINATOR_APPLICATION','New coordinator application',user.businessName,user.id));}
  function updateUser(idValue, patch) { const list = users(); const i = list.findIndex(u => u.id === idValue); if (i < 0) return false; list[i] = Object.assign({}, list[i], patch); return saveUsers(list); }
  function notifications(recipientId) { return read(KEYS.notifications, []).filter(n => String(n.recipientId) === String(recipientId) && !n.dismissed); }
  function unreadCount(recipientId) { return notifications(recipientId).filter(n => !n.read).length; }
  function markNotificationRead(notificationId) { const list=read(KEYS.notifications, []), item=list.find(n => n.id===notificationId); if(!item)return false; item.read=true; return write(KEYS.notifications,list); }
  function notify(recipientId, role, type, title, message, relatedEntityId) { const list=read(KEYS.notifications, []); list.push({ id:id("ntf"), recipientId, recipientRole:role, type, title, message, relatedEntityId:relatedEntityId || null, timestamp:now(), read:false }); return write(KEYS.notifications,list); }
  function applicationAccounts() {
    const list=JSON.parse(localStorage.getItem(KEYS.users)||'[]');
    if(!Array.isArray(list))throw Error('Saved account data needs review. Nothing was changed.');
    return list;
  }
  function notifyOnce(recipientId,role,type,title,message,relatedEntityId,eventId) {
    try{
      const list=JSON.parse(localStorage.getItem(KEYS.notifications)||'[]');
      if(!Array.isArray(list))return false;
      const notificationId='app_event_'+eventId+'_'+recipientId;
      if(list.some(n=>n&&n.id===notificationId))return true;
      list.push({id:notificationId,recipientId,recipientRole:role,type,title,message,relatedEntityId:relatedEntityId||null,timestamp:now(),read:false});
      localStorage.setItem(KEYS.notifications,JSON.stringify(list));return true;
    }catch(_){return false;}
  }
  function createProviderApplication(data,options={}) {
    let list;try{list=applicationAccounts();}catch(_){return {ok:false,message:'Saved account data cannot be read. No application was created.'};}
    const email=String(data.email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!String(data.shopName||'').trim()||!String(data.ownerName||'').trim())return {ok:false,message:'Valid email, shop and owner details are required.'};
    if(list.some(u=>u&&String(u.email||'').trim().toLowerCase()===email&&!u.deletedAt&&u.accountAccessStatus!=='Deleted'))return {ok:false,message:'An active account already uses this email.'};
    let userId,providerId,applicationId;
    do{userId=id('usr');}while(list.some(u=>u&&u.id===userId));
    do{providerId=id('provider');}while(list.some(u=>u&&u.providerId===providerId));
    do{applicationId=id('app');}while(list.some(u=>u&&u.providerApplicationId===applicationId));
    const createdAt=now();
    const user=normalize({...data,id:userId,email,role:'ShopOwner',name:data.ownerName,businessName:data.shopName,password:data.password||id('invite'),accountApprovalStatus:'Pending',accountAccessStatus:'Active',subscriptionStatus:'Pending',passwordOnboardingStatus:options.selfRegistration?'Complete':'Required',providerApplicationId:applicationId,providerId,applicationStage:'BusinessOnboarding',createdAt,applicationHistory:[{id:id('application_event'),type:'Registered',timestamp:createdAt,actorId:userId,applicationId}]});
    list.push(user);if(!saveUsers(list))return {ok:false,message:'Application could not be saved.'};
    return {ok:true,user};
  }
  function setProviderApproval(userId,approved,reason) {
    const reviews=window.EventBoxAdminProviders;if(!reviews)return false;
    try{const matches=reviews.list().filter(record=>record.identityVerified&&String(record.canonicalUserId)===String(userId));if(matches.length!==1)return false;reviews.decide(matches[0].id,approved?'Approved':'Rejected',reason||'');return true;}catch(_){return false;}
  }
  function setAccountAccess(userId,status) { const u=users().find(x=>x.id===userId); if(!u)return false; updateUser(userId,{accountAccessStatus:status,deletedAt:status==="Deleted"?now():u.deletedAt}); return true; }
  function cartKey(customerId) { return "eb.cart." + customerId; }
  function getCart(customerId) { const user=current();if(!customerLoggedIn()||String(user?.id)!==String(customerId))return [];const value=read(cartKey(customerId),[]);return Array.isArray(value)?value:[]; }
  function saveCart(customerId, items) { const user=current();if(!customerLoggedIn()||String(user?.id)!==String(customerId)||!Array.isArray(items))return false;if(items.some(item=>!Number.isSafeInteger(Number(item.quantity))||Number(item.quantity)<1)){alert('Cart quantities must be positive whole numbers.');return false;}const ok=write(cartKey(customerId),items);if(ok){window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:cartKey(customerId)}));window.EventBoxAuth.broadcast?.(cartKey(customerId));}return ok; }
  function createOrder(input) { return window.EventBoxTransactions?.createOrder(input)||{ok:false,message:'The order data module is unavailable. Reload before checkout.'}; }
  function transitionOrder(orderId,nextStatus,actor,reason,providerId){return window.EventBoxTransactions?.transitionOrder(orderId,nextStatus,reason||'',providerId)||{ok:false,message:'The order data module is unavailable.'};}
  function subscriptionValid(user){if(!user||user.role!=='ShopOwner')return true;if(user.subscriptionStatus!=='Active')return false;const expires=Date.parse(user.subscriptionExpiresAt);if(!Number.isFinite(expires))return false;if(expires<=Date.now()){updateUser(user.id,{subscriptionStatus:'Expired'});return false;}return true;}
  function plans() { const value=read("eb.subscriptionPlans",null); return Array.isArray(value)?value:[]; /* plans come from the database */ }
  function paySubscription(ownerId,planId,method,outcome,requestId){return window.EventBoxTransactions?.paySubscription(ownerId,planId,method,outcome,requestId)||{ok:false,message:'The demo payment module is unavailable.'};}
  function renewSubscription(ownerId,planId,method) { return paySubscription(ownerId,planId,method,"success"); }
  function createBooking(data){return window.EventBoxTransactions?.createBooking(data)||{ok:false,message:'The booking module is unavailable. Reload this page.'};}
  function updateBooking(bookingId,nextStatus,actor,reason){return window.EventBoxTransactions?.updateBooking(bookingId,nextStatus,reason)||{ok:false,message:'The booking module is unavailable.'};}
  function cancelOrder(orderId,actor){return window.EventBoxTransactions?.cancelOrder(orderId)||{ok:false,message:'The order data module is unavailable.'};}
  function beginProviderRegistration(data) {
    if(!data.password || data.password.length<8)return {ok:false,message:'Use a fictional demo password of at least eight characters.'};
    const result=createProviderApplication(data,{selfRegistration:true});
    if(!result.ok)return result;
    if(!users().some(user=>user.id===result.user.id))return {ok:false,message:'Application could not be saved.'};
    const account=users().find(user=>user.id===result.user.id);
    if(!startSession(account))return {ok:false,message:'Application saved, but the tab session could not be started.'};
    const safe={...account};delete safe.password;
    return {ok:true,user:safe};
  }
  function saveProviderOnboarding(data) {
    let list;try{list=applicationAccounts();}catch(_){return {ok:false,message:'Saved account data cannot be read. Nothing was changed.'};}
    const session=read(KEYS.session,null),matches=list.filter(u=>u&&u.id===session?.userId),owner=matches[0];
    if(matches.length!==1||!owner||owner.role!=='ShopOwner'||owner.accountAccessStatus!=='Active'||owner.deletedAt||session?.role!=='ShopOwner')return {ok:false,message:'An active, verified Shop Owner application session is required.'};
    if(!owner.providerApplicationId||!owner.providerId||list.filter(u=>u&&u.providerApplicationId===owner.providerApplicationId).length!==1||list.filter(u=>u&&u.providerId===owner.providerId).length!==1)return {ok:false,message:'The application identity is missing or ambiguous. Request manual review; no ownership was assigned.'};
    const safeUser=user=>{const safe={...user};delete safe.password;return safe;};
    if(owner.onboardingCompleted===true)return {ok:true,user:safeUser(owner),alreadySubmitted:true,message:'This application is already submitted. Its business information and decisions were not overwritten.'};
    if(owner.accountApprovalStatus!=='Pending')return {ok:false,message:'This application has already been reviewed. No review decision was overwritten.'};
    const fields=['businessName','shopName','category','businessCategory','city','location','businessPhone','phone','businessEmail','description','bio','registrationNumber','yearsInBusiness','website','instagram','offerings'];
    const patch={};fields.forEach(field=>{if(Object.prototype.hasOwnProperty.call(data,field))patch[field]=data[field]});
    const proposed={...owner,...patch};
    if(String(proposed.businessName||'').trim().length<2||!String(proposed.businessCategory||proposed.category||'').trim()||String(proposed.city||'').trim().length<2||String(proposed.businessPhone||proposed.phone||'').replace(/\D/g,'').length<7||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(proposed.businessEmail||proposed.email||'')||String(proposed.description||'').trim().length<20||!Array.isArray(proposed.offerings)||!proposed.offerings.length)return {ok:false,message:'Complete the business name, category, city, phone, email, description (20 characters) and at least one offering.'};
    if(owner.applicationHistory!=null&&!Array.isArray(owner.applicationHistory))return {ok:false,message:'Existing application history needs review. Nothing was overwritten.'};
    const submittedAt=now(),entry={id:id('application_event'),type:'Submitted',timestamp:submittedAt,actorId:owner.id,applicationId:owner.providerApplicationId};
    const saved={...proposed,onboardingCompleted:true,onboardingCompletedAt:submittedAt,applicationSubmittedAt:submittedAt,applicationStage:'PendingApproval',applicationHistory:[...(owner.applicationHistory||[]),entry]};
    list[list.indexOf(owner)]=saved;if(!saveUsers(list))return {ok:false,message:'Business details could not be saved.'};
    let confirmed;try{confirmed=applicationAccounts().find(u=>u&&u.id===owner.id);}catch(_){}
    if(!confirmed||confirmed.providerApplicationId!==owner.providerApplicationId||confirmed.applicationSubmittedAt!==submittedAt)return {ok:false,message:'Application persistence could not be verified. Check its status before retrying.'};
    const safe=safeUser(confirmed),warnings=[];
    try{sessionData.setItem('currentShopOwner',JSON.stringify(safe));sessionData.setItem('currentUser',JSON.stringify(safe));}catch(_){warnings.push('Application saved; the legacy account display could not refresh.');}
    list.filter(u=>u&&u.role==='Admin'&&u.accountAccessStatus==='Active'&&!u.deletedAt).forEach(admin=>{if(!notifyOnce(admin.id,'Admin','PROVIDER_APPLICATION','New Shop Owner application',confirmed.businessName,confirmed.providerApplicationId,entry.id))warnings.push('Application saved; an Admin in-app notification could not be saved.');});
    window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:KEYS.users}));window.EventBoxAuth?.broadcast?.(KEYS.users);
    return {ok:true,user:safe,warning:warnings.join(' ')};
  }
  window.EventBoxAuth = { KEYS, sessionData, storageFor, beginProviderRegistration, saveProviderOnboarding, seed, users, current, login, logout, requireRole, registerCustomer, registerEventCoordinator, customerLoggedIn, requireCustomer, wishlistKey, getWishlist, saveWishlist, createProviderApplication, setProviderApproval, setAccountAccess, subscriptionValid, cartKey, getCart, saveCart, createOrder, transitionOrder, plans, paySubscription, renewSubscription, createBooking, updateBooking, updateUser, notifications, unreadCount, markNotificationRead, notify, notifyOnce, read, write, id, now };
  function runCustomerReminders(){
    const user=current();if(!user||user.role!=='Customer'||!customerLoggedIn()||user.accountAccessStatus!=='Active'||user.deletedAt)return;
    let reminders;try{reminders=JSON.parse(localStorage.getItem('customerReminders')||'[]');}catch(_){return;}if(!Array.isArray(reminders))return;
    const today=new Date(),todayUtc=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
    for(const reminder of reminders){
      if(!reminder||String(reminder.customerId)!==String(user.id)||reminder.status!=='Active'||!/^\d{4}-\d{2}-\d{2}$/.test(String(reminder.date||'')))continue;
      const source=new Date(reminder.date+'T00:00:00');if(Number.isNaN(source.getTime())||source.getFullYear()!==Number(reminder.date.slice(0,4))||source.getMonth()+1!==Number(reminder.date.slice(5,7))||source.getDate()!==Number(reminder.date.slice(8,10)))continue;
      let year=today.getFullYear(),month=source.getMonth(),day=source.getDate();if(reminder.repeatYearly!==false){day=Math.min(source.getDate(),new Date(year,month+1,0).getDate());if(month<today.getMonth()||month===today.getMonth()&&day<today.getDate()){year++;day=Math.min(source.getDate(),new Date(year,month+1,0).getDate());}}
      else year=source.getFullYear();
      const occurrence=new Date(year,month,day),days=Math.round((Date.UTC(year,month,day)-todayUtc)/86400000);if(days<0)continue;
      const intervals=Array.isArray(reminder.reminderDays)?reminder.reminderDays.map(Number).filter(n=>[30,14,7,1].includes(n)).sort((a,b)=>a-b):[];const interval=intervals.find(n=>n>=days);if(!interval)continue;
      const dueYear=occurrence.getFullYear(),occasion=String(reminder.occasion||'occasion'),recipient=String(reminder.recipientName||'');const when=days===0?'today':days===1?'tomorrow':`in ${days} days`;
      notifyOnce(user.id,'Customer','REMINDER','Upcoming occasion',`${occasion}${recipient?' for '+recipient:''} is ${when}. Review your reminder and prepare a gift.`,reminder.id,`annual_reminder_${encodeURIComponent(String(reminder.id))}_${dueYear}_${interval}`);window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:KEYS.notifications}));
    }
  }
  runCustomerReminders();window.addEventListener('pageshow',runCustomerReminders);window.addEventListener('focus',runCustomerReminders);window.addEventListener('eventbox:data-changed',event=>{if(event.detail==='customerReminders')runCustomerReminders();});
  function protectedPageRole() {
    const popupRole=new URLSearchParams(location.search).get('ebRole');if(['Admin','Customer','ShopOwner','EventCoordinator'].includes(popupRole))return popupRole;
    const path=((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase();
    if (/(?:login|register|forgot-password)\.html$/.test(path)) return null;
    if (path.includes('/admin.html/')) return 'Admin';
    if (path.includes('/shopowner.html/')) return 'ShopOwner';
    if (path.includes('/coordinator.html/')) return 'EventCoordinator';
    if (path.includes('/customer.html/') && /customer-(?:account|profile|orders?|order-details|order-tracking|order-confirmation|bookings?|booking-details|checkout|wishlist|notifications|reminders|recipients?|recipient-details|payment-methods|settings|subscription|reviews|coordinator-messages)\.html$/.test(path)) return 'Customer';
    return null;
  }
  function recheckAccess() { const role=protectedPageRole(); return !role || !!requireRole(role); }
  // Recheck shared account decisions without importing another tab's session.
  window.addEventListener('storage', event => {
    if (event.storageArea && event.storageArea !== localStorage) return;
    if (event.key === KEYS.users || event.key === null) recheckAccess();
    if (event.key === KEYS.session || legacyIdentityKeys.includes(event.key)) return;
    window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:event.key}));
  });
  window.addEventListener('eventbox:data-changed', event => { if (event.detail === KEYS.users) recheckAccess(); });
  window.addEventListener('focus',recheckAccess);
  window.addEventListener('pageshow',recheckAccess);
  // Capturing prevents old logout handlers from removing a different session snapshot.
  document.addEventListener('click', event => {
    const button=event.target.closest?.('#logoutBtn, .logout-btn, .dropdown-logout');
    if (!button) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/')) { window.EventBoxCustomerSignOut(); return; }
    // Use the public logout: on server pages it also ends the server session (the bridge patches it).
    (window.EventBoxAuth && typeof window.EventBoxAuth.logout === 'function' ? window.EventBoxAuth.logout : logout)();
    const path=((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase();
    tabWindow.location.href=path.includes('/admin.html/')?'admin-login.html':path.includes('/shopowner.html/')?'shopowner-login.html':path.includes('/coordinator.html/')?'coordinator-login.html':'customer-home.html';
  },true);
  for (const type of ['click','submit']) document.addEventListener(type,event=>{
    if (!recheckAccess()) { event.preventDefault();event.stopImmediatePropagation(); }
  },true);
  // Normal opener copies are rejected synchronously by the window-name binding above.
  // Some browsers duplicate both window.name and sessionStorage: resolve those clones
  // without sending any account identity or credentials between tabs.
  function initializeSessionChannel() {
    if (tabWindow !== window || !('BroadcastChannel' in window)) return;
    const channel=new window.BroadcastChannel('eventbox-session-tabs-v2'), instanceId=id('document');
    channel.onmessage=event=>{
      const message=event.data;
      if (!message || message.tabId!==tabId || message.instanceId===instanceId) return;
      if (message.type==='probe') channel.postMessage({type:'claimed',tabId,instanceId,to:message.instanceId});
      if (message.type==='claimed' && message.to===instanceId) {
        try {
          clearTabIdentity(); tabStorage().removeItem(TAB_KEY);initializeTab();
          window.dispatchEvent(new CustomEvent('eventbox:session-changed'));
          recheckAccess();
        } catch (_) { tabId=null; }
      }
    };
    channel.postMessage({type:'probe',tabId,instanceId});
    // Closing on pagehide avoids treating same-tab navigation/BFCache as a second tab.
    window.addEventListener('pagehide',()=>channel.close(),{once:true});
  }
  initializeSessionChannel();
  window.addEventListener('pageshow',event=>{if(event.persisted)initializeSessionChannel();});
  if ('BroadcastChannel' in window) {
    const channel = new window.BroadcastChannel('eventbox');
    channel.onmessage = event => {
      if (event.data?.type === 'data-changed' && event.data.key !== KEYS.session && !legacyIdentityKeys.includes(event.data.key)) window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:event.data.key}));
    };
    window.EventBoxAuth.broadcast = key => {
      if (key !== KEYS.session && !legacyIdentityKeys.includes(key)) channel.postMessage({type:'data-changed',key});
    };
  }
  if(!/shopowner-login\.html$/i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))seed();
  document.addEventListener("DOMContentLoaded", function () {
    const path = ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase();
    if (path.includes("/shopowner.html/") || path.includes("/coordinator.html/")) { document.querySelectorAll(".sidebar a").forEach(function(link){ link.classList.toggle("active", link.getAttribute("href") === ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split("/").pop()); }); }
    if (path.includes("/admin.html/")) {
      document.querySelectorAll(".sidebar a, .sidebar-menu a, .sidebar-nav a").forEach(function(link) { const href=link.getAttribute("href")||""; const navUrl=new URL(href,location.href);link.classList.toggle("active",navUrl.pathname===((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)); });
    }
    if (path.includes("/shopowner.html/") || path.includes("/coordinator.html/")) {
      document.querySelectorAll(".sidebar a, .sidebar-menu a, .sidebar-nav a").forEach(function(link) { const href=link.getAttribute("href")||""; link.classList.toggle("active", href === ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split("/").pop()); });
    }
    if (path.endsWith("login.html") || path.endsWith("register.html") || path.endsWith("shopowner-forgot-password.html")) return;
    if (path.includes("/customer.html/") && /customer-(checkout|wishlist)\.html$/.test(path)) { if (!requireCustomer(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) + location.search)) return; }
    else { const role=protectedPageRole(); if(role&&!requireRole(role))return; }
    document.querySelectorAll('a[href="#"]').forEach(function(link) { const label=(link.textContent||"").trim().toLowerCase(); const routes={reviews:"shopowner-reviews.html",settings:"shopowner-settings.html",forgot:"shopowner-forgot-password.html","forgot password":"shopowner-forgot-password.html",cart:"../Customer/customer.html/customer-cart.html",wishlist:"../Customer/customer.html/customer-wishlist.html"}; const key=Object.keys(routes).find(function(k){return label.indexOf(k)>=0;}); if(key) link.href=routes[key]; else link.addEventListener("click",function(e){if(link.getAttribute("href")==="#")e.preventDefault();}); });
    document.querySelectorAll('button[id]').forEach(function(button) { const buttonId=button.id.toLowerCase(); const routes=path.includes("/customer.html/") ? {cartbtn:"customer-cart.html",wishlistbtn:"customer-wishlist.html",navsearchbtn:"customer-search-results.html"} : {cartbtn:"../Customer/customer.html/customer-cart.html",wishlistbtn:"../Customer/customer.html/customer-wishlist.html",navsearchbtn:"../Customer/customer.html/customer-search-results.html"}; if(routes[buttonId]) button.addEventListener("click",function(){location.href=routes[buttonId];}); });
    if (path.includes("admin-profile.html")) {
      const edit = document.getElementById("editProfileBtn"), form = document.getElementById("profileForm");
      if (edit && form && !edit.dataset.coreBound) { edit.dataset.coreBound="true"; edit.addEventListener("click", function(){ form.querySelectorAll("input,textarea").forEach(function(field){ if(field.id !== "role") field.disabled=false; }); const actions=document.getElementById("profileActions"); if(actions) actions.classList.add("show"); }); }
      if (form && !form.dataset.coreBound) { form.dataset.coreBound="true"; form.addEventListener("submit", function(event){ event.preventDefault(); const admin=current(); if(!admin)return; const patch={name:(document.getElementById("fullName")||{}).value||admin.name,email:(document.getElementById("email")||{}).value||admin.email,phone:(document.getElementById("phone")||{}).value||admin.phone,bio:(document.getElementById("bio")||{}).value||admin.bio}; updateUser(admin.id,patch); localStorage.setItem("adminProfile",JSON.stringify(Object.assign({},admin,patch))); alert("Profile updated successfully."); form.querySelectorAll("input,textarea").forEach(function(field){field.disabled=true;}); }); }
    }    if (path.includes("/shopowner.html/")) { document.querySelectorAll("#logoutBtn,.logout-btn").forEach(function(button){ button.onclick=function(event){ event.preventDefault(); EventBoxAuth.logout(); window.location.href="shopowner-login.html"; }; }); }
    const user = current();
    document.querySelectorAll("[data-account-name], .user-name, .account-name").forEach(el => { if (user) el.textContent = user.name || user.businessName || user.email; });
  });
})(window);



































(function(){
 if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;
 document.addEventListener('click',function(e){const target=e.target.closest('#logoutBtn,.dropdown-logout');if(!target)return;e.preventDefault();e.stopImmediatePropagation();window.EventBoxCustomerSignOut();},true);
 document.addEventListener('DOMContentLoaded',function(){
 const heart=document.querySelector('.navbar #wishlistBtn');if(heart)heart.style.setProperty('display','inline-flex','important');
 document.querySelectorAll('.navbar .logged-only').forEach(el=>{if(el.id==='wishlistBtn')el.style.setProperty('display','inline-flex','important');});
 const nav=document.querySelector('.navbar .nav-links');if(nav){['customer-home.html','customer-about.html','customer-how-it-works.html','customer-categories.html','customer-contact.html'].forEach(href=>{const link=Array.from(nav.querySelectorAll('a')).find(a=>a.getAttribute('href')===href);if(link){if(href==='customer-contact.html')link.textContent='Contact Us';link.classList.toggle('active',href===((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop());nav.appendChild(link);}});}
 },{once:true});
})();

// Customer navbar interactions; capture prevents legacy page handlers from navigating twice.
(function(){if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;
document.addEventListener('click',function(e){const button=e.target.closest('.navbar button');if(!button)return;const routes={wishlistBtn:'customer-wishlist.html',cartBtn:'customer-cart.html',navSearchBtn:'customer-search-results.html'};if(routes[button.id]){e.preventDefault();e.stopImmediatePropagation();const dest=routes[button.id];if(button.id==='navSearchBtn'||button.id==='cartBtn'||EventBoxAuth.requireCustomer(dest))location.assign(dest);return;}if(button.id==='accountMenuBtn'){e.preventDefault();e.stopImmediatePropagation();const panel=document.getElementById('accountDropdown');if(panel){panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));}}},true);
})();

(function(){if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;
 function syncCustomerIdentity(){const logged=EventBoxAuth.customerLoggedIn(),user=logged?EventBoxAuth.current():null;
 const login=document.getElementById('loginBtn'),area=document.getElementById('customerArea'),name=document.getElementById('customerName');
 if(login)login.style.setProperty('display',logged?'none':'inline-flex','important');
 if(area)area.style.setProperty('display',logged?'flex':'none','important');
 if(name)name.textContent=user?(user.name||user.email):'Customer';}
 // Run after the page's own DOMContentLoaded handlers to prevent legacy identity overwrites.
 document.addEventListener('DOMContentLoaded',()=>queueMicrotask(syncCustomerIdentity));
 window.addEventListener('pageshow',syncCustomerIdentity);
 window.addEventListener('storage',syncCustomerIdentity);window.addEventListener('eventbox:session-changed',syncCustomerIdentity);
})();

// Account notification shortcut consumes existing recipient-specific records only.
(function(){if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;
 function badge(){const badge=document.getElementById('customerNotificationBadge');if(!badge)return;let unread=0;try{unread=window.EventBoxMarketplace?.notifications().filter(n=>!n.read).length||0;}catch(_){}badge.hidden=!unread;badge.textContent=unread?String(unread):'';}
 document.addEventListener('DOMContentLoaded',badge);window.addEventListener('storage',badge);window.addEventListener('eventbox:session-changed',badge);window.addEventListener('eventbox:data-changed',badge);
 document.addEventListener('click',e=>{if(!e.target.closest('#customerNotificationsLink'))return;e.preventDefault();if(EventBoxAuth.requireCustomer('customer-notifications.html'))location.assign('customer-notifications.html');});
})();

// Close Customer account menus without replacing existing navigation or actions.
(function(){if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;
 function close(){const panel=document.getElementById('accountDropdown'),trigger=document.getElementById('accountMenuBtn');if(panel)panel.hidden=true;if(trigger)trigger.setAttribute('aria-expanded','false');}
 document.addEventListener('click',function(e){const link=e.target.closest('#accountDropdown a');if(link){const destination=new URL(link.href,location.href);if(destination.origin!==location.origin)return;e.preventDefault();close();if(EventBoxAuth.requireCustomer(destination.pathname+destination.search+destination.hash)){location.assign(destination.href);}return;}if(!e.target.closest('.account-menu'))close();},true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
})();

// Customer dropdown presentation only; authentication and action handlers are unchanged.
(function () {
    if (!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/')) return;
    function syncAccountMenu() {
        const panel = document.getElementById('accountDropdown');
        if (!panel) return;
        panel.querySelectorAll('a').forEach(link => {
            const path = new URL(link.href, location.href).pathname;
            if (/\/customer-(orders|bookings)\.html$/.test(path)) link.remove();
        });
        let info = panel.querySelector('.account-menu-info');
        if (!info) {
            info = document.createElement('div');
            info.className = 'account-menu-info';
            panel.prepend(info);
        }
        const user = EventBoxAuth.customerLoggedIn() ? EventBoxAuth.current() : null;
        info.replaceChildren();
        info.hidden = !user;
        if (user) {
            const name = document.createElement('strong');
            const email = document.createElement('span');
            name.textContent = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email;
            email.textContent = user.email || '';
            info.append(name, email);
        }
    }
    document.addEventListener('DOMContentLoaded', () => queueMicrotask(syncAccountMenu));
    window.addEventListener('pageshow', syncAccountMenu);
    window.addEventListener('storage', syncAccountMenu);window.addEventListener('eventbox:session-changed',syncAccountMenu);
})();

// Customer transaction read adapter. Canonical records win; owned legacy history is preserved.
(function () {
    if (!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/')) return;
    function read(key) { const data = EventBoxAuth.read(key, []); return Array.isArray(data) ? data : []; }
    function owns(record, user) {
        if (!user || user.role !== 'Customer') return false;
        const owner = record.customerId ?? record.userId ?? record.customer?.id;
        if (owner != null) return String(owner) === String(user.id);
        return false; // Email-only historical records require explicit identity review.
    }
    function collect(keys, kind) {
        const user = EventBoxAuth.customerLoggedIn() ? EventBoxAuth.current() : null;
        const records = new Map();
        keys.forEach(key => read(key).forEach(record => {
            const id = record.id || record.orderId || record.orderNumber || record.bookingId;
            if (!id || records.has(String(id)) || !owns(record, user)) return;
            const item = Object.assign({}, record, { id });
            if (kind === 'order') {
                item.paymentStatus = record.paymentStatus || 'Pending';
                item.deliveryFee = record.deliveryPrice ?? record.deliveryFee ?? 0;
                item.customerName = record.customerName || record.customer?.fullName;
                item.customerPhone = record.customerPhone || record.delivery?.phone || record.customer?.phone;
                item.city = record.city || record.delivery?.city;
                item.area = record.area || record.delivery?.area;
                item.address = record.address || record.delivery?.address;
            }
            if (kind === 'booking' && item.startAt) {
                const date = new Date(item.startAt);
                if (!Number.isNaN(date.getTime())) {
                    item.bookingDate = item.bookingDate || date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
                    item.bookingTime = item.bookingTime || String(date.getHours()).padStart(2,'0') + ':' + String(date.getMinutes()).padStart(2,'0');
                }
            }
            records.set(String(id), item);
        }));
        return Array.from(records.values());
    }
    window.EventBoxCustomerRecords = {
        owns,
        orders: () => collect(['eb.orders', 'customerOrders', 'shopOrders'], 'order'),
        bookings: () => collect(['eb.bookings', 'customerBookings'], 'booking')
    };
})();

// Shared quantity badge, derived only from this tab's authenticated Customer cart.
(function(){if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/'))return;function refresh(){const button=document.getElementById('cartBtn');if(!button)return;let badge=button.querySelector('.cart-count');if(!badge){badge=document.createElement('span');badge.className='cart-count';badge.id='cartCount';button.appendChild(badge);}const user=EventBoxAuth.customerLoggedIn()?EventBoxAuth.current():null,count=window.EloraCommerce?.snapshot?.count??(user?EventBoxAuth.getCart(user.id).reduce((n,item)=>n+(Number(item.quantity)||0),0):0);badge.textContent=count?String(count):'';badge.style.display=count?'inline-flex':'none';badge.setAttribute('aria-label',count+' cart items');}document.addEventListener('DOMContentLoaded',()=>queueMicrotask(refresh));for(const event of ['storage','eventbox:data-changed','eventbox:session-changed','elora:cart-changed','pageshow'])window.addEventListener(event,refresh);})();

// Open existing record/detail and short create workflows in an in-page dialog.
(function(){
  const popupPages=new Set([
    'admin-booking-details.html','admin-customer-details.html','admin-order-details.html','admin-product-details.html','admin-provider-details.html','admin-service-details.html','admin-subscription-details.html',
    'shopowner-booking-details.html','shopowner-customer-details.html','shopowner-order-details.html','shopowner-product-details.html','shopowner-review-details.html','shopowner-service-details.html',
    'customer-provider-details.html',
    'admin-add-product.html','admin-add-provider.html','admin-add-service.html','shopowner-add-product.html','shopowner-add-service.html','admin-send-notification.html'
  ]);
  let openTopLevelPopup=null;
  // Pages are linked with and without .html (/Admin/admin-add-service); pop-up templates use the original address.
  const popupFolders={admin:'/Admin/admin.html/',shopowner:'/shopOwner/shopowner.html/',customer:'/Customer/customer.html/'};
  function popupName(url){const name=url.pathname.split('/').pop().toLowerCase();return name.endsWith('.html')?name:name+'.html';}
  function popupUrl(value){let target;try{target=new URL(value,location.href);}catch(_){return String(value);}if(target.origin!==location.origin||!popupPages.has(popupName(target)))return target.href;/* The product editor has its own shop owner page. The other shop owner pages open in the owner host: the Admin host would send a shop owner to the login. */const wanted=popupName(target);target.pathname=popupFolders[wanted.split('-')[0]]+wanted;if(wanted==='shopowner-add-product.html'){target.searchParams.set('ebPopup','1');return target.href;}const core=[...document.scripts].find(s=>/eventbox-core\.js(?:[?#]|$)/i.test(s.src));const host=new URL(/^\/shopowner\//i.test(target.pathname)?'../shopOwner/shopowner.html/shopowner-product-details.html':'../Admin/admin.html/admin-product-details.html',core?.src||location.href);host.search='';host.hash='';host.searchParams.set('ebTarget',target.href);for(const [key,val]of target.searchParams)if(key!=='ebTarget'&&key!=='ebRole')host.searchParams.set(key,val);const path=target.pathname.toLowerCase();host.searchParams.set('ebRole',path.startsWith('/customer/')||path.includes('/customer.html/')?'Customer':path.startsWith('/shopowner/')||path.includes('/shopowner.html/')?'ShopOwner':'Admin');return host.href;}
  window.EventBoxPopup={url:popupUrl,navigate(value){let target;try{target=new URL(value,location.href);}catch(_){location.href=String(value);return;}if(/(?:login|register|forgot-password)\.html$/i.test(target.pathname)){try{window.top.location.href=target.href;}catch(_){location.href=target.href;}return;}if(window.top===window&&popupPages.has(popupName(target))&&openTopLevelPopup){openTopLevelPopup(target.href,null);return;}location.href=popupUrl(target.href);}};
  if(window.top!==window)return;
  function install(){
    if(document.getElementById('eventboxPageDialog'))return;
    const style=document.createElement('style');style.textContent='#eventboxPageDialog.is-loading .eb-dialog-card::after{content:"";position:absolute;top:calc(50% - 8px);left:calc(50% - 18px);width:36px;height:36px;border:3px solid #dcc7bd;border-top-color:#8a4a50;border-radius:50%;animation:ebDialogSpin .9s linear infinite}html.eb-dark #eventboxPageDialog.is-loading .eb-dialog-card::after{border-color:#34465c!important;border-top-color:#e8c9a5!important}@keyframes ebDialogSpin{to{transform:rotate(360deg)}}#eventboxPageDialog{position:fixed;inset:0;z-index:2147483000;background:rgba(24,18,17,.62);display:none;align-items:center;justify-content:center;padding:2vh 2vw}#eventboxPageDialog.is-open{display:flex}#eventboxPageDialog .eb-dialog-card{position:relative;width:min(1200px,96vw);height:min(900px,94vh);background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 20px 80px #0005;display:flex;flex-direction:column}#eventboxPageDialog .eb-dialog-bar{height:48px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 16px;background:#fffaf7;border-bottom:1px solid #eadfda;color:#543f3d;font:600 14px system-ui,sans-serif}#eventboxPageDialog .eb-dialog-close{border:0;border-radius:8px;background:#f1e6e2;color:#543f3d;width:34px;height:34px;font-size:22px;cursor:pointer}#eventboxPageDialog iframe{border:0;width:100%;height:calc(100% - 48px);background:#fff}body.eb-dialog-open{overflow:hidden}#eventboxPageDialog .eb-dialog-lead{display:flex;align-items:center;gap:14px}#eventboxPageDialog .eb-dialog-back{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 16px;border:1.5px solid #700B12;border-radius:999px;background:#fff;color:#700B12;font:600 14px system-ui,sans-serif;cursor:pointer}#eventboxPageDialog .eb-dialog-back:hover{background:#F2DFDB}#eventboxPageDialog .eb-dialog-back[hidden]{display:none}@media(max-width:640px){#eventboxPageDialog{padding:0}#eventboxPageDialog .eb-dialog-card{width:100vw;height:100dvh;border-radius:0}}';
    document.head.appendChild(style);
    const layer=document.createElement('div');layer.id='eventboxPageDialog';layer.setAttribute('role','presentation');layer.innerHTML='<section class="eb-dialog-card" role="dialog" aria-modal="true" aria-label="Élora details"><div class="eb-dialog-bar"><div class="eb-dialog-lead"><span id="ebDialogTitle">Élora</span><button type="button" class="eb-dialog-back" aria-label="Back to the previous view" hidden>&larr; Back</button></div><button type="button" class="eb-dialog-close" aria-label="Close">×</button></div><iframe title="Élora page"></iframe></section>';
    document.body.appendChild(layer);
    const frame=layer.querySelector('iframe'),closeButton=layer.querySelector('.eb-dialog-close'),title=layer.querySelector('#ebDialogTitle'),backButton=layer.querySelector('.eb-dialog-back');let trail=[],opener=null,storageChanged=false,closing=false;
    function close(){if(!layer.classList.contains('is-open')||closing)return;closing=true;frame.src='about:blank';}
    // Returning to the list already behind the product editor closes the dialog.
    // Never load a second copy of that list into its iframe.
    // Pages are reachable as /shopOwner/shopowner-products and as the older
    // /shopOwner/shopowner.html/shopowner-products.html, so compare page names.
    function ownerListName(path){const match=/\/(shopowner-(?:products|services))(?:\.html)?\/?$/i.exec(path);return match?match[1].toLowerCase():null;}
    function returnsToOwnerList(target){const current=ownerListName((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname);return !!current&&target.origin===location.origin&&ownerListName(target.pathname)===current;}
    function open(url,link){trail=[];backButton.hidden=true;opener=link;storageChanged=false;title.textContent=(link?.textContent||'').trim()||'Élora';frame.src=popupUrl(url);layer.classList.add('is-open','is-loading');document.body.classList.add('eb-dialog-open');closeButton.focus();}
    openTopLevelPopup=open;
    closeButton.addEventListener('click',close);backButton.addEventListener('click',()=>{if(trail.length<2)return;trail.pop();const previous=trail.pop();backButton.hidden=true;frame.src=previous;});layer.addEventListener('click',e=>{if(e.target===layer)close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});window.addEventListener('storage',()=>{if(layer.classList.contains('is-open'))storageChanged=true;});
    frame.addEventListener('load',()=>{layer.classList.remove('is-loading');if(closing){closing=false;layer.classList.remove('is-open');document.body.classList.remove('eb-dialog-open');if(opener&&opener.isConnected)opener.focus();opener=null;if(storageChanged){storageChanged=false;location.reload();}return;}try{const entry=frame.contentWindow.performance.getEntriesByType('navigation')[0];const loaded=(entry&&entry.name)||frame.contentWindow.location.href;if(loaded&&loaded!=='about:blank'&&trail[trail.length-1]!==loaded)trail.push(loaded);}catch(_){}backButton.hidden=trail.length<2;try{const doc=frame.contentDocument;if(!doc||!doc.head)return;if(returnsToOwnerList(new URL(doc.location.href))){close();return;}const embedded=document.createElement('style');embedded.textContent='html,body{min-height:100%;overflow-x:hidden!important}body{padding:12px!important}body>.eventbox-popup-loading{display:none!important}body .dashboard-layout{display:block!important;grid-template-columns:minmax(0,1fr)!important;min-height:0!important;height:auto!important}body .dashboard-layout>.sidebar,body .sidebar,body .sidebar-menu,body .sidebar-nav,body nav.sidebar-menu,body aside.sidebar,body>nav,body>.sidebar,body>.sidebar-menu,body>.top-header,body>.topbar,body>.public-head,body>.main-header,body>.navbar,body>header.site-header{display:none!important}body .dashboard-layout>.main-content,body .main-content,main.main-content,main.main,main.content,main,.main-content,.main-container,.content-wrapper{margin:0!important;margin-left:0!important;margin-right:0!important;width:100%!important;min-width:0!important;max-width:none!important;padding:12px!important}';doc.head.appendChild(embedded);doc.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link)return;let target;try{target=new URL(link.href,doc.location.href);}catch(_){return;}if(returnsToOwnerList(target)){event.preventDefault();close();return;}if(target.origin!==location.origin||!/(?:login|register|forgot-password)\.html$/i.test(target.pathname))return;event.preventDefault();window.top.location.href=target.href;},true);}catch(_){}});
    document.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank'||link.hasAttribute('download'))return;let url;try{url=new URL(link.href,location.href);}catch(_){return;}if(url.origin!==location.origin||!popupPages.has(popupName(url)))return;event.preventDefault();open(url.href,link);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

// Card payments (Stripe Checkout). The server creates the session and confirms the result; this only opens it.
(function(){
  function base(){ return ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().includes('/customer.html/') ? '../api/payments/' : '/Customer/api/payments/'; }
  function token(){ const c=document.cookie.split('; ').find(x=>x.startsWith('XSRF-TOKEN-Customer=')); return c?decodeURIComponent(c.split('=')[1]):''; }
  let cached=null;
  window.EventBoxPayments={
    config(){ if(!cached) cached=fetch(base()+'config',{credentials:'same-origin',headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():{cardEnabled:false}).catch(()=>({cardEnabled:false})); return cached; },
    /** Opens Stripe Checkout for a subscription plan (Customer, Shop Owner or Coordinator). */
    async startSubscriptionCheckout(planId){
      const m=((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).match(/^\/(Customer|shopOwner|EventCoordinator)\//i);
      const prefix=m?m[1]:'Customer';
      const role=/^shopowner$/i.test(prefix)?'ShopOwner':/^eventcoordinator$/i.test(prefix)?'EventCoordinator':'Customer';
      const c=document.cookie.split('; ').find(x=>x.startsWith('XSRF-TOKEN-'+role+'=')),xsrf=c?decodeURIComponent(c.split('=').slice(1).join('=')):'';
      try{
        const r=await fetch('/'+prefix+'/api/payments/subscription-checkout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json','X-XSRF-TOKEN':xsrf},body:JSON.stringify({planId:String(planId)})});
        return r.ok?await r.json():{ok:false,message:'The payment page could not be opened. Please try again.'};
      }catch(_){ return {ok:false,message:'The payment page could not be opened. Please try again.'}; }
    },
    startOrderCheckout(orderId){ return this.orderPayment('checkout',orderId); },
    /** Changes an unpaid card order to Cash on Delivery. */
    payOnDelivery(orderId){ return this.orderPayment('pay-on-delivery',orderId); },
    async orderPayment(action,orderId){
      try{
        const r=await fetch(base()+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json','X-XSRF-TOKEN':token()},body:JSON.stringify({orderId:String(orderId)})});
        return r.ok?await r.json():{ok:false,message:'The payment page could not be opened. Please try again.'};
      }catch(_){ return {ok:false,message:'The payment page could not be opened. Please try again.'}; }
    }
  };
})();

// AI gift recommendations. Ollama is called by the server only; this just talks to /Customer/api/ai/gift-recommendations.
(function(){
  const base='/Customer/api/ai/gift-recommendations';
  let recommendationRequest=null;
  function token(){ const c=document.cookie.split('; ').find(x=>x.startsWith('XSRF-TOKEN-Customer=')); return c?decodeURIComponent(c.split('=')[1]):''; }
  const ar=()=>{try{return localStorage.getItem('eb-lang')==='ar';}catch(_){return false;}};
  async function call(url,init){
    try{
      const r=await fetch(url,{credentials:'same-origin',...init,headers:{Accept:'application/json',...(init&&init.headers||{})}});
      let body={};try{body=await r.json();}catch(_){}
      if(r.status===401) return {ok:false,status:401,message:body.message||(ar()?'يرجى تسجيل الدخول للمتابعة.':'Please sign in to continue.')};
      if(!r.ok) return {ok:false,status:r.status,message:body.message||(ar()?'حدث خطأ ما. يرجى المحاولة مرة أخرى.':'Something went wrong. Please try again.')};
      return {...body,ok:body.ok!==false,status:r.status};
    }catch(_){ return {ok:false,status:0,message:ar()?'تعذر الوصول إلى إيلورا. تحقق من اتصالك وحاول مرة أخرى.':'We could not reach Élora. Check your connection and try again.'}; }
  }
  window.EventBoxGiftAI={
    PREFS_KEY:'eb.giftAi.preferences',
    options(){ return call(base+'/options'); },
    recommend(preferences){ if(recommendationRequest)return recommendationRequest;recommendationRequest=call(base,{method:'POST',headers:{'Content-Type':'application/json','X-XSRF-TOKEN':token()},body:JSON.stringify(preferences)}).finally(()=>{recommendationRequest=null});return recommendationRequest; },
    latest(id){ const q=new URLSearchParams();if(id)q.set('id',id);q.set('lang',ar()?'ar':'en');return call(base+'/latest?'+q.toString()); },
    /* Reads a free-text request into suggested form values. The server re-checks everything; nothing is saved. */
    interpret(text,language){ return call(base+'/interpret',{method:'POST',headers:{'Content-Type':'application/json','X-XSRF-TOKEN':token()},body:JSON.stringify({text,language})}); }
  };
})();

// Message after returning from Stripe on a subscription page (?payment=success|pending|cancelled).
(function(){
  if(!/-subscription\.html$/i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))return;
  const state=new URLSearchParams(location.search).get('payment'); if(!state)return;
  const text={success:'Payment received. Your plan is now active.',pending:'We are confirming your payment. Your plan will activate as soon as Stripe confirms it.',cancelled:'Payment cancelled. Your plan was not changed.'}[state];
  if(!text)return;
  function show(){const box=document.createElement('div');box.setAttribute('role','status');box.textContent=text;
    box.style.cssText='position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:3000;max-width:min(560px,calc(100% - 32px));padding:14px 20px;border-radius:12px;font:600 15px/1.4 "DM Sans",system-ui,sans-serif;box-shadow:0 14px 30px -14px rgba(80,11,19,.45);'+(state==='success'?'background:#E7F3EC;color:#2F6B4B;border:1px solid #BFDCC9':state==='cancelled'?'background:#FBEDED;color:#A62C35;border:1px solid #F0D0D0':'background:#FBF3E8;color:#7A4E15;border:1px solid #EFD9BC');
    document.body.appendChild(box);setTimeout(()=>box.remove(),7000);history.replaceState(null,'',((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname));}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
})();
