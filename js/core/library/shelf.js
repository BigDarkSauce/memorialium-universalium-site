/**
 * The library's own shelf (pure): one memento for every book the project has broken down, so that none is ever missing
 * from the Memorialium. A course built under a book (its foundations, or its author's papers) is a sub-memento: a smaller
 * jar that names its parent and stands on the ledge above it. The rule is tested: a book registered in
 * js/cinema/books/index.js without a line here, or with an emblem another book already has, fails tests/library-shelf.test.mjs.
 *
 *   SHELF -> [{ id (the book's id), of (its parent's id) | null, name, emblem, home: { tier, aisle } | null }]
 *   withShelf(arr) -> a new arrangement holding every book of the shelf that was not offered before
 *   shortName(memento) -> what its label says from afar: a part under its parent is "Foundations", unless the owner renamed it
 *   familyOf(arr, id) -> { parent, parts: [...] }   the mementos that belong with this one and still stand somewhere
 *
 * A book is offered once. If the owner takes its jar out it stays out: `arr.offered` remembers what has been offered.
 */
import { AISLES, TIERS } from './theatre.js';
import { GEB_EMBLEM, at, byId, checked, copy } from './arrangement.js';

const emblem = (kind, glow, ground, says, palace) => Object.freeze({ kind, glow, ground, says, palace });
const book = (id, of, name, home, e) => Object.freeze({ id, of, name, short: name.startsWith('Foundations of ') ? 'Foundations' : name, home: home && Object.freeze(home), emblem: e });

export const SHELF = Object.freeze([
  book('geb', null, 'Gödel, Escher, Bach', { tier: 0, aisle: 3 }, GEB_EMBLEM),
  book('gebf', 'geb', 'Foundations of Gödel, Escher, Bach', null,
    emblem('tree', '#a8d87a', 'earth', 'a tree of wood with leaves of gold: every branch forks in two, as every proof grows from its axioms', 'A tree that forks')),
  book('cmrb', null, 'Conscious Mind, Resonant Brain', { tier: 0, aisle: 5 },
    emblem('drum', '#ffb27a', 'sand', 'a small drum, its skin caught in the middle of one swing: resonance, the book\'s one idea', 'A drum whose skin moves')),
  book('cmrbf', 'cmrb', 'Foundations of Conscious Mind, Resonant Brain', null,
    emblem('flow', '#7fd0e6', 'sand', 'threads of water running down a bowl to one gold bead: a state that is carried to rest', 'A river of paths')),
  book('gw', 'cmrb', "Grossberg's works", null,
    emblem('bridge', '#d9b48a', 'stone', 'a rope bridge between two stone piers: a link that joins two places and is kept up by use', 'Rope bridges over a gorge')),
]);

/** Books an arrangement saved before the shelf existed had already been offered. */
const BEFORE = Object.freeze(['geb']);

/** The free niche nearest a wished one: the same aisle first, then upwards rather than down. */
function nearestFree(arr, wing, wish) {
  let best = null;
  for (let tier = 0; tier < TIERS; tier += 1) for (let aisle = 0; aisle < AISLES; aisle += 1) {
    if (at(arr, wing, tier, aisle)) continue;
    const up = tier - wish.tier;
    const cost = Math.abs(aisle - wish.aisle) * 2.2 + Math.abs(up) + (up < 0 ? 0.5 : 0) + aisle * 1e-3;
    if (!best || cost < best.cost) best = { tier, aisle, cost };
  }
  return best && { tier: best.tier, aisle: best.aisle };
}

export function withShelf(arr) {
  const out = copy(arr); const offered = new Set(arr.offered ?? BEFORE);
  for (const b of SHELF) {
    if (offered.has(b.id)) continue;
    if (out.mementos.some((m) => m.id === b.id || m.course === b.id)) { offered.add(b.id); continue; }
    const parent = b.of ? byId(out, b.of) : null;
    const wish = parent ? { tier: parent.niche.tier + 1, aisle: parent.niche.aisle } : b.home ?? { tier: 1, aisle: 3 };
    const first = parent?.wing ?? byId(out, 'geb')?.wing ?? out.wings[0].id;
    const wing = [first, ...out.wings.map((w) => w.id).filter((w) => w !== first)].find((w) => nearestFree(out, w, wish));
    if (!wing) continue; // every niche of every wing is taken: it is offered again when there is room
    out.mementos = [...out.mementos, { id: b.id, name: b.name, kind: 'book', of: b.of, wing, niche: nearestFree(out, wing, wish), course: b.id, href: null, emblem: b.emblem }];
    offered.add(b.id);
  }
  return checked({ ...out, offered: [...offered] });
}

export const shortName = (m) => SHELF.find((b) => b.id === m.id && b.name === m.name)?.short ?? m.name;

export function familyOf(arr, id) {
  const m = byId(arr, id);
  if (!m) return { parent: null, parts: [] };
  return { parent: m.of ? byId(arr, m.of) : null, parts: arr.mementos.filter((x) => x.of === id) };
}
