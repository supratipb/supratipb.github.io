import { h, link } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, sortKey } from '../core/dates.js';
import { section } from './common.js';
import { sortedPosts } from './blog.js';
import { sortedTalks } from './speaking.js';

/** Gathers everything tagged "ai" across certifications, talks, projects and blog posts. */
export function aiSection({ certifications, speaking, projects, blog, site }) {
  const has = (x) => Array.isArray(x.tags) && x.tags.map((t) => String(t).toLowerCase()).includes('ai');
  const rows = [
    ...(projects.items || []).filter(has).map((p) => ({ kind: 'Project', date: p.period, title: p.title, meta: p.industry || '', url: p.url || p.links?.[0]?.url })),
    ...(certifications.items || []).filter(has).map((c) => ({ kind: 'Certification', date: c.issued, title: c.name, meta: `${c.issuer} · ${format(c.issued)}`, url: c.url })),
    ...sortedTalks(speaking).filter(has).map((t) => ({ kind: 'Talk', date: t.date, title: t.title, meta: `${t.venue} · ${format(t.date, true)}`, url: t.url })),
    ...sortedPosts(blog).filter(has).map((p) => ({ kind: 'Article', date: p.date, title: p.title, meta: format(p.date, true), url: p.url })),
  ];
  if (!rows.length) return null;
  rows.sort((a, b) => sortKey(b.date) - sortKey(a.date));
  const max = site?.options?.homeAiItems ?? 8;
  return section(
    { id: 'ai', eyebrow: 'Artificial intelligence', title: 'AI & Generative AI', intro: `Credentials, talks and writing on applied AI${rows.length > max ? ` (most recent ${max} of ${rows.length})` : ''}. Items appear here when tagged "ai" in their JSON file.`, action: { label: 'All certifications', href: 'cert.html' }, tone: 'tinted' },
    h(
      'ul',
      { class: 'ai-list' },
      rows.slice(0, max).map((r) =>
        h('li', { class: 'card ai-row' }, h('span', { class: 'pill', text: r.kind }), h('div', {}, r.url ? link(r.title, r.url, { class: 'article-link', newTab: true }, ' ', icon('external', { size: 14 })) : h('strong', { text: r.title }), r.meta ? h('p', { class: 'muted small', text: r.meta }) : null))
      )
    )
  );
}
