import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';

/** A titled page section. `action` is an optional {label,href} "view all" link. */
export function section({ id, eyebrow, title, intro, action, tone = '' }, ...body) {
  return h(
    'section',
    { class: `section ${tone}`.trim(), id, 'aria-labelledby': id ? `${id}-title` : undefined },
    h(
      'div',
      { class: 'container' },
      h(
        'header',
        { class: 'section-head' },
        h('div', {}, eyebrow ? h('p', { class: 'eyebrow', text: eyebrow }) : null, h('h2', { class: 'section-title', id: id ? `${id}-title` : undefined, text: title }), intro ? h('p', { class: 'section-intro', text: intro }) : null),
        action ? link(action.label, action.href, { class: 'more-link' }, ' ', icon('arrow', { size: 16 })) : null
      ),
      body
    )
  );
}

export function stat(value, label) {
  return h('div', { class: 'stat' }, h('dd', { class: 'stat-value', text: String(value) }), h('dt', { class: 'stat-label', text: label }));
}

export function statList(stats) {
  return h('dl', { class: 'stats' }, stats.map((s) => stat(s.value, s.label)));
}

/** Header band for inner pages. */
export function pageHero({ eyebrow, title, subtitle }, stats = []) {
  return h(
    'section',
    { class: 'page-hero' },
    h(
      'div',
      { class: 'container page-hero-inner' },
      h('div', {}, eyebrow ? h('p', { class: 'eyebrow on-dark', text: eyebrow }) : null, h('h1', { class: 'page-title', text: title }), subtitle ? h('p', { class: 'page-sub', text: subtitle }) : null),
      stats.length ? statList(stats) : null
    )
  );
}

export function logoBox(src, alt) {
  const image = img(src, alt, { class: 'logo-img' });
  return h('div', { class: 'logo-box' }, image);
}

export function empty(message) {
  return h('p', { class: 'empty', text: message });
}

export function tagList(tags, cls = 'chip') {
  return h('ul', { class: 'chip-list' }, (tags || []).map((t) => h('li', { class: cls, text: t })));
}
