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
  if (cert.expires) return isPast(cert.expires) && showExpired ? { cls: 'expired', text: `Expired ${format(cert.expires)}` } : { cls: isPast(cert.expires) ? 'lapsed' : 'ok', text: `Valid till ${format(cert.expires)}` };
  return null;
}

export function certCard(cert, { showExpired = false, showGroup = false, featured = false } = {}) {
  const badge = img(cert.image, `${cert.name} badge`, { class: 'cert-badge', height: 128 });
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
      h('h3', { class: 'cert-name', text: cert.name }),
      h('p', { class: 'cert-chips' }, cert.issued ? h('span', { class: 'chip', text: `Issued ${format(cert.issued)}` }) : null, st ? h('span', { class: `chip chip-${st.cls}`, text: st.text }) : null),
      cert.url ? link('View credential', cert.url, { class: 'text-link cert-link', newTab: true }, ' ', icon('external', { size: 14 })) : null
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
  const paint = () => {
    board.replaceChildren();
    const groups = groupNames.filter((g) => active === 'All' || g === active);
    const shown = new Set();
    for (const g of groups) {
      const items = all.filter((c) => c.group === g || c.alsoIn?.includes(g)); // alsoIn: shown here too, without extra count
      items.forEach((c) => shown.add(c));
      const id = `g-${groupNames.indexOf(g)}`;
      const grid = h('div', { class: 'cert-grid' }, items.map((c) => certCard(c, { showExpired })));
      if (collapsed.has(g) && active === 'All') {
        // Hidden by default; opens on click (or automatically when its own filter is chosen).
        board.append(h('details', { class: 'cert-group cert-collapsible' }, h('summary', { class: 'group-title', id }, g, h('span', { class: 'group-count', text: String(items.length) })), grid));
      } else {
        board.append(h('section', { class: 'cert-group', 'aria-labelledby': id }, h('h2', { class: 'group-title', id }, g, h('span', { class: 'group-count', text: String(items.length) })), grid));
      }
    }
    count.textContent = `Showing ${shown.size} of ${all.length} certifications`;
    [...bar.children].forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === active)));
    pill.hidden = active === 'All';
    pill.textContent = active;
  };

  for (const g of ['All', ...groupNames]) {
    bar.append(h('button', { class: 'filter-btn', type: 'button', dataset: { group: g }, 'aria-pressed': 'false', onClick: () => { active = g; paint(); panel.open = false; } }, g));
  }
  paint();
  // Filters stay hidden until opened: click "Filter by category".
  const panel = h('details', { class: 'filters' }, h('summary', { class: 'filters-summary' }, h('span', { class: 'filters-label', text: 'Filter by category' }), pill, count), bar);
  return h('div', { class: 'container' }, panel, board);
}
