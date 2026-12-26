// End-to-end check of the coordinator request cycle over HTTP: list, request, review, offer, decision, service, notifications, feedback.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/coordinator-cycle/coord.cjs http://127.0.0.1:PORT DATABASE [photographer|activity]
'use strict';
const { execFileSync } = require('node:child_process');
const [, , base, database, who = 'coordinator'] = process.argv; // or photographer, activity: they share the booking system
const category = { coordinator: 'Birthday Planning', photographer: 'Photography Session', activity: 'Workshop' }[who], rival = who === 'coordinator' ? 'photographer' : 'coordinator';
if (!category) throw Error('Choose coordinator, photographer or activity.');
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
(async () => {
  const [c, c2, co, other] = await Promise.all([new Client().login('login-test'), new Client().login('customer2'), new Client('EventCoordinator').login(who), new Client('EventCoordinator').login(rival)]);
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], S = uid('svc'), P = "(SELECT Id FROM AspNetUsers WHERE Email='" + who + "@example.invalid')";
  const at = (d, h) => { const t = new Date(Date.now() + d * 864e5); return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate(), h - 3)).toISOString(); }, date = d => at(d, 12).slice(0, 10);
  const weekday = d => days[new Date(at(d, 12)).getUTCDay()];
  const hours = async (more = {}, closed) => (await co.api('sync', 'POST', { key: 'eventCoordinatorAvailability', value: [{ id: 'a', coordinatorId: who, providerId: 'fixture-' + who, acceptBookings: true, weeklySchedule: days.map(day => ({ day, enabled: day !== closed, start: '09:00', end: '18:00' })), blockedDates: [], blockedSlots: [], ...more }] })).json?.ok;
  let r = await co.api('sync', 'POST', { key: 'eventCoordinatorServices', value: [{ id: S, name: 'Coordinator cycle service', category, description: 'Test.', status: 'Active', priceType: 'Custom', startingPrice: 50, durationMinutes: 60, maxGuestCapacity: 10, includedServices: [] }] });
  check('SETUP', 'service and hours saved', r.json?.ok && await hours(), r.json);
  const act = async (x, id, b) => { const y = await x.api('sync', 'POST', { key: 'eb.bookings', value: [{ id, ...b }] }); return { ok: y.json?.ok, message: y.json?.message, status: y.status }; };
  const status = id => sql("SELECT Status FROM Bookings WHERE ClientId='" + id + "'"), find = async (x, id) => (await x.key('eb.bookings')).find(b => b.id === id);
  const base0 = d => ({ serviceId: S, startAt: at(d, 10), bookingDate: date(d), bookingTime: '10:00', guestCount: 4, location: 'Amman, Abdoun', notes: 'Budget: 300 JOD. Theme: gold.' });
  const ask = async (d, more = {}, x = c) => { const id = uid('booking'); return { id, ...(await act(x, id, { ...base0(d), ...more })) }; };
  const offer = async (id, quotePrice = 250, x = co) => { const y = await act(x, id, { bookingAction: 'SendQuote', quotePrice, quoteTerms: 'Planning and setup' }); return { ...y, quote: (await find(co, id))?.quote }; };
  const told = async (x, id, type) => (await x.key('eb.notifications.v1')).some(n => { const t = JSON.stringify(n); return t.includes(id) && (!type || t.includes(type)); });
  const refused = (id, name, y, ok = true) => check(id, name + ' refused' + (y.message ? ' | ' + y.message : ''), !y.ok && !!y.message && ok, y);

  // Packages: each provider type has its own categories
  const pack = async more => { const list = (await co.key('eventCoordinatorServices')).filter(v => v.status !== 'Archived'), y = await co.api('sync', 'POST', { key: 'eventCoordinatorServices', value: [...list.filter(v => v.id !== more.id), { ...list.find(v => v.id === S), ...more }] }); return { ok: y.json?.ok, message: y.json?.message }; };
  refused('PKG-01', 'category of another provider type', await pack({ id: uid('svc'), category: who === 'coordinator' ? 'Workshop' : 'Wedding Planning' }));
  refused('PKG-01', 'inclusion of another provider type', await pack({ id: uid('svc'), includedServices: [who === 'activity' ? 'Photo Editing' : 'Instructor'] }));
  const L = uid('svc'); check('PKG-02', 'second package, three hours', (await pack({ id: L, name: 'Long session', durationMinutes: 180, startingPrice: 120 })).ok);
  refused('AVL-02', 'three hours starting at 16:00, closing at 18:00', await ask(52, { serviceId: L, startAt: at(52, 16) })); check('AVL-02', 'three hours starting at 15:00', (await ask(52, { serviceId: L, startAt: at(52, 15) })).ok);
  await pack({ id: L, status: 'Inactive' }); refused('PKG-03', 'paused package', await ask(53, { serviceId: L })); check('PKG-03', 'paused package keeps its earlier request', (await c.key('eb.bookings')).some(b => b.serviceId === L));

  // Guests or participants: 1 up to the service limit (10), whole numbers only
  for (const [k, n] of [1, 10].entries()) check('PAR-01', n + ' of 10 accepted', (await ask(54 + k, { guestCount: n })).ok);
  for (const n of [11, 0, -1, 1.5, 'abc', null]) refused('PAR-01', 'guest count ' + n, await ask(56, { guestCount: n }));
  await pack({ id: S, maxGuestCapacity: 3 }); refused('PAR-02', '4 guests after the limit became 3', await ask(57)); await pack({ id: S, maxGuestCapacity: 10 });

  // Requirements and unavailable times
  const a = await ask(41); let v = await find(co, a.id);
  check('REQ-02', 'coordinator reads date, guests, place and requirements', a.ok && v?.guestCount === 4 && v.location === 'Amman, Abdoun' && v.notes === 'Budget: 300 JOD. Theme: gold.' && v.startAt.slice(0, 16) === at(41, 10).slice(0, 16), v);
  check('NTF-01', 'request: coordinator and customer told', await told(co, a.id, 'NEW_BOOKING') && await told(c, a.id, 'BOOKING_CREATED'));
  await hours({ blockedDates: [{ date: date(43) }], blockedSlots: [{ date: date(44), start: '10:30', end: '12:00' }] }, weekday(45));
  refused('REQ-03', 'past date', await ask(-1)); refused('REQ-03', 'blocked date', await ask(43)); refused('REQ-03', 'blocked hours', await ask(44)); refused('REQ-03', 'closed day', await ask(45));
  refused('REQ-03', 'before opening', await ask(46, { startAt: at(46, 8) })); refused('REQ-03', 'ends after closing', await ask(46, { startAt: new Date(Date.parse(at(46, 17)) + 18e5).toISOString() }));
  await hours({ acceptBookings: false }); refused('REQ-03', 'bookings paused', await ask(46)); await hours();
  r = await c.api('sync', 'POST', { key: 'eb.bookings', value: [{ id: uid('booking'), ...base0(47) }, { id: uid('booking'), ...base0(47) }] }); check('REQ-02', 'sent twice: one request', sql("SELECT COUNT(*) FROM Bookings b JOIN CoordinatorServices s ON s.Id=b.ServiceId WHERE s.ClientId='" + S + "' AND b.StartAt='" + at(47, 10).slice(0, 19) + "'") === '1');

  // Offer and the customer's own words
  let q = await offer(a.id); v = await find(c, a.id); check('PRO-01', 'customer sees price and terms, still pending', q.ok && v.quote?.price === 250 && v.quote.terms === 'Planning and setup' && v.status === 'Pending' && await told(c, a.id, 'BOOKING_QUOTE'), v?.quote);
  await act(co, a.id, { ...v, notes: 'Changed by coordinator', guestCount: 9, location: 'Elsewhere', bookingDate: date(60) }); v = await find(c, a.id);
  check('PRO-02', "customer's requirements stay as written", v.notes === 'Budget: 300 JOD. Theme: gold.' && v.guestCount === 4 && v.location === 'Amman, Abdoun' && v.bookingDate === date(41), [v.notes, v.guestCount, v.location, v.bookingDate]);
  refused('ACC-01', 'offer from another coordinator', { ...(await offer(a.id, 1, other)), ok: (await find(c, a.id)).quote.price !== 250, message: 'unchanged' });
  await act(c2, a.id, { bookingAction: 'AcceptQuote', quoteId: q.quote.id }); check('ACC-01', 'another customer cannot see or accept', status(a.id) === 'Pending' && !(await find(c2, a.id)));

  // Modification
  r = await act(c, a.id, { bookingAction: 'RescheduleRequest', ...base0(42), notes: 'Budget: 200 JOD.', guestCount: 6 }); v = await find(co, a.id);
  check('DEC-02', 'new details reach the coordinator, old offer withdrawn', r.ok && v.notes === 'Budget: 200 JOD.' && v.guestCount === 6 && !v.quote && await told(co, a.id, 'BOOKING_RESUBMITTED'), [r, v?.quote]);
  refused('DEC-02', 'old offer', await act(c, a.id, { bookingAction: 'AcceptQuote', quoteId: q.quote.id })); refused('DEC-02', 'too many guests', await act(c, a.id, { bookingAction: 'RescheduleRequest', ...base0(42), guestCount: 11 }));

  // Time lost or coordinator suspended between offer and acceptance
  q = await offer(a.id, 200); const accept = () => act(c, a.id, { bookingAction: 'AcceptQuote', quoteId: q.quote.id });
  await hours({ blockedDates: [{ date: date(42) }] }); refused('DEC-04', 'date blocked after the offer', await accept(), status(a.id) === 'Pending'); await hours();
  const b = await ask(42, {}, c2), qb = await offer(b.id); await act(c2, b.id, { bookingAction: 'AcceptQuote', quoteId: qb.quote.id }); refused('DEC-04', 'time taken by another customer', await accept(), status(a.id) === 'Pending' && status(b.id) === 'Confirmed');
  await act(c2, b.id, { status: 'Cancelled', statusReason: 'Plans changed' });
  sql("UPDATE AspNetUsers SET AccountAccessStatus='Suspended' WHERE Id=" + P);
  const hidden = (await c.key('eb.users.v1')).find(u => u.providerId === 'fixture-' + who); check('BRW-02', 'suspended coordinator not listed', !hidden || hidden.accountAccessStatus !== 'Active', hidden);
  refused('BRW-02', 'request to a suspended coordinator', await ask(48)); refused('DEC-05', 'offer of a suspended coordinator', await accept(), status(a.id) === 'Pending');
  sql("UPDATE AspNetUsers SET AccountAccessStatus='Active' WHERE Id=" + P); if (status(a.id) !== 'Pending') { sql("UPDATE Bookings SET Status='Pending' WHERE ClientId='" + a.id + "'"); }
  await co.login(who); q = await offer(a.id, 200); r = await accept(); v = await find(c, a.id);
  check('DEC-01', 'accepted: Confirmed at the offered price', r.ok && v.status === 'Confirmed' && v.price === 200 && await told(co, a.id, 'BOOKING_CONFIRMED'), [r, v?.status, v?.price]);

  // Reject on either side
  let x = await ask(49); refused('REJ-01', 'rejection without a reason', await act(co, x.id, { status: 'Rejected' }));
  r = await act(co, x.id, { ...(await find(co, x.id)), status: 'Rejected', statusReason: 'Fully booked', statusHistory: [{ status: 'Rejected', reason: 'Fully booked' }] }); check('REJ-01', 'rejected; customer told', r.ok && status(x.id) === 'Rejected' && await told(c, x.id, 'BOOKING_REJECTED'), r);
  refused('SRV-02', 'offer after rejection', await act(co, x.id, { bookingAction: 'SendQuote', quotePrice: 5, quoteTerms: 'x' }));
  x = await ask(50); const qx = await offer(x.id); await act(co, x.id, { status: 'Rejected', statusReason: 'Fully booked' }); v = await find(c, x.id);
  refused('REJ-02', 'offer of a rejected request', await act(c, x.id, { bookingAction: 'AcceptQuote', quoteId: qx.quote.id })); check('REJ-02', 'offer no longer shown as open', v.quote?.status !== 'Offered', v.quote?.status);
  x = await ask(51); const qy = await offer(x.id); refused('DEC-03', 'decline without a reason', await act(c, x.id, { bookingAction: 'DeclineQuote', quoteId: qy.quote.id }));
  r = await act(c, x.id, { bookingAction: 'DeclineQuote', quoteId: qy.quote.id, quoteResponseReason: 'Too expensive' }); check('DEC-03', 'declined: closed, coordinator told', r.ok && status(x.id) === 'Cancelled' && await told(co, x.id, 'BOOKING_QUOTE_DECLINED'), r);

  // Service
  refused('SRV-01', 'completion before the date', await act(co, a.id, { status: 'Completed' }));
  sql("UPDATE Bookings SET StartAt=DATEADD(HOUR,-3,GETUTCDATE()), EndAt=DATEADD(HOUR,-2,GETUTCDATE()) WHERE ClientId='" + a.id + "'");
  r = await act(co, a.id, { status: 'In Progress' }); check('SRV-01', 'started; customer told', r.ok && await told(c, a.id, 'BOOKING_IN PROGRESS'), r);
  v = await find(c, a.id); check('SRV-01', 'details kept after a status change', v.notes === 'Budget: 200 JOD.' && v.guestCount === 6 && !!v.bookingDate, [v.notes, v.guestCount, v.bookingDate]);
  refused('SRV-01', 'customer cancelling a started service', await act(c, a.id, { status: 'Cancelled', statusReason: 'x' }));
  const review = async () => { const id = uid('review'), y = await c.api('sync', 'POST', { key: 'reviews', value: [{ id, rating: 5, comment: 'Great', serviceId: S, bookingId: a.id, targetType: 'Service' }] }); return { ok: y.json?.ok, message: y.json?.message }; };
  refused('FDB-01', 'feedback before completion', await review());
  r = await act(co, a.id, { status: 'Completed' }); check('SRV-01', 'completed; customer told', r.ok && status(a.id) === 'Completed' && await told(c, a.id, 'BOOKING_COMPLETED'), r);
  refused('SRV-02', 'reopening', await act(co, a.id, { status: 'Confirmed' })); r = await review(); check('FDB-01', 'feedback saved, coordinator told', r.ok, r); refused('FDB-01', 'second feedback', await review());
  console.log('INFO booking left Completed: ' + a.id);
  console.log('RESULT ' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error('STOPPED', e); process.exit(2); });
