// Entry point for every page. The HTML files are thin shells: <body data-page="..."> plus
// #site-header, #app and #site-footer. Everything else is rendered from /config/*.json.

import { h, clear } from './core/dom.js';
import { load, loadOptional } from './core/config.js';
import { renderHeader, renderFooter, injectStructuredData, maybeLoadAnalytics, setFavicon } from './layout.js';
import { PAGES } from './pages.js';

const pageId = document.body.dataset.page || 'home';

function showError(app, error) {
  console.error(error);
  clear(app).append(
    h('div', { class: 'container' }, h('div', { class: 'error-box', role: 'alert' }, h('h1', { text: 'This page could not be loaded' }), h('p', { text: error.message || 'Unexpected error.' }), h('p', { class: 'muted', text: 'If you maintain this site: open the browser console (F12) for details, and check the JSON files for a missing comma or quote.' })))
  );
}

function reveal() {
  // Progressive enhancement: only below-the-fold items fade in, and a timer guarantees
  // nothing can stay hidden if the observer never fires (e.g. background tabs).
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = [...document.querySelectorAll('.card, .section-head, .tl-item')].filter((el) => el.getBoundingClientRect().top > innerHeight);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -6% 0px' });
  targets.forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  setTimeout(() => targets.forEach((el) => el.classList.add('in')), 4000);
}

async function boot() {
  const app = document.getElementById('app');
  try {
    const [site, profile, navigation, social, pages, projects] = await Promise.all([
      load('site-config'), load('profile'), load('navigation'), load('social-links'), load('pages'), loadOptional('projects', { items: [] }),
    ]);
    const ctx = { site, profile, navigation, social, pages, projects };
    setFavicon(site);
    renderHeader(document.getElementById('site-header'), { ...ctx, pageId });
    renderFooter(document.getElementById('site-footer'), ctx);
    injectStructuredData(ctx);
    maybeLoadAnalytics(site);

    const build = PAGES[pageId];
    if (!build) throw new Error(`Unknown page "${pageId}". Check data-page on the <body> tag.`);
    const content = await build(ctx);
    clear(app).append(...[content].flat());
    app.removeAttribute('aria-busy');
    reveal();
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  } catch (error) {
    showError(app, error);
  }
}

boot();
