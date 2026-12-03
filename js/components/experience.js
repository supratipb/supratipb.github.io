import { h } from '../core/dom.js';
import { format, duration, sortKey } from '../core/dates.js';
import { section } from './common.js';

function job(item) {
  const current = !item.end;
  const period = `${format(item.start)} – ${current ? 'Present' : format(item.end)}`;
  return h(
    'li',
    { class: `tl-item${current ? ' is-current' : ''}` },
    // Left: dates. Middle: rail + dot. Right: details.
    h('p', { class: 'tl-when' }, h('time', { text: period }), h('span', { class: 'tl-dur', text: item.duration || duration(item.start, item.end) })),
    h('span', { class: 'tl-rail', 'aria-hidden': 'true' }, h('span', { class: 'tl-dot' })),
    h(
      'article',
      { class: 'card tl-card' },
      h('h3', { class: 'tl-company', text: item.company }),
      h('p', { class: 'tl-meta' }, h('span', { class: 'tl-role', text: item.role }), item.domain ? h('span', { class: 'pill', text: item.domain }) : null, current ? h('span', { class: 'pill pill-live', text: 'Current' }) : null),
      item.bullets?.length ? h('ul', { class: 'bullets' }, item.bullets.map((b) => h('li', { text: String(b) }))) : null
    )
  );
}

export function experienceSection({ experience }, { collapseAfter = 4 } = {}) {
  const items = [...(experience.items || [])].sort((a, b) => sortKey(b.start) - sortKey(a.start));
  if (!items.length) return null;
  const list = h('ol', { class: 'timeline' }, items.map(job));
  const extra = [...list.children].slice(collapseAfter);
  let toggle = null;
  if (extra.length > 1) {
    extra.forEach((el) => (el.hidden = true));
    toggle = h('button', { class: 'btn btn-outline', type: 'button', 'aria-expanded': 'false' }, `Show earlier roles (${extra.length})`);
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      extra.forEach((el) => (el.hidden = !open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Show fewer roles' : `Show earlier roles (${extra.length})`;
    });
  }
  return section({ id: 'experience', eyebrow: 'Career', title: 'Professional experience' }, list, toggle ? h('div', { class: 'center' }, toggle) : null);
}
