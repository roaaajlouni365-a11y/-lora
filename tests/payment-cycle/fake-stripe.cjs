// A small local stand-in for Stripe Checkout, for isolated test sites only. Run directly to use it from a browser.
'use strict';
const http = require('node:http');
const PORT = 53990, sessions = new Map(), byKey = new Map(), refunds = [], state = { down: false, creates: 0 };
const id = p => p + '_fake_' + Math.random().toString(36).slice(2, 12);
const pay = s => { s.payment_status = 'paid'; s.status = 'complete'; s.payment_intent = id('pi'); };
const server = http.createServer(async (req, res) => {
  let raw = ''; for await (const part of req) raw += part;
  const send = (code, value) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(value)); };
  const url = new URL(req.url, 'http://x'), form = new URLSearchParams(raw), bits = url.pathname.split('/').filter(Boolean);
  if (bits[0] === 'pay') {
    const s = sessions.get(bits[1]); if (!s) { res.writeHead(404); return res.end('No session'); }
    if (bits[2] === 'ok') { if (s.status === 'open') pay(s); res.writeHead(302, { Location: s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id) }); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<h1>Fake payment page (tests only)</h1><p>${s.amount_total / 100} ${s.currency}</p><a id="ok" href="/pay/${s.id}/ok">Pay</a> <a id="no" href="${s.cancel_url}">Cancel</a>`);
  }
  if (state.down) return send(500, { error: { message: 'Fake outage' } });
  if (url.pathname === '/v1/checkout/sessions' && req.method === 'POST') {
    const key = req.headers['idempotency-key']; if (byKey.has(key)) return send(200, byKey.get(key));
    state.creates++;
    const s = { id: id('cs_test'), status: 'open', payment_status: 'unpaid', payment_intent: null, amount_total: Number(form.get('line_items[0][price_data][unit_amount]')), currency: form.get('line_items[0][price_data][currency]'), client_reference_id: form.get('client_reference_id'), success_url: form.get('success_url'), cancel_url: form.get('cancel_url') };
    s.url = `http://127.0.0.1:${PORT}/pay/${s.id}`; sessions.set(s.id, s); byKey.set(key, s); return send(200, s);
  }
  const s = sessions.get(bits[3]);
  if (s && bits[4] === 'expire') { if (s.status !== 'open') return send(400, { error: { message: 'Only open sessions can be expired.' } }); s.status = 'expired'; return send(200, s); }
  if (s) return send(200, s);
  if (url.pathname === '/v1/refunds') { const k = req.headers['idempotency-key']; if (byKey.has(k)) return send(200, byKey.get(k)); byKey.set(k, { id: id('re') }); refunds.push(Object.fromEntries(form)); return send(200, { id: id('re') }); }
  send(404, { error: { message: 'Not found' } });
});
const start = () => new Promise(done => server.listen(PORT, '127.0.0.1', done));
module.exports = { start, stop: () => { server.close(); server.closeAllConnections(); }, sessions, refunds, state, pay };
if (require.main === module) start().then(() => console.log('Fake Stripe on ' + PORT));
