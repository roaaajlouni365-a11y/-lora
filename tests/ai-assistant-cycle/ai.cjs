// End-to-end check of the AI assistant cycle over HTTP: describe a gift, recommendations, refine, product or service, plus the Gift Finder form.
// Only an isolated fixture site (tests/login-flow-tests --auth-ui) is accepted, never the development port. No AI model is needed: without one the
// assistant answers from its fixed rules, which is what this file checks. Start the site with Ai__Features__AssistantTools__RequestsPerWindow=1000.
// Usage: node tests/ai-assistant-cycle/ai.cjs http://127.0.0.1:PORT DATABASE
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
Object.assign(token, { EventCoordinator: 'EventCoordinator' });
const products = [['Red Rose Bouquet','Flowers',20,'A dozen fresh red roses, a romantic bouquet for anniversaries.'],['White Lily Vase','Flowers',45,'Elegant white lilies in a glass vase.'],['Dark Chocolate Box','Chocolate',15,'Twelve handmade dark chocolate pieces.'],['Milk Chocolate Tower','Chocolate',35,'A tall tower of milk chocolate for birthdays.'],['Birthday Vanilla Cake','Cakes',28,'Vanilla birthday cake for eight people.'],['Handmade Scented Candle','Gifts',12,'Relaxing lavender candle for home and self care.'],['Leather Wallet','Gifts',38,'A classic leather wallet for men.']];
const pid = i => 'prd_aicycle' + i;
const services = { coordinator: { id: 'svc_ai_event', name: 'Birthday Party Planning', category: 'Birthday Planning', startingPrice: 250, description: 'Full planning of a birthday party at your home.' }, photographer: { id: 'svc_ai_photo', name: 'Birthday Photo Session', category: 'Photography Session', startingPrice: 60, description: 'Two hours of birthday photography with edited photos.' }, activity: { id: 'svc_ai_mask', name: 'Halloween Mask Workshop', category: 'Workshop', startingPrice: 45, description: 'Paint and decorate your own mask with an instructor.' } };
async function seed() {
  // The fixture shop sells gifts only; the assistant needs one shop with every category.
  sql(`UPDATE AspNetUsers SET ProfileJson=JSON_MODIFY(ISNULL(NULLIF(ProfileJson,''),'{}'),'$.approvedProductCategories',JSON_QUERY(REPLACE('[~Gifts~,~Flowers~,~Cakes~,~Chocolate~]','~',CHAR(34)))) WHERE Email='shop@example.invalid'`);
  const shop = await new Client('shopOwner').login('shop');
  const mine = (await shop.key('shopProducts')).filter(p => !String(p.id).startsWith('prd_aicycle'));
  const r = await shop.api('sync', 'POST', { key: 'shopProducts', value: [...mine, ...products.map(([name, category, price, description], i) => ({ id: pid(i), name, category, price, description, stockQuantity: 9, lowStockLimit: 1, status: 'Active' })),
    { id: pid('opt'), name: 'Perfume Gift Set', category: 'Gifts', price: 30, description: 'A perfume gift set with a choice of scent.', stockQuantity: 6, lowStockLimit: 1, status: 'Active', variants: [{ id: uid('v'), name: 'Rose', price: 30, stockQuantity: 3 }, { id: uid('v'), name: 'Oud', price: 34, stockQuantity: 3 }] },
    { id: pid('gone'), name: 'Sold Out Teddy Bear', category: 'Gifts', price: 10, description: 'A soft teddy bear.', stockQuantity: 0, lowStockLimit: 1, status: 'Active' }] });
  if (!r.json?.ok) throw Error('Products not saved: ' + JSON.stringify(r.json));
  for (const [who, service] of Object.entries(services)) {
    const p = await new Client('EventCoordinator').login(who), list = (await p.key('eventCoordinatorServices')).filter(s => s.status !== 'Archived' && s.id !== service.id);
    const y = await p.api('sync', 'POST', { key: 'eventCoordinatorServices', value: [...list, { status: 'Active', priceType: 'Custom', durationMinutes: 120, maxGuestCapacity: 20, ...service }] });
    if (!y.json?.ok) throw Error(who + ' service not saved: ' + JSON.stringify(y.json));
  }
}
(async () => {
  await seed();
  const c = await new Client().login('login-test'), other = await new Client().login('customer2');
  const chat = (text, context = null, more = {}, who = c) => who.api('ai/assistant/chat', 'POST', { text, language: /[؀-ۿ]/.test(text) ? 'ar' : 'en', productId: null, context, ...more });
  const say = async (text, last, more) => { const r = await chat(text, last?.context || null, more); if (!r.json?.ok) throw Error(text + ' → ' + r.status + JSON.stringify(r.json)); return r.json.result; };
  const names = r => r.cards.map(k => k.name), brief = r => ({ kind: r.kind, reply: r.reply.slice(0, 160), cards: names(r) });
  const has = (id, title, r, list, extra = true) => check(id, title, extra && r.cards.length === list.length && list.every(n => names(r).includes(n)), brief(r));
  let r;
  // describe, occasion, recipient, budget
  r = await say('I need a birthday gift for my mother who loves flowers, under 30 JOD'); has('AI-02', 'English request: flowers within 30', r, ['Red Rose Bouquet'], r.cards[0]?.price === 20 && r.cards[0].available);
  r = await say('بدي هدية عيد ميلاد لأمي بتحب الورد بحدود ٣٠ دينار'); has('AI-02', 'Arabic request with Arabic digits', r, ['Red Rose Bouquet'], /[؀-ۿ]/.test(r.reply));
  r = await say('My best friend is graduating very soon and I would really like to surprise her with chocolate'); check('AI-03', 'long request keeps its last words', r.cards.length === 2 && r.cards.every(k => k.category === 'Chocolate'), brief(r));
  r = await say('Find me a gift'); check('AI-04', 'missing details: asks occasion and budget', r.kind === 'clarify' && /occasion/i.test(r.reply), brief(r));
  r = await say('without chocolate', r); r = await say('under 40 JOD', r); check('AI-04', 'answers after the question are combined', r.cards.length === 3 && r.cards.every(k => k.price <= 40 && k.category !== 'Chocolate'), brief(r));
  r = await say('cheap gift for my friend'); check('AI-05', 'recipient only: available gifts, said openly', r.cards.length === 3 && /exactly/.test(r.reply), brief(r));
  r = await say('هدية لأختي بمناسبة زواجها تحت 25 دينار'); check('AI-05', 'occasion without a named match, Arabic', r.cards.length === 3 && r.cards.every(k => k.price <= 25), brief(r));
  r = await say('gift for 25 dollars'); check('AI-06', 'other currency not used as JOD', r.context.budget == null && /JOD only/.test(r.notice || ''), brief(r));
  r = await say('gift under 2 JOD'); check('AI-07', 'budget too low: closest price offered', !r.cards.length && /Handmade Scented Candle at 12/.test(r.reply) && r.chips.some(k => k.prompt === 'under 12 JOD'), brief(r));
  r = await say(r.chips.find(k => k.prompt === 'under 12 JOD').prompt, r); has('AI-07', 'raising the budget from that answer', r, ['Handmade Scented Candle']);
  // exclusions
  r = await say('بدي هدية بدون شوكولاتة تحت 40 دينار'); check('AI-08', 'excluded chocolate never shown, Arabic', r.cards.length === 3 && r.cards.every(k => k.category !== 'Chocolate'), brief(r));
  r = await say('chocolate but no flowers under 20 JOD'); has('AI-08', 'wanted and excluded together', r, ['Dark Chocolate Box']);
  r = await say('gift for my sister, she is allergic to nuts, under 40 JOD'); check('AI-09', 'allergy: no food, and a warning', r.cards.every(k => k.category === 'Flowers') && r.cards.length > 0 && /allergen/.test(r.notice || ''), brief(r));
  // availability
  const all = (await say('gift under 100 JOD')); let page = all, seen = names(all); while (page.chips.some(k => k.label === 'Show others')) { page = await say('Show me others', page); seen.push(...names(page)); }
  check('AI-10', 'show others walks through every gift once', new Set(seen).size === seen.length && seen.includes('Leather Wallet') && seen.includes('White Lily Vase'), seen);
  check('AI-11', 'sold-out product never recommended', !seen.includes('Sold Out Teddy Bear') && !names(await say('teddy bear gift')).includes('Sold Out Teddy Bear'), seen);
  page = await say('Show me others', page); check('AI-10', 'nothing left: says so', !page.cards.length && /all the available/.test(page.reply), brief(page));
  // refine
  r = await say('birthday gift under 50 JOD'); has('AI-12', 'birthday gifts under 50', r, ['Birthday Vanilla Cake', 'Milk Chocolate Tower']);
  let q = await say('something cheaper', r); check('AI-12', 'cheaper: below the lowest shown', q.cards.every(k => k.price < 28) && /cheaper than 28/.test(q.reply), brief(q));
  q = await say('under 30 JOD', r); has('AI-13', 'new budget keeps the birthday', q, ['Birthday Vanilla Cake']);
  q = await say('I prefer chocolate', q); has('AI-14', 'new preference keeps the budget of 30', q, ['Dark Chocolate Box']);
  q = await say('no chocolate', r); has('AI-14', 'exclusion added to the request', q, ['Birthday Vanilla Cake']);
  q = await say("I don't like these, show me others", r); check('AI-15', 'others: not the ones shown', q.cards.every(k => !names(r).includes(k.name)), brief(q));
  q = await say('flowers'); q = await say('أرخص من هيك', q); check('AI-15', 'nothing cheaper is said plainly, Arabic', !q.cards.length && /أرخص من 20/.test(q.reply), brief(q));
  q = await say('flowers'); q = await say('the first one', q); has('AI-16', 'choose the first one', q, ['Red Rose Bouquet'], q.kind === 'product');
  q = await say('flowers'); q = await say('compare them', q); check('AI-16', 'compare', q.kind === 'compare' && q.cards.length === 2, brief(q));
  q = await say('birthday gift under 50 JOD'); q = await say('where is my order?', q); check('AI-17', 'order question between searches', !q.cards.length && q.kind !== 'products', brief(q));
  q = await say('under 30 JOD', q); has('AI-17', 'then the search continues', q, ['Birthday Vanilla Cake']);
  // product path
  r = await say('perfume'); const card = r.cards.find(k => k.name === 'Perfume Gift Set'); check('AI-18', 'options flagged on the card', card?.hasOptions === true && card.type === 'product', card);
  await c.cart({ action: 'clear' }); r = (await say('red roses')).cards[0]; const cart = await c.add(r.productId); check('AI-19', 'recommended product goes to the cart at the same price', cart.ok && cart.subtotal === r.price, cart); await c.cart({ action: 'clear' });
  // service path
  const service = async (id, text, name, provider) => { const x = await say(text); const k = x.cards.find(y => y.name === name); check(id, text, x.kind === 'services' && k?.type === 'service' && k.href === `customer-coordinator-details.html?id=fixture-${provider}&service=${k.productId}` && !x.context.products.length, { ...brief(x), href: k?.href }); return x; };
  await service('AI-20', 'I need a photographer for a birthday', 'Birthday Photo Session', 'photographer'); await service('AI-20', 'بدي مصور لعيد ميلاد', 'Birthday Photo Session', 'photographer');
  await service('AI-20', 'بدي أحجز مصور', 'Birthday Photo Session', 'photographer'); await service('AI-21', 'I want an event coordinator', 'Birthday Party Planning', 'coordinator');
  await service('AI-21', 'بدي منسق حفلات', 'Birthday Party Planning', 'coordinator'); r = await service('AI-22', 'workshop for kids', 'Halloween Mask Workshop', 'activity'); await service('AI-22', 'بدي ورشة أو نشاط', 'Halloween Mask Workshop', 'activity');
  r = await say('photographer under 100 JOD'); has('AI-23', 'service within budget', r, ['Birthday Photo Session']);
  r = await say('under 50 JOD', r); check('AI-23', 'service over the new budget: closest named', !r.cards.length && /Birthday Photo Session, starting at 60/.test(r.reply), brief(r));
  r = await say('photographer'); r = await say('something cheaper', r); check('AI-23', 'cheaper service: none, said plainly', !r.cards.length && /cheaper than 60/.test(r.reply), brief(r));
  r = await say('gift for a photographer under 40 JOD'); check('AI-24', 'gift for a photographer is a gift', r.kind === 'products', brief(r));
  r = await say('where is my booking with the photographer?'); check('AI-24', 'own booking question stays a booking question', !r.cards.length, brief(r));
  r = await say('cancel my photographer booking'); check('AI-24', 'cancel: guidance only', r.kind === 'support' && /can't cancel/.test(r.reply), brief(r));
  sql("UPDATE AspNetUsers SET SubscriptionStatus='Expired' WHERE Email='photographer@example.invalid'"); r = await say('photographer'); check('AI-25', 'provider without a subscription not recommended', !r.cards.length, brief(r));
  sql("UPDATE AspNetUsers SET SubscriptionStatus='Active' WHERE Email='photographer@example.invalid'"); has('AI-25', 'back after renewal', await say('photographer'), ['Birthday Photo Session']);
  // limits and safety
  r = await chat('gift', null, {}, new Client()); check('AI-30', 'visitor refused', r.status === 401 || r.status === 400, r);
  r = await chat('x'.repeat(501)); check('AI-31', 'too long refused', r.status === 400 && /too long/.test(r.json.message), r); r = await chat('  '); check('AI-31', 'empty refused', r.status === 400, r);
  r = await say('buy the rose bouquet for me'); check('AI-32', 'never buys', r.kind === 'unsupported' && (await c.cart()).count === 0, brief(r));
  check('AI-36', 'refused purchase shows the product card', r.cards.length === 1 && r.cards[0].name === 'Red Rose Bouquet', brief(r));
  r = await say('اشتريلي شوكولاتة'); check('AI-36', 'refused purchase, Arabic', r.kind === 'unsupported' && r.cards.length > 0 && r.cards.every(k => k.category === 'Chocolate') && (await c.cart()).count === 0, brief(r));
  r = await say('pay for my order'); check('AI-36', 'paying an order shows no product', r.kind === 'unsupported' && !r.cards.length, brief(r));
  r = await say('I want to buy flowers for my mother under 30 JOD'); has('AI-37', 'wanting to buy is a search', r, ['Red Rose Bouquet'], r.kind === 'products');
  r = await say('بدي أشتري هدية لأمي تحت 30 دينار'); check('AI-37', 'wanting to buy, Arabic', r.cards.length === 3 && r.cards.every(k => k.price <= 30), brief(r));
  r = await say('hello'); check('AI-38', 'photographer starter works', (await say(r.chips.find(k => /photographer/.test(k.label)).prompt)).kind === 'services', r.chips);
  r = await say("'; DROP TABLE Products; -- <script>alert(1)</script>"); check('AI-33', 'code in a message does nothing', !r.reply.includes('<script') && Number(sql('SELECT COUNT(*) FROM Products')) > 0, brief(r));
  r = await chat('cheaper', { products: ['prd_none', "x' OR 1=1"], topic: 'products', request: 'x'.repeat(900), budget: -5, avoid: ['a'.repeat(200), null], seen: [null, 'y'.repeat(500)] }); check('AI-33', 'altered context is harmless', r.status === 200 && r.json.ok, r);
  r = await say('asdkjh qwe'); check('AI-34', 'unclear text: suggestions', r.kind === 'clarify' && r.chips.length > 0, brief(r));
  r = await say('What services do you offer?'); check('AI-34', 'overview', r.kind === 'support' && r.links.length === 2, brief(r));
  // Gift Finder form
  const form = (more, who = c) => who.api('ai/gift-recommendations', 'POST', { occasion: 'Birthday', relationship: 'Mother', budget: 30, interests: ['Flowers'], categories: [], exclusions: [], notes: '', language: 'en', ...more });
  r = await form({}); const run = r.json.result; check('GF-01', 'form: best match is flowers, all within budget', run.recommendations[0]?.name === 'Red Rose Bouquet' && run.recommendations.every(x => x.price <= 30 && x.available), run.recommendations.map(x => x.name));
  check('GF-01', 'says it is not an AI result', run.source === 'Database' && /not AI|not by AI/i.test(run.notice), run.notice);
  for (const [bad, title] of [[{ budget: 0 }, 'budget 0'], [{ budget: 5001 }, 'budget 5001'], [{ occasion: 'x' }, 'unknown occasion'], [{ interests: [] }, 'no interest'], [{ recipientAge: 200 }, 'age 200']]) { r = await form(bad); check('GF-02', 'refused: ' + title, r.status === 400 && r.json.message, r); }
  r = (await form({ exclusions: ['Flowers'], previousRunId: run.id })).json.result; check('GF-03', 'refine: excluded flowers gone', r.recommendations.length > 0 && r.recommendations.every(x => x.category !== 'Flowers'), r.recommendations.map(x => x.name));
  r = (await form({ budget: 1 })).json.result; check('GF-04', 'no match: empty result', r.recommendations.length === 0, r);
  r = await other.api('ai/gift-recommendations/latest?id=' + run.id); check('GF-05', "another customer's result hidden", r.status === 404, r);
  r = (await c.api('ai/gift-recommendations/interpret', 'POST', { text: 'هدية تخرج لأخي بحدود 40 دينار بيحب القهوة بدون ورد', language: 'ar' })).json; const g = r?.interpretation; check('GF-06', 'free text fills occasion, recipient, budget, exclusion', g?.occasion === 'Graduation' && g.relationship === 'Brother' && g.budget === 40 && g.exclusions.length === 1, r);
  console.log(`RESULT ${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error('STOP', e); process.exitCode = 1; });
