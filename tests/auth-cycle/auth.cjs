// End-to-end check of customer registration, sign-in, password recovery and sign-out over HTTP.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port.
// Usage: node tests/auth-cycle/auth.cjs http://127.0.0.1:PORT DATABASE OUTBOX_FOLDER
'use strict';
const { execFileSync } = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const [, , base, database, outbox] = process.argv;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
if (!/^EloraLoginTest_[0-9a-f]{32}$/.test(database || '')) throw Error('Only an isolated login test database is allowed.');
const sql = q => execFileSync('sqlcmd', ['-S', 'localhost', '-E', '-d', database, '-h', '-1', '-W', '-Q', 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER ON; ' + q], { encoding: 'utf8' }).trim();
let passed = 0, failed = 0;
const check = (id, name, ok, actual) => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ' | ' + JSON.stringify(actual)}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));
class Client {
  constructor() { this.jar = new Map(); }
  async raw(url, method = 'GET', body, csrf = true) {
    const headers = { Accept: 'application/json', Cookie: [...this.jar].map(([k, v]) => k + '=' + v).join('; ') };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (csrf && method !== 'GET') headers['X-XSRF-TOKEN'] = decodeURIComponent(this.jar.get('XSRF-TOKEN-Customer') || '');
    const r = await fetch(base + url, { method, headers, redirect: 'manual', body: body === undefined ? undefined : JSON.stringify(body) });
    this.cookies = r.headers.getSetCookie();
    for (const c of this.cookies) { const [k, ...v] = c.split(';')[0].split('='); v.join('=') ? this.jar.set(k, v.join('=')) : this.jar.delete(k); }
    if (r.status === 429 && !this.limit) { await wait(61000); return this.raw(url, method, body, csrf); }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (_) {}
    return { status: r.status, json, text, location: r.headers.get('location') || '' };
  }
  api(p, body, csrf) { return this.raw('/Customer/api/account/' + p, 'POST', body, csrf); }
  async login(email, password, extra) { /* the sign-in page also renews the token before each attempt */ await this.raw('/Customer/api/account/csrf'); return this.api('login-any', { email, password, role: 'Customer', includeKeys: false, ...extra }); }
  async signedIn() { return (await this.raw('/Customer/customer-account')).status === 200; }
}
(async () => {
  const started = Date.now() - 1000;
  const stamp = Date.now().toString(36), email = `auth-${stamp}@example.invalid`, first = 'FirstPass123', second = 'SecondPass456';
  const guest = new Client(); await guest.raw('/Customer/api/account/csrf');
  const person = { firstName: 'Auth', lastName: 'Test', name: 'Auth Test', email, phone: '0790000000', password: first };

  for (const [name, change] of [['empty name', { name: '', firstName: '', lastName: '' }], ['bad e-mail', { email: 'not-an-email' }], ['short password', { password: 'Ab1' }], ['no capital letter', { password: 'lowercase123' }], ['no number', { password: 'NoNumberHere' }]]) {
    const r = await guest.api('register-customer', { ...person, ...change }); check('REG-02', name + ' refused with a message', r.json?.ok === false && r.json.message, r.json);
  }
  { const r = await guest.api('register-customer', person, false); check('SEC-01', 'registration without the anti-forgery token refused', r.status === 400, r.status); }
  { const r = await guest.api('register-customer', { ...person, role: 'Admin', appRole: 'Admin', accountApprovalStatus: 'Approved' }); check('REG-01', 'valid details create an account', r.json?.ok === true, r.json); }
  check('SEC-02', 'a new account is always a Customer', sql(`SELECT AppRole FROM AspNetUsers WHERE Email='${email}'`) === 'Customer', sql(`SELECT AppRole FROM AspNetUsers WHERE Email='${email}'`));
  check('SEC-03', 'the password is stored hashed', !sql(`SELECT PasswordHash FROM AspNetUsers WHERE Email='${email}'`).includes(first));
  { const r = await guest.api('register-customer', { ...person, email: email.toUpperCase() }); check('REG-03', 'same e-mail in capitals refused', r.json?.ok === false && /already/.test(r.json.message), r.json); }
  { const twin = `twin-${stamp}@example.invalid`, all = await Promise.all([1, 2, 3].map(() => guest.api('register-customer', { ...person, email: twin }))); check('REG-04', 'three submissions at once create one account', all.filter(r => r.json?.ok).length === 1 && sql(`SELECT COUNT(*) FROM AspNetUsers WHERE Email='${twin}'`) === '1', all.map(r => [r.status, r.text.slice(0, 120)])); }

  { const wrong = await guest.login(email, 'WrongPass999'), missing = await guest.login('nobody@example.invalid', 'WrongPass999'); check('LOG-02', 'wrong password and unknown e-mail give the same message', wrong.json?.ok === false && wrong.json.message === missing.json?.message, [wrong.json, missing.json]); }
  { const r = await guest.login('', ''); check('LOG-03', 'empty details refused', r.json?.ok === false, r.json); }
  const one = new Client(), two = new Client();
  { const r = await one.login('  ' + email.toUpperCase() + ' ', first); check('LOG-01', 'correct details sign in, spaces and capitals ignored', r.json?.ok && await one.signedIn(), r.json); }
  { const r = await two.login(email, first, { rememberMe: true }), c = two.cookies.find(v => v.startsWith('eb.auth.customer=')) || ''; check('LOG-04', 'Remember me keeps the cookie after the browser closes', r.json?.ok && /expires=/i.test(c), c.replace(/=[^;]*/, '=…'));
    check('SEC-04', 'the session cookie is hidden from scripts and same-site', /httponly/i.test(c) && /samesite/i.test(c), c.replace(/=[^;]*/, '=…')); }

  const back = async p => (await new Client().raw(p)).location;
  check('RET-01', 'a private page is carried to sign-in', await back('/Customer/customer-order-tracking?id=ord_1&x=a%26b') === '/Customer/customer-login?returnUrl=' + encodeURIComponent('/Customer/customer-order-tracking?id=ord_1&x=a%26b'), await back('/Customer/customer-order-tracking?id=ord_1&x=a%26b'));
  for (const p of ['/shopOwner/shopowner-orders', '/EventCoordinator/coordinator-bookings', '/Admin/admin-orders']) check('RET-02', 'other roles keep their own sign-in ' + p, /login$/.test(await back(p)), await back(p));

  // Recovery
  { const known = await guest.api('forgot-password', { email }), unknown = await guest.api('forgot-password', { email: 'nobody@example.invalid' }); check('REC-01', 'the reply does not reveal whether the account exists', known.json?.ok && known.text === unknown.text, [known.text, unknown.text]); }
  const mail = fs.readdirSync(outbox).map(f => path.join(outbox, f)).filter(f => fs.statSync(f).mtimeMs > started).map(f => fs.readFileSync(f, 'utf8')).find(t => t.includes(email) && /Reset your password/.test(t)) || '';
  const encoded = mail.split(/\r?\n\r?\n/).slice(1).join('\n'), body = /base64/i.test(mail) ? Buffer.from(encoded.replace(/\s/g, ''), 'base64').toString() : encoded.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const link = (body.match(/href="([^"]*customer-forgot-password[^"]*)"/) || [])[1]?.replace(/&amp;/g, '&');
  check('REC-02', 'a recovery message with a link is prepared', !!link, mail.length);
  if (link) {
    const q = new URL(link).searchParams, reset = password => guest.api('reset-password', { userId: q.get('uid'), code: q.get('code'), password });
    check('REC-03', 'weak new password refused', (await reset('weak')).json?.ok === false);
    check('REC-04', 'changed link refused', (await guest.api('reset-password', { userId: 'isolated-login-user', code: q.get('code'), password: second })).json?.ok === false);
    { const r = await reset(second); check('REC-05', 'the link sets a new password', r.json?.ok === true, r.json); }
    check('REC-06', 'the link works once', (await reset('ThirdPass789')).json?.ok === false);
    check('REC-07', 'open sessions are signed out after recovery', !await one.signedIn() && !await two.signedIn());
    for (const page of ['customer-forgot-password', 'customer-register']) { await two.raw('/Customer/' + page); const r = await two.api('forgot-password', { email: 'nobody@example.invalid' }); check('REC-10', 'a tab with an ended session can still use ' + page, r.json?.ok === true, r.status); }
    check('REC-08', 'the old password stops working', (await one.login(email, first)).json?.ok === false);
    check('REC-09', 'the new password signs in', (await one.login(email, second)).json?.ok === true);
  }
  // Sign-out
  { const other = new Client(); await other.login(email, second); const r = await one.api('logout', {});
    check('OUT-01', 'sign-out returns to a visitor session', r.json?.ok && !await one.signedIn(), r.json);
    const pageBack = await one.raw('/Customer/customer-account'); check('OUT-02', 'private pages ask for sign-in again', pageBack.status === 302 && /customer-login/.test(pageBack.location), pageBack.location);
    check('OUT-03', 'another device stays signed in', await other.signedIn());
    check('OUT-04', 'a visitor can still browse', (await one.raw('/Customer/customer-categories')).status === 200);
    const page = await fetch(base + '/Customer/customer-account', { headers: { Cookie: [...other.jar].map(([k, v]) => k + '=' + v).join('; ') } }); check('OUT-05', 'private pages are not stored by the browser', /no-store/.test(page.headers.get('cache-control') || ''), page.headers.get('cache-control')); }
  // Lockout, last because it blocks the account
  for (let i = 0; i < 5; i++) await guest.login(email, 'WrongPass' + i);
  { const r = await new Client().login(email, second); check('SEC-05', 'five wrong passwords lock the account for a while', r.json?.ok === false, r.json); }
  sql(`UPDATE AspNetUsers SET AccountAccessStatus='Suspended', LockoutEnd=NULL, AccessFailedCount=0 WHERE Email='${email}'`);
  { const r = await new Client().login(email, second); check('LOG-05', 'a suspended account is told to contact support', r.json?.ok === false && /suspended/.test(r.json.message), r.json); }
  { const fast = new Client(); fast.limit = true; await fast.raw('/Customer/api/account/csrf'); const codes = []; for (let i = 0; i < 22; i++) codes.push((await fast.login('nobody@example.invalid', 'x')).status); check('SEC-06', 'repeated sign-in attempts are slowed down', codes.includes(429), codes); }
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.log('STOPPED', e.stack); process.exitCode = 1; });
