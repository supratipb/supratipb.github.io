import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, sortKey } from '../core/dates.js';
import { section, empty } from './common.js';

export const sortedTalks = (speaking) => [...(speaking.items || [])].sort((a, b) => sortKey(b.date) - sortKey(a.date));

export function talkCard(t) {
  const thumb = img(t.image, `${t.title} — ${t.venue}`, { class: 'talk-img', width: 320, height: 180 });
  return h(
    'article',
    { class: 'card talk-card' },
    thumb ? h('div', { class: 'talk-thumb' }, thumb) : null,
    h(
      'div',
      { class: 'talk-body' },
      h('p', { class: 'talk-meta' }, h('span', { text: t.venue }), ' · ', h('time', { text: format(t.date, true) }), t.type ? h('span', { class: 'pill', text: t.type }) : null),
      h('h3', { class: 'card-title', text: t.title }),
      t.description ? h('p', { class: 'muted small', text: t.description }) : null,
      t.url ? link(`View ${t.type ? t.type.toLowerCase() : 'talk'}`, t.url, { class: 'text-link' }, ' ', icon('external', { size: 14 })) : null
    )
  );
}

export function speakingGrid({ speaking }) {
  const talks = sortedTalks(speaking);
  if (!talks.length) return h('div', { class: 'container' }, empty('No talks listed yet.'));
  return h('div', { class: 'container' }, h('div', { class: 'card-grid two' }, talks.map(talkCard)));
}

export function speakingSection({ speaking, site }) {
  const talks = sortedTalks(speaking);
  if (!talks.length) return null;
  const max = site.options?.homeLatestTalks ?? 3;
  return section(
    { id: 'speaking', eyebrow: 'Speaking', title: 'Talks & webinars', intro: `${talks.length} talks and sessions on cloud, DevOps, observability and AI.`, action: { label: 'All talks', href: 'speaker.html' } },
    h('div', { class: 'card-grid three' }, talks.slice(0, max).map(talkCard))
  );
}
