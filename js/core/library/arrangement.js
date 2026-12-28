/**
 * The arrangement of the Memorialium (pure, `mu-library/2`): which wings stand round the rotunda, which memento stands in
 * which niche of which wing, what each is called, and what the owner has named each wing's tiers and aisles. Every
 * operation returns a new arrangement and never changes the one it is given; a fault is thrown as a RangeError with a
 * plain message. An arrangement of the first format (`mu-library/1`, one theatre) migrates to a ring of one wing.
 *
 *   FORMAT · KINDS · defaultArrangement() · validate(x) -> [faults] · migrate(x) (v1 or v2 -> v2) · wingById(arr, id)
 *   at(arr, wing, tier, aisle) · byId(arr, id) · place(arr, id, tier, aisle, wing?)  (a taken niche swaps, across wings too)
 *   moveToWing(arr, id, wing) (into that wing's nearest free niche) · rename(arr, id, name)
 *   nameTier(arr, wing, tier, name) · nameAisle(arr, wing, aisle, name) · renameWing(arr, wing, name)
 *   addWing(arr, { name? }) -> { arrangement, id } · removeWing(arr, wing) (only an empty wing, never the last)
 *   removalOf(arr, wing) -> { count, last, targets: [{ id, free, fits }] }  (what taking a wing down would ask)
 *   removeWingInto(arr, wing, into?) (an empty wing comes down; a full one first moves every memento into `into`)
 *   add(arr, { name, kind, wing?, tier?, aisle?, href? }) -> { arrangement, id } · remove(arr, id)
 *   search(arr, query) -> [ids] · hitsByWing(arr, ids) -> { wing: count } · countByWing(arr) · freeNiches(arr, wing)
 *   exportJSON(arr) · importJSON(text) -> arrangement (either format)
 *
 * A wing: { id, name, style (js/core/library/wings.js), tiers: 7 names, aisles: 7 names }.
 * A memento: { id, name, kind: 'book'|'article'|'topic', wing, niche: { tier, aisle }, course (a registered book's id, or null),
 *   href, emblem, of? (the memento it is a part of) }. The project's own books come from js/core/library/shelf.js;
 *   `offered` (optional) lists the ones this arrangement has already been given.
 */
import { TIERS, AISLES } from './theatre.js';
import { EMBLEM_KINDS as SMALL } from './emblems.js';
import { MAX_WINGS, GRADES, STYLE_IDS, styleOf, nextStyle } from './wings.js';

export const FORMAT = 'mu-library/2';
export const FORMAT_V1 = 'mu-library/1';
export const KINDS = Object.freeze(['book', 'article', 'topic']);
export const MAX_NAME = 80;
const EMBLEM_KINDS = ['braid', ...SMALL, 'empty'];

export const CAMILLO_TIERS = GRADES;
export const CAMILLO_AISLES = Object.freeze(['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn']);

export const GEB_EMBLEM = Object.freeze({ kind: 'braid', knot: 'trefoil', strands: Object.freeze(['gold', 'brass', 'gold']), ground: 'sand', glow: '#ffd36b', palace: 'Stairs wound into a braid', from: Object.freeze(['loops', 'canons']) });
const EMPTY = Object.freeze({ kind: 'empty' });

const wingOf = (id, style, name) => { const s = styleOf(style); return { id, name: name ?? s.title, style, tiers: [...GRADES], aisles: [...s.aisles] }; };

export function defaultArrangement() {
  return {
    format: FORMAT,
    wings: [wingOf('w1', 'sol')],
    mementos: [
      { id: 'geb', name: 'Gödel, Escher, Bach', kind: 'book', wing: 'w1', niche: { tier: 0, aisle: 3 }, course: 'geb', href: null, emblem: GEB_EMBLEM },
      { id: 'm2', name: 'A book to be studied', kind: 'book', wing: 'w1', niche: { tier: 1, aisle: 2 }, course: null, href: null, emblem: EMPTY },
      { id: 'm3', name: 'An article to be studied', kind: 'article', wing: 'w1', niche: { tier: 1, aisle: 4 }, course: null, href: null, emblem: EMPTY },
      { id: 'm4', name: 'A topic to be studied', kind: 'topic', wing: 'w1', niche: { tier: 2, aisle: 3 }, course: null, href: null, emblem: EMPTY },
    ],
  };
}

