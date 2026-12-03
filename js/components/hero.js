import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { expandable } from './common.js';
import { detailsCard } from './profile.js';

export function emailAddress(profile) {
  const { emailUser, emailDomain } = profile.contact || {};
  return emailUser && emailDomain ? `${emailUser}@${emailDomain}` : null;
}

/** Top of the homepage: who I am, the professional summary and the key details, on a light background. */
export function homeHero({ profile, social }) {
  const featured = (social.items || []).filter((s) => s.show !== false && s.featured);
  const photo = img(profile.photo?.src, profile.photo?.alt || profile.name, { class: 'intro-photo', width: 600, height: 800, loading: 'eager', fetchpriority: 'high' });
  const paras = (profile.summary || []).map((p) => h('p', { text: p }));
  const more = expandable(paras, 1, 'of the summary');
  return h(
    'section',
    { class: 'intro', id: 'about' },
    h(
      'div',
      { class: 'container intro-grid' },
      photo ? h('figure', { class: 'intro-figure' }, photo) : null,
      h(
        'div',
        { class: 'intro-copy' },
        h('p', { class: 'eyebrow', text: [profile.title, profile.company].filter(Boolean).join(' · ') }),
        h('h1', { class: 'intro-name', text: profile.name }),
        h('div', { class: 'prose' }, paras, more ? h('div', { class: 'prose-more' }, more) : null),
        (profile.introTags || []).length ? h('ul', { class: 'intro-tags', 'aria-label': 'Focus areas' }, profile.introTags.map((t) => h('li', { text: t }))) : null,
        h('div', { class: 'hero-actions' }, link('Contact me','#contact', { class: 'btn btn-primary' }, icon('arrow', { size: 16 })), featured.slice(0, 2).map((s) => link(s.label, s.url, { class: 'btn btn-outline' })))
      ),
      h('aside', { class: 'intro-details', 'aria-label': 'Key details' }, detailsCard(profile))
    )
  );
}
