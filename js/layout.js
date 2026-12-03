// Shared page chrome: header + navigation, footer, skip-link target, structured data, analytics.

import { h, link, img, clear, safeUrl, assetUrl } from './core/dom.js';
import { icon } from './core/icons.js';

function navItems(navigation, projects) {
  const hasProjects = (projects?.items?.length || 0) > 0;
  return (navigation.items || []).filter((item) => {
    if (!item.requires) return true;
    if (item.requires === 'projects') return hasProjects;
    return true;
  });
}

export function renderHeader(host, { site, profile, navigation, projects, pageId }) {
  const items = navItems(navigation, projects);
  const list = h(
    'ul',
    { class: 'nav-list', id: 'nav-list' },
    items.map((item) =>
      h('li', {}, link(item.label, item.href, { class: 'nav-link', ...(item.id === pageId ? { 'aria-current': 'page' } : {}) }))
    )
  );

  const toggle = h(
    'button',
    { class: 'nav-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav-list', 'aria-label': 'Menu' },
    icon('menu', { size: 22 })
  );
  const nav = h('nav', { class: 'site-nav', 'aria-label': 'Main' }, toggle, list);

  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    clear(toggle).append(icon(open ? 'close' : 'menu', { size: 22 }));
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    // The toggle swaps its own icon, so the click target may already be detached: ignore those.
    if (nav.classList.contains('open') && e.target.isConnected && !nav.contains(e.target)) setOpen(false);
  });

  const avatar = img(profile.photo?.src, '', { class: 'brand-avatar', width: 40, height: 40, loading: 'eager' });
  const brand = h(
    'a',
    { class: 'brand', href: safeUrl('index.html'), 'aria-label': `${profile.name} — home` },
    avatar,
    h('span', { class: 'brand-text' }, h('span', { class: 'brand-name', text: profile.name }), h('span', { class: 'brand-role', text: [profile.title, profile.company].filter(Boolean).join(' · ') }))
  );

  clear(host).append(h('div', { class: 'container header-inner' }, brand, nav));
}

export function renderFooter(host, { site, profile, social }) {
  const links = (social.items || []).filter((s) => s.show !== false && s.featured);
  clear(host).append(
    h(
      'div',
      { class: 'container footer-inner' },
      h('div', { class: 'footer-id' }, h('strong', { text: profile.name }), h('span', { text: [profile.title, profile.company].filter(Boolean).join(' · ') })),
      h('ul', { class: 'footer-links', 'aria-label': 'Social links' }, links.map((s) => h('li', {}, link(s.label, s.url)))),
      h('p', { class: 'footer-copy' }, `© ${new Date().getFullYear()} ${profile.name}`, site.footerNote ? ` · ${site.footerNote}` : '')
    )
  );
}

/** Person structured data, generated from profile.json + social-links.json. */
export function injectStructuredData({ site, profile, social }) {
  const sameAs = (social.items || []).filter((s) => s.show !== false).map((s) => safeUrl(s.url)).filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.title,
    description: site.defaultDescription,
    url: site.siteUrl,
    image: assetUrl(profile.photo?.src),
    worksFor: profile.company ? { '@type': 'Organization', name: profile.company } : undefined,
    address: profile.location ? { '@type': 'PostalAddress', addressLocality: profile.location } : undefined,
    sameAs,
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  document.head.append(script);
}

/** Optional Google Analytics 4 — loaded only when enabled in site-config.json. */
export function maybeLoadAnalytics(site) {
  const id = site.analytics?.measurementId;
  if (!site.analytics?.enabled || !/^G-[A-Z0-9]+$/.test(id || '')) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
}

export function setFavicon(site) {
  const href = assetUrl(site.favicon);
  if (!href) return;
  let el = document.querySelector('link[rel~="icon"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'icon';
    document.head.append(el);
  }
  el.href = href;
}
