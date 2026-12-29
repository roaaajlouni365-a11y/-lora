// Draws the ELORA screens as ordinary Figma layers and connects them as a clickable prototype.
// The screens come from ui.html; nothing is read from or sent to the internet.
figma.showUI(__html__, { width: 380, height: 330 });

var USERS = ['Visitor', 'Customer', 'ShopOwner', 'Coordinator', 'Admin'];
var TITLES = { Visitor: 'Visitor (not signed in)', Customer: 'Customer', ShopOwner: 'Shop owner', Coordinator: 'Event coordinator', Admin: 'Admin' };
var START = { Visitor: 'Visitor/experience', Customer: 'Customer/customer-home', ShopOwner: 'ShopOwner/shopowner-dashboard', Coordinator: 'Coordinator/coordinator-dashboard', Admin: 'Admin/admin-dashboard' };
var STAND_IN = { 'Edwardian Script ITC': ['Great Vibes'], Arial: ['Arimo', 'Inter'], Tahoma: ['Noto Sans', 'Inter'], Georgia: ['Gelasio', 'Playfair Display'], 'system-ui': ['Inter'], 'Antic Didone': ['Playfair Display'], 'Antic Slab': ['Playfair Display'], Waterfall: ['Great Vibes'] };
var WEIGHTS = { thin: 100, extralight: 200, light: 300, regular: 400, normal: 400, book: 400, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, black: 900 };

var waiting = {}, asked = 0, stopped = false;
function ask(message) { return new Promise(function (done) { var n = ++asked; waiting[n] = done; message.n = n; figma.ui.postMessage(message); }); }
function rest() { return new Promise(function (done) { setTimeout(done, 0); }); }
function say(text, share) { figma.ui.postMessage({ type: 'progress', text: text, share: share }); }

// ---- fonts
var families = {}, loaded = {}, chosen = {};
async function readFonts() {
  var all = await figma.listAvailableFontsAsync();
  for (var i = 0; i < all.length; i++) { var f = all[i].fontName; (families[f.family] = families[f.family] || []).push(f.style); }
}
async function font(family, weight, italic) {
  var key = family + '|' + weight + '|' + italic;
  if (chosen[key]) return chosen[key];
  var tries = [family].concat(STAND_IN[family] || [], ['Inter']), result = { family: 'Inter', style: 'Regular' };
  for (var i = 0; i < tries.length; i++) {
    var styles = families[tries[i]]; if (!styles) continue;
    var best = null, far = 1e9;
    for (var j = 0; j < styles.length; j++) {
      var plain = styles[j].toLowerCase().replace(/[\s-]/g, ''), slanted = /italic|oblique/.test(plain), w = WEIGHTS[plain.replace(/italic|oblique/, '') || 'regular'];
      if (w === undefined) continue;
      var d = Math.abs(w - weight) + (slanted !== !!italic ? 1000 : 0);
      if (d < far) { far = d; best = styles[j]; }
    }
    if (best) { result = { family: tries[i], style: best }; break; }
  }
  var name = result.family + '|' + result.style;
  if (!loaded[name]) { try { await figma.loadFontAsync(result); } catch (e) { result = { family: 'Inter', style: 'Regular' }; await figma.loadFontAsync(result); } loaded[name] = true; }
  return chosen[key] = result;
}

// ---- drawing
function paint(c) { return { type: 'SOLID', color: { r: c[0], g: c[1], b: c[2] }, opacity: c[3] }; }
function stop(c, at) { return { position: at, color: { r: c[0], g: c[1], b: c[2], a: c[3] } }; }
var pictures = {};
function picture(i, given) { if (!pictures[i]) pictures[i] = figma.createImage(figma.base64Decode(given[i])).hash; return pictures[i]; }
function size(node, w, h) { node.resize(Math.max(w, 0.1), Math.max(h, 0.1)); }

