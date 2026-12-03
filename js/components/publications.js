import { h, link } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format } from '../core/dates.js';
import { section, logoBox, empty } from './common.js';
import { postList } from './blog.js';

function pubCard(p) {
  return h(
    'article',
    { class: 'card pub-card' },
    h('div', { class: 'pub-head' }, logoBox(p.logo, p.name), h('div', {}, h('h3', { class: 'card-title', text: p.name }), p.description ? h('p', { class: 'muted small', text: p.description }) : null)),
    h(
      'ul',
      { class: 'article-list', 'aria-label': `Articles in ${p.name}` },
      (p.articles || []).filter((a) => a && a.title && a.url).map((a) =>
        h('li', {}, link(a.title, a.url, { class: 'article-link' }, a.date ? h('span', { class: 'article-date', text: format(a.date) }) : null, icon('external', { size: 14 })))
      )
    )
  );
}

export const countArticles = (items) => items.reduce((n, p) => n + (p.articles?.length || 0), 0);

/** One block per publisher (logo + description shown once), then a Medium-style list of its articles. */
export function publicationsGrid({ publications }) {
  const items = publications.items || [];
  if (!items.length) return h('div', { class: 'container' }, empty('No publications yet.'));
  return h(
    'div',
    { class: 'container' },
    items.map((p) => {
      const rows = (p.articles || []).filter((a) => a && a.title && a.url).map((a) => ({ title: a.title, url: a.url, date: a.date, summary: a.summary, category: a.topic, image: a.image }));
      return h(
        'section',
        { class: 'pub-block', 'aria-label': p.name },
        h('div', { class: 'pub-intro' }, logoBox(p.logo, p.name), h('div', {}, h('h2', { class: 'pub-name', text: p.name }), p.description ? h('p', { class: 'muted small', text: p.description }) : null)),
        postList(rows)
      );
    })
  );
}

export function publicationsSection({ publications, site }) {
  const items = publications.items || [];
  if (!items.length) return null;
  const max = site.options?.homePublishers ?? 4;
  return section(
    { id: 'publications', eyebrow: 'Thought leadership', title: 'Publications', intro: `Featured in ${items.length} industry publications — ${countArticles(items)} articles.`, action: { label: 'All publications', href: 'publication.html' }, tone: 'tinted' },
    h('div', { class: 'card-grid two' }, items.slice(0, max).map(pubCard))
  );
}
