// Lightweight validation of the JSON content files.
// Philosophy: never crash the page because of one bad entry. Drop what is unusable,
// keep the rest, and tell the site owner in the browser console what to fix.

import { parse } from './dates.js';

// Field type codes: string | number | bool | array | url | ym (YYYY or YYYY-MM[-DD]) ; trailing "!" = required.
const SCHEMAS = {
  certifications: { list: 'items', item: { name: 'string!', issuer: 'string!', group: 'string!', issued: 'ym', expires: 'ym', image: 'string', url: 'url', tags: 'array', featured: 'bool' } },
  experience: { list: 'items', item: { company: 'string!', role: 'string!', domain: 'string', start: 'ym!', end: 'ym', bullets: 'array', duration: 'string' } },
  projects: { list: 'items', item: { title: 'string!', summary: 'string!', industry: 'string', role: 'string', period: 'string', technologies: 'array', image: 'string', imageAlt: 'string', links: 'array', tags: 'array', featured: 'bool' } },
  publications: { list: 'items', item: { name: 'string!', logo: 'string', description: 'string', url: 'url', articles: 'array!' } },
  speaking: { list: 'items', item: { title: 'string!', venue: 'string!', date: 'ym!', type: 'string', image: 'string', description: 'string', url: 'url', tags: 'array' } },
  community: { list: 'items', item: { title: 'string!', organization: 'string!', since: 'ym', until: 'ym', active: 'bool', logo: 'string', description: 'string', links: 'array' } },
  blog: { list: 'platforms', item: { name: 'string!', url: 'url!', logo: 'string', since: 'ym', title: 'string', category: 'string', description: 'string' } },
  navigation: { list: 'items', item: { id: 'string!', label: 'string!', href: 'string!', requires: 'string' } },
  'social-links': { list: 'items', item: { id: 'string!', label: 'string!', url: 'url!', featured: 'bool', show: 'bool' } },
  skills: { list: 'groups', item: { name: 'string!', items: 'array!' } },
};

function check(type, value) {
  switch (type) {
    case 'string': return typeof value === 'string' && value.trim() !== '';
    case 'number': return typeof value === 'number' && Number.isFinite(value);
    case 'bool': return typeof value === 'boolean';
    case 'array': return Array.isArray(value);
    case 'url': return typeof value === 'string' && /^(https?:\/\/|mailto:|tel:|[\w./-])/i.test(value.trim());
    case 'ym': return typeof value === 'string' && parse(value) !== null;
    default: return true;
  }
}

function cleanItem(name, index, item, spec) {
  if (item === null || typeof item !== 'object' || Array.isArray(item)) {
    console.warn(`[config:${name}] entry #${index + 1} is not an object and was skipped.`);
    return null;
  }
  const out = { ...item };
  for (const [field, code] of Object.entries(spec)) {
    const required = code.endsWith('!');
    const type = required ? code.slice(0, -1) : code;
    const value = item[field];
    const present = value !== undefined && value !== null; // null is allowed for optional fields (e.g. "expires": null)
    if (!present) {
      if (required) {
        console.warn(`[config:${name}] entry #${index + 1} ("${item.name || item.title || item.id || '?'}") is missing required field "${field}" and was skipped.`);
        return null;
      }
      continue;
    }
    if (!check(type, value)) {
      if (required) {
        console.warn(`[config:${name}] entry #${index + 1} has an invalid "${field}" (${JSON.stringify(value)}) and was skipped.`);
        return null;
      }
      console.warn(`[config:${name}] entry #${index + 1} has an invalid "${field}" (${JSON.stringify(value)}); the field was ignored.`);
      delete out[field];
    }
  }
  return out;
}

/** Validates a loaded config file and returns a cleaned copy. Unknown files pass through unchanged. */
export function validate(name, data) {
  const schema = SCHEMAS[name];
  if (!schema) return data;
  if (data === null || typeof data !== 'object') {
    throw new Error(`"${name}.json" must contain a JSON object.`);
  }
  const list = data[schema.list];
  if (list === undefined) return { ...data, [schema.list]: [] };
  if (!Array.isArray(list)) throw new Error(`"${name}.json": "${schema.list}" must be a list ([ ... ]).`);
  const cleaned = list.map((item, i) => cleanItem(name, i, item, schema.item)).filter(Boolean);
  return { ...data, [schema.list]: cleaned };
}
