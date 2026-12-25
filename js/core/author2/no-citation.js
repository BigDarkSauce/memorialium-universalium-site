// One guard for every place a model's words enter a lesson (review 8): models never write links, DOIs, ISBNs
// or citations, so any string that looks like one is refused. Pure.
//
//   CITATION                 the pattern
//   isCited(text)            -> true when a string carries a link or a citation
//   citedPaths(value)        -> the paths of every such string inside a spec (objects and arrays walked)

export const CITATION = new RegExp([
  String.raw`https?:\/\/`, String.raw`\bwww\.`, String.raw`\bdoi\b`, String.raw`\b10\.\d{4,9}\/`,
  String.raw`\bISBN\b`, String.raw`\b[a-z0-9-]+\.(?:com|org|net|edu|gov|io|ru|uk|de)\b(?:\/|\s|$)`,
  // (Author, 2019), (Author et al., 2019), (Author and Other 2019), Author et al. (2019); a date such as
  // "(April 1920)" is not one, so a month name never opens it.
  String.raw`\((?!(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\p{L}*\.? \d)\p{Lu}[\p{L}'-]+(?: et al\.)?(?:,| and \p{Lu}[\p{L}'-]+,?)? ?\d{4}[a-z]?\)`,
  String.raw`\bet al\.`,
  // [1], [12, 14], [3-5]
  String.raw`\[\d{1,3}(?:\s*[,-–]\s*\d{1,3})*\]`,
].join('|'), 'iu');

export const isCited = (text) => typeof text === 'string' && CITATION.test(text);

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const LINKLIKE = /https?:\/\/|\bwww\.|\bdoi\b|\b10\.\d{4,9}\//iu;
const squash = (s) => String(s ?? '').replace(/\s+/gu, ' ').toLowerCase();

/**
 * Whether a string carries a citation a model invented: every citation-like fragment in it must stand in
 * `allowedText` (the unit's own words, e.g. a deck naming "What Is To Be Done? (Lenin, 1902)"); a link never may.
 */
function invented(text, allowedText) {
  if (!isCited(text)) return false;
  if (typeof allowedText !== 'string' || LINKLIKE.test(text)) return true;
  const hay = squash(allowedText);
  const global = new RegExp(CITATION.source, 'giu');
  return [...String(text).matchAll(global)].some((m) => !hay.includes(squash(m[0])));
}

/** @param {unknown} value @param {{ allowedText?: string }} [opts] */
export function citedPaths(value, opts = {}, path = '', out = []) {
  if (typeof opts === 'string') return citedPaths(value, {}, opts, path === '' ? [] : path);
  if (typeof value === 'string') { if (invented(value, opts.allowedText)) out.push(path); }
  else if (Array.isArray(value)) value.forEach((v, i) => citedPaths(v, opts, `${path}[${i}]`, out));
  else if (isObj(value)) for (const [k, v] of Object.entries(value)) citedPaths(v, opts, path ? `${path}.${k}` : k, out);
  return out;
}
