// End-to-end check of the Gift Styling cycle over HTTP: gift package, budget helper, request, reference image, offer, changes, decision, review.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/gift-styling-cycle/gift.cjs http://127.0.0.1:PORT DATABASE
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
const token = { Customer: 'Customer', shopOwner: 'ShopOwner', EventCoordinator: 'EventCoordinator' };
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
  const [c, c2, shop, co] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('shopOwner').login('shop'), new Client('EventCoordinator').login('coordinator')]);
  let r; const me = sql("SELECT Id FROM AspNetUsers WHERE Email='login-test@example.invalid'"), provider = sql("SELECT Id FROM AspNetUsers WHERE Email='coordinator@example.invalid'");
  // Route A: package
  const A = uid('gsA'), B = uid('gsB'), pkg = uid('pkg'), orders = () => Number(sql('SELECT COUNT(*) FROM Orders'));
  const gift = (id, name, price, stock) => ({ id, name, category: 'Gifts', price, stockQuantity: stock, lowStockLimit: 1, description: 'Gift styling test.', status: 'Active' });
  r = await shop.api('sync', 'POST', { key: 'shopProducts', value: [gift(A, 'Styling box', 10, 5), gift(B, 'Styling ribbon', 4, 1)] }); check('SETUP', 'products saved', r.json?.ok, r.json);
  await c.cart({ action: 'clear' });
  const part = (id, packagePart) => ({ options: { packageId: pkg, packageName: 'Custom gift package', packagePart, giftMessage: 'Happy day <b>Sara</b>' } });
  await c.add(A, 1, part(A, 'Cakes')); r = await c.add(B, 1, part(B, 'Gifts')); check('GFT-08', 'package in the cart: 14 + delivery', r.subtotal === 14 && r.items.length === 2 && r.items.every(i => i.options.packageId === pkg && i.options.giftMessage), r);
  const items = r.items.map(i => ({ id: i.id, quantity: 1, price: i.price, options: i.options })), before = orders();
  const place = (more) => c.api('orders', 'POST', { requestId: uid('req'), items, delivery, paymentMethod: 'Cash on Delivery', ...more });
  r = await place(); const o = r.json?.order; check('GFT-08', 'one order, right total, message kept', r.json?.ok && orders() === before + 1 && o.total === 17 && o.items.every(i => i.options?.giftMessage === 'Happy day <b>Sara</b>'), r.json);
  r = await place(); check('GFT-06', 'sold out part: refused, no half package', !r.json?.ok && r.json.message && orders() === before + 1 && Number(sql('SELECT StockQuantity FROM Products WHERE ClientId=\'' + A + '\'')) === 4, r.json);
  const seen = (await shop.key('eb.orders')).find(x => x.id === o.id); check('GFT-09', 'shop receives package name and message', seen?.items?.every(i => i.options?.packageName && i.options?.giftMessage), seen);
  // Budget helper
  const plan = body => c.api('ai/budget/plan', 'POST', { budget: 50, categories: ['Gifts'], priorities: [], language: 'en', variation: 0, quantities: {}, ...body });
  r = await plan(); check('BUD-01', 'plan stays within the budget', r.json?.ok && r.json.plan.total <= 50 && r.json.plan.lines.some(l => l.item), r.json);
  for (const budget of [0, -5, 4, 20001]) { r = await plan({ budget }); check('BUD-01', 'budget ' + budget + ' refused', r.status === 400 && r.json?.message, r); }

  // Route B: request
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], S = uid('svc');
  r = await co.api('sync', 'POST', { key: 'eventCoordinatorAvailability', value: [{ id: 'a', coordinatorId: 'coordinator', providerId: 'fixture-coordinator', acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: true, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [] }] });
  const s = await co.api('sync', 'POST', { key: 'eventCoordinatorServices', value: [{ id: S, name: 'Gift styling service', category: 'Birthday Planning', description: 'Test.', status: 'Active', priceType: 'Custom', startingPrice: 50, durationMinutes: 60, maxGuestCapacity: 10, includedServices: [] }] }); check('SETUP', 'coordinator service saved', r.json?.ok && s.json?.ok, [r.json?.message, s.json?.message]);
  const at = (d, h) => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), h - 3)).toISOString(); };
  const send = (x, v) => x.api('sync', 'POST', { key: 'eb.bookings', value: [v] }), act = (x, id, b) => send(x, { id, ...b }), status = id => sql('SELECT Status FROM Bookings WHERE ClientId=\'' + id + '\'');
  const notes = 'Occasion: birthday. Budget: 60 JOD. Colors: pink and gold. Packaging: velvet box. <img src=x>';
  const ask = async (d, more = {}) => { const id = uid('booking'), x = await send(c, { id, serviceId: S, startAt: at(d, 10), bookingDate: at(d, 10).slice(0, 10), bookingTime: '10:00', guestCount: 1, notes, ...more }); return { id, ok: x.json?.ok, message: x.json?.message }; };
  const find = async (x, id) => (await x.key('eb.bookings')).find(b => b.id === id), offer = async (id, quotePrice, quoteTerms = 'Box, ribbon, card') => { const x = await act(co, id, { bookingAction: 'SendQuote', quotePrice, quoteTerms }); return { ok: x.json?.ok, message: x.json?.message, id: (await find(co, id))?.quote?.id }; };
  const one = await ask(31); check('REQ-01', 'saved as Pending; coordinator reads every requirement', one.ok && status(one.id) === 'Pending' && (await find(co, one.id))?.notes === notes, one);
  const long = await ask(32, { notes: 'x'.repeat(2500) }); const kept = long.ok ? (await find(c, long.id))?.notes?.length : 0; check('REQ-02', '2500 letters: refused or all kept', !long.ok || kept === 2500, [long, kept]);
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const say = (x, body, attachment) => { const id = uid('msg'); return x.api('sync', 'POST', { key: 'eb.coordinatorMessages', value: [{ id, coordinatorId: provider, customerId: me, senderId: x === co ? provider : me, body, attachment, createdAt: new Date().toISOString() }] }).then(y => ({ id, ok: y.json?.ok, message: y.json?.message })); };
  let m = await say(c, 'Reference picture', { name: 'idea.png', type: 'image/png', dataUrl: png }); check('REQ-03', 'image reaches the coordinator', m.ok && (await co.key('eb.coordinatorMessages')).some(v => v.id === m.id && v.attachment?.dataUrl === png), m);
  { const p = await say(c, '', { name: 'idea.png', type: 'image/png', dataUrl: png }), e = await say(c, ''); check('REQ-03', 'image without text arrives; empty message refused', p.ok && (await co.key('eb.coordinatorMessages')).some(v => v.id === p.id) && !e.ok, [p, e]); }
  { const big = Buffer.concat([Buffer.from(png.split(',')[1], 'base64'), Buffer.alloc(950000, 7)]), url = 'data:image/png;base64,' + big.toString('base64'), p = await say(c, 'Full size picture', { name: 'photo.png', type: 'image/png', dataUrl: url }); check('REQ-03', '950 KB picture arrives complete', p.ok && (await co.key('eb.coordinatorMessages')).find(v => v.id === p.id)?.attachment?.dataUrl === url, p);
    const id = uid('conv'), x = await c.api('sync', 'POST', { key: 'customerShopMessages', value: [{ id, shopOwnerId: 'shop', subject: 'Idea', messages: [{ id: 'm1', sender: 'customer', text: '', attachment: { name: 'photo.png', type: 'image/png', dataUrl: url } }] }] }); check('REQ-03', '950 KB picture reaches a shop complete', x.json?.ok && (await shop.key('shopOwnerMessages')).find(v => v.id === id)?.messages[0]?.attachment?.dataUrl === url, x.json?.message); }
  check('ACC-01', 'another customer cannot read it', !(await c2.key('eb.coordinatorMessages')).some(v => v.id === m.id));
  for (const [name, type, dataUrl] of [['script renamed to png', 'image/png', 'data:image/png;base64,' + Buffer.from('<script>').toString('base64')], ['web page', 'text/html', 'data:text/html;base64,PGI+'], ['over 1 MB', 'image/png', 'data:image/png;base64,' + Buffer.concat([Buffer.from(png.split(',')[1], 'base64'), Buffer.alloc(1100000)]).toString('base64')]]) { m = await say(c, 'x', { name: 'f', type, dataUrl }); check('REQ-03', name + ' refused with a message', !m.ok && m.message, m); }
  m = await say(c, 'Word file', { name: 'idea.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', dataUrl: 'data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,' + Buffer.from('PK\u0003\u0004x').toString('base64') }); check('REQ-03', 'Word file accepted, as the page allows', m.ok, m);
  // Offer, changes, decision
  const q1 = await offer(one.id, 60); r = await find(c, one.id); check('PRO-01', 'customer sees price and terms', q1.ok && r.quote?.price === 60 && r.quote.terms === 'Box, ribbon, card', r?.quote);
  r = await act(c, one.id, { bookingAction: 'RescheduleRequest', startAt: at(31, 10), bookingDate: at(31, 10).slice(0, 10), bookingTime: '10:00', guestCount: 1, notes: notes + ' Change: white ribbon.', location: 'Amman' }); check('PRO-02', 'same date, new details: resent, coordinator sees them', r.json?.ok && (await find(co, one.id)).notes.endsWith('white ribbon.'), r.json?.message);
  r = await act(c, one.id, { bookingAction: 'AcceptQuote', quoteId: q1.id }); check('PRO-02', 'old offer cannot be accepted', !r.json?.ok && status(one.id) === 'Pending', r.json?.message);
  const q2 = await offer(one.id, 65), q3 = await offer(one.id, 62); r = await act(c, one.id, { bookingAction: 'AcceptQuote', quoteId: q2.id }); check('PRO-02', 'replaced offer cannot be accepted', !r.json?.ok, r.json?.message);
  r = await act(c2, one.id, { bookingAction: 'AcceptQuote', quoteId: q3.id }); check('ACC-01', 'another customer cannot accept', status(one.id) === 'Pending');
  r = await act(co, one.id, { bookingAction: 'AcceptQuote', quoteId: q3.id }); check('ACC-01', 'coordinator cannot accept for the customer', !r.json?.ok && status(one.id) === 'Pending', r.json?.message);
  r = await act(c, one.id, { bookingAction: 'AcceptQuote', quoteId: q3.id }); check('PRO-04', 'accepted: Confirmed at 62', r.json?.ok && status(one.id) === 'Confirmed' && Number(sql('SELECT Price FROM Bookings WHERE ClientId=\'' + one.id + '\'')) === 62, r.json?.message);
  const no = await ask(33), qn = await offer(no.id, 90); r = await act(c, no.id, { bookingAction: 'DeclineQuote', quoteId: qn.id }); check('PRO-03', 'reject without a reason refused', !r.json?.ok, r.json?.message);
  r = await act(c, no.id, { bookingAction: 'DeclineQuote', quoteId: qn.id, quoteResponseReason: 'Over budget' }); check('PRO-03', 'rejected: closed', r.json?.ok && status(no.id) === 'Cancelled', r.json?.message);
  const late = await offer(no.id, 50); check('PRO-03', 'no offer after closing', !late.ok, late);
  // Work and feedback
  const review = async () => { const id = uid('review'), x = await c.api('sync', 'POST', { key: 'reviews', value: [{ id, rating: 5, comment: 'Lovely styling', serviceId: S, bookingId: one.id, targetType: 'Service' }] }); return { id, ok: x.json?.ok, message: x.json?.message }; };
  let v = await review(); check('PRO-04', 'no feedback before completion', !v.ok, v);
  r = await act(co, one.id, { status: 'Completed' }); check('PRO-04', 'cannot complete before the time', !r.json?.ok, r.json?.message);
  sql('UPDATE Bookings SET StartAt=DATEADD(hour,-2,SYSUTCDATETIME()),EndAt=DATEADD(hour,-1,SYSUTCDATETIME()) WHERE ClientId=\'' + one.id + '\'');
  r = await act(co, one.id, { status: 'In Progress' }); const done = await act(co, one.id, { status: 'Completed' }); check('PRO-04', 'started and completed; customer sees it', r.json?.ok && done.json?.ok && (await find(c, one.id)).status === 'Completed', [r.json?.message, done.json?.message]);
  v = await review(); const again = await review(); check('PRO-04', 'feedback once', v.ok && !again.ok, [v, again]);
  // Package order to the end
  for (const st of ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']) { r = await shop.api('orders/' + o.id + '/transition', 'POST', { status: st }); if (!r.json?.ok) break; }
  console.log('INFO delivery:', r.status, r.json?.message || 'ok'); check('GFT-10', 'package delivered', (await c.api('orders/' + o.id)).json?.order?.status === 'Delivered', r);
  { const id = uid('review'), x = await c.api('sync', 'POST', { key: 'reviews', value: [{ id, rating: 5, comment: 'Nice box', productId: A, orderId: o.id, targetType: 'Product', targetName: 'Styling box' }] }); check('GFT-10', 'feedback saved', x.json?.ok, x.json?.message); }
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error('STOPPED', e); process.exitCode = 1; });
