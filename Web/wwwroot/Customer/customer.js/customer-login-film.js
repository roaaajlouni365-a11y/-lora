/* Decorative local film; never touches sign-in, role selection, or account data. */
(() => {
    'use strict';
    const film = document.getElementById('loginFilm');
    const toggle = document.getElementById('loginFilmToggle');
    const caption = document.getElementById('loginFilmCaption');
    if (!film || !toggle || !caption) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let customerPaused = reducedMotion.matches;
    const labels = () => {
        const arabic = document.documentElement.lang === 'ar';
        caption.textContent = arabic ? 'هدية صغيرة، محبة كبيرة.' : 'A little thought. A lot of love.';
        const label = film.paused
            ? (arabic ? 'تشغيل الحركة' : 'Play animation')
            : (arabic ? 'إيقاف الحركة' : 'Pause animation');
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
        toggle.innerHTML = film.paused
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7Z"/></svg>'
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>';
    };
    const play = () => film.play().catch(labels);
    film.muted = true;
    if (customerPaused) {
        film.autoplay = false;
        film.pause();
    } else {
        play();
    }
    toggle.addEventListener('click', () => {
        customerPaused = !film.paused;
        if (customerPaused) film.pause(); else play();
    });
    film.addEventListener('play', labels);
    film.addEventListener('pause', labels);
    film.addEventListener('error', () => { toggle.hidden = true; });
    document.addEventListener('elora:login-language', labels);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) film.pause();
        else if (!customerPaused && !reducedMotion.matches) play();
    });
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) {
            customerPaused = true;
            film.pause();
        }
    });
    labels();
})();
