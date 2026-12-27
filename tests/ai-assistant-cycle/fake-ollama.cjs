// Stands in for Ollama on 127.0.0.1, so a model answer that leaves products out can be repeated exactly. No real model is used.
// It recommends every candidate except the names sent to POST /skip (["Red Rose Bouquet"]), at most the first POST /limit (6).
// Usage: node tests/ai-assistant-cycle/fake-ollama.cjs PORT   (site: LocalInference__BaseUrl=http://127.0.0.1:PORT)
'use strict';
let skip = [], limit = 6;
require('node:http').createServer((req, res) => {
  let body = ''; req.on('data', d => body += d).on('end', () => {
    const send = (json, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(json)); };
    if (req.url === '/skip') { skip = JSON.parse(body); return send({ skip }); }
    if (req.url === '/limit') { limit = JSON.parse(body); return send({ limit }); }
    if (req.url === '/api/tags') return send({ models: [{ name: 'elora-qwen:8b' }] });
    if (req.url !== '/api/chat') return send({}, 404);
    const prompt = JSON.parse(body).messages.map(m => m.content).join('\n');
    const all = [...prompt.matchAll(/"ref":\s*"(P\d+)",\s*"name":\s*"([^"]*)"/g)];
    const picks = all.filter(m => !skip.includes(m[2])).slice(0, limit);
    const content = all.length ? { summary: 'A selection of gifts.', recommendations: picks.map(m => ({ productId: m[1], matchScore: 80, reason: 'A lovely choice.', matchedPreferences: [] })) } : {};
    send({ done: true, done_reason: 'stop', message: { role: 'assistant', content: JSON.stringify(content) } });
  });
}).listen(Number(process.argv[2]), '127.0.0.1', () => console.log('fake model ready'));
