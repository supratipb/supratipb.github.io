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

export function certCard(cert, { showExpired = false, showGroup = false } = {}) {
  const badge = img(cert.image, `${cert.name} badge`, { class: 'cert-badge', width: 64, height: 64 });
  const expired = showExpired && cert.expires && isPast(cert.expires);
  return h(
    'article',
    { class: `card cert-card${expired ? ' is-expired' : ''}` },
    h('div', { class: 'cert-badge-wrap' }, badge),
    h(
      'div',
      { class: 'cert-body' },
      showGroup && cert.group ? h('span', { class: 'cert-group-tag', text: cert.group }) : null,
      h('h3', { class: 'cert-name', text: cert.name }),
      h('p', { class: 'cert-meta' }, h('span', { text: cert.issuer }), dateLine(cert, showExpired) ? [' · ', dateLine(cert, showExpired)] : null),
      cert.url ? link('View credential', cert.url, { class: 'text-link', newTab: true }, ' ', icon('external', { size: 14 })) : null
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

/** Full certifications page with category filter. */
export function certificationsBoard({ certifications, site }) {
  const all = certifications.items || [];
  if (!all.length) return h('div', { class: 'container' }, empty('No certifications published yet.'));
  const showExpired = site.options?.showExpiredBadge;
  const groupNames = [...new Set([...(certifications.groupOrder || []), ...all.map((c) => c.group)])].filter((g) => all.some((c) => c.group === g));

  const board = h('div', { class: 'cert-board' });
  const count = h('span', { class: 'filter-count', 'aria-live': 'polite' });
  const pill = h('span', { class: 'pill pill-live', hidden: true });
  const bar = h('div', { class: 'filter-bar', role: 'group', 'aria-label': 'Filter certifications by category' });
  let active = 'All';

  const collapsed = new Set(certifications.collapsedGroups || []);
  let query = '';
  let sort = 'category';
  const matches = (c) => !query || `${c.name} ${c.issuer} ${c.group}`.toLowerCase().includes(query);
  const paint = () => {
    board.replaceChildren();
    const shown = new Set();
    if (sort === 'newest') {
      const items = all.filter((c) => (active === 'All' || c.group === active || c.alsoIn?.includes(active)) && matches(c)).sort((x, y) => String(y.issued || '').localeCompare(String(x.issued || '')));
      items.forEach((c) => shown.add(c));
      if (items.length) board.append(h('div', { class: 'cert-grid' }, items.map((c) => certCard(c, { showExpired, showGroup: true }))));
    } else {
      const groups = groupNames.filter((g) => active === 'All' || g === active);
      for (const g of groups) {
        const items = all.filter((c) => (c.group === g || c.alsoIn?.includes(g)) && matches(c)); // alsoIn: shown here too, without extra count
        if (!items.length) continue;
        items.forEach((c) => shown.add(c));
        const id = `g-${groupNames.indexOf(g)}`;
        const grid = h('div', { class: 'cert-grid' }, items.map((c) => certCard(c, { showExpired })));
        if (collapsed.has(g) && active === 'All' && !query) {
          // Hidden by default; opens on click (or automatically when its own filter is chosen).
          board.append(h('details', { class: 'cert-group cert-collapsible' }, h('summary', { class: 'group-title', id }, g, h('span', { class: 'group-count', text: String(items.length) })), grid));
        } else {
          board.append(h('section', { class: 'cert-group', 'aria-labelledby': id }, h('h2', { class: 'group-title', id }, g, h('span', { class: 'group-count', text: String(items.length) })), grid));
        }
      }
    }
    if (!shown.size) board.append(h('div', { class: 'cert-empty' }, h('p', { text: 'No certifications match your search.' }), h('button', { class: 'btn btn-outline btn-sm', type: 'button', onClick: () => { search.value = ''; query = ''; active = 'All'; paint(); } }, 'Clear search and filters')));
    count.textContent = `Showing ${shown.size} of ${all.length} certifications`;
    live.textContent = count.textContent;
    [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === active)));
    [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sort === sort)));
    pill.hidden = active === 'All';
    pill.textContent = active;
  };

  for (const g of ['All', ...groupNames]) {
    bar.append(h('button', { class: 'filter-btn', type: 'button', dataset: { group: g }, 'aria-pressed': 'false', onClick: () => { active = g; paint(); panel.open = false; } }, g));
  }
  // Filters stay hidden until opened: click "Filter by category".
  const search = h('input', { class: 'cert-search', type: 'search', placeholder: 'Search certifications or issuers…', 'aria-label': 'Search certifications', autocomplete: 'off' });
  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); paint(); });
  const live = h('span', { class: 'sr-only', 'aria-live': 'polite' });
  const seg = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Sort certifications' },
    h('button', { type: 'button', dataset: { sort: 'category' }, 'aria-pressed': 'true', onClick: () => { sort = 'category'; paint(); } }, 'By category'),
    h('button', { type: 'button', dataset: { sort: 'newest' }, 'aria-pressed': 'false', onClick: () => { sort = 'newest'; paint(); } }, 'Newest first'));
  paint();
  const toolbar = h('div', { class: 'cert-toolbar' }, search, seg, live);
  const panel = h('details', { class: 'filters' }, h('summary', { class: 'filters-summary' }, h('span', { class: 'filters-label', text: 'Filter by category' }), pill, count), bar);
  return h('div', { class: 'container' }, toolbar, panel, board);
}
