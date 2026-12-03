import { h } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { section, expandable } from './common.js';

export function detailsCard(profile) {
  const details = [
    profile.location && ['pin', 'Location', profile.location],
    profile.company && ['building', 'Current employer', [profile.company, profile.industry].filter(Boolean).join(' · ')],
    (profile.education || []).length && ['cap', 'Education', (profile.education || []).map((e) => [e.degree, [e.institution, e.detail, e.year].filter(Boolean).join(' · ')])],
  ].filter(Boolean);
  return h(
    'dl',
    { class: 'detail-card' },
    details.map(([ic, label, value]) =>
      h(
        'div',
        { class: 'detail-row' },
        h('span', { class: 'detail-icon' }, icon(ic)),
        h('div', {}, h('dt', { text: label }), h('dd', {}, Array.isArray(value) ? value.map(([title, sub]) => h('div', { class: 'detail-entry' }, title, h('br'), h('span', { class: 'muted', text: sub }))) : value))
      )
    )
  );
}

export function profileSection({ profile }) {
  const paras = (profile.summary || []).map((p) => h('p', { text: p }));
  const more = expandable(paras, 1, 'of the summary');
  return section(
    { id: 'profile', eyebrow: 'Profile', title: 'Professional summary' },
    h('div', { class: 'profile-grid' }, h('div', { class: 'prose' }, paras, more ? h('div', { class: 'prose-more' }, more) : null), detailsCard(profile))
  );
}

export function accoladesSection({ profile }) {
  if (!profile.accolades?.length && !profile.interests?.length) return null;
  const list = profile.accolades?.length
    ? h(
        'ul',
        { class: 'accolades' },
        profile.accolades.map((a) =>
          h('li', {}, h('span', { class: 'accolade-year', text: a.year || '' }), h('div', {}, h('strong', { text: a.title }), a.context ? h('span', { class: 'muted', text: a.context }) : null))
        )
      )
    : null;
  const toggle = list ? expandable([...list.children], 4, 'awards') : null;
  return section(
    { id: 'accolades', eyebrow: 'Recognition', title: 'Accolades & interests', tone: 'tinted' },
    h(
      'div',
      { class: 'two-up' },
      list ? h('div', {}, list, toggle ? h('div', { class: 'center' }, toggle) : null) : null,
      profile.interests?.length
        ? h('div', { class: 'card' }, h('h3', { class: 'card-title', text: 'Personal interests' }), h('ul', { class: 'chip-list' }, profile.interests.map((i) => h('li', { class: 'chip', text: i }))))
        : null
    )
  );
}
