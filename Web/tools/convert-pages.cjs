// Converts the approved static pages into Razor views without changing their markup.
// Usage (from the Web folder):  node tools/convert-pages.cjs [--check]
//
// For each ../<AreaFolder>/<area>.html/<page>.html it writes Areas/<Area>/Views/Pages/<page>.cshtml:
//   * every "@" is written as "@@" so Razor outputs it unchanged;
//   * one line is added right after <head>: the server bridge script (eventbox-server-bridge.js).
// Nothing else is touched: DOM structure, classes, ids, CSS/JS order and inline code stay byte-identical.
// --check renders nothing; it only verifies that every generated view still matches its source page.
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const web = path.resolve(__dirname, '..');
const areas = [
  { area: 'Customer', folder: 'Customer/customer.html' },
  { area: 'ShopOwner', folder: 'shopOwner/shopowner.html' },
  { area: 'Coordinator', folder: 'EventCoordinator/coordinator.html' },
  { area: 'Admin', folder: 'Admin/admin.html' }
];
const BRIDGE = '<script src="../../js/eventbox-server-bridge.js?v=2"></script>';
const check = process.argv.includes('--check');

function toRazor(html, file) {
  const match = /<head(\s[^>]*)?>/i.exec(html);
  if (!match) throw new Error('No <head> in ' + file);
  const end = match.index + match[0].length;
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const withBridge = html.slice(0, end) + eol + BRIDGE + html.slice(end);
  return withBridge.replace(/@/g, '@@');
}

let count = 0, mismatches = 0;
for (const { area, folder } of areas) {
  const source = path.join(root, folder);
  const target = path.join(web, 'Areas', area, 'Views', 'Pages');
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(source).filter(n => n.toLowerCase().endsWith('.html')).sort()) {
    const html = fs.readFileSync(path.join(source, name), 'utf8');
    const out = path.join(target, name.replace(/\.html$/i, '.cshtml'));
    const razor = toRazor(html, name);
    if (check) {
      if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== razor) { mismatches++; console.log('DIFFERS: ' + out); }
    } else {
      fs.writeFileSync(out, razor, 'utf8');
    }
    count++;
  }
  if (!check) fs.writeFileSync(path.join(web, 'Areas', area, 'Views', '_ViewStart.cshtml'),
    '@{\n    // Each page is a complete HTML document: no shared layout, so the DOM stays identical.\n    Layout = null;\n}\n', 'utf8');
}
console.log((check ? 'Checked ' : 'Converted ') + count + ' pages' + (check ? ', ' + mismatches + ' differ' : '') + '.');
if (check && mismatches) process.exit(1);
