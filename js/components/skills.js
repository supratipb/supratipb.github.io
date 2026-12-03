import { h } from '../core/dom.js';
import { section, empty, expandable } from './common.js';

const asItem = (s) => (typeof s === 'string' ? { label: s } : s);

export function skillsSection({ skills }) {
  const groups = skills.groups || [];
  if (!groups.length) return null;
  const grid = h(
    'div',
    { class: 'skill-grid' },
    groups.map((g) =>
      h(
        'article',
        { class: 'card skill-card' },
        h('h3', { class: 'card-title', text: g.name }),
        h('ul', { class: 'chip-list' }, g.items.map(asItem).filter((s) => s?.label).map((s) => h('li', { class: `chip${s.highlight ? ' chip-strong' : ''}`, text: s.label })))
      )
    )
  );
  const toggle = expandable([...grid.children], 6, 'capabilities');
  return section({ id: 'expertise', eyebrow: 'Expertise', title: 'Architecture & technology capabilities', tone: 'tinted' }, grid, toggle ? h('div', { class: 'center' }, toggle) : null);
}
