// Date helpers for "YYYY" and "YYYY-MM" (and "YYYY-MM-DD") strings used in the JSON files.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function parse(value) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(String(value ?? '').trim());
  if (!m) return null;
  const month = m[2] ? Number(m[2]) : null;
  if (month !== null && (month < 1 || month > 12)) return null;
  return { year: Number(m[1]), month, day: m[3] ? Number(m[3]) : null };
}

/** "2024-07" -> "Jul 2024" (short) or "July 2024" (long). "2019" -> "2019". */
export function format(value, long = false) {
  const d = parse(value);
  if (!d) return '';
  if (!d.month) return String(d.year);
  const name = MONTHS[d.month - 1];
  return `${long ? name : name.slice(0, 3)} ${d.year}`;
}

/** Sortable number; unknown dates sort as 0. */
export function sortKey(value) {
  const d = parse(value);
  return d ? d.year * 12 + (d.month ? d.month - 1 : 0) : 0;
}

export function nowKey() {
  const n = new Date();
  return n.getFullYear() * 12 + n.getMonth();
}

/** Human duration between two YYYY-MM values (end null = now), e.g. "4 yrs 6 mos". */
export function duration(start, end) {
  const s = sortKey(start);
  if (!s) return '';
  const months = Math.max(0, (end ? sortKey(end) : nowKey()) - s) + 1; // inclusive of both months
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ') || '1 mo';
}

/** True if a YYYY-MM expiry month is before the current month. */
export function isPast(value) {
  const k = sortKey(value);
  return k > 0 && k < nowKey();
}

export function year(value) {
  const d = parse(value);
  return d ? d.year : null;
}
