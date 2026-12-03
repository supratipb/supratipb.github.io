import { h } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { section, expandable } from './common.js';

const asItem = (s) => (typeof s === 'string' ? { label: s } : s);

// Icon per skill group, picked by name. Override in skills.json with "icon": "<name>" on a group
// (available: sparkle, layers, cloud, code, layout, database, infinity, users, tool, award, building).
const ICONS = [
  [/ai|generative|agentic/i, 'sparkle'],
  [/architect|pattern/i, 'layers'],
  [/cloud/i, 'cloud'],
  [/backend|back-end/i, 'code'],
  [/frontend|front-end/i, 'layout'],
  [/data|storage|database/i, 'database'],
  [/devops|tooling|ci/i, 'infinity'],
  [/method|process|agile/i, 'users'],
  [/ide|server|tool/i, 'tool'],
];
const pick = (g) => g.icon || ICONS.find(([re]) => re.test(g.name))?.[1] || 'award';

const SHOW = 5; // chips visible per group before the "+N" toggle

function chipList(items) {
  const chips = items.map((s) => h('li', { class: `chip${s.highlight ? ' chip-strong' : ''}`, text: s.label }));
  const rest = chips.slice(SHOW);
  const list = h('ul', { class: 'chip-list' }, chips);
  if (rest.length < 2) return list;
  rest.forEach((c) => (c.hidden = true));
  const btn = h('button', { class: 'chip chip-more', type: 'button', 'aria-expanded': 'false' }, `+${rest.length}`);
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    rest.forEach((c) => (c.hidden = !open));
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'less' : `+${rest.length}`;
  });
  list.append(h('li', {}, btn));
  return list;
}

export function skillsSection({ skills }) {
  const groups = skills.groups || [];
  if (!groups.length) return null;
  const grid = h(
    'div',
    { class: 'skill-grid' },
    groups.map((g, i) => {
      const items = g.items.map(asItem).filter((s) => s?.label);
      // Highlighted skills first, so the strongest ones are seen at a glance.
      items.sort((a, b) => Boolean(b.highlight) - Boolean(a.highlight));
      return h(
        'article',
        { class: `card skill-card tone-${i % 6}` },
        h('div', { class: 'skill-head' }, h('span', { class: 'skill-icon' }, icon(pick(g), { size: 22 })), h('h3', { class: 'card-title', text: g.name })),
        chipList(items)
      );
    })
  );
  const toggle = expandable([...grid.children], 5, 'capabilities'); // first 5 groups visible, the rest on demand
  return section({ id: 'expertise', eyebrow: 'Expertise', title: 'Architecture & technology capabilities', tone: 'tinted' }, grid, toggle ? h('div', { class: 'center' }, toggle) : null);
}