const inRange = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
const isName = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= MAX_NAME;
const names = (x, n) => Array.isArray(x) && x.length === n && x.every(isName);

function mementoFaults(m, f, ids) {
  const who = typeof m?.id === 'string' ? m.id : '?';
  if (typeof m?.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(m.id)) f.push(`${who}: an id of lower-case letters, digits and dashes`);
  else if (ids.has(m.id)) f.push(`${who}: the id is used twice`);
  ids.add(m?.id);
  if (!isName(m?.name)) f.push(`${who}: a name of 1 to ${MAX_NAME} characters`);
  if (!KINDS.includes(m?.kind)) f.push(`${who}: kind is one of ${KINDS.join(', ')}`);
  if (!inRange(m?.niche?.tier, TIERS) || !inRange(m?.niche?.aisle, AISLES)) f.push(`${who}: no such niche`);
  if (m?.course !== null && typeof m?.course !== 'string') f.push(`${who}: course is a name or null`);
  if (m?.href !== null && !(typeof m?.href === 'string' && /^(\.\/|https:\/\/)[^\s"'<>]*$/.test(m.href))) f.push(`${who}: href is a ./ or https:// address, or null`);
  if (m?.of !== undefined && m?.of !== null && !(typeof m.of === 'string' && /^[a-z0-9-]{1,40}$/.test(m.of) && m.of !== m.id)) f.push(`${who}: of is another memento's id, or null`);
  if (!EMBLEM_KINDS.includes(m?.emblem?.kind)) f.push(`${who}: emblem kind is one of ${EMBLEM_KINDS.join(', ')}`);
  return who;
}

export function validate(x) {
  const f = [];
  if (!x || typeof x !== 'object') return ['not an arrangement'];
  if (x.format !== FORMAT) f.push(`format is not ${FORMAT}`);
  if (!Array.isArray(x.wings) || x.wings.length < 1 || x.wings.length > MAX_WINGS) return [...f, `wings: 1 to ${MAX_WINGS}`];
  const wids = new Set(); const styles = new Set();
  for (const w of x.wings) {
    const who = typeof w?.id === 'string' ? w.id : '?';
    if (typeof w?.id !== 'string' || !/^w[0-9]{1,3}$/.test(w.id)) f.push(`${who}: a wing id like w1`);
    else if (wids.has(w.id)) f.push(`${who}: the wing id is used twice`);
    wids.add(w?.id);
    if (!isName(w?.name)) f.push(`${who}: a wing name of 1 to ${MAX_NAME} characters`);
    if (!STYLE_IDS.includes(w?.style)) f.push(`${who}: style is one of ${STYLE_IDS.join(', ')}`);
    else if (styles.has(w.style)) f.push(`${who}: two wings in the style ${w.style}`);
    styles.add(w?.style);
    if (!names(w?.tiers, TIERS)) f.push(`${who}: tiers: ${TIERS} names`);
    if (!names(w?.aisles, AISLES)) f.push(`${who}: aisles: ${AISLES} names`);
  }
  if (x.offered !== undefined && !(Array.isArray(x.offered) && x.offered.every((id) => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id)))) f.push('offered: a list of ids');
  if (!Array.isArray(x.mementos)) return [...f, 'mementos: a list'];
  const ids = new Set(); const places = new Set();
  for (const m of x.mementos) {
    const who = mementoFaults(m, f, ids);
    if (!wids.has(m?.wing)) f.push(`${who}: no wing "${m?.wing}"`);
    else if (inRange(m?.niche?.tier, TIERS) && inRange(m?.niche?.aisle, AISLES)) {
      const k = `${m.wing}:${m.niche.tier}:${m.niche.aisle}`; if (places.has(k)) f.push(`${who}: its niche is taken twice`); places.add(k);
    }
  }
  return f;
}

/** The faults of a first-format arrangement (one theatre, no wings). */
export function validateV1(x) {
  const f = [];
  if (!x || typeof x !== 'object') return ['not an arrangement'];
  if (x.format !== FORMAT_V1) f.push(`format is not ${FORMAT_V1}`);
  if (!names(x.tiers, TIERS)) f.push(`tiers: ${TIERS} names`);
  if (!names(x.aisles, AISLES)) f.push(`aisles: ${AISLES} names`);
  if (!Array.isArray(x.mementos)) return [...f, 'mementos: a list'];
  const ids = new Set(); const places = new Set();
  for (const m of x.mementos) {
    const who = mementoFaults(m, f, ids);
    if (inRange(m?.niche?.tier, TIERS) && inRange(m?.niche?.aisle, AISLES)) { const k = `${m.niche.tier}:${m.niche.aisle}`; if (places.has(k)) f.push(`${who}: its niche is taken twice`); places.add(k); }
  }
  return f;
}

export const copy = (arr) => ({
  ...arr,
  wings: arr.wings.map((w) => ({ ...w, tiers: [...w.tiers], aisles: [...w.aisles] })),
  mementos: arr.mementos.map((m) => ({ ...m, niche: { ...m.niche } })),
});

/** Either format in, the second out: a single theatre becomes wing w1 (the Gilded Wing) with all its mementos and names. */
export function migrate(x) {
  if (x?.format === FORMAT) {
    const f = validate(x); if (f.length) throw new RangeError(f.slice(0, 3).join('; '));
    return copy(x);
  }
  const f = validateV1(x);
  if (f.length) throw new RangeError(f.slice(0, 3).join('; '));
  return checked({
    format: FORMAT,
    wings: [{ id: 'w1', name: styleOf('sol').title, style: 'sol', tiers: [...x.tiers], aisles: [...x.aisles] }],
    mementos: x.mementos.map((m) => ({ ...m, wing: 'w1', niche: { ...m.niche } })),
  });
}

export function checked(arr) {
  const f = validate(arr);
  if (f.length) throw new RangeError(f.join('; '));
  return arr;
}

export const wingById = (arr, id) => arr.wings.find((w) => w.id === id) ?? null;
export const at = (arr, wing, tier, aisle) => arr.mementos.find((m) => m.wing === wing && m.niche.tier === tier && m.niche.aisle === aisle) ?? null;
export const byId = (arr, id) => arr.mementos.find((m) => m.id === id) ?? null;

function need(arr, id) { const m = byId(arr, id); if (!m) throw new RangeError(`no memento "${id}"`); return m; }
function needWing(arr, id) { const w = wingById(arr, id); if (!w) throw new RangeError(`no wing "${id}"`); return w; }

export function place(arr, id, tier, aisle, wing) {
  const m = need(arr, id); const w = wing ?? m.wing; needWing(arr, w);
  if (!inRange(tier, TIERS) || !inRange(aisle, AISLES)) throw new RangeError(`no niche at tier ${tier}, aisle ${aisle}`);
  const other = at(arr, w, tier, aisle);
  const from = { wing: m.wing, niche: { ...m.niche } };
  const out = copy(arr);
  out.mementos = out.mementos.map((x) => {
    if (x.id === m.id) return { ...x, wing: w, niche: { tier, aisle } };
    if (other && x.id === other.id) return { ...x, wing: from.wing, niche: from.niche };
    return x;
  });
  return checked(out);
}

/** Free niches of a wing, nearest the stage first (lowest tier, then from the centre aisle outwards). */
export function freeNiches(arr, wing) {
  const out = [];
  const order = Array.from({ length: AISLES }, (_, a) => a).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3) || a - b);
  for (let t = 0; t < TIERS; t += 1) for (const a of order) if (!at(arr, wing, t, a)) out.push({ tier: t, aisle: a });
  return out;
}

