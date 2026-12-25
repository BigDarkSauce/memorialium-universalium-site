/**
 * The arrangement of the Memorialium (pure, `mu-library/1`): which memento stands in which niche, what each is called,
 * and what the owner has named the tiers and aisles. Every operation returns a new arrangement and never changes the one
 * it is given; a fault is thrown as a RangeError with a plain message.
 *
 *   FORMAT · KINDS · defaultArrangement() · validate(x) -> [faults] · at(arr, tier, aisle) · byId(arr, id)
 *   place(arr, id, tier, aisle)   move into a niche; if it is taken, the two swap places
 *   rename(arr, id, name) · nameTier(arr, tier, name) · nameAisle(arr, aisle, name)
 *   add(arr, { name, kind, tier?, aisle?, href? }) -> { arrangement, id }   (into the given niche, or the first free one)
 *   remove(arr, id) · search(arr, query) -> [ids] · freeNiches(arr) · exportJSON(arr) · importJSON(text) -> arrangement
 *
 * A memento: { id, name, kind: 'book'|'article'|'topic', niche: { tier, aisle }, course: string|null, href: string|null,
 *   emblem: { kind: 'braid', ... } | { kind: 'empty' } }  (an empty jar "to be studied" until a course is compiled for it)
 */
import { TIERS, AISLES } from './theatre.js';

export const FORMAT = 'mu-library/1';
export const KINDS = Object.freeze(['book', 'article', 'topic']);
export const MAX_NAME = 80;
const EMBLEM_KINDS = ['braid', 'empty'];

// Giulio Camillo's theatre: seven grades rising (Yates, The Art of Memory, ch. 6), seven planets as its columns.
export const CAMILLO_TIERS = Object.freeze(['The Planets', 'The Banquet', 'The Cave', 'The Gorgon Sisters', 'Pasiphae and the Bull', 'The Sandals of Mercury', 'Prometheus']);
export const CAMILLO_AISLES = Object.freeze(['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn']);

/** The emblem of Gödel, Escher, Bach: a gold strange loop braided from three strands, over sand (js/core/library/emblem.js). */
export const GEB_EMBLEM = Object.freeze({ kind: 'braid', knot: 'trefoil', strands: Object.freeze(['gold', 'brass', 'gold']), ground: 'sand', glow: '#ffd36b', from: Object.freeze(['loops', 'canons']) });
const EMPTY = Object.freeze({ kind: 'empty' });

export function defaultArrangement() {
  return {
    format: FORMAT,
    tiers: [...CAMILLO_TIERS],
    aisles: [...CAMILLO_AISLES],
    mementos: [
      { id: 'geb', name: 'Gödel, Escher, Bach', kind: 'book', niche: { tier: 0, aisle: 3 }, course: 'geb', href: null, emblem: GEB_EMBLEM },
      { id: 'm2', name: 'A book to be studied', kind: 'book', niche: { tier: 1, aisle: 2 }, course: null, href: null, emblem: EMPTY },
      { id: 'm3', name: 'An article to be studied', kind: 'article', niche: { tier: 1, aisle: 4 }, course: null, href: null, emblem: EMPTY },
      { id: 'm4', name: 'A topic to be studied', kind: 'topic', niche: { tier: 2, aisle: 3 }, course: null, href: null, emblem: EMPTY },
    ],
  };
}

const inRange = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
const isName = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= MAX_NAME;

