/* Presentation only: keep the shared language control and existing registration logic. */
(() => {
    'use strict';
    if (!document.body.classList.contains('el-register-page')) return;
    const root = document.documentElement;
    function syncDirection() {
        let language = root.lang;
        try { language = localStorage.getItem('eb-lang') || language; } catch (_) {}
        const direction = language === 'ar' ? 'rtl' : 'ltr';
        if (root.dir !== direction) root.dir = direction;
    }
    document.querySelectorAll('.navbar .eb-wordmark').forEach(logo => {
        logo.classList.add('notranslate');
        logo.setAttribute('translate', 'no');
    });
    syncDirection();
    new MutationObserver(syncDirection).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
