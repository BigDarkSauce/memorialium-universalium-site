// External records: the one shape every adapter returns (research note 07, A.5).
//   { id: 'ext:<hash>', kind, tier, title, url, authors, year, doi, excerpt, source, retrievedAt,
//     checks: { resolved, titleMatch, retracted } }  (+ qid and revision where the source has them)
// A record is built only from an adapter's response. Titles, authors, links and DOIs shown to a
// learner come from here and never from a model.

import { hash } from '../util/rng.js';

export const KINDS = Object.freeze(['journal', 'preprint', 'encyclopedia', 'discussion', 'video', 'code', 'archive', 'web']);

/** Trust tier per kind: 1 registered scholarly record ... 5 opinion and practice. */
export const TIER = Object.freeze({ journal: 1, preprint: 2, encyclopedia: 3, archive: 3, code: 4, discussion: 5, video: 5, web: 5 });

/** Kinds that may never count as support for a claim, whatever else agrees with them. */
export const NEVER_SUPPORT = Object.freeze(['discussion', 'video', 'web', 'code']);

const EXCERPT_CHARS = 600;
const TITLE_CHARS = 300;

/**
 * Stable id for a record from its canonical identity (a DOI, a QID, a URL).
 * @param {string} canonical
 * @returns {string} "ext:" and 16 hex digits
 */
export function extId(canonical) {
  if (typeof canonical !== 'string' || canonical === '') throw new TypeError('extId: a canonical identity is needed');
  const key = canonical.trim().toLowerCase();
  return `ext:${hash(key).toString(16).padStart(8, '0')}${hash(`#${key}`).toString(16).padStart(8, '0')}`;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Plain text from a field that may carry markup or entities (JATS abstracts, HTML titles). */
export function plain(value, max = EXCERPT_CHARS) {
  if (typeof value !== 'string') return '';
  const text = value
    .replace(/<[^>]{0,200}>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (whole, name) => {
      if (name[0] !== '#') return Object.hasOwn(ENTITIES, name.toLowerCase()) ? ENTITIES[name.toLowerCase()] : whole;
      const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isInteger(code) && code > 31 && code < 0x110000 ? String.fromCodePoint(code) : ' ';
    })
    .replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = cut.lastIndexOf(' ');
  return `${stop > max * 0.6 ? cut.slice(0, stop) : cut}…`;
}

/** A DOI in canonical form (lower case, no resolver prefix), or null. */
export function cleanDoi(value) {
  if (typeof value !== 'string') return null;
  const m = /10\.\d{4,9}\/[^\s"<>]+/i.exec(value);
  return m ? m[0].replace(/[.,;:)\]]+$/, '').toLowerCase() : null;
}

/** A four-digit year from a number, a date string or Crossref date-parts; null when there is none. */
export function yearOf(value) {
  if (Array.isArray(value)) return yearOf(Array.isArray(value[0]) ? value[0][0] : value[0]);
  if (typeof value === 'number') return Number.isInteger(value) && value > 0 && value < 3000 ? value : null;
  if (typeof value !== 'string') return null;
  const m = /(?<!\d)(\d{4})(?!\d)/.exec(value);
  return m ? Number(m[1]) : null;
}

const titleTokens = (text) => new Set(String(text ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean));

/**
 * Token-set Dice similarity of two titles after normalisation (NFKD, lower case, punctuation
 * removed). 0.9 and above is a match, 0.75 to 0.9 partial (note 07, verification checks).
 * @param {string} a
 * @param {string} b
 * @returns {number} 0..1, two decimals
 */
export function titleMatch(a, b) {
  const x = titleTokens(a);
  const y = titleTokens(b);
  if (x.size === 0 || y.size === 0) return 0;
  let shared = 0;
  for (const t of x) if (y.has(t)) shared += 1;
  return Math.round((200 * shared) / (x.size + y.size)) / 100;
}

/** A title reduced to the form used as a join key between sources. */
export const titleKey = (title) => [...titleTokens(title)].sort().join(' ');

const safeUrl = (value) => {
  if (typeof value !== 'string') return null;
  try { const u = new URL(value); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; }
};

/**
 * Build a normalised record. Returns null when the essentials (a title and a web address) are
 * missing, so a malformed item never becomes a card.
 * @param {object} fields
 * @param {string} fields.kind one of KINDS
 * @param {string} fields.source the adapter that fetched it
 * @param {string} fields.title
 * @param {string} fields.url
 * @param {string} [fields.identity] canonical identity for the id; defaults to the DOI, then the URL
 * @param {string[]} [fields.authors]
 * @param {unknown} [fields.year]
 * @param {string | null} [fields.doi]
 * @param {string} [fields.excerpt] verbatim text from the response
 * @param {boolean} [fields.resolved] the identifier was looked up and exists
 * @param {boolean} [fields.retracted]
 * @param {string} [fields.matchAgainst] text the title is compared with (the query, or a reference the document cites)
 * @param {string} [fields.qid] Wikidata id
 * @param {number | string} [fields.revision] pinned revision
 * @param {string} retrievedAt ISO time, passed in by the caller (core never reads the clock)
 * @returns {object | null}
 */
export function makeRecord(fields, retrievedAt) {
  const title = plain(fields.title, TITLE_CHARS);
  const url = safeUrl(fields.url);
  if (!KINDS.includes(fields.kind) || title === '' || !url) return null;
  const doi = cleanDoi(fields.doi ?? '') ;
  const record = {
    id: extId(fields.identity ?? doi ?? url), kind: fields.kind, tier: TIER[fields.kind], title, url,
    authors: (Array.isArray(fields.authors) ? fields.authors : []).map((a) => plain(a, 80)).filter(Boolean).slice(0, 8),
    year: yearOf(fields.year), doi, excerpt: plain(fields.excerpt ?? ''), source: fields.source, retrievedAt,
    checks: {
      resolved: fields.resolved === true,
      titleMatch: typeof fields.matchAgainst === 'string' && fields.matchAgainst.trim() !== '' ? titleMatch(title, fields.matchAgainst) : null,
      retracted: fields.retracted === true,
    },
  };
  if (typeof fields.qid === 'string' && /^Q\d+$/.test(fields.qid)) record.qid = fields.qid;
  if (fields.revision !== undefined && fields.revision !== null) record.revision = fields.revision;
  return record;
}
