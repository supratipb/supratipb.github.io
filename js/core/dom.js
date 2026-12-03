// Safe DOM helpers. Nothing here ever uses innerHTML: all text goes through
// text nodes and all URLs through safeUrl(), so JSON content cannot inject markup.

/** Site root (the folder that contains index.html), derived from this module's URL. */
export const ROOT = new URL('../../', import.meta.url);

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/** Returns an absolute, safe URL string, or null if the value is missing or unsafe. */
export function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  if (/^#[\w-]+$/.test(value.trim())) return value.trim(); // in-page anchor
  try {
    const url = new URL(value.trim(), ROOT);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

/** Resolve a site-relative asset path (e.g. "files/icons/x.png") against the site root. */
export function assetUrl(path) {
  if (typeof path !== 'string' || !path.trim()) return null;
  try {
    const url = new URL(path.trim(), ROOT);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

export function isExternal(href) {
  try {
    return new URL(href).origin !== location.origin;
  } catch {
    return false;
  }
}

/**
 * Create an element. props: class, text, dataset, aria-*, any attribute, or on<Event> functions.
 * Children may be strings, nodes, arrays, or null/false (ignored).
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'text') el.textContent = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'href' || key === 'src') {
      const safe = key === 'href' ? safeUrl(value) : assetUrl(value);
      if (safe) el.setAttribute(key, safe);
    } else el.setAttribute(key, value === true ? '' : String(value));
  }
  append(el, children);
  return el;
}

export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

export function clear(el) {
  el.replaceChildren();
  return el;
}

/** A link. External links open in a new tab with noopener and announce it to screen readers. */
export function link(label, url, props = {}, ...extra) {
  const href = safeUrl(url);
  if (!href) return h('span', props, label, extra);
  const { newTab, ...attrs } = props; // newTab: force a new tab even for same-site links (e.g. PDFs/images)
  const external = (newTab || isExternal(href)) && !href.startsWith('mailto:') && !href.startsWith('tel:');
  return h(
    'a',
    { ...attrs, href, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) },
    label,
    extra,
    external ? h('span', { class: 'sr-only', text: ' (opens in a new tab)' }) : null
  );
}

/** Lazy, size-stable image. Returns null if the path is unusable. */
export function img(src, alt, props = {}) {
  const url = assetUrl(src);
  if (!url) return null;
  const el = h('img', { alt: alt || '', loading: 'lazy', decoding: 'async', ...props });
  el.src = url;
  el.addEventListener('error', () => el.classList.add('img-broken'), { once: true });
  return el;
}

export function frag(...children) {
  const f = document.createDocumentFragment();
  append(f, children);
  return f;
}
