import { h, link } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format } from '../core/dates.js';
import { section, logoBox, empty } from './common.js';

function sinceLine(c) {
  if (!c.since) return '';
  return c.active === false && c.until ? `${format(c.since)} – ${format(c.until)}` : `Since ${format(c.since, true)}`;
}

export function commCard(c, compact = false) {
  return h(
    'article',
    { class: compact ? 'card comm-card comm-compact' : 'card comm-card' },
    h(
      'div',
      { class: 'comm-head' },
      logoBox(c.logo, c.organization),
      h('div', {}, h('h3', { class: 'card-title', text: c.title }), h('p', { class: 'muted small' }, c.organization, sinceLine(c) ? ` · ${sinceLine(c)}` : '')),
      c.active !== false ? h('span', { class: 'pill pill-live', text: 'Active' }) : null
    ),
    c.description ? h('p', { class: 'muted', text: c.description }) : null,
    c.links?.length
      ? h('div', { class: 'card-actions' }, c.links.filter((l) => l?.url).map((l) => link(l.label || 'Link', l.url, { class: l.primary ? 'btn btn-outline btn-sm' : 'text-link' }, ' ', icon('external', { size: 14 }))))
      : null
  );
}

export function communityGrid({ community }) {
  const items = community.items || [];
  if (!items.length) return h('div', { class: 'container' }, empty('No community roles listed yet.'));
  return h('div', { class: 'container' }, h('div', { class: 'card-grid two' }, items.map(commCard)));
}

export function communitySection({ community }) {
  const items = community.items || [];
  if (!items.length) return null;
  return section(
    { id: 'community', eyebrow: 'Community', title: 'Community leadership', action: { label: 'Details', href: 'comm.html' }, tone: 'tinted' },
    h('div', { class: 'card-grid two' }, items.map((c) => commCard(c, true)))
  );
}
