import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { statList } from './common.js';

export function emailAddress(profile) {
  const { emailUser, emailDomain } = profile.contact || {};
  return emailUser && emailDomain ? `${emailUser}@${emailDomain}` : null;
}

export function homeHero({ profile, social }) {
  const featured = (social.items || []).filter((s) => s.show !== false && s.featured);
  const photo = img(profile.photo?.src, profile.photo?.alt || profile.name, { class: 'hero-photo', width: 600, height: 800, loading: 'eager', fetchpriority: 'high' });
  return h(
    'section',
    { class: 'hero' },
    h(
      'div',
      { class: 'container hero-inner' },
      h(
        'div',
        { class: 'hero-copy' },
        h('p', { class: 'eyebrow on-dark', text: [profile.title, profile.company].filter(Boolean).join(' · ') }),
        h('h1', { class: 'hero-name', text: profile.name }),
        h('p', { class: 'hero-tagline', text: profile.tagline }),
        h('ul', { class: 'focus-list', 'aria-label': 'Focus areas' }, (profile.focusAreas || []).map((f) => h('li', { text: f }))),
        h(
          'div',
          { class: 'hero-actions' },
          link('Get in touch', '#contact', { class: 'btn btn-primary' }, icon('arrow', { size: 16 })),
          featured.slice(0, 2).map((s) => link(s.label, s.url, { class: 'btn btn-ghost' }))
        )
      ),
      photo ? h('figure', { class: 'hero-figure' }, photo) : null
    ),
    profile.stats?.length && !profile.highlights?.length ? h('div', { class: 'container hero-stats' }, statList(profile.stats)) : null
  );
}
