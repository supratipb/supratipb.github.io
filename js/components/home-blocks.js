// Homepage blocks designed for a quick read: proof at a glance, what I do, and my voice (talks + writing).
import { h, link } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, sortKey } from '../core/dates.js';
import { section } from './common.js';
import { sortedTalks } from './speaking.js';
import { sortedPosts } from './blog.js';
import { countArticles } from './publications.js';

/** Numbers like "@certifications" in profile.json are replaced by live counts from the other files. */
function resolve(value, data) {
  const counts = {
    '@certifications': data.certifications?.items?.length,
    '@publications': countArticles(data.publications?.items || []),
    '@talks': data.speaking?.items?.length,
    '@articles': data.blog?.posts?.length,
  };
  return value in counts ? counts[value] : value;
}

/** A row of 4 big numbers recruiters can scan in two seconds. */
export function glanceSection(data) {
  const items = (data.profile.highlights || []).map((x) => ({ ...x, value: resolve(String(x.value), data) })).filter((x) => x.value !== undefined && x.value !== null && x.value !== '');
  if (!items.length) return null;
  return h(
    'section',
    { class: 'glance', 'aria-label': 'At a glance' },
    h('div', { class: 'container glance-grid' }, items.map((x) => h('div', { class: 'glance-item' }, h('p', { class: 'glance-value', text: String(x.value) }), h('p', { class: 'glance-label', text: x.label }), x.text ? h('p', { class: 'glance-text', text: x.text }) : null)))
  );
}

/** "What I do": four short capability cards. */
export function pillarsSection({ profile }) {
  const items = profile.pillars || [];
  if (!items.length) return null;
  return section(
    { id: 'what-i-do', eyebrow: 'What I do', title: 'Where I add value' },
    h('div', { class: 'pillar-grid' }, items.map((p, i) => h('article', { class: 'pillar' }, h('span', { class: 'pillar-num', text: String(i + 1).padStart(2, '0') }), h('h3', { class: 'pillar-title', text: p.title }), h('p', { class: 'pillar-text', text: p.text }), p.tags?.length ? h('ul', { class: 'pillar-tags' }, p.tags.map((t) => h('li', { text: t }))) : null)))
  );
}

function col(title, href, rows) {
  if (!rows.length) return null;
  return h(
    'div',
    { class: 'voice-col' },
    h('h3', { class: 'voice-title' }, title, link('View all', href, { class: 'voice-all' }, ' ', icon('arrow', { size: 14 }))),
    h('ul', { class: 'voice-list' }, rows.map((r) => h('li', {}, link(r.title, r.url, { class: 'voice-link', newTab: true }), h('span', { class: 'voice-meta', text: r.meta }))))
  );
}

/** Talks, publications and articles side by side instead of three tall sections. */
export function voiceSection(data) {
  const talks = sortedTalks(data.speaking).filter((t) => t.url).slice(0, 3).map((t) => ({ title: t.title, url: t.url, meta: `${t.venue} · ${format(t.date)}` }));
  const arts = (data.publications.items || []).flatMap((p) => (p.articles || []).filter((a) => a.url).map((a) => ({ title: a.title, url: a.url, meta: `${p.name}${a.date ? ' · ' + format(a.date) : ''}`, key: sortKey(a.date) })));
  const pubs = arts.sort((a, b) => b.key - a.key).slice(0, 3);
  const posts = sortedPosts(data.blog).slice(0, 3).map((p) => ({ title: p.title, url: p.url, meta: `${String(p.category || '').split(' · ')[0]} · ${format(p.date)}` }));
  const cols = [col('Talks', 'speaker.html', talks), col('Publications', 'publication.html', pubs), col('Articles', 'blog.html', posts)].filter(Boolean);
  if (!cols.length) return null;
  return section({ id: 'voice', eyebrow: 'Thought leadership', title: 'Talks, publications & writing', tone: 'tinted' }, h('div', { class: 'voice-grid' }, cols));
}
