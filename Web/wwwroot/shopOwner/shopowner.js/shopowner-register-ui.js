/* Registration presentation only. The existing registration handler owns validation and saving. */
(() => {
    'use strict';
    if (!document.body.classList.contains('el-owner-register')) return;
    const root = document.documentElement;
    const password = document.getElementById('password');
    function direction() {
        let language = root.lang;
        try { language = localStorage.getItem('eb-lang') || language; } catch (_) {}
        root.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
    function checklist() {
        const value = password.value;
        const rules = { length: value.length >= 8, uppercase: /[A-Z]/.test(value), number: /\d/.test(value) };
        document.querySelectorAll('[data-owner-rule]').forEach(item => {
            item.classList.toggle('valid', rules[item.dataset.ownerRule]);
        });
    }
    password.addEventListener('input', checklist);
    document.getElementById('shopOwnerRegisterForm').addEventListener('reset', () => queueMicrotask(checklist));
    new MutationObserver(direction).observe(root, { attributes: true, attributeFilter: ['lang'] });
    direction();
    checklist();
})();
