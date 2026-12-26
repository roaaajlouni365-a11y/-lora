// End-to-end check of the platform cycle over HTTP: order, booking, updates, completion, review.
// Writes data, so it only accepts an isolated fixture site on 127.0.0.1 (tests/login-flow-tests --auth-ui) and
// never the normal development port. Usage: node tests/platform-cycle/cycle.cjs http://127.0.0.1:PORT DATABASE
'use strict';
const { execFileSync } = require('node:child_process');
const base = process.argv[2], database = process.argv[3];
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
if (!/^EloraLoginTest_[0-9a-f]{32}$/.test(database || '')) throw Error('Only an isolated login test database is allowed.');
const PASSWORD = 'IsolatedLogin123!'; // fixture value from tests/login-flow-tests
const sql = q => execFileSync('sqlcmd', ['-S', 'localhost', '-E', '-d', database, '-h', '-1', '-W', '-w', '4000', '-Q', 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; ' + q], { encoding: 'utf8' }).trim();
const results = [];
const check = (id, name, ok, actual) => { results.push({ id, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok && !actual ? '' : ' | ' + (typeof actual === 'string' ? actual : JSON.stringify(actual))}`); };
const role = { Customer: 'Customer', shopOwner: 'ShopOwner', EventCoordinator: 'EventCoordinator', Admin: 'Admin' };

class Client {
  constructor(id, area) { this.id = id; this.area = area; this.jar = new Map(); }
  async raw(path, method = 'GET', body, csrf = true) {
    const headers = { Accept: 'application/json', Cookie: [...this.jar].map(([k, v]) => k + '=' + v).join('; ') };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (csrf && method !== 'GET') headers['X-XSRF-TOKEN'] = decodeURIComponent(this.jar.get('XSRF-TOKEN-' + role[this.area]) || '');
    const r = await fetch(base + path, { method, headers, redirect: 'manual', body: body === undefined ? undefined : JSON.stringify(body) });
    for (const c of r.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); v.join('=') ? this.jar.set(k, v.join('=')) : this.jar.delete(k); }
    // The account endpoints allow 20 requests a minute; wait for the next window instead of failing.
    if (r.status === 429 && path.includes('/api/account/') && !this.waited) { this.waited = true; await new Promise(done => setTimeout(done, 61000)); try { return await this.raw(path, method, body, csrf); } finally { this.waited = false; } }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) {}
    return { status: r.status, json, text, location: r.headers.get('location') || '' };
  }
  api(path, method, body, csrf) { return this.raw(`/${this.area}/api/${path}`, method, body, csrf); }
  async login() {
    const door = this.area === 'Admin' ? 'Admin' : 'Customer', via = new Client(this.id, door); via.jar = this.jar;
    await via.api('account/csrf');
    const r = await via.api('account/' + (door === 'Admin' ? 'login' : 'login-any'), 'POST', { email: this.id + '@example.invalid', password: PASSWORD, role: door, includeKeys: false });
    if (!r.json?.ok) throw Error('Sign-in failed for ' + this.id + ' ' + r.status + ' ' + r.text.slice(0, 200));
    await this.api('state/refresh'); if (!this.jar.has('XSRF-TOKEN-' + role[this.area])) await this.api('account/csrf'); return this;
  }
  async key(name) { return (await this.api('state/refresh?keys=' + encodeURIComponent(name))).json.keys[name]; }
  sync(key, value) { return this.api('sync', 'POST', { key, value }); }
  notes() { return this.key('eb.notifications.v1'); }
}
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const delivery = { fullName: 'Test Customer', phone: '0790000000', email: 'login-test@example.invalid', city: 'Amman', address: 'Test street 1' };

(async () => {
  const c1 = await new Client('login-test', 'Customer').login(), c2 = await new Client('customer2', 'Customer').login();
  const shop = await new Client('shop', 'shopOwner').login(), shop2 = await new Client('shop2', 'shopOwner').login(), admin = await new Client('admin', 'Admin').login();
  const providers = {}; for (const id of ['coordinator', 'photographer', 'activity']) providers[id] = await new Client(id, 'EventCoordinator').login();
  const pending = await new Client('pending', 'EventCoordinator').login(), anon = new Client('', 'Customer');
  const C1 = 'isolated-login-user';

  // Roles
  const home = { Customer: 'customer-account', shopOwner: 'shopowner-dashboard', EventCoordinator: 'coordinator-dashboard', Admin: 'admin-dashboard' };
  for (const c of [c1, shop, providers.coordinator, providers.photographer, providers.activity, admin]) {
    const r = await c.raw(`/${c.area}/${home[c.area]}`); check('ROLE-01', c.id + ' opens its home page', r.status === 200, r.status === 200 ? '' : r.status + ' ' + r.location);
    for (const other of Object.keys(home).filter(a => a !== c.area && a !== 'Customer')) { const x = await c.raw(`/${other}/${home[other]}`); if (x.status !== 302 || !/login/.test(x.location)) check('ROLE-02', c.id + ' refused at ' + other, false, x.status + ' ' + x.location); }
  }
  check('ROLE-02', 'no role opens another role\'s page', !results.some(r => r.id === 'ROLE-02' && !r.ok));
  for (const page of ['/Customer/customer-orders', '/Customer/customer-bookings', '/shopOwner/shopowner-orders', '/EventCoordinator/coordinator-bookings', '/Admin/admin-orders']) { const r = await anon.raw(page); check('ROLE-03', 'signed out at ' + page, r.status === 302 && /login/.test(r.location), r.status + ' ' + r.location); }
  { const r = await pending.raw('/EventCoordinator/coordinator-bookings'); check('ROLE-04', 'pending provider', /pending-approval/.test(r.location), r.location); }

  // Products
  const A = uid('prdA'), B = uid('prdB'), L = uid('prdL');
  const product = (id, name, price, stock) => ({ id, name, category: 'Gifts', price, stockQuantity: stock, lowStockLimit: 1, description: 'Cycle test product.', status: 'Active' });
  let r = await shop.sync('shopProducts', [product(A, 'Cycle gift A', 10, 50), product(L, 'Cycle last piece', 5, 1)]); check('SETUP', 'shop adds products', r.json?.ok, r.json?.message);
  r = await shop2.sync('shopProducts', [product(B, 'Cycle gift B', 20, 50)]); check('SETUP', 'shop2 adds a product', r.json?.ok, r.json?.message);
  const stock = id => Number(sql(`SELECT StockQuantity FROM Products WHERE ClientId='${id}'`));
  const orders = () => Number(sql('SELECT COUNT(*) FROM Orders'));
  const order = (c, items, extra = {}) => c.api('orders', 'POST', { requestId: uid('req'), items, delivery, paymentMethod: 'Cash on Delivery', ...extra });
  const move = (c, id, status, reason, providerId) => c.api(`orders/${id}/transition`, 'POST', { status, reason, providerId });

  const req = uid('req'), both = [{ id: A, quantity: 2, price: 10 }, { id: B, quantity: 1, price: 20 }];
  r = await order(c1, both, { requestId: req }); const o1 = r.json?.order;
  check('ORD-01', 'order from two shops: total 43, two parts', r.json?.ok && o1.total === 43 && Object.keys(o1.fulfillments).length === 2, r.json?.message || { total: o1?.total, parts: Object.keys(o1?.fulfillments || {}).length });
  const s1 = (await shop.key('eb.orders')).find(o => o.id === o1.id), s2 = (await shop2.key('eb.orders')).find(o => o.id === o1.id);
  check('ORD-02', 'each shop receives only its items', s1?.items.length === 1 && s1.items[0].id === A && s2?.items.length === 1 && s2.items[0].id === B, { shop: s1?.items.map(i => i.name), shop2: s2?.items.map(i => i.name) });
  const ad = (await admin.key('eb.orders')).find(o => o.id === o1.id); check('ORD-03', 'admin sees the same number and total', ad?.orderNumber === o1.orderNumber && ad.total === 43);
  for (const c of [c1, shop, shop2, admin]) check('ORD-04', 'notification for ' + c.id, (await c.notes()).some(n => JSON.stringify(n).includes(o1.id)));
  const dup = await Promise.all([1, 2, 3].map(() => order(c1, both, { requestId: req }))); check('ORD-05', 'same checkout sent 3 more times together', dup.every(d => d.json?.ok && d.json.order.id === o1.id), dup.map(d => d.status + ':' + (d.json?.message || d.json?.order?.id)));
  const before = orders();
  for (const [name, items, extra] of [['empty cart', []], ['missing address', both, { delivery: { ...delivery, address: '' } }], ['bad phone', both, { delivery: { ...delivery, phone: 'abc' } }], ['bad email', both, { delivery: { ...delivery, email: 'x' } }], ['zero quantity', [{ id: A, quantity: 0 }]], ['negative quantity', [{ id: A, quantity: -2 }]], ['fractional quantity', [{ id: A, quantity: 1.5 }]], ['changed price', [{ id: A, quantity: 1, price: 1 }]], ['more than stock', [{ id: A, quantity: 999 }]], ['unknown product', [{ id: 'nope', quantity: 1 }]], ['unknown payment', both, { paymentMethod: 'Gold' }], ['no request id', both, { requestId: '' }]]) {
    r = await order(c1, items, extra); check('ORD-06', name + ' refused', r.json && !r.json.ok && r.json.message, r.status + ' ' + (r.json?.message || r.text.slice(0, 120)));
  }
  check('ORD-06', 'refused orders saved nothing', orders() === before); check('ORD-07', 'stock reduced once', stock(A) === 48 && stock(B) === 49, [stock(A), stock(B)]);
  r = await move(shop, o1.id, 'Delivered'); check('ORD-08', 'Pending to Delivered refused', !r.json?.ok, r.json?.message);
  r = await move(shop2, o1.id, 'Confirmed', '', 'shop'); check('ORD-14', 'shop2 naming shop changes only its own part', sql(`SELECT f.Status FROM OrderFulfillments f JOIN Orders o ON o.Id=f.OrderId WHERE o.ClientId='${o1.id}' AND f.ShopOwnerId='shop'`) === 'Pending');
  r = await c2.api(`orders/${o1.id}`); check('ORD-13', 'another customer cannot read the order', r.status === 404, String(r.status));
  r = await c2.api(`orders/${o1.id}/cancel`, 'POST', { reason: 'x' }); check('ORD-13', 'another customer cannot cancel it', !r.json?.ok, r.json?.message);
  r = await move(c1, o1.id, 'Delivered', '', 'shop'); check('ORD-13', 'customer cannot deliver their own order', !r.json?.ok, r.json?.message);
  r = await admin.api(`orders/${o1.id}/collect-cash`, 'POST', { reason: 'R1' }); check('ORD-17', 'cash before delivery refused', !r.json?.ok, r.json?.message);
  const twice = await Promise.all([move(shop, o1.id, 'Confirmed'), move(shop, o1.id, 'Confirmed')]);
  check('ORD-16', 'same status twice at once: saved once, clear answer', twice.filter(x => x.json?.ok).length === 1 && twice.every(x => x.status === 200 && x.json), twice.map(x => x.status + ' ' + (x.json?.message || x.text.slice(0, 60))));
  for (const st of ['Preparing', 'Ready', 'Out for Delivery', 'Delivered']) {
    r = await move(shop, o1.id, st); const part = o => Object.values(o.fulfillments).find(f => (f.shopOwnerId || f.providerId) === 'shop' || /Fixture shop$/.test(f.storeName || f.providerName || ''))?.status;
    const mine = (await c1.api('orders/' + o1.id)).json.order, all = (await admin.key('eb.orders')).find(o => o.id === o1.id);
    check('ORD-09', st + ' seen by customer and admin', r.json?.ok && part(mine) === st && part(all) === st, [r.json?.message, part(mine), part(all)]);
    if (st === 'Preparing') { const x = await c1.api(`orders/${o1.id}/cancel`, 'POST', { reason: 'late' }); check('ORD-12', 'cancel after Preparing refused', !x.json?.ok, x.json?.message); }
  }
  check('ORD-09', 'customer told about delivery', (await c1.notes()).some(n => /Delivered/.test(JSON.stringify(n)) && JSON.stringify(n).includes(o1.id)));
  for (const st of ['Preparing', 'Ready', 'Out for Delivery', 'Delivered']) await move(shop2, o1.id, st);
  check('ORD-09', 'whole order Delivered', (await c1.api('orders/' + o1.id)).json.order.status === 'Delivered');
  const cash = await Promise.all([1, 2].map(() => admin.api(`orders/${o1.id}/collect-cash`, 'POST', { reason: 'R1' })));
  check('ORD-17', 'cash after delivery, twice: one payment', cash.every(x => x.json?.ok) && sql(`SELECT COUNT(*) FROM Payments p JOIN Orders o ON o.Id=p.OrderId WHERE o.ClientId='${o1.id}'`) === '1', cash.map(x => x.json?.message || x.status));
  r = await shop.api(`orders/${o1.id}/collect-cash`, 'POST', { reason: 'R1' }); check('ORD-17', 'shop owner cannot confirm cash', r.status === 404, String(r.status));
  // Reject and cancel
  const sA = stock(A); r = await order(c1, [{ id: A, quantity: 3 }]); const o2 = r.json.order;
  r = await move(shop, o2.id, 'Rejected', ' '); check('ORD-10', 'rejection without a reason refused', !r.json?.ok, r.json?.message);
  r = await move(shop, o2.id, 'Rejected', 'Out of ribbon'); check('ORD-10', 'rejection with a reason; stock returns', r.json?.ok && stock(A) === sA && (await c1.api('orders/' + o2.id)).json.order.status === 'Rejected', [stock(A), sA]);
  r = await move(shop, o2.id, 'Confirmed'); check('ORD-10', 'closed order cannot reopen', !r.json?.ok, r.json?.message);
  r = await order(c1, both); const o3 = r.json.order; const cancels = await Promise.all([1, 2].map(() => c1.api(`orders/${o3.id}/cancel`, 'POST', { reason: 'Changed my mind' })));
  check('ORD-11', 'customer cancels twice at once: once, stock returned once', cancels.filter(x => x.json?.ok).length === 1 && cancels.every(x => x.status === 200) && stock(A) === sA, cancels.map(x => x.status + ' ' + (x.json?.message || x.text.slice(0, 60))));
  check('ORD-11', 'shop told about the cancellation', (await shop.notes()).some(n => /cancel/i.test(JSON.stringify(n)) && JSON.stringify(n).includes(o3.id)));
  const last = await Promise.all([order(c1, [{ id: L, quantity: 1 }]), order(c2, [{ id: L, quantity: 1 }], { delivery: { ...delivery, email: 'customer2@example.invalid' } })]);
  check('ORD-15', 'last item, two customers together', last.filter(x => x.json?.ok).length === 1 && last.every(x => x.status === 200 && (x.json.ok || x.json.message)) && stock(L) === 0, last.map(x => x.status + ' ' + (x.json?.message || (x.json?.ok ? 'ok' : x.text.slice(0, 80)))));

  // Several shoppers at the same moment: every request gets an answer and stock stays exact.
  const M = uid('prdM'); await shop.sync('shopProducts', [product(M, 'Cycle burst', 4, 5)]);
  const burst = await Promise.all([c1, c2, c1, c2, c1, c2, c1, c2].map((c, i) => order(c, [{ id: M, quantity: 1 }], { delivery: { ...delivery, address: 'Burst ' + i } })));
  check('ORD-15', '8 orders together for 5 pieces', burst.filter(x => x.json?.ok).length === 5 && burst.every(x => x.status === 200 && (x.json.ok || x.json.message)) && stock(M) === 0, burst.map(x => x.status + ' ' + (x.json?.message || (x.json?.ok ? 'ok' : x.text.slice(0, 60)))));

  // Bookings
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const category = { coordinator: 'Birthday Planning', photographer: 'Event Photography', activity: 'Workshop' }, service = {};
  for (const [id, p] of Object.entries(providers)) {
    r = await p.sync('eventCoordinatorAvailability', [{ id: 'a', coordinatorId: id, providerId: 'fixture-' + id, acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: true, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [] }]);
    service[id] = uid('svc'); const x = await p.sync('eventCoordinatorServices', [{ id: service[id], name: 'Cycle ' + id, category: category[id], description: 'Cycle test service.', status: 'Active', priceType: 'Custom', startingPrice: 50, durationMinutes: 60, maxGuestCapacity: 10, includedServices: [] }]);
    check('SETUP', id + ' hours and service', r.json?.ok && x.json?.ok && sql(`SELECT COUNT(*) FROM ProviderAvailability WHERE ProviderId='${id}' AND IsEnabled=1`) === '7', [r.json?.message, x.json?.message]);
  }
  const at = (d, h) => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), h - 3)).toISOString(); }; // Amman is UTC+3
  const book = async (c, sid, startAt, extra = {}) => { const id = uid('booking'); const x = await c.sync('eb.bookings', [{ id, serviceId: sid, startAt, bookingDate: startAt.slice(0, 10), bookingTime: '10:00', guestCount: 2, ...extra }]); return { id, ok: x.json?.ok && x.json.keys['eb.bookings'].some(b => b.id === id), message: x.json?.message, status: x.status }; };
  const act = (c, id, body) => c.sync('eb.bookings', [{ id, ...body }]), status = id => sql(`SELECT Status FROM Bookings WHERE ClientId='${id}'`);
  const offer = async (p, id, price = 75) => { const x = await act(p, id, { bookingAction: 'SendQuote', quotePrice: price, quoteTerms: 'Everything included' }); return { ...x, quote: x.json?.keys?.['eb.bookings']?.find(b => b.id === id)?.quote }; };
  let day = 10; const done = {};
  for (const [id, p] of Object.entries(providers)) {
    const b = await book(c1, service[id], at(day, 10)); done[id] = b.id;
    check('BKG-01', id + ' request saved and received', b.ok && status(b.id) === 'Pending' && (await p.key('eb.bookings')).some(x => x.id === b.id), b.message);
    for (const c of [c1, p, admin]) check('BKG-02', `${id}: notification for ${c.id}`, (await c.notes()).some(n => JSON.stringify(n).includes(b.id)));
    const q = await offer(p, b.id); check('BKG-05', id + ' offer saved', q.json?.ok && q.quote?.status === 'Offered', q.json?.message);
    r = await act(c1, b.id, { bookingAction: 'AcceptQuote', quoteId: q.quote?.id }); check('BKG-06', id + ' accepted: Confirmed at 75', r.json?.ok && status(b.id) === 'Confirmed' && Number(sql(`SELECT Price FROM Bookings WHERE ClientId='${b.id}'`)) === 75, r.json?.message);
    r = await act(p, b.id, { status: 'Completed' }); check('BKG-09', id + ' early completion refused', !r.json?.ok && status(b.id) === 'Confirmed', r.json?.message);
    sql(`UPDATE Bookings SET StartAt=DATEADD(hour,-3,SYSUTCDATETIME()),EndAt=DATEADD(hour,-2,SYSUTCDATETIME()) WHERE ClientId='${b.id}'`);
    r = await act(p, b.id, { status: 'In Progress' }); const x = await act(p, b.id, { status: 'Completed' });
    check('BKG-10', id + ' completed; customer and admin see it', r.json?.ok && x.json?.ok && [c1, admin].length === 2 && (await c1.key('eb.bookings')).find(v => v.id === b.id).status === 'Completed' && (await admin.key('eb.bookings')).find(v => v.id === b.id).status === 'Completed', [r.json?.message, x.json?.message]);
    day++;
  }
  const co = providers.coordinator, sid = service.coordinator;
  for (const [name, start, extra] of [['past date', at(-2, 10)], ['closed hours', at(12, 20)], ['too many guests', at(12, 10), { guestCount: 99 }], ['zero guests', at(12, 10), { guestCount: 0 }], ['wrong duration', at(12, 10), { endAt: at(12, 15) }], ['unknown service', at(12, 10), { serviceId: 'nope' }]]) { const b = await book(c1, sid, start, extra); check('BKG-03', name + ' refused', !b.ok && b.message, b.message || b); }
  const same = uid('booking'), row = { id: same, serviceId: sid, startAt: at(20, 10), guestCount: 2 }; await Promise.all([c1.sync('eb.bookings', [row]), c1.sync('eb.bookings', [row]), c1.sync('eb.bookings', [{ ...row, id: uid('booking') }])]);
  check('BKG-04', 'same request three times at once: one booking', sql(`SELECT COUNT(*) FROM Bookings WHERE CustomerId='${C1}' AND StartAt='${at(20, 10).slice(0, 19)}'`) === '1');
  const only = sql(`SELECT ClientId FROM Bookings WHERE CustomerId='${C1}' AND StartAt='${at(20, 10).slice(0, 19)}'`);
  for (const [name, body] of [['zero price', { quotePrice: 0, quoteTerms: 'x' }], ['negative price', { quotePrice: -5, quoteTerms: 'x' }], ['three decimals', { quotePrice: 1.234, quoteTerms: 'x' }], ['no terms', { quotePrice: 5, quoteTerms: ' ' }]]) { r = await act(co, only, { bookingAction: 'SendQuote', ...body }); check('BKG-05', name + ' refused', !r.json?.ok, r.json?.message); }
  r = await act(providers.activity, only, { bookingAction: 'SendQuote', quotePrice: 5, quoteTerms: 'x' }); check('BKG-11', 'another provider cannot send an offer', !(await co.key('eb.bookings')).find(b => b.id === only).quote);
  await act(c2, only, { status: 'Cancelled', statusReason: 'x' }); check('BKG-11', 'another customer cannot cancel', status(only) === 'Pending');
  r = await act(c1, only, { status: 'Confirmed' }); check('BKG-11', 'customer cannot confirm without an offer', !r.json?.ok && status(only) === 'Pending', r.json?.message);
  let q = await offer(co, only); r = await act(c1, only, { bookingAction: 'DeclineQuote', quoteId: q.quote.id }); check('BKG-07', 'decline without a reason refused', !r.json?.ok, r.json?.message);
  r = await act(c1, only, { bookingAction: 'DeclineQuote', quoteId: q.quote.id, quoteResponseReason: 'Too expensive' }); check('BKG-07', 'declined with a reason: Cancelled, provider told', r.json?.ok && status(only) === 'Cancelled' && (await co.notes()).some(n => /declin/i.test(JSON.stringify(n)) && JSON.stringify(n).includes(only)), r.json?.message);
  const rej = await book(c1, sid, at(21, 10)); r = await act(co, rej.id, { status: 'Rejected' }); check('BKG-08', 'provider decline without a reason refused', !r.json?.ok, r.json?.message);
  r = await act(co, rej.id, { status: 'Rejected', statusReason: 'Fully booked' }); check('BKG-08', 'provider declined; customer told why', r.json?.ok && status(rej.id) === 'Rejected' && JSON.stringify((await c1.key('eb.bookings')).find(b => b.id === rej.id)).includes('Fully booked'), r.json?.message);
  const x1 = await book(c1, sid, at(22, 10)), x2 = await book(c2, sid, at(22, 10)), q1 = await offer(co, x1.id), q2 = await offer(co, x2.id);
  let pair = await Promise.all([act(c1, x1.id, { bookingAction: 'AcceptQuote', quoteId: q1.quote.id }), act(c2, x2.id, { bookingAction: 'AcceptQuote', quoteId: q2.quote.id })]);
  check('BKG-12', 'same time accepted by two customers together: one confirmed', pair.filter(p => p.json?.ok).length === 1 && [status(x1.id), status(x2.id)].sort().join() === 'Confirmed,Pending', pair.map(p => p.json?.message || 'ok'));
  const y = await book(c1, sid, at(23, 10)), qy = await offer(co, y.id); pair = await Promise.all([1, 2].map(() => act(c1, y.id, { bookingAction: 'AcceptQuote', quoteId: qy.quote.id })));
  check('BKG-13', 'same offer accepted twice at once: once', pair.filter(p => p.json?.ok).length === 1 && status(y.id) === 'Confirmed', pair.map(p => p.json?.message || 'ok'));
  r = await act(c1, y.id, { status: 'Cancelled', statusReason: 'Plans changed' }); check('BKG-14', 'confirmed booking cancelled; provider told', r.json?.ok && status(y.id) === 'Cancelled' && (await co.notes()).some(n => /cancel/i.test(JSON.stringify(n)) && JSON.stringify(n).includes(y.id)), r.json?.message);

  // Reviews
  const review = (c, body) => { const id = uid('review'); return c.sync('reviews', [{ id, rating: 5, comment: 'Cycle test review', ...body }]).then(x => ({ id, ok: x.json?.ok, message: x.json?.message })); };
  let v = await review(c1, { productId: A, orderId: o2.id }); check('REV-01', 'rejected order cannot be reviewed', !v.ok, v.message);
  v = await review(c1, { serviceId: sid, bookingId: y.id }); check('REV-01', 'cancelled booking cannot be reviewed', !v.ok, v.message);
  v = await review(c1, { productId: A }); check('REV-01', 'review without a purchase refused', !v.ok, v.message);
  v = await review(c2, { productId: A, orderId: o1.id }); check('REV-01', 'another customer\'s purchase refused', !v.ok, v.message);
  for (const rating of [0, 6]) { v = await review(c1, { productId: A, orderId: o1.id, rating }); check('REV-03', 'rating ' + rating + ' refused', !v.ok, v.message); }
  const targets = [['product', { productId: A, orderId: o1.id, targetType: 'Product', targetName: 'Cycle gift A' }, shop], ...Object.entries(done).map(([id, bid]) => [id, { serviceId: service[id], bookingId: bid, targetType: 'Service' }, providers[id]])];
  for (const [name, body, owner] of targets) {
    v = await review(c1, body); check('REV-02', name + ' review saved as Pending', v.ok && sql(`SELECT Status FROM Reviews WHERE ClientId='${v.id}'`) === 'Pending', v.message);
    const hidden = !((await anon.api('state?requestedKeys=reviews')).json.keys.reviews || []).some(x => x.id === v.id);
    const again = await review(c1, body); check('REV-03', name + ' second review refused', !again.ok, again.message);
    r = await admin.api('review-moderation', 'POST', { id: v.id, decision: 'Published' });
    const shown = ((await anon.api('state?requestedKeys=reviews')).json.keys.reviews || []).some(x => x.id === v.id);
    check('REV-02', name + ' public only after approval', hidden && r.json?.ok && shown, [hidden, r.status, r.json?.message, shown]);
    r = await owner.sync('reviews', [{ id: v.id, providerReply: 'Thank you!' }]); check('REV-04', name + ' reply reaches the customer', JSON.stringify((await c1.key('reviews')).find(x => x.id === v.id)).includes('Thank you!'), r.json?.message);
  }

  // The provider pages read their data from the page itself: without the bookings their reviews and chats stay empty.
  for (const id of Object.keys(done)) for (const page of ['reviews', 'profile', 'messages', 'dashboard']) {
    const html = (await providers[id].raw('/EventCoordinator/coordinator-' + page)).text;
    const keys = JSON.parse((html.match(/id="elora-page-state">([\s\S]*?)<\/script>/) || [])[1] || '{}').keys || {};
    const list = v => typeof v === 'string' ? JSON.parse(v) : v || [];
    const ok = list(keys['eb.bookings']).some(b => b.id === done[id]) && (page === 'messages' || list(keys.reviews).some(x => x.bookingId === done[id]));
    check('REV-05', id + ' ' + page + ' page receives its bookings' + (page === 'messages' ? '' : ' and reviews'), ok, Object.keys(keys));
  }

  // Sessions
  r = await c1.api('orders', 'POST', { requestId: uid('req'), items: both, delivery }, false); check('SES-02', 'order without token refused', r.status === 400, String(r.status));
  const n = orders(); await c2.api('account/logout', 'POST', {}); r = await order(c2, both); check('SES-01', 'order after sign-out refused, nothing saved', !r.json?.ok && orders() === n, r.status + ' ' + r.json?.message);
  r = await c2.sync('eb.bookings', [{ id: uid('booking'), serviceId: sid, startAt: at(25, 10) }]); check('SES-01', 'booking after sign-out refused', r.status === 401, r.status + ' ' + r.json?.message);

  const failed = results.filter(x => !x.ok); console.log(`RESULT ${results.length - failed.length} passed, ${failed.length} failed`);
  process.exitCode = failed.length ? 1 : 0;
})().catch(e => { console.error('STOPPED', e); process.exitCode = 2; });
