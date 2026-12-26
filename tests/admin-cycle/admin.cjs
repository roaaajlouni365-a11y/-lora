// Usage: node tests/admin-cycle/admin.cjs http://127.0.0.1:PORT DATABASE
'use strict';
const { execFileSync } = require('node:child_process');
const [, , base, database] = process.argv;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
if (!/^EloraLoginTest_[0-9a-f]{32}$/.test(database || '')) throw Error('Only an isolated login test database is allowed.');
const PASSWORD = 'IsolatedLogin123!'; // fixture value from tests/login-flow-tests
const sql = q => execFileSync('sqlcmd', ['-S', 'localhost', '-E', '-d', database, '-h', '-1', '-W', '-Q', 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; ' + q], { encoding: 'utf8' }).trim();
let passed = 0, failed = 0;
const check = (id, name, ok, actual) => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ' | ' + JSON.stringify(actual)}`); };
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const token = { EventCoordinator: 'EventCoordinator', Customer: 'Customer', shopOwner: 'ShopOwner', Admin: 'Admin' };
class Client {
  constructor(area = 'Customer') { this.area = area; this.jar = new Map(); }
  async api(path, method = 'GET', body, area = this.area) {
    const headers = { Accept: 'application/json', Cookie: [...this.jar].map(([k, v]) => k + '=' + v).join('; ') };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (method !== 'GET') headers['X-XSRF-TOKEN'] = decodeURIComponent(this.jar.get('XSRF-TOKEN-' + token[area]) || '');
    const r = await fetch(`${base}/${area}/api/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of r.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); v.join('=') ? this.jar.set(k, v.join('=')) : this.jar.delete(k); }
    if (r.status === 429 && !this.waited) { this.waited = true; await new Promise(done => setTimeout(done, 61000)); try { return await this.api(path, method, body, area); } finally { this.waited = false; } }
    return { status: r.status, json: await r.json().catch(() => null) };
  }
  async login(id) {
    const door = this.area === 'Admin' ? 'Admin' : 'Customer'; await this.api('account/csrf', 'GET', undefined, door);
    const r = await this.api('account/' + (door === 'Admin' ? 'login' : 'login-any'), 'POST', { email: id + '@example.invalid', password: PASSWORD, role: door, includeKeys: false }, door);
    if (!r.json?.ok) throw Error('Sign-in failed for ' + id + ' ' + r.status);
    await this.api('account/csrf'); return this;
  }
  async key(name) { return (await this.api('state/refresh?keys=' + encodeURIComponent(name))).json.keys[name] || []; }
}
const delivery = { fullName: 'Test Customer', phone: '0790000000', email: 'login-test@example.invalid', city: 'Amman', area: 'Abdoun', address: 'Test street 1' };
(async () => {
  const [c, c2, shop, co, act, admin] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('shopOwner').login('shop'), new Client('EventCoordinator').login('coordinator'), new Client('EventCoordinator').login('activity'), new Client('Admin').login('admin')]);
  const visitor = new Client();
  const sync = async (x, key, value) => { const y = await x.api('sync', 'POST', { key, value }); return { ok: y.json?.ok === true, message: y.json?.message, status: y.status, json: y.json }; };
  const user = id => `(SELECT Id FROM AspNetUsers WHERE Email='${id}@example.invalid')`;
  const publicKeys = async (...keys) => (await visitor.api('state/refresh?keys=' + keys.join())).json;
  const find = async (x, key, id) => (await x.key(key)).find(v => v.id === id);
  const page = async (x, path) => { const r = await fetch(base + path, { redirect: 'manual', headers: { Cookie: [...x.jar].map(([k, v]) => k + '=' + v).join('; ') } }); return { status: r.status, to: r.headers.get('location') || '', text: r.status === 200 ? await r.text() : '' }; };
  const login = async (id, password = PASSWORD) => { const x = new Client('Admin'); await x.api('account/csrf'); return (await x.api('account/login', 'POST', { email: id + '@example.invalid', password, role: 'Admin' })).json; };

  // Admin login and access
  let r = await login('admin', 'wrong-Password1!'); check('ADM-01', 'wrong password refused', r?.ok !== true && !!r?.message, r);
  for (const id of ['login-test', 'shop', 'coordinator']) { r = await login(id); check('ADM-01', id + ' refused at the admin sign-in', r?.ok !== true, r); }
  const pages = ['dashboard', 'orders', 'products', 'customers', 'categories', 'providers', 'coordinators', 'services', 'reviews', 'feedback', 'analytics', 'payments', 'order-tracking', 'bookings', 'provider-verification'];
  for (const p of pages) {
    r = await page(admin, '/Admin/admin-' + p); check('ADM-02', p + ' opens for the admin', r.status === 200, r.status);
    const denied = []; for (const [n, x] of [['visitor', visitor], ['customer', c], ['shop', shop]]) { r = await page(x, '/Admin/admin-' + p); if (r.status === 200) denied.push(n); }
    check('ADM-02', p + ' closed to others', !denied.length, denied);
  }
  const before = JSON.stringify([sql('SELECT COUNT(*) FROM Categories'), sql(`SELECT AccountAccessStatus FROM AspNetUsers WHERE Id=${user('customer2')}`)]);
  for (const [n, x] of [['customer', c], ['shop', shop], ['coordinator', co]]) { await sync(x, 'adminCategories', [{ id: 'x', name: 'Hacked' }]); await sync(x, 'eb.users.v1', [{ id: 'fixture-customer2', accountAccessStatus: 'Suspended' }, { id: sql(`SELECT ${user('customer2')}`), accountAccessStatus: 'Suspended' }]); }
  check('ADM-02', 'other roles cannot change categories or accounts', before === JSON.stringify([sql('SELECT COUNT(*) FROM Categories'), sql(`SELECT AccountAccessStatus FROM AspNetUsers WHERE Id=${user('customer2')}`)]));

  // Products
  const P = uid('admP'), adminProducts = async patch => { const all = await admin.key('shopProducts'); return sync(admin, 'shopProducts', all.map(p => p.id === P ? { ...p, ...patch } : p)); };
  const shopId = sql(`SELECT ${user('shop')}`), visible = async () => (await publicKeys('shopProducts')) && (await c.key('shopProducts')).find(p => p.id === P);
  r = await sync(admin, 'shopProducts', [...await admin.key('shopProducts'), { id: P, name: 'Admin product', category: 'Gifts', price: 20, stockQuantity: 5, description: 'Admin test.', status: 'Active', shopOwnerId: shopId }]);
  check('ADM-04', 'admin adds a product for a shop; customers see it', r.ok && (await visible())?.price === 20 && !!(await find(shop, 'shopProducts', P)), r.message);
  r = await adminProducts({ name: 'Admin product 2', price: 25.5, category: 'Flowers', stockQuantity: 7, stock: 7 }); let v = await visible();
  check('ADM-04', 'edit reaches customers', r.ok && v?.name === 'Admin product 2' && v.price === 25.5 && v.category === 'Flowers' && v.stockQuantity === 7, [r.message, v]);
  for (const [n, patch] of [['price below 0', { price: -1 }], ['no name', { name: '' }], ['unknown category', { category: 'Cars' }], ['stock 1.5', { stockQuantity: 1.5 }]]) { r = await adminProducts(patch); check('ADM-04', n + ' refused' + ' | ' + r.message, !r.ok && !!r.message && (await visible())?.price === 25.5, r); }
  const buy = async () => (await c.api('orders', 'POST', { requestId: uid('req'), items: [{ id: P, quantity: 1, price: 25.5 }], delivery, paymentMethod: 'Cash on Delivery' })).json;
  for (const status of ['Inactive', 'Draft', 'Archived']) {
    r = await adminProducts({ status, archived: status === 'Archived' }); check('ADM-05', status + ': hidden from customers and cannot be ordered', r.ok && !(await visible()) && (await buy())?.ok !== true, r.message);
    r = await adminProducts({ status: 'Active', archived: false, archivedAt: null }); check('ADM-05', status + ' to Active: back for customers', r.ok && !!(await visible()), r.message);
  }

  // The test shop is approved for these categories, whichever tests ran before this one.
  sql(`UPDATE AspNetUsers SET ProfileJson=JSON_MODIFY(ISNULL(NULLIF(ProfileJson,''),'{}'),'$.approvedProductCategories',JSON_QUERY(REPLACE('[~Gifts~,~Flowers~,~Cakes~,~Chocolate~]','~',CHAR(34)))) WHERE Email='shop@example.invalid'`);
  const shopProducts = async patch => sync(shop, 'shopProducts', (await shop.key('shopProducts')).map(p => p.id === P ? { ...p, ...patch } : p));
  for (const status of ['Inactive', 'Archived']) {
    await adminProducts({ status, archived: status === 'Archived' });
    r = await shopProducts({ status: 'Active', archived: false, archivedAt: null, adminHold: false }); check('ADM-24', 'admin set ' + status + ': the shop cannot show it | ' + r.message, !r.ok && !!r.message && !(await visible()));
    r = await shopProducts({ description: 'Edited while ' + status }); check('ADM-24', status + ': the shop can still edit it', r.ok && (await find(shop, 'shopProducts', P)).description === 'Edited while ' + status && !(await visible()), r.message);
    r = await shopProducts({ status: 'Active', archived: false, archivedAt: null }); check('ADM-24', status + ': still refused after an edit', !r.ok && !(await visible()));
    r = await adminProducts({ status: 'Active', archived: false, archivedAt: null }); check('ADM-24', status + ': the admin shows it again', r.ok && !!(await visible()), r.message);
  }
  r = await shopProducts({ status: 'Inactive' }); const own = r.ok && !(await visible()); await adminProducts({ description: 'Admin edit' }); r = await shopProducts({ status: 'Active' }); check('ADM-24', 'a product the shop hid itself: the shop shows it again', own && r.ok && !!(await visible()), r.message);
  await adminProducts({ adminNote: 'Private note' }); check('ADM-18', "admin's note: the shop reads it, customers do not", (await find(shop, 'shopProducts', P))?.adminNote === 'Private note' && !!(await visible()) && !JSON.stringify(await c.key('shopProducts')).includes('Private note'));

  // Orders
  r = await buy(); const O = r?.order?.id; check('ADM-03', 'order placed', !!O, r);
  for (const status of ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']) {
    r = (await admin.api(`orders/${O}/transition`, 'POST', { status })).json; const mine = (await c.api('orders/' + O)).json.order;
    const notes = (await c.key('eb.notifications.v1')).filter(n => JSON.stringify(n).includes(O) && JSON.stringify(n).includes(status)).length;
    check('ADM-03', `${status}: saved, customer sees it and is told`, r.ok && mine.status === status && notes === 1, [r.message, mine.status, notes]);
  }

  // Categories
  const cats = () => admin.key('adminCategories'), base4 = await cats(), flowers = base4.find(x => x.name === 'Flowers');
  check('ADM-06', 'the four categories with their product counts', base4.length >= 4 && Number(sql(`SELECT COUNT(*) FROM Products p JOIN Categories c ON c.Id=p.CategoryId WHERE c.Name='Flowers'`)) === flowers.productCount, base4);
  const catEdit = async (id, patch) => sync(admin, 'adminCategories', (await cats()).map(x => x.id === id ? { ...x, ...patch } : x));
  r = await catEdit(flowers.id, { description: 'Fresh flowers', icon: 'fa-seedling' }); v = (await cats()).find(x => x.id === flowers.id); check('ADM-06', 'description and icon saved', r.ok && v.description === 'Fresh flowers' && v.icon === 'fa-seedling', v);
  for (const [n, patch, field] of [['new name', { name: 'Roses' }, 'name'], ['Inactive', { status: 'Inactive' }, 'status']]) { r = await catEdit(flowers.id, patch); v = (await cats()).find(x => x.id === flowers.id); check('ADM-07', n + ': saved, or refused with a message', r.ok ? v[field] === patch[field] : !!r.message, [r.ok, r.message, v[field]]); }
  r = await sync(admin, 'adminCategories', [...await cats(), { id: 'cat_new', name: 'Balloons', description: 'x', icon: 'fa-gift' }]);
  if (r.ok) { r = await adminProducts({ category: 'Balloons' }); check('ADM-07', 'a new category can hold products', r.ok, r.message); await adminProducts({ category: 'Flowers' }); }
  else check('ADM-07', 'a new category refused with a message', !!r.message, r);
  r = await sync(admin, 'adminCategories', (await cats()).filter(x => x.name !== 'Balloons')); check('ADM-07', 'deleting an empty category: gone, or refused with a message', r.ok ? !(await cats()).some(x => x.name === 'Balloons') : !!r.message, r.message);
  r = await sync(admin, 'adminCategories', (await cats()).filter(x => x.name !== 'Flowers')); check('ADM-07', 'deleting a category with products refused', !r.ok && !!r.message && (await cats()).some(x => x.name === 'Flowers'), r);

  // Customers
  const setUser = async (id, patch) => sync(admin, 'eb.users.v1', (await admin.key('eb.users.v1')).map(u => u.email === id + '@example.invalid' ? { ...u, ...patch } : u));
  const signIn = async id => { const x = new Client(); await x.api('account/csrf'); return (await x.api('account/login-any', 'POST', { email: id + '@example.invalid', password: PASSWORD, role: 'Customer', includeKeys: false })).json; };
  r = await setUser('customer2', { accountAccessStatus: 'Suspended', statusReason: 'Test' });
  check('ADM-08', 'suspended customer: signed out at once and cannot sign in', r.ok && (await c2.api('state/refresh?keys=eb.orders')).json.authenticated === false && (await signIn('customer2')).ok !== true, r.message);
  r = await setUser('customer2', { accountAccessStatus: 'Active', statusReason: '' }); check('ADM-08', 'active again: can sign in', r.ok && (await signIn('customer2')).ok === true, r.message);
  r = await setUser('customer2', { accountAccessStatus: 'Banned' }); check('ADM-08', 'unknown status refused', !r.ok, r);
  r = await setUser('customer2', { accountAccessStatus: 'Active', name: 'Changed by admin', role: 'Admin' }); check('ADM-08', 'role cannot be changed', sql(`SELECT AppRole FROM AspNetUsers WHERE Id=${user('customer2')}`) === 'Customer');
  r = await setUser('admin', { accountAccessStatus: 'Suspended' }); check('ADM-08', 'admin cannot suspend their own account', sql(`SELECT AccountAccessStatus FROM AspNetUsers WHERE Id=${user('admin')}`) === 'Active');
  const o2 = Number(sql(`SELECT COUNT(*) FROM Orders WHERE CustomerId=${user('login-test')}`)); r = await setUser('login-test', { accountAccessStatus: 'Deleted' });
  check('ADM-08', 'deleted customer: cannot sign in, orders kept', r.ok && (await signIn('login-test')).ok !== true && Number(sql(`SELECT COUNT(*) FROM Orders WHERE CustomerId=${user('login-test')}`)) === o2);
  await setUser('login-test', { accountAccessStatus: 'Active', deletedAt: null }); await c.login('login-test');

  // Shop owners and providers
  r = await setUser('shop', { accountAccessStatus: 'Suspended', statusReason: 'Test' }); check('ADM-09', 'suspended shop: signed out, products hidden, orders refused', r.ok && !(await visible()) && (await shop.api('state/refresh?keys=eb.orders')).json.authenticated === false && (await buy())?.ok !== true, r.message);
  r = await setUser('shop', { accountAccessStatus: 'Active' }); check('ADM-09', 'active again: products back', r.ok && !!(await visible()), r.message); await shop.login('shop');
  sql(`UPDATE AspNetUsers SET AccountApprovalStatus='Pending' WHERE Id=${user('activity')}`);
  const services = async (x = c) => (await x.key('eventCoordinatorServices')), days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const actId = sql(`SELECT ${user('activity')}`), coId = sql(`SELECT ${user('coordinator')}`), A = uid('svcA'), C = uid('svcC');
  const service = (id, category, more = {}) => ({ id, name: 'Admin cycle ' + category, category, description: 'Test.', status: 'Active', priceType: 'Custom', startingPrice: 50, durationMinutes: 60, maxGuestCapacity: 10, includedServices: [], ...more });
  r = await setUser('activity', { accountApprovalStatus: 'Rejected', rejectionReason: 'Missing document' }); check('ADM-10', 'application rejected with a reason; provider told', r.ok && sql(`SELECT RejectionReason FROM AspNetUsers WHERE Id=${user('activity')}`) === 'Missing document' && sql(`SELECT COUNT(*) FROM Notifications WHERE RecipientUserId=${user('activity')} AND Type='PROVIDER_REJECTED'`) !== '0', r.message);
  sql(`UPDATE AspNetUsers SET AccountApprovalStatus='Pending', RejectionReason=NULL WHERE Id=${user('activity')}`);
  r = await setUser('activity', { accountApprovalStatus: 'Approved', listingStatus: 'Listed' }); check('ADM-10', 'application approved; provider told', r.ok && sql(`SELECT AccountApprovalStatus FROM AspNetUsers WHERE Id=${user('activity')}`) === 'Approved' && sql(`SELECT COUNT(*) FROM Notifications WHERE RecipientUserId=${user('activity')} AND Type='PROVIDER_APPROVED'`) !== '0', r.message);
  r = await setUser('activity', { accountApprovalStatus: 'Rejected' }); check('ADM-10', 'approved application cannot be rejected later | ' + r.message, !r.ok && !!r.message);
  await act.login('activity');

  // Activities and experiences, availability
  r = await sync(admin, 'eventCoordinatorServices', [...await services(admin), service(A, 'Workshop', { coordinatorId: actId })]); check('ADM-11', 'admin adds a workshop; customers see it', r.ok && !!(await services()).find(s => s.id === A), r.message);
  const svc = async patch => sync(admin, 'eventCoordinatorServices', (await services(admin)).map(s => s.id === A ? { ...s, ...patch } : s));
  r = await svc({ name: 'Pottery evening', startingPrice: 35 }); v = (await services()).find(s => s.id === A); check('ADM-11', 'edit reaches customers and the provider', r.ok && v?.name === 'Pottery evening' && v.startingPrice === 35 && (await services(act)).find(s => s.id === A)?.name === 'Pottery evening', [r.message, v]);
  for (const [n, p] of [['category of another provider', { category: 'Wedding Planning' }], ['price below 0', { startingPrice: -5 }], ['0 participants', { maxGuestCapacity: 0 }]]) { r = await svc(p); check('ADM-11', n + ' refused | ' + r.message, !r.ok && !!r.message); }
  const hours = (x, id, more = {}) => sync(x, 'eventCoordinatorAvailability', [{ id: 'a', coordinatorId: id, acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: true, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [], ...more }]);
  check('ADM-12', 'provider saves hours', (await hours(act, actId)).ok);
  const at = d => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), 7)).toISOString(); };
  const ask = async (d, id = A) => sync(c, 'eb.bookings', [{ id: uid('booking'), serviceId: id, startAt: at(d), bookingDate: at(d).slice(0, 10), bookingTime: '10:00', guestCount: 2, location: 'Amman', notes: '' }]);
  r = await ask(30); check('ADM-12', 'customer books the workshop', r.ok, r.message);
  r = await hours(admin, actId, { acceptBookings: false }); check('ADM-12', 'only the provider changes their hours', (await find(act, 'eventCoordinatorAvailability', (await act.key('eventCoordinatorAvailability'))[0].id)).acceptBookings === true && (await ask(31)).ok);
  await hours(act, actId, { acceptBookings: false }); check('ADM-12', 'provider stops requests: customer cannot book', !(await ask(35)).ok);
  await hours(act, actId);
  r = await svc({ status: 'Inactive' }); check('ADM-11', 'Inactive: hidden and cannot be booked', r.ok && !(await services()).some(s => s.id === A) && !(await ask(32)).ok, r.message); await svc({ status: 'Active' });

  // Directory listing
  r = await sync(admin, 'eventCoordinatorServices', [...await services(admin), service(C, 'Birthday Planning', { coordinatorId: coId })]); await hours(co, coId);
  r = await setUser('coordinator', { listingStatus: 'Hidden' });
  check('ADM-13', 'removed from the directory: listing saved', r.ok && sql(`SELECT ListingStatus FROM ProviderProfiles WHERE UserId=${user('coordinator')}`) === 'Hidden');
  check('ADM-13', 'removed from the directory: services hidden from customers', !(await services()).some(s => s.id === C));
  r = await ask(33, C); check('ADM-13', 'removed from the directory: no new bookings', !r.ok, r);
  check('ADM-13', 'the coordinator still sees their own services', (await services(co)).some(s => s.id === C));
  await setUser('coordinator', { listingStatus: 'Listed' }); check('ADM-13', 'listed again: services back', (await services()).some(s => s.id === C) && (await ask(34, C)).ok);

  // Feedback
  const review = async (rating, comment) => { const o = (await buy()).order.id; for (const s of ['Confirmed', 'Preparing', 'Ready', 'Delivered']) await admin.api(`orders/${o}/transition`, 'POST', { status: s }); const id = uid('review'); r = await sync(c, 'reviews', [{ id, rating, comment, productId: P, orderId: o, targetType: 'Product', status: 'Pending' }]); return id; };
  const shown = async id => (await c2.login('customer2')) && (await c2.key('reviews')).some(x => x.id === id), judge = async (id, decision, reason, x = admin) => (await x.api('review-moderation', 'POST', { id, decision, reason })).json;
  const R1 = await review(5, 'Lovely'); check('ADM-14', 'new review waits for the admin', (await find(admin, 'reviews', R1))?.status === 'Pending' && !(await shown(R1)), r.message);
  check('ADM-14', 'a shop cannot publish', (await judge(R1, 'Published', undefined, shop))?.ok !== true);
  v = await judge(R1, 'Published'); check('ADM-14', 'published: other customers see it', v.ok && await shown(R1), v.message);
  v = await judge(R1, 'Rejected', 'Late'); check('ADM-14', 'decided once', !v.ok);
  const R2 = await review(1, 'Bad words'); v = await judge(R2, 'Rejected'); check('ADM-14', 'rejection needs a reason', !v.ok && !!v.message);
  v = await judge(R2, 'Rejected', 'Language'); check('ADM-14', 'rejected: not shown', v.ok && !(await shown(R2)), v.message);

  const F = uid('fb'), feedback = async () => find(admin, 'customerFeedback', F);
  r = await sync(c, 'customerFeedback', [{ id: F, type: 'Problem', subject: 'Late', message: 'My order was late', rating: 2 }]); check('ADM-16', 'site feedback reaches the admin', r.ok && (await feedback())?.message === 'My order was late' && (await feedback()).status === 'New', r.message);
  const answer = async patch => sync(admin, 'customerFeedback', (await admin.key('customerFeedback')).map(x => x.id === F ? { ...x, ...patch } : x));
  r = await answer({ status: 'Resolved', adminResponse: 'Sorry, fixed.' }); v = await find(c, 'customerFeedback', F); check('ADM-16', 'answer and status reach the customer', r.ok && v.status === 'Resolved' && v.adminResponse === 'Sorry, fixed.', v);
  const replies = async x => (await x.key('eb.notifications.v1')).filter(n => n.type === 'FEEDBACK_REPLY' && n.relatedEntityId === F).length;
  await answer({ status: 'Reviewed' }); check('ADM-25', 'the answer notifies the customer once, not on a status change', await replies(c) === 1 && await replies(c2) === 0, await replies(c));
  await answer({ status: 'Resolved', adminResponse: 'Sorry, fixed today.' }); check('ADM-25', 'a new answer notifies again', await replies(c) === 2, await replies(c));
  r = await answer({ status: 'Banana' }); check('ADM-16', 'unknown status refused', !r.ok && !!r.message);
  await sync(admin, 'customerFeedback', []); check('ADM-16', 'feedback is never deleted', !!(await feedback()));
  check('ADM-16', 'another customer does not see it', !(await find(c2, 'customerFeedback', F)));
  r = await sync(c, 'customerFeedback', [{ id: '"><img src=x>', message: 'x' }]); check('ADM-17', 'record id with HTML refused | ' + r.message, !r.ok && !!r.message);
  const adminPage = (await page(admin, '/Admin/admin-feedback')).text; check('ADM-16', 'the admin page receives the feedback', adminPage.includes(F));

  // Reports
  const state = async p => { const t = (await page(admin, '/Admin/admin-' + p)).text, m = t.match(/id="elora-page-state">([\s\S]*?)<\/script>/); return JSON.parse(m[1]).keys; };
  const a = await state('analytics'); for (const [k, q] of [['eb.orders', 'Orders'], ['eb.bookings', 'Bookings'], ['shopProducts', 'Products'], ['eb.payments', 'Payments']]) check('ADM-15', 'analytics receives every row of ' + q, a[k]?.length === Number(sql('SELECT COUNT(*) FROM ' + q)), [a[k]?.length, sql('SELECT COUNT(*) FROM ' + q)]);
  const cu = await state('customers'), se = await state('services'); check('ADM-19', 'customers and services pages receive orders and bookings', cu['eb.orders']?.length > 0 && cu['eb.bookings']?.length > 0 && se['eb.bookings']?.length > 0);
  const d = await state('dashboard'); for (const [k, q] of [['eb.orders', 'Orders'], ['eb.bookings', 'Bookings'], ['shopProducts', 'Products']]) check('ADM-15', 'dashboard receives every row of ' + q, d[k]?.length === Number(sql('SELECT COUNT(*) FROM ' + q)), [d[k]?.length]);
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
