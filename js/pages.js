// Page definitions. Each page loads the config files it needs and returns a DOM node.
// To add a new section to the homepage, write a component and register it in HOME_SECTIONS.

import { h } from './core/dom.js';
import { load, loadOptional } from './core/config.js';
import { year, sortKey } from './core/dates.js';
import { pageHero } from './components/common.js';
import { homeHero } from './components/hero.js';
import { profileSection, accoladesSection } from './components/profile.js';
import { skillsSection } from './components/skills.js';
import { experienceSection } from './components/experience.js';
import { projectsSection, projectsGrid } from './components/projects.js';
import { aiSection } from './components/ai.js';
import { certificationsSection, certificationsBoard } from './components/certifications.js';
import { publicationsSection, publicationsGrid, countArticles } from './components/publications.js';
import { speakingSection, speakingGrid } from './components/speaking.js';
import { communitySection, communityGrid } from './components/community.js';
import { blogSection, blogBoard } from './components/blog.js';
import { contactSection } from './components/contact.js';
import { glanceSection, pillarsSection, voiceSection } from './components/home-blocks.js';

const HOME_SECTIONS = {
  glance: glanceSection,
  pillars: pillarsSection,
  voice: voiceSection,
  profile: profileSection,
  expertise: skillsSection,
  experience: experienceSection,
  projects: projectsSection,
  ai: aiSection,
  certifications: certificationsSection,
  publications: publicationsSection,
  speaking: speakingSection,
  community: communitySection,
  blog: blogSection,
  accolades: accoladesSection,
  contact: contactSection,
};

const earliestYear = (items, field) => {
  const ys = items.map((i) => year(i[field])).filter(Boolean);
  return ys.length ? Math.min(...ys) : null;
};
const compact = (arr) => arr.filter((s) => s.value !== null && s.value !== undefined && s.value !== '');

// Which config files the homepage reads (each is optional: a broken file hides only its own section).
const HOME_DATA = ['skills', 'experience', 'projects', 'certifications', 'publications', 'speaking', 'community', 'blog'];

async function home(ctx) {
  const data = { ...ctx };
  const problems = [];
  await Promise.all(
    HOME_DATA.map(async (name) => {
      try {
        data[name] = await load(name);
      } catch (e) {
        console.warn(e.message);
        problems.push(e.message);
        data[name] = { items: [], groups: [], platforms: [], posts: [] };
      }
    })
  );
  const order = ctx.pages.home?.sections || Object.keys(HOME_SECTIONS);
  const out = [homeHero(data)];
  for (const key of order) {
    const build = HOME_SECTIONS[key];
    if (!build) {
      console.warn(`[pages.json] unknown home section "${key}" was ignored.`);
      continue;
    }
    try {
      const node = key === 'experience' ? build(data, { collapseAfter: 2 }) : build(data);
      if (node) out.push(node);
    } catch (e) {
      console.error(`Section "${key}" failed to render`, e);
    }
  }
  if (problems.length) out.push(h('div', { class: 'container' }, h('p', { class: 'notice', role: 'status', text: 'Some content could not be loaded: ' + problems.join(' ') })));
  return out;
}

function inner(ctx, key, body, stats = []) {
  const meta = ctx.pages[key] || { title: key };
  return [pageHero(meta, compact(stats)), h('div', { class: 'section page-body' }, body)];
}

export const PAGES = {
  home,
  async projects(ctx) {
    const projects = ctx.projects;
    return inner(ctx, 'projects', projectsGrid({ projects }), [{ value: projects.items.length || null, label: 'Projects' }]);
  },
  async certifications(ctx) {
    const certifications = await load('certifications');
    const items = certifications.items;
    return inner(ctx, 'certifications', certificationsBoard({ certifications, site: ctx.site }), [
      { value: items.length, label: 'Certifications' },
      { value: new Set(items.map((c) => c.group)).size, label: 'Categories' },
      { value: new Set(items.map((c) => c.issuer)).size, label: 'Issuers' },
    ]);
  },
  async community(ctx) {
    const community = await load('community');
    return inner(ctx, 'community', communityGrid({ community }), [
      { value: community.items.length, label: 'Roles' },
      { value: earliestYear(community.items.map((c) => ({ y: c.since })), 'y'), label: 'Active since' },
    ]);
  },
  async publications(ctx) {
    const publications = await load('publications');
    return inner(ctx, 'publications', publicationsGrid({ publications }), [
      { value: publications.items.length, label: 'Publications' },
      { value: countArticles(publications.items), label: 'Articles' },
    ]);
  },
  async speaking(ctx) {
    const speaking = await load('speaking');
    const items = speaking.items;
    return inner(ctx, 'speaking', speakingGrid({ speaking }), [
      { value: items.length, label: 'Talks' },
      { value: new Set(items.map((t) => t.venue)).size, label: 'Venues' },
      { value: earliestYear(items, 'date'), label: 'Since' },
    ]);
  },
  async blog(ctx) {
    const blog = await load('blog');
    return inner(ctx, 'blog', blogBoard({ blog }), [
      { value: blog.platforms.length, label: 'Platforms' },
      { value: earliestYear(blog.platforms, 'since'), label: 'Writing since' },
    ]);
  },
};