export function moveToWing(arr, id, wing) {
  const m = need(arr, id); const w = needWing(arr, wing);
  if (m.wing === wing) return copy(arr);
  const spot = freeNiches(arr, wing)[0];
  if (!spot) throw new RangeError(`every niche of ${w.name} is taken`);
  return place(arr, id, spot.tier, spot.aisle, wing);
}

const clean = (name) => String(name ?? '').replace(/\s+/g, ' ').trim();
function cleanName(name) { const n = clean(name); if (!isName(n)) throw new RangeError(`a name has 1 to ${MAX_NAME} characters`); return n; }

export function rename(arr, id, name) {
  need(arr, id); const n = cleanName(name);
  const out = copy(arr); out.mementos = out.mementos.map((x) => (x.id === id ? { ...x, name: n } : x)); return checked(out);
}

function withWing(arr, wing, change) {
  needWing(arr, wing); const out = copy(arr);
  out.wings = out.wings.map((w) => (w.id === wing ? change(w) : w)); return checked(out);
}

export function nameTier(arr, wing, tier, name) {
  if (!inRange(tier, TIERS)) throw new RangeError(`no tier ${tier}`);
  const n = cleanName(name); return withWing(arr, wing, (w) => { const t = [...w.tiers]; t[tier] = n; return { ...w, tiers: t }; });
}

