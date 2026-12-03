import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { section, empty } from './common.js';

function projectCard(p) {
  const pic = img(p.image, p.imageAlt || p.title, { class: 'project-img', width: 640, height: 360 });
  return h(
    'article',
    { class: 'card project-card' },
    pic ? h('div', { class: 'project-thumb' }, pic) : null,
    h(
      'div',
      { class: 'project-body' },
      h('p', { class: 'talk-meta' }, p.industry ? h('span', { class: 'pill', text: p.industry }) : null, p.period ? h('span', { text: p.period }) : null, p.role ? h('span', { text: p.role }) : null),
      h('h3', { class: 'card-title', text: p.title }),
      h('p', { class: 'muted', text: p.summary }),
      p.technologies?.length ? h('ul', { class: 'chip-list' }, p.technologies.map((t) => h('li', { class: 'chip', text: String(t) }))) : null,
      p.links?.length ? h('div', { class: 'card-actions' }, p.links.filter((l) => l?.url).map((l) => link(l.label || 'Link', l.url, { class: 'text-link' }, ' ', icon('external', { size: 14 })))) : null
    )
  );
}

export function projectsGrid({ projects }) {
  const items = projects.items || [];
  if (!items.length) return h('div', { class: 'container' }, empty('Project write-ups are coming soon.'));
  return h('div', { class: 'container' }, h('div', { class: 'card-grid two' }, items.map(projectCard)));
}

export function projectsSection({ projects }) {
  const items = projects.items || [];
  if (!items.length) return null;
  const shown = items.filter((p) => p.featured);
  return section(
    { id: 'projects', eyebrow: 'Selected work', title: 'Projects & initiatives', action: { label: 'All projects', href: 'projects.html' } },
    h('div', { class: 'card-grid two' }, (shown.length ? shown : items).slice(0, 4).map(projectCard))
  );
}
