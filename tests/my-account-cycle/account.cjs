// My Account cycle over HTTP: pages, profile, orders, bookings and requests, wishlist, notifications, settings, password.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/my-account-cycle/account.cjs http://127.0.0.1:PORT DATABASE
const { execFileSync } = require('node:child_process');
const [, , base, database] = process.argv;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
if (!/^EloraLoginTest_[0-9a-f]{32}$/.test(database || '')) throw Error('Only an isolated login test database is allowed.');
const PASSWORD = 'IsolatedLogin123!'; // fixture value from tests/login-flow-tests
const sql = q => execFileSync('sqlcmd', ['-S', 'localhost', '-E', '-d', database, '-h', '-1', '-W', '-Q', 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; ' + q], { encoding: 'utf8' }).trim();
let passed = 0, failed = 0;
const check = (id, name, ok, actual) => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ' | ' + String(JSON.stringify(actual)).slice(0, 400)}`); };
const uid = p => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const token = { Customer: 'Customer', shopOwner: 'ShopOwner', EventCoordinator: 'EventCoordinator', Admin: 'Admin' };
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
const page = async (x, path) => { const r = await fetch(base + path, { redirect: 'manual', headers: { Cookie: [...x.jar].map(([k, v]) => k + '=' + v).join('; ') } }); return { status: r.status, text: r.status === 200 ? await r.text() : '' }; };
const save = async (x, key, value) => { const y = await x.api('sync', 'POST', { key, value }); return { ok: y.json?.ok, message: y.json?.message, status: y.status }; };
const q = v => "'" + String(v).replace(/'/g, "''") + "'";
(async () => {
  const visitor = new Client(), run = Date.now().toString(36), P1 = 'First' + run + '1A', P2 = 'Second' + run + '2B';
  await visitor.api('account/csrf'); const fresh = () => { const x = new Client(); x.jar = new Map(visitor.jar); return x; };
  const register = async n => { const x = fresh(); const email = `acct-${n}-${run}@example.invalid`; const r = await x.api('account/register-customer', 'POST', { firstName: 'Lina', lastName: n, email, phone: '0790000000', password: P1 }); x.email = email; x.r = r; x.id = sql('SELECT Id FROM AspNetUsers WHERE Email=' + q(email)); await x.api('account/login-any', 'POST', { email, password: P1, role: 'Customer', includeKeys: false }); return x; };
  const signIn = async (email, password) => { const x = fresh(); const r = await x.api('account/login-any', 'POST', { email, password, role: 'Customer', includeKeys: false }); x.ok = r.json?.ok === true; return x; };
  const a = await register('a'), b = await register('b');
  const [co, shop] = await Promise.all([new Client('EventCoordinator').login('coordinator'), new Client('shopOwner').login('shop')]);
  const signedIn = async x => (await x.api('state/refresh?keys=eb.users.v1')).json?.authenticated === true;
  const me = async x => (await x.key('eb.users.v1')).find(u => u.id === x.id);
  const edit = async (x, more) => save(x, 'eb.users.v1', [{ ...(await me(x)), ...more }]);
  check('ACC-00', 'two new customers', !!a.id && !!b.id && await signedIn(a), [a.r.json, b.r.json]);

  for (const p of ['account', 'profile', 'orders', 'bookings', 'wishlist', 'notifications', 'settings']) {
    const path = '/Customer/customer-' + p, mine = await page(a, path), denied = await Promise.all([visitor, co, shop].map(x => page(x, path)));
    check('ACC-01', p + ' opens for a customer, not for others', mine.status === 200 && denied.every(d => d.status !== 200), [mine.status, denied.map(d => d.status)]);
  }

  // Personal Profile -> Edit Information -> Save Changes
  let y = await edit(a, { firstName: 'Lina', lastName: 'Haddad', name: 'Lina Haddad', phone: '0791112223', city: 'Irbid', dateOfBirth: '1999-05-04', gender: 'Female' }), m = await me(a);
  check('PRO-01', 'all fields saved', y.ok && m.name === 'Lina Haddad' && m.phone === '0791112223' && m.city === 'Irbid' && m.dateOfBirth === '1999-05-04' && m.gender === 'Female', [y, m]);
  y = await edit(a, { role: 'Admin', accountAccessStatus: 'Suspended', password: 'x', id: a.id }); m = await me(a);
  check('PRO-02', 'role and account status cannot be changed', m.role === 'Customer' && m.accountAccessStatus === 'Active' && !('password' in m), m);
  await save(a, 'eb.users.v1', [await me(a), { id: b.id, name: 'Changed', phone: '1' }]);
  check('PRO-03', "another customer's profile is neither changed nor visible", (await me(b)).name === 'Lina b' && !(await a.key('eb.users.v1')).some(u => u.id === b.id));
  for (const [name, more] of [['email used by someone else', { email: b.email }], ['invalid email', { email: 'not-an-email' }], ['empty name', { name: ' ', firstName: ' ', lastName: ' ' }], ['date of birth in the future', { dateOfBirth: '2099-01-01' }], ['date of birth that is not a date', { dateOfBirth: 'yesterday' }], ['phone without digits', { phone: 'abc' }], ['empty phone', { phone: '' }]]) {
    y = await edit(a, more); m = await me(a);
    check('PRO-04', name + ' refused with a message | ' + (y.message || ''), !y.ok && !!y.message && m.name === 'Lina Haddad' && m.firstName === 'Lina' && m.email === a.email && m.dateOfBirth === '1999-05-04' && m.phone === '0791112223', [y, m.name, m.email, m.phone, m.dateOfBirth]);
    if (y.ok) await edit(a, { firstName: 'Lina', lastName: 'Haddad', name: 'Lina Haddad', phone: '0791112223', dateOfBirth: '1999-05-04' });
  }
  y = await edit(a, { city: '<img src=x onerror=alert(1)>' }); check('PRO-05', 'HTML in a field stays text', !/<img src=x/.test((await page(a, '/Customer/customer-profile')).text.replace(/\\u003c/gi, '')), y);
  await edit(a, { city: 'Irbid' });

  // A new email keeps the customer signed in and signs in from then on.
  const second = await signIn(a.email, P1), next = `lina.o'neil+${run}@example.invalid`;
  y = await edit(a, { email: next });
  check('PRO-06', 'new email saved', y.ok && sql('SELECT Email FROM AspNetUsers WHERE Id=' + q(a.id)) === next, y);
  check('PRO-07', 'still signed in after changing the email', await signedIn(a));
  check('PRO-08', 'other devices are signed out', second.ok && !await signedIn(second));
  const again = await signIn(next, P1), old = await signIn(a.email, P1);
  check('PRO-09', 'signs in with the new email, not the old one', again.ok && !old.ok, [again.ok, old.ok]);
  if (!await signedIn(a)) a.jar = again.jar;
  a.email = next;
  await edit(a, { phone: '0791112223' });

  // Wishlist -> Add Product to Cart
  sql(`UPDATE AspNetUsers SET ProfileJson=JSON_MODIFY(ISNULL(NULLIF(ProfileJson,''),'{}'),'$.approvedProductCategories',JSON_QUERY(REPLACE('[~Gifts~,~Flowers~,~Cakes~,~Chocolate~]','~',CHAR(34)))) WHERE Email='shop@example.invalid'`);
  const pid = uid('acctP'); y = await save(shop, 'shopProducts', [...(await shop.key('shopProducts')), { id: pid, name: 'Account test', category: 'Gifts', price: 20, stockQuantity: 50, lowStockLimit: 1, description: 'Account test product.', status: 'Active' }]);
  const p = (await a.key('shopProducts')).find(v => v.id === pid), W = 'eb.wishlist.' + a.id;
  y = await save(a, W, [{ id: p.id }, { id: p.id }, { id: 'no-such-product' }]); let list = await a.key(W);
  check('WSH-01', 'saved once, unknown product ignored', y.ok && list.length === 1 && list[0].id === p.id && Number(list[0].price) === Number(p.price), [y, list.length]);
  check('WSH-02', 'private to the customer', (await b.key(W)).length === 0 && (await b.key('eb.wishlist.' + b.id)).length === 0);
  await save(b, W, []); check('WSH-03', 'another customer cannot empty it', (await a.key(W)).length === 1);
  let cart = await a.add(p.id, 1); check('WSH-04', 'added to the cart, still a favorite', JSON.stringify(cart).includes(p.id) && (await a.key(W)).length === 1, cart);
  sql('UPDATE Products SET StockQuantity=0 WHERE ClientId=' + q(p.id));
  list = await a.key(W); cart = await a.add(p.id, 1);
  check('WSH-05', 'sold out: shown as such and refused', Number(list[0].stock ?? list[0].stockQuantity) === 0 && cart.ok === false && !!cart.message, [list[0].stock, cart.message]);
  sql('UPDATE Products SET StockQuantity=50 WHERE ClientId=' + q(p.id));

  // My Orders -> Track Order
  const order = async x => (await x.api('orders', 'POST', { requestId: uid('u'), items: [{ id: p.id, quantity: 1, price: p.price }], delivery: { fullName: 'Lina Haddad', phone: '0791112223', email: 'lina@example.invalid', city: 'Amman', area: 'Abdoun', address: 'Street 1' }, paymentMethod: 'Cash on Delivery' })).json;
  const move = (id, status) => shop.api(`orders/${id}/transition`, 'POST', { status, reason: '' });
  const notes = async (x, id) => (await x.key('eb.notifications.v1')).filter(n => n.relatedEntityId === id).map(n => n.type);
  const o = (await order(a)).order;
  y = await a.api('orders?search=&status=all&payment=all&sort=newest&page=1'); check('ORD-01', 'listed in My Orders', y.json?.orders?.length === 1 && y.json.orders[0].id === o.id, y.json);
  await move(o.id, 'Confirmed'); y = await a.api('orders/' + o.id);
  check('ORD-02', 'tracking shows the new status', JSON.stringify(y.json).includes('"Confirmed"'), y.json);
  y = await b.api('orders/' + o.id); check('ORD-03', 'another customer cannot track it', y.status !== 200 && (await b.api('orders?page=1')).json.orders.length === 0, y.status);
  for (const path of ['order-tracking', 'order-details']) check('ORD-04', path + ' opens', [200, 302].includes((await page(a, `/Customer/customer-${path}?id=${o.id}`)).status));

  // My Service Requests and My Bookings -> Track
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], sid = uid('svc');
  const at = (d, h) => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), h - 3)).toISOString(); };
  await save(co, 'eventCoordinatorAvailability', [{ id: 'a', coordinatorId: 'coordinator', providerId: 'fixture-coordinator', acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: true, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [] }]);
  await save(co, 'eventCoordinatorServices', [...(await co.key('eventCoordinatorServices')), { id: sid, name: 'Account test party', category: 'Birthday Planning', description: 'Full planning.', status: 'Active', priceType: 'Custom', startingPrice: 80, durationMinutes: 60, maxGuestCapacity: 50, includedServices: [] }]);
  let day = 20 + Math.floor(Math.random() * 200);
  const request = async x => { const id = uid('booking'); day++; const r = await save(x, 'eb.bookings', [{ id, serviceId: sid, startAt: at(day, 10), bookingDate: at(day, 12).slice(0, 10), bookingTime: '10:00', guestCount: 10, location: 'Amman', notes: 'Gold' }]); return { id, ...r }; };
  const get = async (x, id) => (await x.key('eb.bookings')).find(v => v.id === id);
  const confirm = async (x, id) => { await save(co, 'eb.bookings', [{ id, bookingAction: 'SendQuote', quotePrice: 120, quoteTerms: 'All' }]); return save(x, 'eb.bookings', [{ id, bookingAction: 'AcceptQuote', quoteId: (await get(x, id)).quote.id }]); };
  const k = await request(a);
  check('SRV-01', 'request listed as Pending', k.ok && (await get(a, k.id))?.status === 'Pending', k);
  await save(co, 'eb.bookings', [{ id: k.id, bookingAction: 'SendQuote', quotePrice: 120, quoteTerms: 'All' }]);
  check('SRV-02', 'price offer shown on the request', (await get(a, k.id)).quote?.status === 'Offered');
  await save(a, 'eb.bookings', [{ id: k.id, bookingAction: 'AcceptQuote', quoteId: (await get(a, k.id)).quote.id }]);
  check('BKG-01', 'accepted request becomes a confirmed booking', (await get(a, k.id)).status === 'Confirmed');
  check('BKG-02', 'another customer cannot see it', !await get(b, k.id));
  check('BKG-03', 'booking details opens', (await page(a, '/Customer/customer-booking-details?id=' + k.id)).status === 200);

  // Notifications -> View Related Details
  let all = await a.key('eb.notifications.v1');
  check('NTF-01', 'orders and bookings are announced, each with its record', all.some(n => /^ORDER_/.test(n.type) && n.relatedEntityId === o.id) && all.some(n => /^BOOKING/.test(n.type) && n.relatedEntityId === k.id), all.map(n => n.type));
  check('NTF-02', 'only own notifications', all.every(n => n.recipientId === a.id) && !(await b.key('eb.notifications.v1')).some(n => n.recipientId !== b.id));
  const n1 = all[0]; await save(a, 'eb.notifications.v1', [{ ...n1, read: true, isRead: true }]);
  check('NTF-03', 'marked as read', (await a.key('eb.notifications.v1')).find(n => n.id === n1.id).read === true);
  await save(b, 'eb.notifications.v1', [{ ...n1, dismissed: true }, { id: uid('n'), recipientId: a.id, type: 'ORDER_X', title: 'fake', message: 'fake' }]); all = await a.key('eb.notifications.v1');
  check('NTF-04', 'another customer cannot remove or send one', !all.find(n => n.id === n1.id).dismissed && !all.some(n => n.title === 'fake'));
  await save(a, 'eb.notifications.v1', [{ ...n1, read: true, isRead: true, dismissed: true }]);
  check('NTF-05', 'deleted', (await a.key('eb.notifications.v1')).find(n => n.id === n1.id)?.dismissed !== false);

  // Account Settings: a preference that is switched off is respected.
  const pref = (x, more) => save(x, 'customerSettings', [{ customerId: x.id, language: 'English', theme: 'Light', emailNotifications: true, orderUpdates: true, bookingUpdates: true, reminderUpdates: true, subscriptionUpdates: true, marketingMessages: false, personalizedRecommendations: true, ...more }]);
  y = await pref(a, { theme: 'Dark', marketingMessages: true, password: 'secret' }); let st = (await a.key('customerSettings'))[0];
  check('SET-01', 'saved and read back; unknown fields ignored', y.ok && st.theme === 'Dark' && st.marketingMessages === true && !('password' in st), st);
  await save(b, 'customerSettings', [{ customerId: a.id, theme: 'Light' }]); check('SET-02', "another customer's settings are not changed", (await a.key('customerSettings'))[0].theme === 'Dark');
  await pref(b, { orderUpdates: false, bookingUpdates: false });
  const ob = (await order(b)).order; await move(ob.id, 'Confirmed'); let t = await notes(b, ob.id);
  check('SET-03', 'Order Updates off: no status notifications', !!ob && !t.includes('ORDER_CONFIRMED'), t);
  const kb = await request(b); await confirm(b, kb.id); t = await notes(b, kb.id);
  check('SET-04', 'Booking Updates off: no booking notifications', kb.ok && t.length === 0, t);
  t = (await shop.key('eb.notifications.v1')).filter(n => n.relatedEntityId === ob.id).length; const tc = (await co.key('eb.notifications.v1')).filter(n => n.relatedEntityId === kb.id).length;
  check('SET-05', 'the shop and the coordinator are still told', t > 0 && tc > 0, [t, tc]);
  await pref(b, {}); await move(ob.id, 'Preparing'); t = await notes(b, ob.id); check('SET-06', 'switched on again: told again', t.includes('ORDER_PREPARING'), t);

  // Emails follow the same switches (ORDER_READY is switched on, emails are off).
  await pref(b, { emailNotifications: false }); await move(ob.id, 'Ready'); t = await notes(b, ob.id); check('SET-07', 'emails off: still told inside the site', t.includes('ORDER_READY'), t);

  // Occasion reminders: the server's own reminder and the page announce one occasion once.
  const dt = new Date(Date.now() + 3 * 36e5 + 7 * 864e5).toISOString().slice(0, 10), ra = uid('rem'), rb = uid('rem');
  const rem = (x, id) => save(x, 'customerReminders', [{ id, customerId: x.id, occasion: 'Birthday', recipientName: 'Sara', date: dt, status: 'Active', repeatYearly: true, reminderDays: [7] }]);
  const announce = (x, id) => save(x, 'eb.notifications.v1', [{ id: `app_event_annual_reminder_${id}_${dt.slice(0, 4)}_7_${x.id}`, recipientId: x.id, recipientRole: 'Customer', type: 'REMINDER', title: 'Upcoming occasion', message: 'Birthday in 7 days', relatedEntityId: id, timestamp: new Date().toISOString(), read: false }]);
  await pref(b, { reminderUpdates: false }); const wait = Date.now();
  y = [await rem(a, ra), await rem(b, rb)]; check('REM-01', 'reminders saved', y.every(v => v.ok), y);
  await announce(a, ra); let mine = (await a.key('eb.notifications.v1')).filter(n => n.relatedEntityId === ra); check('REM-02', 'the page announces it once', mine.length === 1, mine);
  await save(a, 'eb.notifications.v1', [{ ...mine[0], read: true, isRead: true }]); await announce(a, ra);
  mine = (await a.key('eb.notifications.v1')).filter(n => n.relatedEntityId === ra); check('REM-03', 'a reminder that was read stays read', mine.length === 1 && mine[0].read === true, mine);
  await announce(b, rb); check('REM-04', 'Occasion Reminders off: not announced', !(await notes(b, rb)).length);
  const worker = async () => { while (Date.now() - wait < 63000) await new Promise(r => setTimeout(r, 1000)); check('REM-05', 'the server does not announce it again, nor when switched off', (await notes(a2, ra)).length === 1 && !(await notes(b, rb)).length, [await notes(a2, ra), await notes(b, rb)]); };

  // Change Password
  const change = (x, currentPassword, newPassword) => x.api('account/change-password', 'POST', { currentPassword, newPassword }).then(r => ({ status: r.status, ...r.json }));
  for (const [name, c1, n2] of [['wrong current password', 'Wrong123456A', P2], ['weak password', P1, 'short'], ['no capital letter', P1, 'nocapital123'], ['same password', P1, P1], ['empty', '', '']]) { y = await change(a, c1, n2); check('PWD-01', name + ' refused | ' + y.message, y.ok === false && !!y.message, y); }
  const phone = await signIn(a.email, P1); y = await change(a, P1, P2);
  check('PWD-02', 'changed; this device stays signed in', y.ok === true && await signedIn(a), y);
  check('PWD-03', 'other devices are signed out', phone.ok && !await signedIn(phone));
  const [n3, o3] = [await signIn(a.email, P2), await signIn(a.email, P1)]; check('PWD-04', 'only the new password signs in', n3.ok && !o3.ok, [n3.ok, o3.ok]);
  y = await change(visitor, P1, P2); check('PWD-05', 'visitor refused', y.status === 401, y);
  const a2 = n3.ok ? n3 : a; await worker();
  y = await a.api('account/logout', 'POST', {}); check('ACC-02', 'signed out', y.json?.ok && !await signedIn(a) && (await page(a, '/Customer/customer-profile')).status !== 200, y);
  console.log(`\n${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
