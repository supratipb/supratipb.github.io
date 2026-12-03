import { h, link, img } from '../core/dom.js';
import { icon } from '../core/icons.js';
import { format, sortKey } from '../core/dates.js';
import { section, logoBox, empty } from './common.js';

export const sortedPosts = (blog) => [...(blog.posts || [])].filter((p) => p && p.title && p.url).sort((a, b) => sortKey(b.date) - sortKey(a.date));

function platformCard(p) {
  return h(
    'article',
    { class: 'card blog-card' },
    h('div', { class: 'comm-head' }, logoBox(p.logo, p.name), h('div', {}, h('h3', { class: 'card-title', text: p.name }), p.since ? h('p', { class: 'muted small', text: `Writing since ${format(p.since, true)}` }) : null), p.category ? h('span', { class: 'pill', text: p.category }) : null),
    p.title && p.title !== p.name ? h('p', { class: 'blog-title', text: p.title }) : null,
    p.description ? h('p', { class: 'muted', text: p.description }) : null,
    h('div', { class: 'card-actions' }, link('Read articles', p.url, { class: 'btn btn-outline btn-sm' }, ' ', icon('external', { size: 14 })))
  );
}

export function postCard(p) {
  const [source, topic] = String(p.category || '').split(' · ');
  return h(
    'article',
    { class: `post-row${p.image ? ' has-img' : ''}` },
    h('div', { class: 'post-body' },
    h('p', { class: 'post-meta' }, source ? h('span', { class: 'post-source', text: source }) : null, p.date ? h('time', { text: format(p.date, true) }) : null),
    h('h3', { class: 'post-title' }, link(p.title, p.url)),
    p.summary ? h('p', { class: 'post-summary', text: p.summary }) : null,
    topic ? h('p', { class: 'post-foot' }, h('span', { class: 'post-tag', text: topic })) : null
    ),
    p.image ? link(img(p.image, '', { class: 'post-img' }), p.url, { class: `post-thumb${p.fit === 'contain' ? ' post-thumb-contain' : ''}`, 'aria-hidden': 'true', tabindex: '-1' }) : null
  );
}

export const postList = (items) => h('div', { class: 'post-list' }, items.map(postCard));

export function blogBoard({ blog }) {
  const posts = sortedPosts(blog);
  const platforms = blog.platforms || [];
  if (!platforms.length && !posts.length) return h('div', { class: 'container' }, empty('Nothing published yet.'));
  return h(
    'div',
    { class: 'container' },
    posts.length ? [h('h2', { class: 'group-title', text: 'Latest articles' }), postList(posts)] : null,
    platforms.length ? [posts.length ? h('h2', { class: 'group-title', text: 'Where I write' }) : null, h('div', { class: 'card-grid two' }, platforms.map(platformCard))] : null
  );
}

export function blogSection({ blog, site }) {
  const posts = sortedPosts(blog);
  const platforms = blog.platforms || [];
  if (!posts.length && !platforms.length) return null;
  const max = site.options?.homeLatestBlogs ?? 3;
  return section(
    { id: 'blog', eyebrow: 'Writing', title: posts.length ? 'Latest articles' : 'Writing', intro: posts.length ? null : 'Articles on cloud, DevOps, architecture and software development.', action: { label: 'Blog', href: 'blog.html' } },
    posts.length ? postList(posts.slice(0, max)) : h('div', { class: 'card-grid two' }, platforms.map(platformCard))
  );
}
