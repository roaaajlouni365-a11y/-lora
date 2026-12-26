// Coordinator dashboard cycle over HTTP: pages, new requests, offers, service steps, notifications, services, availability, profile.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/coordinator-dashboard-cycle/dash.cjs http://127.0.0.1:PORT DATABASE
'use strict';
const { execFileSync } = require('node:child_process');
const [, , base, database] = process.argv, who = 'coordinator';
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
if (!/^EloraLoginTest_[0-9a-f]{32}$/.test(database || '')) throw Error('Only an isolated login test database is allowed.');
const PASSWORD = 'IsolatedLogin123!'; // fixture value from tests/login-flow-tests
const sql = q => execFileSync('sqlcmd', ['-S', 'localhost', '-E', '-d', database, '-h', '-1', '-W', '-Q', 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; ' + q], { encoding: 'utf8' }).trim();
let passed = 0, failed = 0;
const check = (id, name, ok, actual) => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ' | ' + JSON.stringify(actual)}`); };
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
(async () => {
  const [c, c2, co, other, admin] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('EventCoordinator').login(who), new Client('EventCoordinator').login('photographer'), new Client('Admin').login('admin')]);
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], S = uid('svc');
  const at = (d, h) => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), h - 3)).toISOString(); }, date = d => at(d, 12).slice(0, 10);
  const save = async (x, key, value) => { const y = await x.api('sync', 'POST', { key, value }); return { ok: y.json?.ok, message: y.json?.message, status: y.status }; };
  const hours = (more = {}) => save(co, 'eventCoordinatorAvailability', [{ id: 'a', coordinatorId: who, providerId: 'fixture-' + who, acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: true, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [], ...more }]);
  const find = async (x, key, id) => (await x.key(key)).find(v => v.id === id), booking = (x, id) => find(x, 'eb.bookings', id);
  const refused = (id, name, y, ok = true) => check(id, name + ' refused' + (y.message ? ' | ' + y.message : ''), !y.ok && !!y.message && ok, y);
  const act = (x, id, b) => save(x, 'eb.bookings', [{ id, ...b }]);
  const status = id => sql("SELECT Status FROM Bookings WHERE ClientId='" + id + "'");
  const notes = async (x, id, type) => (await x.key('eb.notifications.v1')).filter(n => n.relatedEntityId === id && n.type === type).length;

  // Pages
  const visitor = new Client();
  for (const p of ['dashboard', 'services', 'bookings', 'calendar', 'messages', 'reviews', 'notifications', 'subscription', 'profile']) {
    const path = '/EventCoordinator/coordinator-' + p, mine = await page(co, path), denied = await Promise.all([visitor, c, admin].map(x => page(x, path)));
    check('CDB-01', p + ' opens for the coordinator only', mine.status === 200 && denied.every(d => d.status !== 200), [mine.status, denied.map(d => d.status)]);
  }
  const pending = await new Client('EventCoordinator').login('pending').catch(e => null);
  if (pending) { const d = await page(pending, '/EventCoordinator/coordinator-bookings'); check('CDB-01', 'coordinator waiting for approval cannot open bookings', d.status !== 200, d.status); }

  // Services
  const services = async () => (await co.key('eventCoordinatorServices')).filter(v => v.status !== 'Archived');
  const svc = async more => { const list = await services(); return save(co, 'eventCoordinatorServices', [...list.filter(v => v.id !== more.id), { ...list.find(v => v.id === more.id), ...more }]); };
  let r = await svc({ id: S, name: 'Dashboard cycle planning', category: 'Birthday Planning', description: 'Test.', status: 'Active', priceType: 'Custom', startingPrice: 50, durationMinutes: 60, maxGuestCapacity: 10, includedServices: [] });
  check('CDB-02', 'service added, customers see it', r.ok && (await find(c, 'eventCoordinatorServices', S))?.startingPrice === 50, r);
  r = await svc({ id: S, name: 'Dashboard cycle planning 2', startingPrice: 60 }); check('CDB-02', 'edit reaches customers', r.ok && (await find(c, 'eventCoordinatorServices', S))?.name === 'Dashboard cycle planning 2', r);
  refused('CDB-02', 'price below 0', await svc({ id: S, startingPrice: -1 })); refused('CDB-02', 'no name', await svc({ id: S, name: '' })); refused('CDB-02', 'duration of 5 minutes', await svc({ id: S, durationMinutes: 5 }));
  await svc({ id: S, status: 'Inactive' }); check('CDB-02', 'deactivated: hidden from customers', !(await find(c, 'eventCoordinatorServices', S))); r = await svc({ id: S, status: 'Active' }); check('CDB-02', 'activated again', r.ok && !!(await find(c, 'eventCoordinatorServices', S)), r);
  await save(other, 'eventCoordinatorServices', [...await other.key('eventCoordinatorServices'), { id: S, name: 'Stolen', category: 'Photography Session', status: 'Active' }]); check('CDB-02', 'another provider cannot change it', (await find(co, 'eventCoordinatorServices', S)).name === 'Dashboard cycle planning 2');
  const adminSvc = async status => save(admin, 'eventCoordinatorServices', (await admin.key('eventCoordinatorServices')).map(v => v.id === S ? { ...v, status } : v));
  r = await adminSvc('Inactive'); const off = r.ok && !(await find(c, 'eventCoordinatorServices', S)); r = await svc({ id: S, status: 'Active' });
  check('CDB-21', 'service the admin stopped: the coordinator cannot activate it | ' + r.message, off && !r.ok && !!r.message && !(await find(c, 'eventCoordinatorServices', S)), r);
  r = await svc({ id: S, description: 'Edited while stopped', adminHold: false }); check('CDB-21', 'it can still be edited', r.ok && (await find(co, 'eventCoordinatorServices', S)).description === 'Edited while stopped', r); refused('CDB-21', 'activating after an edit', await svc({ id: S, status: 'Active' }));
  await adminSvc('Inactive'); refused('CDB-21', 'activating after the admin saves twice', await svc({ id: S, status: 'Active' }));
  r = await adminSvc('Active'); check('CDB-21', 'the admin activates it again', r.ok && !!(await find(c, 'eventCoordinatorServices', S)), r);
  await svc({ id: S, status: 'Inactive' }); await adminSvc('Inactive'); r = await svc({ id: S, status: 'Active' }); check('CDB-21', 'a service the coordinator stopped stays under their control', r.ok && !!(await find(c, 'eventCoordinatorServices', S)), r);

  // Availability
  r = await hours(); check('CDB-03', 'hours saved, customers read them', r.ok && (await c.key('eventCoordinatorAvailability')).some(a => a.coordinatorId === (sql("SELECT Id FROM AspNetUsers WHERE Email='coordinator@example.invalid'")) && a.weeklySchedule.every(d => d.enabled)), r);
  refused('CDB-03', 'end before start', await hours({ weeklySchedule: days.map(day => ({ day, enabled: true, start: '18:00', end: '09:00' })) })); refused('CDB-03', 'busy time without an end', await hours({ blockedSlots: [{ date: date(70), start: '10:00' }] }));
  check('CDB-03', 'refused changes keep the saved hours', (await co.key('eventCoordinatorAvailability'))[0].weeklySchedule[0].start === '09:00');

  // New request
  const ask = async (d, more = {}, x = c) => { const id = uid('booking'); return { id, ...(await act(x, id, { serviceId: S, startAt: at(d, 10), bookingDate: date(d), bookingTime: '10:00', guestCount: 4, location: 'Amman, Abdoun', notes: 'Budget: 300 JOD.', ...more })) }; };
  const a = await ask(71); let v = await booking(co, a.id);
  check('CDB-04', 'new request with the customer and every requirement', a.ok && v.status === 'Pending' && v.guestCount === 4 && v.location === 'Amman, Abdoun' && v.notes === 'Budget: 300 JOD.' && v.customerId === (sql("SELECT Id FROM AspNetUsers WHERE Email='login-test@example.invalid'")), v);
  check('CDB-04', 'another provider does not see it', !(await booking(other, a.id))); check('CDB-04', 'coordinator notified once', await notes(co, a.id, 'NEW_BOOKING') === 1);
  for (const st of ['Confirmed', 'In Progress', 'Completed', 'Banana']) refused('CDB-05', 'Pending to ' + st, await act(co, a.id, { status: st }), status(a.id) === 'Pending');

  // Proposal
  const offer = async (id, price, terms = 'Planning and setup') => { const y = await act(co, id, { bookingAction: 'SendQuote', quotePrice: price, quoteTerms: terms }); return { ...y, quote: (await booking(co, id))?.quote }; };
  for (const [n, p, t] of [['price 0', 0], ['price -5', -5], ['price 10.555', 10.555], ['no price', null], ['no terms', 100, ' ']]) refused('CDB-06', 'proposal with ' + n, await offer(a.id, p, t), !(await booking(co, a.id)).quote);
  const q1 = await offer(a.id, 250), q2 = await offer(a.id, 220); v = await booking(c, a.id);
  check('CDB-06', 'second proposal replaces the first', q1.ok && q2.ok && v.quote.price === 220 && v.status === 'Pending' && await notes(c, a.id, 'BOOKING_QUOTE') === 2, v.quote);
  refused('CDB-06', 'accepting the replaced proposal', await act(c, a.id, { bookingAction: 'AcceptQuote', quoteId: q1.quote.id }), status(a.id) === 'Pending');
  r = await act(c, a.id, { bookingAction: 'RescheduleRequest', startAt: at(72, 11), bookingDate: date(72), bookingTime: '11:00', guestCount: 6, location: 'Irbid', notes: 'Budget: 200 JOD.' }); v = await booking(co, a.id);
  check('CDB-07', 'changes required: coordinator sees them and must send a new proposal', r.ok && !v.quote && v.guestCount === 6 && v.location === 'Irbid' && await notes(co, a.id, 'BOOKING_RESUBMITTED') === 1, [r, v]);
  const q3 = await offer(a.id, 200); r = await act(c, a.id, { bookingAction: 'AcceptQuote', quoteId: q3.quote.id }); check('CDB-07', 'approved: Confirmed at the last price', r.ok && status(a.id) === 'Confirmed' && (await booking(co, a.id)).price === 200, r);
  refused('CDB-07', 'proposal after approval', await offer(a.id, 10));

  // Blocking a day that already has a confirmed booking
  r = await hours({ blockedDates: [{ date: date(72) }] }); check('CDB-08', 'day off keeps the confirmed booking', r.ok && status(a.id) === 'Confirmed', r); refused('CDB-08', 'new request on that day', await ask(72, {}, c2)); await hours();

  // Service steps
  refused('CDB-22', 'start before the day of the booking', await act(co, a.id, { status: 'In Progress' }), status(a.id) === 'Confirmed');
  const amman = d => new Date(Date.now() + 108e5 + d * 864e5).toISOString().slice(0, 10), startAt = (day, time) => sql("UPDATE Bookings SET StartAt=DATEADD(HOUR,-3,'" + day + "T" + time + "'), EndAt=DATEADD(HOUR,-2,'" + day + "T" + time + "') WHERE ClientId='" + a.id + "'");
  startAt(amman(1), '00:30:00'); refused('CDB-22', 'start the evening before a 00:30 booking', await act(co, a.id, { status: 'In Progress' }), status(a.id) === 'Confirmed');
  const e = await ask(76), qe = await offer(e.id, 90); await act(c, e.id, { bookingAction: 'AcceptQuote', quoteId: qe.quote.id });
  sql("UPDATE Bookings SET StartAt=DATEADD(HOUR,-3,'" + amman(0) + "T23:59:00'), EndAt=DATEADD(HOUR,-2,'" + amman(0) + "T23:59:00') WHERE ClientId='" + e.id + "'"); r = await act(co, e.id, { status: 'In Progress' }); check('CDB-22', 'start on the day, before the hour', r.ok && status(e.id) === 'In Progress', r); refused('CDB-22', 'completing it before the hour', await act(co, e.id, { status: 'Completed' }), status(e.id) === 'In Progress');
  refused('CDB-09', 'cancel without a reason', await act(co, a.id, { status: 'Cancelled' })); refused('CDB-09', 'back to Pending', await act(co, a.id, { status: 'Pending' }));
  sql("UPDATE Bookings SET StartAt=DATEADD(HOUR,-3,GETUTCDATE()), EndAt=DATEADD(HOUR,-2,GETUTCDATE()) WHERE ClientId='" + a.id + "'");
  await act(other, a.id, { status: 'In Progress' }); check('CDB-09', 'another provider cannot start it', status(a.id) === 'Confirmed');
  const sub = v => sql("UPDATE AspNetUsers SET SubscriptionExpiresAt=DATEADD(DAY," + v + ",GETUTCDATE()) WHERE Email='coordinator@example.invalid'");
  const w = await ask(74); sub(-1); refused('CDB-10', 'expired subscription: new proposal', await offer(w.id, 50)); check('CDB-10', 'expired subscription: the request is marked paused', (await booking(co, w.id)).subscriptionPaused === true);
  r = await act(co, a.id, { status: 'In Progress' }); check('CDB-10', 'expired subscription: a confirmed service still starts; customer told once', r.ok && await notes(c, a.id, 'BOOKING_IN PROGRESS') === 1, r); sub(30);
  refused('CDB-09', 'cancelling a started service', await act(co, a.id, { status: 'Cancelled', statusReason: 'x' }));
  r = await act(co, a.id, { status: 'Completed' }); await act(co, a.id, { status: 'Completed' }); check('CDB-11', 'completed; customer told once', r.ok && status(a.id) === 'Completed' && await notes(c, a.id, 'BOOKING_COMPLETED') === 1, r);
  v = (await booking(co, a.id)).statusHistory.map(h => h.status); check('CDB-11', 'history holds every step', ['Pending', 'Confirmed', 'In Progress', 'Completed'].every(s => v.includes(s)), v); refused('CDB-11', 'reopening', await act(co, a.id, { status: 'In Progress' }));

  // Rejection and deleted service
  refused('CDB-12', 'rejection without a reason', await act(co, w.id, { status: 'Rejected' })); r = await act(co, w.id, { status: 'Rejected', statusReason: 'Fully booked' }); v = await booking(c, w.id); check('CDB-12', 'rejected; customer sees the reason, told once', r.ok && v.status === 'Rejected' && v.statusHistory.at(-1).reason === 'Fully booked' && await notes(c, w.id, 'BOOKING_REJECTED') === 1, r);
  const z = await ask(75); await svc({ id: S, status: 'Archived' }); check('CDB-13', 'deleted service: hidden, its request stays', !(await find(c, 'eventCoordinatorServices', S)) && (await booking(co, z.id))?.status === 'Pending'); r = await offer(z.id, 90); check('CDB-13', 'its request can still be answered', r.ok, r);

  // Profile
  const me = async () => (await co.key('eb.users.v1')).find(u => u.role === 'EventCoordinator'), before = await me();
  const patch = p => save(co, 'eb.users.v1', [{ ...before, ...p }]), pub = async () => (await c.key('eb.users.v1')).find(u => u.id === before.id);
  const long = 'Weddings, engagements, birthdays, graduations and corporate celebrations across Amman, Irbid and Zarqa';
  r = await patch({ businessName: 'Dash Events', city: 'Irbid', description: 'We plan weddings and birthdays with care.', specialization: long }); v = await pub();
  check('CDB-14', 'profile edits reach customers', r.ok && v.businessName === 'Dash Events' && v.city === 'Irbid' && v.description.startsWith('We plan'), v); check('CDB-14', 'specialization longer than 80 letters: the form does not allow it', (await (await fetch(base + '/EventCoordinator/coordinator.js/coordinator-app.js')).text()).includes("user.specialization || '')}\" maxlength=\"80\""), 'maxlength');
  await patch({ accountApprovalStatus: 'Rejected', role: 'Admin', subscriptionExpiresAt: '2099-01-01T00:00:00Z' }); v = sql("SELECT AppRole+'|'+AccountApprovalStatus+'|'+CAST(YEAR(SubscriptionExpiresAt) AS varchar) FROM AspNetUsers WHERE Email='coordinator@example.invalid'"); check('CDB-14', 'role, approval and subscription cannot be edited', v.startsWith('EventCoordinator|Approved|') && !v.endsWith('2099'), v);
  await patch({});
  console.log('RESULT ' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error('STOPPED', e); process.exit(2); });
