// Loads and caches the JSON files in /config. Each file is fetched at most once per page view.

import { ROOT } from './dom.js';
import { validate } from './validate.js';

const cache = new Map();

export class ConfigError extends Error {
  constructor(file, reason) {
    super(`Could not load config/${file}.json — ${reason}`);
    this.file = file;
  }
}

/** Load config/<name>.json (validated). Rejects with ConfigError on network/parse problems. */
export function load(name) {
  if (!cache.has(name)) {
    const promise = (async () => {
      let response;
      try {
        response = await fetch(new URL(`config/${name}.json`, ROOT), { cache: 'no-cache' }); // revalidate so edits show up right after publishing
      } catch {
        throw new ConfigError(name, 'network error.');
      }
      if (!response.ok) throw new ConfigError(name, `HTTP ${response.status}.`);
      let data;
      try {
        data = await response.json();
      } catch (e) {
        throw new ConfigError(name, `invalid JSON (${e.message}). Check for a missing comma or quote.`);
      }
      try {
        return validate(name, data);
      } catch (e) {
        throw new ConfigError(name, e.message);
      }
    })();
    cache.set(name, promise);
  }
  return cache.get(name);
}

/** Load several files at once: loadAll('profile','skills') -> { profile, skills }. */
export async function loadAll(...names) {
  const results = await Promise.all(names.map(load));
  return Object.fromEntries(names.map((n, i) => [n, results[i]]));
}

/** Like load(), but returns `fallback` instead of throwing (for optional/secondary data). */
export async function loadOptional(name, fallback = {}) {
  try {
    return await load(name);
  } catch (e) {
    console.warn(e.message);
    return fallback;
  }
}
