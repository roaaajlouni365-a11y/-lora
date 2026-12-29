'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../Web/wwwroot/js/eventbox-marketplace.js'), 'utf8').match(/function serviceGroup\(s\)\{.*\}/)[0];
const serviceGroup = Function('scalar', source + 'return serviceGroup;')(v => v == null ? '' : String(v).trim());
test('services are listed under the right group', () => {
  for (const [category, name, group] of [
    ['Workshop', 'Halloween Mask Workshop', 'Activities'], ['Activity', 'Photo frame painting', 'Activities'], ['Activity', 'Escape challenge', 'Activities'],
    ['Photography Session', 'Any location session', 'Photography'], ['Event Photography', 'Wedding hall coverage', 'Photography'],
    ['Birthday Planning', 'Halloween birthday', 'Events'], ['Wedding Planning', 'Wedding hall booking', 'Events'], ['Photography', 'Older photo service', 'Photography'],
    ['Other Events', 'Handmade crafts table', 'Activities'], ['Engagement Planning', 'Engagement Party Planning', 'Events']
  ]) assert.equal(serviceGroup({ category, name }), group, category + ' / ' + name);
});
