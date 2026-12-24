const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const app = fs.readFileSync('Web/wwwroot/EventCoordinator/coordinator.js/coordinator-app.js', 'utf8');
for (const [type, category] of [['EventCoordinator','Wedding Planning'], ['Photographer','Photography Session'], ['ActivityProvider','Workshop']]) {
  test(type + ' service editor offers its own categories', () => {
    const context = { current: () => ({providerSubtype:type}), serviceText: en => en };
    const source = app.slice(app.indexOf('  const eventCategories'), app.indexOf('  function servicesPage'));
    const choices = vm.runInNewContext(source + '\nserviceChoices().categories', context);
    assert.ok(choices.includes(category));
    assert.equal(choices.includes('Wedding Planning'), type === 'EventCoordinator');
  });
}
