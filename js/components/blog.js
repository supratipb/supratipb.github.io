import { h, link } from '../core/dom.js';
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

function postCard(p) {
  return h(
    'article',
    { class: 'card post-card' },
    h('p', { class: 'talk-meta' }, p.category ? h('span', { class: 'pill', text: p.category }) : null, p.date ? h('time', { text: format(p.date, true) }) : null),
    h('h3', { class: 'card-title' }, link(p.title, p.url, { class: 'article-link' })),
    p.summary ? h('p', { class: 'muted small', text: p.summary }) : null
  );
}

export function blogBoard({ blog }) {
  const posts = sortedPosts(blog);
  const platforms = blog.platforms || [];
  if (!platforms.length && !posts.length) return h('div', { class: 'container' }, empty('Nothing published yet.'));
  return h(
    'div',
    { class: 'container' },
    posts.length ? [h('h2', { class: 'group-title', text: 'Latest articles' }), h('div', { class: 'card-grid three block-gap' }, posts.map(postCard))] : null,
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
    posts.length ? h('div', { class: 'card-grid three' }, posts.slice(0, max).map(postCard)) : h('div', { class: 'card-grid two' }, platforms.map(platformCard))
  );
}
