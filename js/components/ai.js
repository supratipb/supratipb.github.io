import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, sortKey } from '../core/dates.js';
import { section } from './common.js';
import { sortedPosts } from './blog.js';
import { sortedTalks } from './speaking.js';

/** Gathers everything tagged "ai" across certifications, talks, projects and blog posts. */
export function aiSection({ certifications, speaking, projects, blog, site }) {
  const has = (x) => Array.isArray(x.tags) && x.tags.map((t) => String(t).toLowerCase()).includes('ai');
  const rows = [
    ...(projects.items || []).filter(has).map((p) => ({ kind: 'Project', date: p.period, title: p.title, meta: p.industry || '', url: p.url || p.links?.[0]?.url, image: p.image, cta: 'View project' })),
    ...(certifications.items || []).filter(has).map((c) => ({ kind: 'Certification', date: c.issued, title: c.name, meta: `${c.issuer} · ${format(c.issued)}`, url: c.url, image: c.image, cta: 'View credential' })),
    ...sortedTalks(speaking).filter(has).map((t) => ({ kind: 'Talk', date: t.date, title: t.title, meta: `${t.venue} · ${format(t.date, true)}`, url: t.url, image: t.image, cta: 'View talk' })),
    ...sortedPosts(blog).filter(has).map((p) => ({ kind: 'Article', date: p.date, title: p.title, meta: format(p.date, true), url: p.url, image: p.image, cta: 'Read article' })),
  ];
  if (!rows.length) return null;
  rows.sort((a, b) => sortKey(b.date) - sortKey(a.date));
  const max = site?.options?.homeAiItems ?? 8;
  return section(
    { id: 'ai', eyebrow: 'Artificial intelligence', title: 'AI & Generative AI', intro: 'AI & Generative AI credentials', action: { label: 'All certifications', href: 'cert.html' }, tone: 'tinted' },
    h(
      'div',
      { class: 'ai-grid' },
      rows.slice(0, max).map((r) => {
        const pic = r.image ? img(r.image, '', { class: 'cert-badge', width: 88, height: 88 }) : null;
        return h(
          'article',
          { class: `cert-tile ai-tile${r.url ? ' has-link' : ''}` },
          h('div', { class: 'cert-art' }, h('div', { class: 'cert-badge-wrap' }, pic || icon('award', { size: 44 })), r.kind === 'Certification' ? null : h('span', { class: 'cert-group-tag', text: r.kind })),
          h('div', { class: 'cert-body' }, h('h3', { class: 'cert-name', text: r.title }), r.meta ? h('p', { class: 'cert-issuer ai-meta', text: r.meta }) : null, r.url ? link(r.cta, r.url, { class: 'text-link cert-link', newTab: true }, ' ', icon('external', { size: 14 })) : null)
        );
      })
    )
  );
}
