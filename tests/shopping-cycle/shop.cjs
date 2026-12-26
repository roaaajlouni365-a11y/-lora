// End-to-end check of the shopping cycle over HTTP: cart, options, stock, checkout, delivery, review.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/shopping-cycle/shop.cjs http://127.0.0.1:PORT DATABASE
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
const delivery = { fullName: 'Test Customer', phone: '0790000000', email: 'login-test@example.invalid', city: 'Amman', area: 'Abdoun', address: 'Test street 1' };
(async () => {
  const guest = new Client(), [c, shop, admin] = await Promise.all([new Client().login('login-test'), new Client('shopOwner').login('shop'), new Client('Admin').login('admin')]);
  const P = uid('shpP'), V = uid('shpV'), H = uid('shpH'), R = uid('shpR'), G = uid('shpG'), red = uid('red'), blue = uid('blue'), off = uid('off');
  const product = (id, name, price, stock, more) => ({ id, name, category: 'Gifts', price, stockQuantity: stock, lowStockLimit: 1, description: 'Shopping test product.', status: 'Active', ...more });
  const variants = [{ id: red, name: 'Red', price: 12, stockQuantity: 3 }, { id: blue, name: 'Blue', stockQuantity: 5 }, { id: off, name: 'Green', price: 9, stockQuantity: 5, available: false }];
  const saved = await shop.api('sync', 'POST', { key: 'shopProducts', value: [product(P, 'Shopping plain', 10, 5), product(V, 'Shopping options', 8, 6, { variants }), product(H, 'Shopping hidden', 5, 5), product(R, 'Shopping price', 7, 5), product(G, 'Shopping other tab', 4, 5)] });
  check('SETUP', 'shop adds products with options', saved.json?.ok, saved.json);
  const stock = id => Number(sql(`SELECT StockQuantity FROM Products WHERE ClientId='${id}'`)), left = id => Number(sql(`SELECT StockQuantity FROM ProductVariants WHERE ClientId='${id}'`));
  const orders = () => Number(sql('SELECT COUNT(*) FROM Orders'));
  await guest.cart(); await c.cart({ action: 'clear' });

  const shown = ((await guest.api('state?requestedKeys=shopProducts')).json.keys.shopProducts || []).find(p => p.id === V);
  check('PRD-01', 'price, stock and options match the database', shown?.price === 8 && Number(shown.stockQuantity) === stock(V) && shown.variants?.length === 3, shown);

  let r = await guest.add(P, 2, { price: 0, name: 'Changed' }); check('CRT-01', 'add two: subtotal 20, total 23', r.subtotal === 20 && r.total === 23 && r.count === 2, r);
  check('CRT-02', 'database price and name used', r.items[0].price === 10 && r.items[0].name === 'Shopping plain', r.items[0]);
  const key = r.items[0].key;
  for (const quantity of [0, -1, 6, 1.5]) { r = await guest.cart({ action: 'set', key, quantity }); check('CRT-03', `quantity ${quantity} refused, cart unchanged`, !r.ok && r.message && (await guest.cart()).count === 2, r); }
  r = await guest.cart({ action: 'set', key, quantity: 3 }); check('CRT-01', 'change to three: total 33', r.total === 33, r);
  r = await guest.cart({ action: 'remove', key }); check('CRT-01', 'removed: total 0', r.count === 0 && r.total === 0, r);

  r = await guest.add(V); check('PRD-03', 'no option chosen: refused', !r.ok && r.message, r);
  r = await guest.add(V, 1, { variantId: off }); check('PRD-04', 'closed option refused', !r.ok && r.message, r);
  r = await guest.add(V, 4, { variantId: red }); check('PRD-03', 'more than the option stock refused', !r.ok && r.message, r);
  r = await guest.add(V, 2, { variantId: red }); check('PRD-03', 'option price used: 24', r.subtotal === 24, r);
  r = await guest.add(V, 1, { variantId: blue }); check('PRD-03', 'option without a price uses the product price: 32', r.subtotal === 32 && r.items.length === 2, r);
  r = await guest.add(V, 4, { variantId: blue }); check('CRT-03', 'two options above the product stock refused', !r.ok && (await guest.cart()).count === 3, r);
  r = await guest.cart({ action: 'clear' }); check('CRT-01', 'cart cleared', r.count === 0, r);

  await guest.add(H); await shop.api('sync', 'POST', { key: 'shopProducts', value: [product(H, 'Shopping hidden', 5, 5, { status: 'Inactive' })] });
  r = await guest.cart(); check('CRT-04', 'hidden product stays in the cart as unavailable', r.items[0]?.available === false, r);
  r = await guest.cart({ action: 'remove', key: r.items[0].key }); check('CRT-04', 'unavailable product can be removed', r.count === 0, r);
  r = await guest.add(H); check('PRD-05', 'hidden product cannot be added', !r.ok, r);

  const place = (items, more = {}) => c.api('orders', 'POST', { requestId: uid('req'), items, delivery, paymentMethod: 'Cash on Delivery', ...more });
  const line = (id, quantity, price, variantId) => ({ id, quantity, price, ...(variantId ? { variantId } : {}) });
  const before = orders();
  for (const [name, change] of [['phone', { phone: 'abc' }], ['e-mail', { email: 'wrong' }], ['city', { city: '' }], ['address', { address: '' }]]) { r = await place([line(P, 1, 10)], { delivery: { ...delivery, ...change } }); check('CHK-01', 'wrong ' + name + ' refused', r.json?.ok === false && r.json.message, r); }
  r = await place([line(P, 1, 10)], { paymentMethod: 'Cheque' }); check('CHK-03', 'unknown payment method refused', r.json?.ok === false, r);
  sql(`UPDATE Products SET Price=9 WHERE ClientId='${R}'`); r = await place([line(R, 1, 7)]); check('CHK-04', 'old price refused', r.json?.ok === false && /price changed/i.test(r.json.message), r);
  sql(`UPDATE Products SET StockQuantity=0 WHERE ClientId='${R}'`); r = await place([line(R, 1, 9)]); check('CHK-05', 'ended stock refused', r.json?.ok === false && /stock/i.test(r.json.message), r);
  r = await place([line(V, 1, 8)]); check('PRD-03', 'order without an option refused', r.json?.ok === false, r);
  check('CHK-01', 'refused orders saved nothing', orders() === before && stock(P) === 5, [orders(), before]);

  // The second product is added in another tab after checkout was opened.
  await c.add(V, 2, { variantId: red }); const open = (await c.cart()).items; await c.add(G, 1);
  const req = uid('req'), many = await Promise.all([1, 2, 3].map(() => place(open.map(i => ({ ...i })), { requestId: req })));
  const o = many.find(x => x.json?.ok)?.json.order;
  check('CHK-07', 'pressed three times: one order', o && orders() === before + 1 && many.every(x => x.json?.ok && x.json.order.id === o.id), many.map(x => x.json?.message));
  check('ORD-01', 'option price in the order: 27', o?.total === 27 && o.items[0].price === 12, o);
  check('ORD-01', 'product and option stock reduced', stock(V) === 4 && left(red) === 1, [stock(V), left(red)]);
  r = await c.cart(); check('CHK-06', 'product added in another tab is not lost', r.items.length === 1 && r.items[0].id === G, r.items.map(i => i.name));

  const back = await place([line(V, 1, 12, red)]); await c.api(`orders/${back.json?.order?.id}/cancel`, 'POST', { reason: 'Test' });
  check('ORD-02', 'cancelled: both stocks returned', stock(V) === 4 && left(red) === 1, [stock(V), left(red)]);
  const no = await place([line(V, 1, 12, red)]); r = await shop.api(`orders/${no.json?.order?.id}/transition`, 'POST', { status: 'Rejected', reason: 'Test' });
  check('ORD-02', 'rejected: both stocks returned', r.json?.ok && stock(V) === 4 && left(red) === 1, [r, stock(V), left(red)]);

  const review = () => { const id = uid('review'); return c.api('sync', 'POST', { key: 'reviews', value: [{ id, rating: 5, comment: 'Shopping test', productId: V, orderId: o.id, targetType: 'Product' }] }).then(x => ({ id, ...x.json })); };
  r = await review(); check('REV-01', 'review before delivery refused', !r.ok, r);
  r = await shop.api(`orders/${o.id}/transition`, 'POST', { status: 'Ready' }); check('ORD-04', 'skipping a status refused', r.json?.ok === false, r);
  for (const status of ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']) {
    r = await (status === 'Preparing' ? admin : shop).api(`orders/${o.id}/transition`, 'POST', { status });
    const seen = (await c.key('eb.orders')).find(x => x.id === o.id); check('ORD-05', 'customer sees ' + status, r.json?.ok && seen?.status === status, [r.json, seen?.status]);
  }
  r = await review(); check('REV-01', 'review after delivery saved', r.ok, r); const first = r.id;
  r = await review(); check('REV-01', 'second review refused', !r.ok, r);
  const open2 = async () => ((await guest.api('state?requestedKeys=reviews')).json.keys.reviews || []).some(x => x.id === first), hidden = !await open2();
  await admin.api('review-moderation', 'POST', { id: first, decision: 'Published' }); check('REV-02', 'public only after approval', hidden && await open2(), hidden);
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.log('STOPPED ' + e.stack); process.exitCode = 1; });
