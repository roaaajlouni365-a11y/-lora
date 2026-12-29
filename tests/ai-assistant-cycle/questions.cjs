// Does the assistant answer the owner's 1000 questions? Each question listed in SiteFaq.cs must return its own answer; every other one must return
// an answer that is not the "I did not understand" text. "reworded" asks the same things in other words (needs the embedding model).
// Usage: node tests/ai-assistant-cycle/questions.cjs http://127.0.0.1:PORT [asked|reworded]
// Run personality.cjs first: it fills the shop. One customer may ask 1000 questions in 10 minutes, so run the two parts 10 minutes apart.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const [, , base, part = 'asked'] = process.argv;
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base || '') || base.endsWith(':5050')) throw Error('Only an isolated site on 127.0.0.1 is allowed.');
const PASSWORD = 'IsolatedLogin123!'; // fixture value from tests/login-flow-tests
const set = require('./questions.json'), jar = new Map();
const source = fs.readFileSync(path.join(__dirname, '../../Web/Services/Ai/Assistant/SiteFaq.cs'), 'utf8');
const plain = s => (s || '').replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
const byId = new Map(), byQuestion = new Map();
for (const m of source.matchAll(/^\s+new\("([^"]+)", "((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)", \[.*?\], \[(.*)\]\)/gm)) {
  const answers = [m[2], m[3]].map(x => plain(JSON.parse('"' + x + '"'))); byId.set(m[1], answers);
  for (const q of JSON.parse('[' + m[4] + ']')) byQuestion.set(q, answers);
}
async function api(route, body) {
  const r = await fetch(`${base}/Customer/api/${route}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { Accept: 'application/json', 'Content-Type': 'application/json', Cookie: [...jar].map(x => x.join('=')).join('; '), 'X-XSRF-TOKEN': decodeURIComponent(jar.get('XSRF-TOKEN-Customer') || '') } });
  for (const c of r.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); jar.set(k, v.join('=')); }
  return r.json().catch(() => null);
}
(async () => {
  await api('account/csrf');
  if (!(await api('account/login-any', { email: 'login-test@example.invalid', password: PASSWORD, role: 'Customer', includeKeys: false }))?.ok) throw Error('Sign-in failed');
  await api('account/csrf');
  const list = part === 'reworded' ? set.reworded : set.asked.map(q => [q]); let right = 0;
  for (const [q, ids] of list) {
    const r = await api('ai/assistant/chat', { text: q, language: /[\u0600-\u06ff]/.test(q) ? 'ar' : 'en', productId: null, context: null }), reply = plain(r?.result?.reply);
    const wanted = ids ? ids.split('|').flatMap(id => byId.get(id) || []) : byQuestion.get(q);
    const ok = wanted ? wanted.some(a => reply.startsWith(a)) : reply && !/حقك علي|ما فهمت|لم أجد|لا توجد طلبات/.test(reply);
    if (ok) right++; else console.log(`   missed: ${q} | ${reply.slice(0, 110)}`);
  }
  console.log(`${right === list.length ? 'PASS' : 'FAIL'} ${part}: ${right} of ${list.length}`); process.exitCode = right === list.length ? 0 : 1;
})().catch(e => { console.error('STOP', e); process.exit(1); });
