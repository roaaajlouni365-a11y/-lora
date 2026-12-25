// Imports missing static pages. Existing customized MVC views are preserved by default.
// Usage (from the Web folder):  node tools/convert-pages.cjs [--check]
//
// For each ../<AreaFolder>/<area>.html/<page>.html it writes Areas/<Area>/Views/Pages/<page>.cshtml:
//   * every "@" is written as "@@" so Razor outputs it unchanged;
//   * one line is added right after <head>: the server bridge script (eventbox-server-bridge.js).
// Nothing else is touched: DOM structure, classes, ids, CSS/JS order and inline code stay byte-identical.
// --check verifies expected views exist and reports customized MVC pages without rewriting them.
// Intentional reimport: --overwrite --page <name>; the previous view is backed up under obj/page-import-backups.
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const web = path.resolve(__dirname, '..');
const legacyRoot = fs.existsSync(path.join(root, 'tests/fixtures/legacy-ui')) ? path.join(root, 'tests/fixtures/legacy-ui') : root;
const areas = [
  { area: 'Customer', folder: 'Customer/customer.html' },
  { area: 'ShopOwner', folder: 'shopOwner/shopowner.html' },
  { area: 'Coordinator', folder: 'EventCoordinator/coordinator.html' },
  { area: 'Admin', folder: 'Admin/admin.html' }
];
const BRIDGE = '<script src="../../js/eventbox-server-bridge.js?v=2"></script>';
const check = process.argv.includes('--check');
const overwrite = process.argv.includes('--overwrite');
const pageArg = process.argv.indexOf('--page');
const page = pageArg >= 0 ? process.argv[pageArg + 1] : null;
if (pageArg >= 0 && (!page || !/^[a-z0-9-]+$/i.test(page))) throw new Error('Provide one page name after --page.');
if (overwrite && !page) throw new Error('Bulk overwrite is disabled. Use --overwrite --page <page-name> for an intentional single-page reimport.');

function toRazor(html, file) {
  const match = /<head(\s[^>]*)?>/i.exec(html);
  if (!match) throw new Error('No <head> in ' + file);
  const end = match.index + match[0].length;
  const eol = html.includes('\r\n') ? '\r\n' : '\n';
  const withBridge = html.slice(0, end) + eol + BRIDGE + html.slice(end);
  return withBridge.replace(/@/g, '@@');
}

// Pages removed on purpose: contact now lives on customer-about.
const retired = new Set(["customer-contact.html"]);
let count = 0, mismatches = 0, customized = 0, imported = 0;
for (const { area, folder } of areas) {
  const source = path.join(legacyRoot, folder);
  const target = path.join(web, 'Areas', area, 'Views', 'Pages');
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(source).filter(n => n.toLowerCase().endsWith('.html')).sort()) {
    if (retired.has(name) || (page && name !== page + '.html')) continue;
    const html = fs.readFileSync(path.join(source, name), 'utf8');
    const out = path.join(target, name.replace(/\.html$/i, '.cshtml'));
    const razor = toRazor(html, name);
    const exists = fs.existsSync(out);
    const differs = exists && fs.readFileSync(out, 'utf8') !== razor;
    if (check) {
      if (!exists) { mismatches++; console.log('MISSING: ' + out); }
      else if (differs) customized++;
    } else if (!exists || (differs && overwrite)) {
      if (differs) {
        const backup = path.join(web, 'obj', 'page-import-backups', new Date().toISOString().replace(/[:.]/g, '-'), area, path.basename(out));
        fs.mkdirSync(path.dirname(backup), { recursive: true });
        fs.copyFileSync(out, backup);
      }
      fs.writeFileSync(out, razor, 'utf8');
      imported++;
    } else if (differs) customized++;
    count++;
  }
  if (!check && !fs.existsSync(path.join(web, 'Areas', area, 'Views', '_ViewStart.cshtml'))) fs.writeFileSync(path.join(web, 'Areas', area, 'Views', '_ViewStart.cshtml'),
    '@{\n    // Each page is a complete HTML document: no shared layout, so the DOM stays identical.\n    Layout = null;\n}\n', 'utf8');
}
if (page && count === 0) throw new Error('Page not found: ' + page);
console.log((check ? 'Checked ' : 'Scanned ') + count + ' pages, ' + customized + ' customized MVC views preserved, ' + imported + ' imported, ' + mismatches + ' missing.');
if (check && mismatches) process.exit(1);
