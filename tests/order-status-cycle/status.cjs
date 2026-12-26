// Usage: node tests/order-status-cycle/status.cjs http://127.0.0.1:PORT DATABASE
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
  async cart(body) { return (await this.api('cart', body ? 'POST' : 'GET', body)).json; }
  add(id, quantity = 1, more = {}) { return this.cart({ action: 'add', item: { id, quantity, ...more } }); }
}
const delivery = { fullName: 'Test Customer', phone: '0790000000', email: 'login-test@example.invalid', city: 'Amman', area: 'Abdoun', address: 'Test street 1' };
(async () => {
  const [c, other, shop, admin, coord] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('shopOwner').login('shop'), new Client('Admin').login('admin'), new Client('EventCoordinator').login('coordinator').catch(() => null)]);
  const P = uid('stP');
  let r = await shop.api('sync', 'POST', { key: 'shopProducts', value: [{ id: P, name: 'Status test', category: 'Gifts', price: 20, stockQuantity: 500, lowStockLimit: 1, description: 'Status test product.', status: 'Active' }] });
  check('SETUP', 'product added', r.json?.ok, r.json);
  const stock = () => Number(sql(`SELECT StockQuantity FROM Products WHERE ClientId='${P}'`));
  const place = async (more = {}) => (await c.api('orders', 'POST', { requestId: uid('req'), items: [{ id: P, quantity: 1, price: 20 }], delivery: { ...delivery, ...more }, paymentMethod: 'Cash on Delivery' })).json.order.id;
  const move = (id, status, who = shop, reason, trackingNumber) => who.api(`orders/${id}/transition`, 'POST', { status, reason, trackingNumber }).then(x => x.json || { ok: false, status: x.status });
  const row = id => sql(`SELECT o.Status+'/'+f.Status FROM Orders o JOIN OrderFulfillments f ON f.OrderId=o.Id WHERE o.ClientId='${id}'`);
  const set = (id, s) => sql(`UPDATE Orders SET Status='${s}' WHERE ClientId='${id}'; UPDATE f SET Status='${s}' FROM OrderFulfillments f JOIN Orders o ON o.Id=f.OrderId WHERE o.ClientId='${id}'; UPDATE i SET StockRestored=0 FROM OrderItems i JOIN Orders o ON o.Id=i.OrderId WHERE o.ClientId='${id}'`);
  const history = id => sql(`SELECT h.Status FROM OrderStatusHistory h JOIN Orders o ON o.Id=h.OrderId WHERE o.ClientId='${id}' AND h.FulfillmentId IS NOT NULL ORDER BY h.Id`).split(/\r?\n/).filter(Boolean).map(x => x.trim());
  const notes = (id, role) => sql(`SELECT Type FROM Notifications WHERE RelatedEntityId='${id}' AND RecipientRole='${role}' ORDER BY Id`).split(/\s+/).filter(Boolean);
  const steps = ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'];

  // Every possible change, tried by the shop and by the admin
  const all = ['Pending', ...steps, 'Rejected', 'Cancelled', 'Completed', 'Reviewed', 'Processing', 'delivered', 'Anything'];
  const allowed = { Pending: ['Confirmed', 'Rejected', 'Cancelled'], Confirmed: ['Preparing', 'Cancelled'], Preparing: ['Ready'], Ready: ['Out for Delivery', 'Delivered'], 'Out for Delivery': ['Delivered'], Delivered: [], Rejected: [], Cancelled: [] };
  const matrix = await place();
  for (const [who, name] of [[shop, 'shop'], [admin, 'admin']]) for (const from of Object.keys(allowed)) {
    const wrong = [];
    for (const to of all) {
      set(matrix, from); r = await move(matrix, to, who, 'Test');
      const want = allowed[from].includes(to), end = want ? to : from;
      if (r.ok !== want || row(matrix) !== end + '/' + end) wrong.push([to, r.ok, r.message, row(matrix)]);
    }
    check('ST-01', `${name}: from ${from} only to ${allowed[from].join(', ') || 'nothing'}`, !wrong.length, wrong);
  }

  // The full path, its history, messages and the customer's view
  const a = await place(); check('ST-02', 'new order is Pending', row(a) === 'Pending/Pending', row(a));
  const review = (id = a) => c.api('sync', 'POST', { key: 'reviews', value: [{ id: uid('review'), rating: 5, comment: 'Status test', productId: P, orderId: id, targetType: 'Product' }] }).then(x => x.json);
  let early = 0;
  for (const s of steps) {
    if ((await review()).ok) early++;
    r = await move(a, s); const d = (await c.api('orders/' + a)).json.order;
    check('ST-03', 'customer sees ' + s + ' with its time', r.ok && d.status === s && d.statusHistory.some(h => h.status === s && Date.parse(h.timestamp) > Date.now() - 60000), [r.message, d.status]);
    check('ST-04', 'customer can cancel only before preparation: ' + s, d.canCancel === (s === 'Confirmed'), d.canCancel);
  }
  check('ST-05', 'history holds each status once, in order', history(a).join() === ['Pending', ...steps].join(), history(a));
  check('ST-06', 'one customer message for each status', notes(a, 'Customer').filter(t => t !== 'ORDER_CREATED').join() === 'ORDER_CONFIRMED,ORDER_PREPARING,ORDER_READY,ORDER_OUT_FOR_DELIVERY,ORDER_DELIVERED', notes(a, 'Customer'));
  check('ST-07', 'no review before Delivered', early === 0, early);
  r = await review(); check('ST-07', 'review after Delivered', r.ok, r); r = await review(); check('ST-07', 'only one review', !r.ok, r);
  check('ST-07', 'the order stays Delivered after the review', row(a) === 'Delivered/Delivered', row(a));

  // Completed and Reviewed: shown after Delivered, not order statuses
  const view = async id => { const d = (await c.api('orders/' + id)).json.order; return [d.status, !!d.completedAt, !!d.reviewedAt].join(); };
  check('ST-21', 'delivered and reviewed, cash not recorded: not completed yet', await view(a) === 'Delivered,false,true', await view(a));
  await admin.api(`orders/${a}/collect-cash`, 'POST', { reason: 'Receipt' }); check('ST-21', 'cash recorded: completed', await view(a) === 'Delivered,true,true', await view(a));
  const n = await place(); for (const s of steps) { check('ST-21', 'before ' + s + ': neither step', (await view(n)).endsWith(',false,false'), await view(n)); await move(n, s); }

  // Cancelling
  for (const from of ['Pending', 'Confirmed', ...steps.slice(1), 'Rejected', 'Cancelled']) {
    const id = await place(); set(id, from); const before = stock(); r = (await c.api(`orders/${id}/cancel`, 'POST', { reason: 'Test' })).json;
    const can = ['Pending', 'Confirmed'].includes(from); check('ST-08', `customer cancels from ${from}: ${can ? 'allowed' : 'refused'}`, r.ok === can && stock() === before + (can ? 1 : 0) && row(id).startsWith(can ? 'Cancelled' : from), [r.message, row(id)]);
  }
  const b = await place(); r = await move(b, 'Rejected'); check('ST-09', 'rejecting needs a reason', !r.ok && r.message, r);
  r = await move(b, 'Cancelled', admin, '  '); check('ST-09', 'cancelling as admin needs a reason', !r.ok && r.message, r);
  r = await move(b, 'Rejected', shop, 'No flowers today'); const seen = (await c.api('orders/' + b)).json.order; check('ST-09', 'customer sees Rejected and the reason', r.ok && seen.status === 'Rejected' && JSON.stringify(seen).includes('No flowers today'), seen.status);

  // Who may change it
  const e = await place();
  r = await move(e, 'Confirmed', c); check('ST-10', 'customer cannot confirm', !r.ok, r);
  r = (await other.api(`orders/${e}/cancel`, 'POST', { reason: 'x' })).json; check('ST-10', 'another customer cannot cancel', !r.ok, r);
  if (coord) { r = await move(e, 'Confirmed', coord); check('ST-10', 'coordinator cannot change it', !r.ok, r); }
  r = await move(e, 'Confirmed', new Client('shopOwner')); check('ST-10', 'signed-out visitor cannot change it', !r.ok, r);
  check('ST-10', 'nothing changed', row(e) === 'Pending/Pending', row(e));

  // At the same moment
  const both = await Promise.all([move(e, 'Confirmed'), move(e, 'Confirmed', admin)]); check('ST-11', 'shop and admin confirm together: once', both.filter(x => x.ok).length === 1 && history(e).join() === 'Pending,Confirmed', [both, history(e)]);
  const g = await place(), was = stock(), race = await Promise.all([c.api(`orders/${g}/cancel`, 'POST', { reason: 'x' }).then(x => x.json), move(g, 'Rejected', shop, 'x')]);
  check('ST-11', 'customer cancels while the shop rejects: one wins, stock returned once', race.filter(x => x.ok).length === 1 && stock() === was + 1, [race, stock() - was]);

  // Tracking number, admin note, long text
  const h = await place(); await move(h, 'Confirmed'); await move(h, 'Preparing'); await move(h, 'Ready');
  r = await move(h, 'Out for Delivery', admin, 'Driver on the way', 'EB-1'); const t = (await c.api('orders/' + h)).json.order; check('ST-12', 'customer sees the tracking number', r.ok && JSON.stringify(t).includes('EB-1'), r.message);
  r = await move(h, 'Delivered', shop, 'x'.repeat(1001)); check('ST-12', 'too long note refused', !r.ok && row(h).startsWith('Out'), r);

  // Collected from the shop: no Out for Delivery
  const p = await place({ method: 'pickup' }); for (const s of ['Confirmed', 'Preparing', 'Ready']) await move(p, s);
  r = await move(p, 'Out for Delivery'); const v = (await c.api('orders/' + p)).json.order; check('ST-13', 'pickup order skips Out for Delivery', !r.ok && !v.trackingStages.includes('Out for Delivery') && (await move(p, 'Delivered')).ok, r);
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.log('STOPPED ' + e.stack); process.exitCode = 1; });
