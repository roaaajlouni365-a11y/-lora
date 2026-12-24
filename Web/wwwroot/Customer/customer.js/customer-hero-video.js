(() => {
  'use strict';
  const video = document.getElementById('elStoryVideo');
  const button = document.getElementById('elStoryMotion');
  if (!video || !button) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = !motion.matches && !navigator.connection?.saveData;
  let visible = true;
  let loaded = false;
  video.muted = true;
  button.hidden = false;
  function showState() {
    const playing = !video.paused;
    button.textContent = playing ? 'Ⅱ' : '▶';
    button.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    button.setAttribute('aria-pressed', String(playing));
  }
  function update() {
    if (!enabled || !visible || document.hidden) {
      video.pause();
      return;
    }
    if (!loaded) {
      const source = video.querySelector('source');
      source.src = source.dataset.src;
      video.load();
      loaded = true;
    }
    video.play().catch(showState);
  }
  button.addEventListener('click', () => { enabled = !enabled; update(); });
  video.addEventListener('play', showState);
  video.addEventListener('pause', showState);
  video.addEventListener('error', () => { enabled = false; button.hidden = true; });
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', () => { enabled = !motion.matches; update(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.05 }).observe(video.closest('.el-story'));
  } else update();
})();