export function nameAisle(arr, wing, aisle, name) {
  if (!inRange(aisle, AISLES)) throw new RangeError(`no aisle ${aisle}`);
  const n = cleanName(name); return withWing(arr, wing, (w) => { const a = [...w.aisles]; a[aisle] = n; return { ...w, aisles: a }; });
}

export function renameWing(arr, wing, name) { const n = cleanName(name); return withWing(arr, wing, (w) => ({ ...w, name: n })); }

function nextWingId(arr) { let k = 1; while (wingById(arr, `w${k}`)) k += 1; return `w${k}`; }

/** A new wing takes the next free style (its stone, metal, lamps, table and aisle names); at eight the ring is full. */
export function addWing(arr, { name } = {}) {
  if (arr.wings.length >= MAX_WINGS) throw new RangeError(`the ring is full: ${MAX_WINGS} wings stand round the rotunda`);
  const s = nextStyle(arr.wings.map((w) => w.style));
  const id = nextWingId(arr);
  const out = copy(arr); out.wings.push(wingOf(id, s.id, name === undefined ? undefined : cleanName(name)));
  return { arrangement: checked(out), id };
}

export function removeWing(arr, wing) {
  const w = needWing(arr, wing);
  if (arr.wings.length === 1) throw new RangeError('the last wing cannot be taken down');
  const n = arr.mementos.filter((m) => m.wing === wing).length;
  if (n) throw new RangeError(`${w.name} still holds ${n} memento${n === 1 ? '' : 's'}: move them first`);
  const out = copy(arr); out.wings = out.wings.filter((x) => x.id !== wing); return checked(out);
}

/** What taking a wing down would ask: how many mementos it holds, whether it is the last, and which wings could take them. */
export function removalOf(arr, wing) {
  needWing(arr, wing);
  const count = arr.mementos.filter((m) => m.wing === wing).length;
  const targets = arr.wings.filter((w) => w.id !== wing).map((w) => { const free = freeNiches(arr, w.id).length; return { id: w.id, free, fits: free >= count }; });
  return { count, last: arr.wings.length === 1, targets };
}

/**
 * Take a wing down. An empty wing simply comes down; a wing that holds mementos first moves every one of them into the
 * wing `into`: a memento keeps its tier and aisle where that niche is free there, the rest take that wing's nearest free
 * niches in their own order. No memento is ever deleted: without a target, or without room for all, it is refused.
 */
