import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, isPast } from '../core/dates.js';
import { section, empty } from './common.js';

function dateLine(cert, showExpired) {
  const parts = [];
  if (cert.issued) parts.push(`Issued ${format(cert.issued)}`);
  if (cert.expires === null) parts.push('Does not expire');
  else if (cert.expires) parts.push(`${showExpired && isPast(cert.expires) ? 'Expired' : 'Expires'} ${format(cert.expires)}`);
  return parts.join(' · ');
}

function status(cert, showExpired) {
  if (cert.expires === null) return { cls: 'ok', text: 'No expiry' };
  if (cert.expires) return isPast(cert.expires) && showExpired ? { cls: 'expired', text: `Expired ${format(cert.expires)}` } : { cls: 'ok', text: `Valid till ${format(cert.expires)}` };
  return null;
}

export function certCard(cert, { showExpired = false, showGroup = false, featured = false } = {}) {
  const badge = img(cert.image, `${cert.name} badge`, { class: 'cert-badge', width: 88, height: 88 });
  const st = status(cert, showExpired);
  const expired = st?.cls === 'expired';
  return h(
    'article',
    { class: `cert-tile${expired ? ' is-expired' : ''}${featured ? ' is-featured' : ''}${cert.url ? ' has-link' : ''}` },
    h('div', { class: 'cert-art' }, h('div', { class: 'cert-badge-wrap' }, badge), showGroup && cert.group ? h('span', { class: 'cert-group-tag', text: cert.group }) : null),
    h(
      'div',
      { class: 'cert-body' },
      h('p', { class: 'cert-issuer', text: cert.issuer }),
      h('h3', { class: 'cert-name' }, cert.url ? link(cert.name, cert.url, { class: 'cert-link', newTab: true }) : cert.name),
      h('p', { class: 'cert-chips' }, cert.issued ? h('span', { class: 'chip', text: `Issued ${format(cert.issued)}` }) : null, st ? h('span', { class: `chip chip-${st.cls}`, text: st.text }) : null)
    )
  );
}

/** Homepage: a handful of featured certifications + link to the full page. */
export function certificationsSection({ certifications, site }) {
  const all = certifications.items || [];
  if (!all.length) return null;
  const max = site.options?.homeFeaturedCertifications ?? 8;
  const featured = all.filter((c) => c.featured).slice(0, max);
  const shown = featured.length ? featured : all.slice(0, max);
  return section(
    { id: 'certifications', eyebrow: 'Credentials', title: 'Certifications & learning', intro: `${all.length} certifications across cloud, architecture, DevOps, data and security.`, action: { label: `View all ${all.length}`, href: 'cert.html' } },
    h('div', { class: 'cert-grid' }, shown.map((c) => certCard(c, { showExpired: site.options?.showExpiredBadge })))
  );
}

/** Full certifications page: sticky category sidebar, search, sort, highlights. */
export function certificationsBoard({ certifications, site }) {
  const all = certifications.items || [];
  if (!all.length) return h('div', { class: 'container' }, empty('No certifications published yet.'));
  const showExpired = site.options?.showExpiredBadge;
  const groupNames = [...new Set([...(certifications.groupOrder || []), ...all.map((c) => c.group)])].filter((g) => all.some((c) => c.group === g));
  const inGroup = (c, g) => c.group === g || c.alsoIn?.includes(g);

  let active = 'All';
  let query = '';
  let sort = 'category';
  const matches = (c) => !query || `${c.name} ${c.issuer} ${c.group}`.toLowerCase().includes(query);
  const byNewest = (x, y) => String(y.issued || '').localeCompare(String(x.issued || ''));

  const board = h('div', { class: 'cert-board' });
  const live = h('span', { class: 'sr-only', 'aria-live': 'polite' });
  const search = h('input', { class: 'cert-search', type: 'search', placeholder: 'Search certifications or issuers…', 'aria-label': 'Search certifications', autocomplete: 'off' });
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); paint(); });
  const seg = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Sort certifications' },
    h('button', { type: 'button', dataset: { sort: 'category' }, onClick: () => { sort = 'category'; paint(); } }, 'By category'),
    h('button', { type: 'button', dataset: { sort: 'newest' }, onClick: () => { sort = 'newest'; paint(); } }, 'Newest first'));
  const rail = h('nav', { class: 'cert-rail', 'aria-label': 'Certification categories' });
  const railBtn = (g, label, n) => h('button', { class: 'rail-btn', type: 'button', dataset: { group: g }, onClick: () => { active = g; paint(); board.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, h('span', { class: 'rail-label', text: label }), h('span', { class: 'rail-count', text: String(n) }));
  rail.append(railBtn('All', 'All certifications', all.length), ...groupNames.map((g) => railBtn(g, g, all.filter((c) => inGroup(c, g)).length)));

  function paint() {
    board.replaceChildren();
    const shown = new Set();
    const grid = (items, opts = {}) => h('div', { class: 'cert-grid' }, items.map((c) => certCard(c, { showExpired, ...opts })));
    if (sort === 'newest') {
      const items = all.filter((c) => (active === 'All' || inGroup(c, active)) && matches(c)).sort(byNewest);
      items.forEach((c) => shown.add(c));
      if (items.length) board.append(grid(items, { showGroup: true }));
    } else {
      if (active === 'All' && !query) {
        const hl = all.filter((c) => c.featured).sort(byNewest).slice(0, 6);
        if (hl.length) board.append(h('section', { class: 'cert-group cert-highlights', 'aria-labelledby': 'g-hl' }, h('h2', { class: 'group-title', id: 'g-hl' }, 'Highlights'), grid(hl, { featured: true })));
      }
      for (const g of groupNames.filter((n) => active === 'All' || n === active)) {
        const items = all.filter((c) => inGroup(c, g) && matches(c)).sort(byNewest); // alsoIn: shown here too, without extra count
        if (!items.length) continue;
        items.forEach((c) => shown.add(c));
        const id = `g-${groupNames.indexOf(g)}`;
        board.append(h('section', { class: 'cert-group', 'aria-labelledby': id }, h('h2', { class: 'group-title', id }, g, h('span', { class: 'group-count', text: String(items.length) })), grid(items)));
      }
    }
    if (!shown.size) board.append(h('div', { class: 'cert-empty' }, h('p', { text: 'No certifications match your search.' }), h('button', { class: 'btn btn-outline btn-sm', type: 'button', onClick: () => { search.value = ''; query = ''; active = 'All'; paint(); } }, 'Clear search and filters')));
    live.textContent = `Showing ${shown.size} of ${all.length} certifications`;
    [...rail.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === active)));
    [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sort === sort)));
  }
  paint();
  return h('div', { class: 'container cert-layout' }, h('aside', { class: 'cert-side' }, search, seg, rail, live), board);
}
