/* Side menu shared by the Shop Owner and Coordinator pages: fixed in place, folds to icons like the
   customer account menu. Loaded in the head so the saved state applies before the first paint.
   shopowner-shell.js and coordinator-app.js own the links and the fold button; this file only lays them out. */
(function () {
  'use strict';
  const root = document.documentElement, path = window.location.pathname.toLowerCase();
  const owner = path.includes('/shopowner/');
  const KEY = owner ? 'eb.ui.ownerSidebarCollapsed' : 'eb.ui.providerSidebarCollapsed';
  const SCROLL = KEY + '.scroll', LINKS = 'eb.ui.ownerNavLinks';
  const session = { get(k) { try { return sessionStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (_) {} } };
  // Inside a pop-up only the page content is shown.
  try { if (window.top !== window) root.classList.add('eb-in-popup'); } catch (_) { root.classList.add('eb-in-popup'); }
  root.classList.add('epn');
  try { root.classList.toggle('epn-collapsed', localStorage.getItem(KEY) === 'true'); } catch (_) {}

  function make(tag, className, html) { const node = document.createElement(tag); node.className = className; if (html) node.innerHTML = html; return node; }

  // Puts the fold button and the logo in one row that stays at the top of the menu.
  function layout(side, button, brand) {
    side.classList.add('epn-side');
    button.classList.add('epn-toggle');
    if (!side.querySelector('.epn-head')) {
      const head = make('div', 'epn-head');
      side.prepend(head); head.append(button);
      if (brand) head.append(brand);
    }
    side.querySelectorAll('.logout-btn').forEach(item => {
      for (const child of [...item.childNodes]) if (child.nodeType === 3 && child.textContent.trim()) { const label = document.createElement('span'); label.textContent = child.textContent.trim(); child.replaceWith(label); }
    });
    if (side.dataset.epnReady) return;
    side.dataset.epnReady = '1';
    side.scrollTop = Number(session.get(SCROLL)) || 0;
    side.addEventListener('scroll', () => session.set(SCROLL, String(side.scrollTop)), { passive: true });
  }
  function set(collapsed, animate) {
    if (animate) {
      root.classList.add('epn-animate');
      clearTimeout(set.timer); set.timer = setTimeout(() => root.classList.remove('epn-animate'), 320);
    }
    root.classList.toggle('epn-collapsed', collapsed);
  }

  // Owner pages carry a short static menu that shopowner-shell.js completes later. Draw the last complete
  // one as soon as the parser reaches it, so the menu does not change between pages.
  function early(side) {
    const nav = side.querySelector('nav'), logout = side.querySelector('.logout-btn');
    let links = [];
    try { links = JSON.parse(session.get(LINKS)) || []; } catch (_) {}
    if (nav && Array.isArray(links) && links.length) {
      const page = path.split('/').pop().replace(/\.html$/, '') + '.html';
      nav.replaceChildren(...links.map(([href, label, icon]) => {
        const link = make('a', 'nav-item' + (href === page ? ' active' : '')), mark = make('i', icon), text = document.createElement('span');
        link.setAttribute('href', href); if (href === page) link.setAttribute('aria-current', 'page');
        mark.setAttribute('aria-hidden', 'true'); text.textContent = label; link.append(mark, text); return link;
      }));
    }
    const name = side.querySelector('.logo h2');
    if (name && !name.querySelector('.eb-wordmark')) { name.innerHTML = '<span class="eb-wordmark notranslate" translate="no" lang="fr">Élora</span>'; name.parentElement.classList.add('eb-brand'); }
    if (logout && !logout.querySelector('i')) logout.prepend(make('i', 'fa-solid fa-arrow-right-from-bracket'));
    if (logout && !side.querySelector('[data-theme-toggle]')) {
      const dark = root.classList.contains('eb-dark');
      const theme = make('button', 'theme-toggle', dark ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light mode</span>' : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark mode</span>');
      theme.type = 'button'; theme.setAttribute('data-theme-toggle', ''); logout.before(theme);
    }
    const button = make('button', 'owner-collapse-toggle', '<i class="fa-solid fa-bars" aria-hidden="true"></i>');
    button.type = 'button'; button.setAttribute('aria-label', 'Collapse sidebar');
    layout(side, button, side.querySelector('.logo'));
  }
  if (owner) {
    const find = () => {
      const side = document.querySelector('body.shopowner-shell aside.sidebar');
      if (!side || !side.querySelector('.logout-btn')) return false;
      early(side); return true;
    };
    const observer = new MutationObserver(() => { if (find()) observer.disconnect(); });
    observer.observe(root, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => observer.disconnect(), { once: true });
  }
  window.EloraProviderNav = Object.freeze({ layout, set, remember(items) { session.set(LINKS, JSON.stringify(items)); } });
})();