export function removeWingInto(arr, wing, into) {
  const w = needWing(arr, wing);
  if (arr.wings.length === 1) throw new RangeError('the last wing cannot be taken down');
  const own = arr.mementos.filter((m) => m.wing === wing);
  if (!own.length) return removeWing(arr, wing);
  if (into === undefined || into === null) throw new RangeError(`${w.name} holds ${own.length} memento${own.length === 1 ? '' : 's'}: choose a wing to move them into`);
  if (into === wing) throw new RangeError('choose another wing to move the mementos into');
  const t = needWing(arr, into);
  const free = freeNiches(arr, into);
  if (free.length < own.length) throw new RangeError(`${t.name} has only ${free.length} free niche${free.length === 1 ? '' : 's'} for the ${own.length} memento${own.length === 1 ? '' : 's'} of ${w.name}: choose another wing, or make room first`);
  const taken = new Set(arr.mementos.filter((m) => m.wing === into).map((m) => `${m.niche.tier}:${m.niche.aisle}`));
  const spot = new Map();
  for (const m of own) { const k = `${m.niche.tier}:${m.niche.aisle}`; if (!taken.has(k)) { taken.add(k); spot.set(m.id, { ...m.niche }); } }
  const rest = free.filter((n) => !taken.has(`${n.tier}:${n.aisle}`));
  for (const m of own) if (!spot.has(m.id)) { const n = rest.shift(); spot.set(m.id, { tier: n.tier, aisle: n.aisle }); }
  const out = copy(arr);
  out.mementos = out.mementos.map((m) => (spot.has(m.id) ? { ...m, wing: into, niche: spot.get(m.id) } : m));
  out.wings = out.wings.filter((x) => x.id !== wing);
  return checked(out);
}

function nextId(arr) { let k = arr.mementos.length + 1; while (byId(arr, `m${k}`)) k += 1; return `m${k}`; }

export function add(arr, { name, kind = 'book', wing, tier, aisle, href = null } = {}) {
  const n = cleanName(name);
  if (!KINDS.includes(kind)) throw new RangeError(`kind is one of ${KINDS.join(', ')}`);
  let w = wing; let spot;
  if (tier !== undefined && tier !== null) {
    w = w ?? arr.wings[0].id; needWing(arr, w); spot = { tier, aisle };
    if (at(arr, w, tier, aisle)) throw new RangeError('that niche is taken');
  } else {
    const order = w ? [w, ...arr.wings.map((x) => x.id).filter((x) => x !== w)] : arr.wings.map((x) => x.id);
    if (w) needWing(arr, w);
    for (const id of order) { const s = freeNiches(arr, id)[0]; if (s) { w = id; spot = s; break; } }
    if (!spot) throw new RangeError('every niche of every wing is taken: add a wing');
  }
  const id = nextId(arr);
  const out = copy(arr);
  out.mementos.push({ id, name: n, kind, wing: w, niche: { tier: spot.tier, aisle: spot.aisle }, course: null, href: href || null, emblem: EMPTY });
  return { arrangement: checked(out), id };
}

export function remove(arr, id) {
  need(arr, id); const out = copy(arr); out.mementos = out.mementos.filter((m) => m.id !== id); return checked(out);
}

const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Mementos in any wing whose name, kind, wing (name, numeral, planet), tier or aisle holds every word of the query. */
export function search(arr, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return arr.mementos.filter((m) => {
    const w = wingById(arr, m.wing); const s = styleOf(w.style);
    const hay = fold(`${m.name} ${m.kind} ${w.name} ${s.planet} ${w.tiers[m.niche.tier]} ${w.aisles[m.niche.aisle]}`);
    return words.every((x) => hay.includes(x));
  }).map((m) => m.id);
}

export function hitsByWing(arr, ids) {
  const out = Object.fromEntries(arr.wings.map((w) => [w.id, 0]));
  for (const id of ids) { const m = byId(arr, id); if (m) out[m.wing] += 1; }
  return out;
}

export const countByWing = (arr) => hitsByWing(arr, arr.mementos.map((m) => m.id));

export const exportJSON = (arr) => `${JSON.stringify(checked(arr), null, 2)}\n`;

export function importJSON(text) {
  let x;
  try { x = JSON.parse(text); } catch { throw new RangeError('the file is not JSON'); }
  try { return migrate(x); } catch (e) { throw new RangeError(`the file is not a ${FORMAT} (or ${FORMAT_V1}) arrangement: ${e.message}`); }
}