export function validate(x) {
  const f = [];
  if (!x || typeof x !== 'object') return ['not an arrangement'];
  if (x.format !== FORMAT) f.push(`format is not ${FORMAT}`);
  if (!Array.isArray(x.tiers) || x.tiers.length !== TIERS || !x.tiers.every(isName)) f.push(`tiers: ${TIERS} names`);
  if (!Array.isArray(x.aisles) || x.aisles.length !== AISLES || !x.aisles.every(isName)) f.push(`aisles: ${AISLES} names`);
  if (!Array.isArray(x.mementos)) return [...f, 'mementos: a list'];
  const ids = new Set(); const places = new Set();
  for (const m of x.mementos) {
    const who = typeof m?.id === 'string' ? m.id : '?';
    if (typeof m?.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(m.id)) f.push(`${who}: an id of lower-case letters, digits and dashes`);
    else if (ids.has(m.id)) f.push(`${who}: the id is used twice`);
    ids.add(m?.id);
    if (!isName(m?.name)) f.push(`${who}: a name of 1 to ${MAX_NAME} characters`);
    if (!KINDS.includes(m?.kind)) f.push(`${who}: kind is one of ${KINDS.join(', ')}`);
    if (!inRange(m?.niche?.tier, TIERS) || !inRange(m?.niche?.aisle, AISLES)) f.push(`${who}: no such niche`);
    else { const k = `${m.niche.tier}:${m.niche.aisle}`; if (places.has(k)) f.push(`${who}: its niche is taken twice`); places.add(k); }
    if (m?.course !== null && typeof m?.course !== 'string') f.push(`${who}: course is a name or null`);
    if (m?.href !== null && !(typeof m?.href === 'string' && /^(\.\/|https:\/\/)[^\s"'<>]*$/.test(m.href))) f.push(`${who}: href is a ./ or https:// address, or null`);
    if (!EMBLEM_KINDS.includes(m?.emblem?.kind)) f.push(`${who}: emblem kind is one of ${EMBLEM_KINDS.join(', ')}`);
  }
  return f;
}

function checked(arr) {
  const f = validate(arr);
  if (f.length) throw new RangeError(f.join('; '));
  return arr;
}

const copy = (arr) => ({ ...arr, tiers: [...arr.tiers], aisles: [...arr.aisles], mementos: arr.mementos.map((m) => ({ ...m, niche: { ...m.niche } })) });

export const at = (arr, tier, aisle) => arr.mementos.find((m) => m.niche.tier === tier && m.niche.aisle === aisle) ?? null;
export const byId = (arr, id) => arr.mementos.find((m) => m.id === id) ?? null;

function need(arr, id) {
  const m = byId(arr, id);
  if (!m) throw new RangeError(`no memento "${id}"`);
  return m;
}

export function place(arr, id, tier, aisle) {
  const m = need(arr, id);
  if (!inRange(tier, TIERS) || !inRange(aisle, AISLES)) throw new RangeError(`no niche at tier ${tier}, aisle ${aisle}`);
  const other = at(arr, tier, aisle);
  const from = { ...m.niche };
  return checked({
    ...copy(arr),
    mementos: arr.mementos.map((x) => {
      if (x.id === m.id) return { ...x, niche: { tier, aisle } };
      if (other && x.id === other.id) return { ...x, niche: from };
      return { ...x, niche: { ...x.niche } };
    }),
  });
}

const clean = (name) => String(name ?? '').replace(/\s+/g, ' ').trim();

export function rename(arr, id, name) {
  need(arr, id); const n = clean(name);
  if (!isName(n)) throw new RangeError(`a name has 1 to ${MAX_NAME} characters`);
  return checked({ ...copy(arr), mementos: arr.mementos.map((x) => (x.id === id ? { ...x, niche: { ...x.niche }, name: n } : { ...x, niche: { ...x.niche } })) });
}

export function nameTier(arr, tier, name) {
  const n = clean(name);
  if (!inRange(tier, TIERS)) throw new RangeError(`no tier ${tier}`);
  if (!isName(n)) throw new RangeError(`a name has 1 to ${MAX_NAME} characters`);
  const out = copy(arr); out.tiers[tier] = n; return checked(out);
}

export function nameAisle(arr, aisle, name) {
  const n = clean(name);
  if (!inRange(aisle, AISLES)) throw new RangeError(`no aisle ${aisle}`);
  if (!isName(n)) throw new RangeError(`a name has 1 to ${MAX_NAME} characters`);
  const out = copy(arr); out.aisles[aisle] = n; return checked(out);
}

/** Free niches, nearest the stage first (lowest tier, then from the centre aisle outwards). */
export function freeNiches(arr) {
  const out = [];
  for (let t = 0; t < TIERS; t += 1) {
    const order = Array.from({ length: AISLES }, (_, a) => a).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3) || a - b);
    for (const a of order) if (!at(arr, t, a)) out.push({ tier: t, aisle: a });
  }
  return out;
}

function nextId(arr) {
  let k = arr.mementos.length + 1;
  while (byId(arr, `m${k}`)) k += 1;
  return `m${k}`;
}

export function add(arr, { name, kind = 'book', tier, aisle, href = null } = {}) {
  const n = clean(name);
  if (!isName(n)) throw new RangeError(`a name has 1 to ${MAX_NAME} characters`);
  if (!KINDS.includes(kind)) throw new RangeError(`kind is one of ${KINDS.join(', ')}`);
  let spot = tier === undefined ? freeNiches(arr)[0] : { tier, aisle };
  if (!spot) throw new RangeError('every niche is taken');
  if (at(arr, spot.tier, spot.aisle)) throw new RangeError('that niche is taken');
  const id = nextId(arr);
  const m = { id, name: n, kind, niche: { tier: spot.tier, aisle: spot.aisle }, course: null, href: href || null, emblem: EMPTY };
  return { arrangement: checked({ ...copy(arr), mementos: [...copy(arr).mementos, m] }), id };
}

export function remove(arr, id) {
  need(arr, id);
  const out = copy(arr); out.mementos = out.mementos.filter((m) => m.id !== id); return checked(out);
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Mementos whose name, kind, tier or aisle holds every word of the query (accents and case ignored). */
export function search(arr, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return arr.mementos.filter((m) => {
    const hay = fold(`${m.name} ${m.kind} ${arr.tiers[m.niche.tier]} ${arr.aisles[m.niche.aisle]}`);
    return words.every((w) => hay.includes(w));
  }).map((m) => m.id);
}

export const exportJSON = (arr) => `${JSON.stringify(checked(arr), null, 2)}\n`;

export function importJSON(text) {
  let x;
  try { x = JSON.parse(text); } catch { throw new RangeError('the file is not JSON'); }
  const f = validate(x);
  if (f.length) throw new RangeError(`the file is not a ${FORMAT} arrangement: ${f.slice(0, 3).join('; ')}`);
  return copy(x);
}