async function draw(frame, step, given) {
  var kind = step[0], n;
  if (kind === 'b') {
    n = figma.createRectangle(); frame.appendChild(n); n.x = step[1]; n.y = step[2]; size(n, step[3], step[4]); n.cornerRadius = step[5];
    var fills = step[6] ? [paint(step[6])] : [], g = step[10];
    if (g) fills.push({ type: 'GRADIENT_LINEAR', gradientTransform: g[2] ? [[1, 0, 0], [0, 1, 0]] : [[0, 1, 0], [-1, 0, 1]], gradientStops: [stop(g[0], 0), stop(g[1], 1)] });
    n.fills = fills; n.strokes = step[7] ? [paint(step[7])] : []; if (step[7]) n.strokeWeight = step[8];
    if (step[9] !== undefined && step[9] < 1) n.opacity = step[9];
    if (step[11]) n.effects = [{ type: 'DROP_SHADOW', color: { r: 0.29, g: 0.1, b: 0.1, a: 0.08 }, offset: { x: 0, y: 4 }, radius: 14, spread: 0, visible: true, blendMode: 'NORMAL' }];
    n.name = 'Box';
  } else if (kind === 'i') {
    var f = step[7], whole = Math.abs(f[2] - step[3]) < 1 && Math.abs(f[3] - step[4]) < 1, fill = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: picture(step[6], given) }];
    n = figma.createRectangle();
    if (whole) { frame.appendChild(n); n.x = step[1]; n.y = step[2]; size(n, step[3], step[4]); n.cornerRadius = step[5]; n.fills = fill; }
    else {
      var crop = figma.createFrame(); frame.appendChild(crop); crop.x = step[1]; crop.y = step[2]; size(crop, step[3], step[4]); crop.cornerRadius = step[5]; crop.fills = []; crop.clipsContent = true;
      crop.appendChild(n); n.x = f[0] - step[1]; n.y = f[1] - step[2]; size(n, f[2], f[3]); n.fills = fill; n = crop;
    }
    if (step[8] < 1) n.opacity = step[8]; n.name = 'Image';
  } else if (kind === 's') {
    n = figma.createNodeFromSvg(step[3]); frame.appendChild(n); n.x = step[1]; n.y = step[2]; if (step[4] < 1) n.opacity = step[4]; n.name = 'Icon';
  } else if (kind === 'v') {
    n = figma.createVector(); frame.appendChild(n); n.vectorPaths = [{ windingRule: 'NONE', data: step[3] }]; n.x = step[1]; n.y = step[2]; n.fills = []; n.strokes = [paint(step[4])]; n.strokeWeight = step[5]; n.name = 'Line';
  } else if (kind === 't') {
    var px = Math.max(1, step[4]), line = Math.round(px * 1.3 * 10) / 10;
    n = figma.createText(); n.fontName = await font(step[8], step[5], step[6]); n.fontSize = px; n.characters = step[10]; n.lineHeight = { unit: 'PIXELS', value: line }; n.fills = [paint(step[9])];
    if (step[7]) n.textDecoration = step[7] === 1 ? 'UNDERLINE' : 'STRIKETHROUGH';
    frame.appendChild(n); n.x = step[1]; n.y = step[2] - px * 0.34 - line / 2;
    // keep each line exactly as wide as on the site, whichever font was available
    var count = step[10].length; if (step[3] > 0 && count > 2 && Math.abs(n.width - step[3]) > 0.5) n.letterSpacing = { unit: 'PIXELS', value: Math.max(-px * 0.2, Math.min(px * 0.3, (step[3] - n.width) / count)) };
    if (step[11] < 1) n.opacity = step[11];
  }
}

async function openPage(name) {
  var pages = figma.root.children, i;
  for (i = 0; i < pages.length; i++) if (pages[i].name === name) { await figma.setCurrentPageAsync(pages[i]); return pages[i]; }
  if (figma.currentPage.children.length === 0 && /^(page|untitled)/i.test(figma.currentPage.name)) { figma.currentPage.name = name; return figma.currentPage; }
  var page = figma.createPage(); page.name = name; await figma.setCurrentPageAsync(page); return page;
}

