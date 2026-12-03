import { h } from '../core/dom.js';
import { section, empty } from './common.js';

const asItem = (s) => (typeof s === 'string' ? { label: s } : s);

export function skillsSection({ skills }) {
  const groups = skills.groups || [];
  if (!groups.length) return null;
  return section(
    { id: 'expertise', eyebrow: 'Expertise', title: 'Architecture & technology capabilities', tone: 'tinted' },
    h(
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
    )
  );
}
