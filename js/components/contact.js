import { h, link } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { emailAddress } from './hero.js';

export function contactSection({ profile, social }) {
  const email = emailAddress(profile);
  const links = (social.items || []).filter((s) => s.show !== false);
  return h(
    'section',
    { class: 'section contact', id: 'contact', 'aria-labelledby': 'contact-title' },
    h(
      'div',
      { class: 'container contact-inner' },
      h('div', {}, h('p', { class: 'eyebrow on-dark', text: 'Contact' }), h('h2', { class: 'section-title on-dark', id: 'contact-title', text: "Let's connect" }), h('p', { class: 'contact-copy', text: 'Open to conversations about architecture, healthcare technology, cloud modernisation and AI.' }), profile.location ? h('p', { class: 'contact-loc' }, icon('pin', { size: 16 }), ` ${profile.location}`) : null),
      h(
        'div',
        { class: 'contact-actions' },
        email ? link(email, `mailto:${email}`, { class: 'btn btn-primary' }, icon('mail', { size: 16 })) : null,
        h('ul', { class: 'contact-links', 'aria-label': 'Social profiles' }, links.map((s) => h('li', {}, link(s.label, s.url, { class: 'btn btn-ghost' }))))
      )
    )
  );
}