async function build(kind, list, from, share) {
  var page = await openPage(kind === 'pro' ? 'ELORA Prototype' : 'ELORA Wireframes'), frames = {}, problems = 0, i, j;
  var old = page.children.slice();
  for (i = 0; i < old.length; i++) { var id = old[i].getPluginData('elora'); if (id === 'unfinished') old[i].remove(); else if (id) frames[id] = old[i]; }
  // places: one block of rows for each user
  var y = 0, places = {}, heading = await font('Inter', 700, 0);
  for (var u = 0; u < USERS.length; u++) {
    var mine = list.filter(function (s) { return s.user === USERS[u]; }), title = 'title/' + USERS[u];
    if (!frames[title]) { var t = figma.createText(); t.fontName = heading; t.fontSize = 120; t.characters = 'ÉLORA - ' + TITLES[USERS[u]]; page.appendChild(t); t.x = 0; t.y = y; t.setPluginData('elora', title); }
    y += 260;
    for (i = 0; i < mine.length; i += 8) { var tall = 0; for (j = i; j < Math.min(i + 8, mine.length); j++) { places[mine[j].id] = [(j - i) * 1640, y]; tall = Math.max(tall, mine[j].h); } y += tall + 260; }
    y += 300;
  }
  for (i = 0; i < list.length; i++) {
    if (stopped) return null;
    var s = list[i]; say((kind === 'pro' ? 'Prototype: ' : 'Wireframes: ') + TITLES[s.user] + ' / ' + s.name + '  (' + (i + 1) + ' / ' + list.length + ')', from + share * 0.9 * i / list.length);
    if (frames[s.id]) continue;
    var full = await ask({ type: 'screen', kind: kind, index: i }), frame = figma.createFrame();
    frame.setPluginData('elora', 'unfinished'); page.appendChild(frame); frame.name = s.name; frame.x = places[s.id][0]; frame.y = places[s.id][1]; size(frame, s.w, s.h); frame.clipsContent = true; frame.fills = [paint(kind === 'pro' && full.bg ? full.bg : [1, 1, 1, 1])];
    for (j = 0; j < full.steps.length; j++) { try { await draw(frame, full.steps[j], full.pictures); } catch (e) { problems++; console.log(s.id, full.steps[j][0], String(e)); } if (j % 60 === 59) await rest(); }
    frame.overflowDirection = 'VERTICAL'; frame.setPluginData('elora', s.id); frames[s.id] = frame; await rest();
  }
  // links: a clear area over each menu item and button
  var links = 0;
  for (i = 0; i < list.length; i++) {
    if (stopped) return null;
    var here = frames[list[i].id]; if (here.getPluginData('linked')) continue;
    say('Connecting the screens  (' + (i + 1) + ' / ' + list.length + ')', from + share * (0.9 + 0.1 * i / list.length));
    var half = here.children.filter(function (c) { return c.getPluginData('go'); }); for (j = 0; j < half.length; j++) half[j].remove();
    for (j = 0; j < list[i].go.length; j++) {
      var go = list[i].go[j], to = frames[go[4]]; if (!to || to === here) continue;
      var spot = figma.createFrame(); here.appendChild(spot); spot.x = go[0]; spot.y = go[1]; size(spot, go[2], go[3]); spot.fills = []; spot.name = 'Go to ' + to.name; spot.setPluginData('go', '1');
      try { await spot.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: to.id, navigation: 'NAVIGATE', transition: null, resetScrollPosition: true }] }]); links++; } catch (e) { problems++; console.log('link', list[i].id, String(e)); }
    }
    here.setPluginData('linked', '1'); await rest();
  }
  page.backgrounds = [{ type: 'SOLID', color: { r: 0.93, g: 0.91, b: 0.88 } }];
  page.flowStartingPoints = USERS.filter(function (u) { return frames[START[u]]; }).map(function (u) { return { nodeId: frames[START[u]].id, name: TITLES[u] }; });
  figma.viewport.scrollAndZoomIntoView([frames[START.Customer]]);
  return { links: links, problems: problems };
}

figma.ui.onmessage = async function (m) {
  if (m.type === 'reply') { var done = waiting[m.n]; delete waiting[m.n]; if (done) done(m); return; }
  if (m.type === 'stop') { stopped = true; return; }
  if (m.type !== 'start') return;
  stopped = false;
  try {
    say('Reading fonts', 0); await readFonts();
    var list = (await ask({ type: 'list' })).list, kinds = m.kinds, problems = 0, links = 0;
    for (var i = kinds.length - 1; i >= 0; i--) { var r = await build(kinds[i], list, (kinds.length - 1 - i) / kinds.length, 1 / kinds.length); if (!r) { figma.ui.postMessage({ type: 'end', text: 'Stopped. Press Build to continue from here.' }); return; } problems += r.problems; links += r.links; }
    if (kinds.indexOf('pro') >= 0) { await openPage('ELORA Prototype'); figma.viewport.scrollAndZoomIntoView(figma.currentPage.children.slice(0, 40)); }
    figma.ui.postMessage({ type: 'end', text: 'Done: ' + list.length + ' screens, ' + links + ' links.' + (problems ? ' ' + problems + ' small pieces could not be drawn.' : '') + ' Press Play at the top right to try it.' });
  } catch (e) { figma.ui.postMessage({ type: 'end', text: 'Could not finish: ' + (e && e.message || e) }); }
};
