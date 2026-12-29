// Number fields that always show 0-9.
// The browser draws <input type="number"> with the digits of its own language (٢٩ in an Arabic browser) and a page
// cannot change that, so these fields become text fields that keep the number rules: digits only, min, max, step and the arrow keys.
(() => {
  'use strict';
  if (window.EloraNumberFields) { window.EloraNumberFields.start(); return; }
  const proto = HTMLInputElement.prototype, value = Object.getOwnPropertyDescriptor(proto, 'value'), nativeValidity = proto.setCustomValidity;
  const read = field => value.get.call(field), write = (field, text) => value.set.call(field, text);
  const limit = (field, name) => { const text = field.getAttribute(name); return text === null || text.trim() === '' || !Number.isFinite(Number(text)) ? null : Number(text); };
  const step = field => (field.getAttribute('step') || '').toLowerCase() === 'any' ? null : limit(field, 'step') > 0 ? limit(field, 'step') : 1;
  const places = number => { const [digits, power] = String(number).split('e'); return Math.max(0, (digits.split('.')[1] || '').length - Number(power || 0)); };
  const whole = field => step(field) !== null && Number.isInteger(step(field)) && Number.isInteger(limit(field, 'min') ?? 0);
  const ar = () => { try { return localStorage.getItem('eb-lang') === 'ar'; } catch (_) { return document.documentElement.lang === 'ar'; } };

  function clean(field, text) {
    text = text.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0)
      .replace(/٬/g, '').replace(/,(?=\d{3}(?:\D|$))/g, '').replace(/[٫,]/g, '.');
    const minus = /^\s*[-−]/.test(text) && !(limit(field, 'min') >= 0 && limit(field, 'min') !== null) ? '-' : '';
    text = text.replace(/[^\d.]/g, '');
    const dot = text.indexOf('.');
    if (dot >= 0) text = whole(field) ? text.slice(0, dot) : text.slice(0, dot + 1) + text.slice(dot + 1).replace(/\./g, '');
    return minus + text;
  }

  function problem(field) {
    const text = read(field);
    if (text === '') return '';
    const number = Number(text), min = limit(field, 'min'), max = limit(field, 'max'), by = step(field);
    if (Number.isNaN(number)) return ar() ? 'أدخل رقمًا.' : 'Enter a number.';
    if (min !== null && number < min) return ar() ? `يجب أن تكون القيمة ${min} أو أكثر.` : `Enter ${min} or more.`;
    if (max !== null && number > max) return ar() ? `يجب أن تكون القيمة ${max} أو أقل.` : `Enter ${max} or less.`;
    if (by !== null) {
      const steps = (number - (min ?? 0)) / by;
      if (Math.abs(steps - Math.round(steps)) > 1e-6 * Math.max(1, Math.abs(steps)) / 10) {
        return whole(field) ? (ar() ? 'أدخل رقمًا صحيحًا.' : 'Enter a whole number.')
          : ar() ? `القيمة يجب أن تكون بمضاعفات ${by}.` : `Enter a value in steps of ${by}.`;
      }
    }
    return '';
  }

  const fields = new WeakMap();
  const check = field => nativeValidity.call(field, fields.get(field).message || problem(field));

  function nudge(field, direction) {
    const by = step(field) ?? 1, min = limit(field, 'min'), max = limit(field, 'max'), base = min ?? 0, now = Number(read(field)) || 0;
    const position = (now - base) / by, digits = Math.max(places(by), places(base));
    let next = Number((base + by * (direction > 0 ? Math.floor(position + 1e-6) + 1 : Math.ceil(position - 1e-6) - 1)).toFixed(digits));
    if (min !== null && next < min) next = min;
    if (max !== null && next > max) next = max;
    if (String(next) === read(field)) return;
    field.value = next;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function tidy(field) {
    const before = read(field), after = clean(field, before);
    if (after !== before) {
      const caret = field.selectionStart === null ? null : clean(field, before.slice(0, field.selectionStart)).length;
      write(field, after);
      if (caret !== null && document.activeElement === field) field.setSelectionRange(caret, caret);
    }
    check(field);
  }

  function convert(field) {
    if (fields.has(field)) { if (field.type === 'number') field.type = 'text'; return; }
    fields.set(field, { message: '' });
    const given = field.hasAttribute('inputmode');
    field.type = 'text';
    field.dataset.numberField = '';
    if (!given) field.inputMode = whole(field) ? 'numeric' : 'decimal';
    // Like a number field, a value that is not a number becomes empty.
    Object.defineProperty(field, 'value', {
      configurable: true, enumerable: true, get() { return read(this); },
      set(next) { const text = String(next ?? '').trim(); write(this, text !== '' && Number.isFinite(Number(text)) ? text : ''); check(this); }
    });
    field.setCustomValidity = function (message) { fields.get(this).message = String(message ?? ''); check(this); };
    check(field);
  }

  // Window capture: the value is tidy before any listener of the page reads it.
  const known = event => event.target instanceof HTMLInputElement && fields.has(event.target) ? event.target : null;
  const listeners = {
    input(event) { const field = known(event); if (field && !event.isComposing) tidy(field); },
    compositionend(event) { const field = known(event); if (field) tidy(field); },
    blur(event) { const field = known(event); if (field && /^-?\.?$|\.$/.test(read(field))) field.value = read(field).replace(/\.$/, ''); },
    reset(event) { setTimeout(() => event.target.querySelectorAll?.('[data-number-field]').forEach(field => { if (fields.has(field)) check(field); })); },
    keydown(event) {
      const field = known(event);
      if (!field || field.readOnly || field.disabled || event.ctrlKey || event.altKey || event.metaKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
      event.preventDefault();
      nudge(field, event.key === 'ArrowUp' ? 1 : -1);
    }
  };

  // A copied field keeps the marker but not the rules, so it is converted again.
  const kind = 'input[type="number" i], input[data-number-field]';
  function scan(node) {
    if (node.nodeType !== 1 && node.nodeType !== 9) return;
    if (node.nodeType === 1 && node.matches(kind)) convert(node);
    node.querySelectorAll(kind).forEach(convert);
  }
  const observer = new MutationObserver(changes => {
    for (const change of changes) {
      if (change.type === 'childList') change.addedNodes.forEach(scan);
      else if (change.target instanceof HTMLInputElement) {
        if (change.target.type === 'number') convert(change.target);
        else if (fields.has(change.target)) check(change.target);
      }
    }
  });
  // The pop-up host rewrites its document, which drops listeners, and loads this file again: start() is safe to repeat.
  function start() {
    observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['type', 'min', 'max', 'step'] });
    for (const type of Object.keys(listeners)) window.addEventListener(type, listeners[type], true);
    scan(document);
  }
  window.EloraNumberFields = { start };
  start();
})();
