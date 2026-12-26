// Usage: node tests/payment-cycle/pay.cjs http://127.0.0.1:PORT DATABASE  (site started with the fake Stripe settings in the audit report)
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
const token = { Customer: 'Customer', shopOwner: 'ShopOwner', Admin: 'Admin' };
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
const crypto = require('node:crypto'), stripe = require('./fake-stripe.cjs');
const delivery = { fullName: 'Test Customer', phone: '0790000000', email: 'login-test@example.invalid', city: 'Amman', area: 'Abdoun', address: 'Test street 1' };
(async () => {
  await stripe.start();
  const [c, other, shop, admin] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('shopOwner').login('shop'), new Client('Admin').login('admin')]);
  const P = uid('payP');
  let r = await shop.api('sync', 'POST', { key: 'shopProducts', value: [{ id: P, name: 'Payment test', category: 'Gifts', price: 20, stockQuantity: 200, lowStockLimit: 1, description: 'Payment test product.', status: 'Active' }] });
  check('SETUP', 'product added', r.json?.ok, r.json);
  const stock = () => Number(sql(`SELECT StockQuantity FROM Products WHERE ClientId='${P}'`));
  const row = id => sql(`SELECT PaymentMethod+'/'+PaymentStatus+'/'+Status FROM Orders WHERE ClientId='${id}'`);
  const pays = id => sql(`SELECT p.Status FROM Payments p JOIN Orders o ON o.Id=p.OrderId WHERE o.ClientId='${id}' ORDER BY p.Id`).split(/\s+/).filter(Boolean).join(',');
  const notes = (id, type, role) => Number(sql(`SELECT COUNT(*) FROM Notifications WHERE RelatedEntityId='${id}' AND Type='${type}' AND RecipientRole='${role}'`));
  const place = async (paymentMethod = 'Card', more = {}) => (await c.api('orders', 'POST', { requestId: uid('req'), items: [{ id: P, quantity: 1, price: 20 }], delivery, paymentMethod, ...more })).json;
  const start = (id, who = c) => who.api('payments/checkout', 'POST', { orderId: id }).then(x => x.json || x);
  const session = url => stripe.sessions.get(url.split('/').pop());
  const back = async s => { const x = await fetch(`${base}/Customer/api/payments/return?session_id=${s.id}`, { redirect: 'manual' }); return x.headers.get('location'); };
  const move = (id, status, who = shop, reason) => who.api(`orders/${id}/transition`, 'POST', { status, reason }).then(x => x.json || x);
  const cash = (id, who = c) => who.api(`payments/pay-on-delivery`, 'POST', { orderId: id }).then(x => x.json || { ok: false, status: x.status });
  const cardOrder = async () => { const o = (await place()).order, p = await start(o.id); return { id: o.id, o, s: session(p.url) }; };
  const hook = async (type, sid, secret = 'whsec_fake') => { const payload = JSON.stringify({ type, data: { object: { id: sid } } }), t = Math.floor(Date.now() / 1000); return (await fetch(base + '/api/payments/stripe/webhook', { method: 'POST', headers: { 'Stripe-Signature': `t=${t},v1=${crypto.createHmac('sha256', secret).update(t + '.' + payload).digest('hex')}` }, body: payload })).status; };

  // Total and validation
  r = await place('Card', { subtotal: 1, total: 1, deliveryPrice: 0 }); const first = r.order;
  check('PAY-01', 'total comes from the server: 20 + 3', first?.total === 23, r);
  check('PAY-02', 'card order starts unpaid and pending', row(first.id) === 'Card/Unpaid/Pending', row(first.id));
  r = await place('Online'); check('PAY-03', 'unknown method refused', r.ok === false, r);

  // Success
  let p = await start(first.id), s = session(p.url);
  check('PAY-04', 'gateway gets the order total in its currency', p.ok && s.amount_total === 3243 && s.currency === 'usd' && s.client_reference_id === first.id, [p, s]);
  let again = await start(first.id); check('PAY-05', 'opening payment twice uses one session', again.url === p.url && stripe.state.creates === 1, again);
  r = await back(s); check('PAY-06', 'returning without paying does not confirm', /payment=pending/.test(r) && row(first.id) === 'Card/Unpaid/Pending', r);
  r = await fetch(`${base}/Customer/api/payments/return?session_id=cs_wrong`, { redirect: 'manual' }); check('PAY-07', 'made-up session changes nothing', /customer-orders/.test(r.headers.get('location')), r.status);
  r = await move(first.id, 'Confirmed'); check('PAY-08', 'shop cannot confirm an unpaid card order', !r.ok && /paid|payment/i.test(r.message || ''), r.message);
  r = await move(first.id, 'Confirmed', admin); check('PAY-08', 'admin cannot confirm it either', !r.ok, r.message);
  const u = await cardOrder(); stripe.pay(u.s); u.s.amount_total = 1; r = await back(u.s); check('PAY-09', 'wrong paid amount is not accepted', /pending/.test(r) && row(u.id).startsWith('Card/Unpaid'), row(u.id));
  stripe.pay(s); await Promise.all([back(s), back(s), hook('checkout.session.completed', s.id), hook('checkout.session.completed', s.id)]);
  check('PAY-10', 'paid once after the server checks the gateway', row(first.id).startsWith('Card/Paid') && pays(first.id) === 'Paid', [row(first.id), pays(first.id)]);
  check('PAY-10', 'one message each for customer and shop', notes(first.id, 'PAYMENT_RECEIVED', 'Customer') === 1 && notes(first.id, 'ORDER_PAID', 'ShopOwner') === 1);
  r = await start(first.id); check('PAY-11', 'paid order cannot be paid again', !r.ok, r);
  for (const x of ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']) { r = await move(first.id, x); check('PAY-12', 'paid order moves to ' + x, r.ok && row(first.id) === 'Card/Paid/' + x, r.message); }

  const receipt = (await admin.key('eb.payments')).find(v => v.referenceId === first.id && v.status === 'Paid');
  check('PAY-38', 'admin totals use 23 JOD, not 32.43', receipt?.amount === 32.43 && receipt.currency === 'USD' && receipt.amountJod === 23, receipt);
  check('PAY-39', 'card order is completed when delivered', !!(await c.api('orders/' + first.id)).json.order.completedAt);

  // Webhook only
  const w = await cardOrder(); stripe.pay(w.s);
  r = await hook('checkout.session.completed', w.s.id, 'wrong'); check('PAY-13', 'webhook with a wrong signature refused', r === 400 && row(w.id).startsWith('Card/Unpaid'), r);
  r = await hook('checkout.session.completed', w.s.id); check('PAY-13', 'closed browser: webhook confirms the payment', r === 200 && row(w.id).startsWith('Card/Paid'), [r, row(w.id)]);

  // Failed and cancelled
  const f = (await place()).order; stripe.state.down = true; r = await start(f.id); check('PAY-14', 'gateway down: clear message, order kept unpaid', !r.ok && r.message && row(f.id) === 'Card/Unpaid/Pending', r);
  stripe.state.down = false; r = await start(f.id); check('PAY-14', 'retry works after the outage', r.ok && r.url, r);
  const e = await cardOrder(); e.s.status = 'expired'; await hook('checkout.session.expired', e.s.id); r = await start(e.id); check('PAY-15', 'expired session: a new one opens', r.ok && session(r.url).id !== e.s.id && pays(e.id) === 'Failed,Pending', [r, pays(e.id)]);
  check('PAY-16', 'cancel link returns to the order', /payment=cancelled/.test(e.s.cancel_url) && e.s.cancel_url.includes(e.id), e.s.cancel_url);

  // Choosing cash after a failed or cancelled card payment
  const k = await cardOrder();
  r = await cash(k.id, other); check('PAY-17', 'another customer cannot change the method', !r.ok && row(k.id).startsWith('Card/'), r);
  const [k1, k2] = await Promise.all([cash(k.id), cash(k.id)]); check('PAY-17', 'customer can choose cash instead', k1.ok && k2.ok && row(k.id) === 'Cash on Delivery/Unpaid/Pending', [k1, k2, row(k.id)]);
  check('PAY-18', 'the old card page is closed, so it cannot be paid twice', k.s.status === 'expired' && pays(k.id) === 'Failed', [k.s.status, pays(k.id)]);
  r = await start(k.id); check('PAY-18', 'card page no longer opens', !r.ok, r);
  r = await move(k.id, 'Confirmed'); check('PAY-17', 'shop can confirm it now', r.ok, r.message);
  const q = await cardOrder(); stripe.pay(q.s); r = await cash(q.id); check('PAY-19', 'already paid: stays card and becomes paid', !r.ok && row(q.id).startsWith('Card/Paid'), [r, row(q.id)]);
  const d = await cardOrder(); stripe.state.down = true; r = await cash(d.id); stripe.state.down = false; check('PAY-19', 'gateway down: method not changed', !r.ok && row(d.id).startsWith('Card/Unpaid'), [r, row(d.id)]);

  // Closing a card order
  const x = await cardOrder(), had = stock(); r = await c.api(`orders/${x.id}/cancel`, 'POST', { reason: 'Test' }); check('PAY-20', 'cancelled order closes the card page and returns stock', r.json?.ok && x.s.status === 'expired' && stock() === had + 1, [r.json?.message, x.s.status]);
  const y = await cardOrder(); r = await move(y.id, 'Rejected', shop, 'Test'); check('PAY-20', 'rejected order closes the card page', r.ok && y.s.status === 'expired', y.s.status);
  const z = await cardOrder(); stripe.state.down = true; r = await c.api(`orders/${z.id}/cancel`, 'POST', { reason: 'Test' }); stripe.state.down = false; stripe.pay(z.s); await hook('checkout.session.completed', z.s.id);
  check('PAY-21', 'paid after cancelling: admin is told to refund, shop is not told to prepare', r.json?.ok && row(z.id) === 'Card/Paid/Cancelled' && notes(z.id, 'REFUND_NEEDED', 'Admin') >= 1 && notes(z.id, 'ORDER_PAID', 'ShopOwner') === 0, [row(z.id), notes(z.id, 'REFUND_NEEDED', 'Admin'), notes(z.id, 'ORDER_PAID', 'ShopOwner')]);
  const g = await cardOrder(); stripe.pay(g.s); await back(g.s); r = await c.api(`orders/${g.id}/cancel`, 'POST', { reason: 'Test' }); check('PAY-21', 'paid order cancelled: admin is told to refund', r.json?.ok && notes(g.id, 'REFUND_NEEDED', 'Admin') >= 1, row(g.id));

  // Cash on delivery
  const h = (await place('Cash on Delivery')).order; check('PAY-22', 'cash order: unpaid, pending', row(h.id) === 'Cash on Delivery/Unpaid/Pending', row(h.id));
  r = await start(h.id); check('PAY-22', 'cash order does not open the card page', !r.ok, r);
  const collect = (who, reason = 'Receipt 1') => who.api(`orders/${h.id}/collect-cash`, 'POST', { reason });
  r = await collect(admin); check('PAY-23', 'cash cannot be recorded before delivery', r.json?.ok === false, r);
  for (const v of ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']) { r = await move(h.id, v); check('PAY-24', 'cash order moves to ' + v, r.ok, r.message); }
  r = await collect(shop); check('PAY-23', 'shop cannot record the cash', !r.json?.ok, r.status);
  await Promise.all([collect(admin), collect(admin)]); check('PAY-23', 'admin records the cash once', row(h.id) === 'Cash on Delivery/Paid/Delivered' && pays(h.id) === 'Paid', [row(h.id), pays(h.id)]);

  // Access
  r = await start(d.id, other); check('PAY-25', 'another customer cannot pay or see the order', !r.ok && (await other.api('orders/' + d.id)).status === 404, r);
  r = await new Client().api('payments/checkout', 'POST', { orderId: d.id }); check('PAY-25', 'signed-out visitor refused', !r.json?.ok, r);
  check('PAY-26', 'no refund was sent by itself', stripe.refunds.length === 0, stripe.refunds);

  // Refund by an admin
  const refund = (id, who = admin) => who.api(`orders/${id}/refund`, 'POST').then(x => x.json || { ok: false, status: x.status });
  check('PAY-31', 'shop and customer cannot refund', !(await refund(g.id, shop)).ok && !(await refund(g.id, c)).ok && stripe.refunds.length === 0);
  check('PAY-31', 'open, unpaid and cash orders cannot be refunded', !(await refund(w.id)).ok && !(await refund(x.id)).ok && !(await refund(h.id)).ok && stripe.refunds.length === 0);
  stripe.state.down = true; r = await refund(g.id); stripe.state.down = false; check('PAY-32', 'gateway down: still paid, clear message', !r.ok && r.message && row(g.id) === 'Card/Paid/Cancelled', r);
  const both = await Promise.all([refund(g.id), refund(g.id)]); check('PAY-32', 'refunded once, even when pressed twice', both.every(v => v.ok) && stripe.refunds.length === 1 && stripe.refunds[0].payment_intent === g.s.payment_intent && row(g.id) === 'Card/Refunded/Cancelled' && pays(g.id) === 'Refunded', [both, stripe.refunds, row(g.id)]);
  check('PAY-32', 'customer told once', notes(g.id, 'PAYMENT_REFUNDED', 'Customer') === 1);
  await hook('checkout.session.completed', g.s.id); check('PAY-33', 'a late webhook does not reopen a refunded order', row(g.id) === 'Card/Refunded/Cancelled' && pays(g.id) === 'Refunded', row(g.id));

  // Unpaid for more than 24 hours (the test site checks every 2 seconds)
  const old = await cardOrder(), young = await cardOrder(), paidLate = await cardOrder(), busy = await cardOrder(), down = await cardOrder(), oldCash = (await place('Cash on Delivery')).order, before = stock();
  stripe.pay(paidLate.s); stripe.sessions.delete(down.s.id);
  const list = [old, paidLate, down, oldCash].map(v => `'${v.id}'`).join(',');
  sql(`UPDATE p SET CreatedAt=DATEADD(hour,-25,p.CreatedAt) FROM Payments p JOIN Orders o ON o.Id=p.OrderId WHERE o.ClientId IN (${list}); UPDATE Orders SET CreatedAt=DATEADD(hour,-25,CreatedAt) WHERE ClientId IN (${list},'${busy.id}')`);
  await new Promise(done => setTimeout(done, 9000));
  check('PAY-34', 'unpaid after 24 hours: cancelled, page closed, stock returned', row(old.id) === 'Card/Unpaid/Cancelled' && old.s.status === 'expired' && stock() === before + 1, [row(old.id), old.s.status, stock(), before]);
  check('PAY-34', 'customer and shop told once', notes(old.id, 'ORDER_CANCELLED', 'Customer') === 1 && notes(old.id, 'ORDER_CANCELLED', 'ShopOwner') === 1);
  check('PAY-35', 'newer order and cash order stay', row(young.id) === 'Card/Unpaid/Pending' && row(oldCash.id) === 'Cash on Delivery/Unpaid/Pending');
  check('PAY-35', 'customer who is paying now is not interrupted', row(busy.id) === 'Card/Unpaid/Pending' && busy.s.status === 'open', row(busy.id));
  check('PAY-35', 'paid but not yet recorded: becomes paid, not cancelled', row(paidLate.id) === 'Card/Paid/Pending', row(paidLate.id));
  check('PAY-35', 'gateway cannot answer: not cancelled', row(down.id) === 'Card/Unpaid/Pending', row(down.id));
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.log('STOPPED ' + e.stack); process.exitCode = 1; }).finally(() => stripe.stop());
