// Activate non-blocking stylesheets when they finish loading.
document.addEventListener('load', function (event) {
    const link = event.target;
    if (link instanceof HTMLLinkElement && link.hasAttribute('data-async-stylesheet')) {
        link.media = 'all';
    }
}, true);
window.EloraPagePath = function () {
    return document.querySelector('meta[name="elora-page-path"]')?.content || '';
};
// Load the shared display font without delaying navigation or first paint.
if (!document.querySelector('link[href*="Great+Vibes"], link[href*="Great%20Vibes"]')) {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';
    font.media = 'print';
    font.setAttribute('data-async-stylesheet', '');
    document.head.appendChild(font);
}
// Keep in-page anchors on the current MVC route despite the asset base URL.
document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const hash = link.getAttribute('href');
    event.preventDefault();
    if (!hash || hash === '#') { window.scrollTo(0, 0); return; }
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return; }
    const target = document.getElementById(id) || document.getElementsByName(id)[0];
    if (target) { history.pushState(null, '', hash); target.scrollIntoView(); }
});
