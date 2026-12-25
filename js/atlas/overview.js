/**
 * What the atlas draws when it is too far away for every title to be read (plan 3.4, "four zooms"): each
 * island keeps a few key nodes, drawn large enough that their titles are at least 12 px on the screen, and
 * the others stand as plain plates in their own places. No title is ever drawn small. Pure.
 */
import { wrap } from './model.js';

/** The least size of any text on the screen, in pixels. */
export const TEXT_PX = 12;
/** The narrowest key card, in pixels: a word of seven letters at the key's size and its margins. */
const MIN_KEY_PX = 72;
/** A node that is not a key, far away: a mark this many pixels across on its node's place. */
export const MARK_PX = 8;
/** A key card on the screen, in pixels. */
const KEY = Object.freeze({ w: 184, font: 13, lead: 16, pad: 9, gap: 8, perIsland: 6, lines: 4 });
const ADVANCE = Object.freeze({ en: 0.56, ru: 0.66 });
const ISLE_PAD = 28;      // an island's frame stands this far outside its nodes (js/atlas/view.js)

/** The margin kept round the whole map when it is framed: small enough that the map takes most of the stage. */
export const wholePad = (port) => Math.max(12, Math.min(40, Math.round(Math.min(port.w, port.h) * 0.06)));

/** Places for a key on its island's middle line, from its node outward, each with its centre on the island. */
function sideways(card, box, gap, bounds) {
  // Its middle, then near its lower and upper edge (the centre still on the island), so that the keys of two
  // thin islands one above the other can stand clear of each other.
  const edge = Math.min(box.h / 2 - 1e-6, box.h * 0.45);
  const ys = [0, edge, -edge].map((d) => box.y + box.h / 2 + d - card.h / 2);
  // The centre stays on the island and, where a stage is given, the card stays inside it.
  const lo = Math.max(box.x + 1e-6 - card.w / 2, bounds ? bounds.x : -Infinity);
  const hi = Math.min(box.x + box.w - 1e-6 - card.w / 2, bounds ? bounds.x + bounds.w - card.w : Infinity);
  const at = (x, y) => ({ ...card, x: Math.min(Math.max(x, lo), hi), y });
  return [0, 1, -1, 2, -2, 3, -3].flatMap((k) => ys.map((y) => at(card.x + k * (card.w + gap), y)));
}

const overlap = (p, q, gap) => !(p.x + p.w + gap <= q.x || q.x + q.w + gap <= p.x || p.y + p.h + gap <= q.y || q.y + q.h + gap <= p.y);

/**
 * @param {{ nodes: object[], edges: object[], islands: object[], zoom: string }} scene js/atlas/model.js `sceneOf`
 * @param {number} scale pixels per map unit
 * @param {{ must?: string[], lang?: string }} [opts] `must`: nodes that are keys whatever stands near them (the one in focus)
 * @returns {{ keys: { id: string, x: number, y: number, w: number, h: number, font: number, lead: number, lines: string[], fits: boolean, pad: number }[], rest: string[] }}
 *   sizes in map units: a key is `KEY.w` pixels wide on the screen at this scale
 */
export function overviewOf(scene, scale, { must = [], lang = 'en', keyW = KEY.w, bounds = null } = {}) {
  if (!(scale > 0)) throw new RangeError('a scale above zero is needed');
  const unit = 1 / scale;
  const advance = ADVANCE[lang === 'ru' ? 'ru' : 'en'];
  // On a narrow stage a key is narrower, so that each island can still show one.
  const wide = Math.max(112, Math.min(KEY.w, keyW));
  const chars = Math.max(4, Math.floor((wide - 2 * KEY.pad) / (KEY.font * advance)));
  const degree = new Map();
  for (const e of scene.edges) for (const id of [e.from, e.to]) degree.set(id, (degree.get(id) ?? 0) + 1);
  const isleOf = new Map();
  for (const isle of scene.islands) for (const n of scene.nodes) if (n.x >= isle.box.x - 1 && n.x + n.w <= isle.box.x + isle.box.w + 1 && n.y >= isle.box.y - 1 && n.y + n.h <= isle.box.y + isle.box.h + 1 && !isleOf.has(n.id)) isleOf.set(n.id, isle);
  const cardOf = (n) => {
    const isle = isleOf.get(n.id);
    // On an island narrower than a key the key is narrower too, down to the least width, and takes more lines.
    const room = isle ? (isle.box.w + 2 * ISLE_PAD) * scale - 2 * KEY.gap : wide;
    const across = Math.max(MIN_KEY_PX, Math.min(wide, room));
    const fewer = Math.max(4, Math.floor((across - 2 * KEY.pad) / (KEY.font * advance)));
    // A word longer than a line widens its card: nothing is cut and nothing is drawn small.
    const longest = Math.max(...String(n.label).split(/\s+/u).map((word) => word.length));
    const mine = Math.max(Math.min(chars, fewer), longest);
    const tried = wrap(n.label, mine, KEY.lines);
    const h = (tried.lines.length * KEY.lead + 2 * KEY.pad) * unit;
    const w = (mine > fewer ? Math.ceil(mine * KEY.font * advance) + 2 * KEY.pad : across) * unit;
    const cx = n.x + n.w / 2; const cy = n.y + n.h / 2;
    // A key stands on its node, moved only as far as keeps it inside its island when the island is wide enough.
    const within = (lo, size, at, span) => (span >= size || !isle ? at - span / 2 : Math.min(Math.max(at - span / 2, lo), lo + size - span));
    return {
      id: n.id, x: isle ? within(isle.box.x, isle.box.w, cx, w) : cx - w / 2, y: isle ? within(isle.box.y, isle.box.h, cy, h) : cy - h / 2, w, h,
      font: KEY.font * unit, lead: KEY.lead * unit, pad: KEY.pad * unit, lines: tried.lines, fits: tried.fits,
    };
  };
  const first = new Set(must);
  const byWeight = [...scene.nodes].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0) || a.y - b.y || a.x - b.x || (a.id < b.id ? -1 : 1));
  // Every island is offered its weightiest node before any island takes a second: none is left without a key
  // because its neighbours filled the room first.
  const rank = new Map();
  const seenIn = new Map();
  for (const n of byWeight) { const isle = isleOf.get(n.id)?.id ?? ''; rank.set(n.id, seenIn.get(isle) ?? 0); seenIn.set(isle, (seenIn.get(isle) ?? 0) + 1); }
  const place = new Map(byWeight.map((n, i) => [n.id, i]));
  const order = [...byWeight].sort((a, b) => (first.has(b.id) ? 1 : 0) - (first.has(a.id) ? 1 : 0) || rank.get(a.id) - rank.get(b.id) || place.get(a.id) - place.get(b.id));
  const keys = [];
  // An island's name stands above its top left corner at one size on the screen: no key lies on it.
  const names = scene.islands.filter((isle) => !isle.plain).map((isle) => ({ x: isle.box.x - ISLE_PAD, y: isle.box.y - ISLE_PAD - 22 * unit, w: String(isle.title).length * 9.5 * unit, h: 22 * unit }));
  // Each island's frame, as drawn far away: its nodes and a margin, grown only where a key needs the room and
  // never so far that it meets another island's frame.
  const frames = new Map(scene.islands.map((isle) => [isle.id, { x: isle.box.x - ISLE_PAD, y: isle.box.y - ISLE_PAD, w: isle.box.w + 2 * ISLE_PAD, h: isle.box.h + 2 * ISLE_PAD }]));
  const markOf = (n) => { const s = MARK_PX * unit; return { id: n.id, x: n.x + n.w / 2 - s / 2, y: n.y + n.h / 2 - s / 2, w: s, h: s }; };
  const marks = scene.nodes.map(markOf);
  const perIsle = new Map();
  for (const n of order) {
    const isle = isleOf.get(n.id)?.id ?? '';
    const forced = first.has(n.id);
    if (!forced && (perIsle.get(isle) ?? 0) >= KEY.perIsland) continue;
    const made = cardOf(n);
    if (!made.fits && !forced) continue;
    const gap = KEY.gap * unit;
    const box = isleOf.get(n.id)?.box;
    const frame = frames.get(isle);
    // A key that would lie on another is moved a little up or down from its node, then along its island,
    // before it is given up. Every place tried is first moved into the island's frame, then into the stage.
    const upDown = [0, 0.6, -0.6, 1.2, -1.2].map((k) => ({ ...made, y: made.y + k * (made.h + gap) }));
    const tries = (box ? [...upDown, ...sideways(made, box, gap, bounds)] : upDown).map((c) => intoStage(frame ? into(c, frame) : c, bounds));
    // A place keeps its island's frame clear of every other frame; a free place also lies on no key or name.
    // A frame grown for a key keeps a margin of two pixels round it.
    const inFrame = tries.map((c) => ({ c, grown: frame ? grow(frame, c, 2 * unit) : null }))
      .filter(({ grown }) => !grown || grown === frame || ![...frames].some(([id, f]) => id !== isle && (overlap(f, grown, 0) || (overlap(f, grown, gap) && !overlap(f, frame, gap)))));
    // Keys keep a gap between them; an island's name only must not be covered (it stands on the frame's top).
    const clashes = (c) => keys.filter((k) => overlap(k, c, gap)).length + names.filter((k) => overlap(k, c, 0)).length;
    const valid = inFrame.filter(({ c }) => clashes(c) === 0);
    // Of the places that are free, the one that hides the fewest other nodes' marks; the first of those.
    const covered = (c) => marks.filter((m) => m.id !== n.id && overlap(m, c, 0)).length;
    const best = valid.reduce((a, b) => (a && covered(a.c) <= covered(b.c) ? a : b), null);
    // The node in focus is a key wherever its frame allows, on the place that lies on the fewest others; where
    // no place keeps the frames apart it stays a mark (its focus ring is drawn on the mark).
    const fallback = forced ? inFrame.reduce((a, b) => (a && clashes(a.c) <= clashes(b.c) ? a : b), null) : null;
    const chosen = best ?? fallback;
    if (!chosen) continue;
    keys.push(chosen.c);
    if (chosen.grown) frames.set(isle, chosen.grown);
    perIsle.set(isle, (perIsle.get(isle) ?? 0) + 1);
  }
  const chosen = new Set(keys.map((k) => k.id));
  const rest = scene.nodes.filter((n) => !chosen.has(n.id)).map((n) => n.id);
  return { keys, rest, marks: marks.filter((m) => !chosen.has(m.id)), frames };
}

/**
 * Move a card into a frame on each axis where it fits. Where it is wider, centre it on the frame; where it is
 * taller, stand it on the frame's top, so the frame grows downward, away from the island's name above it.
 */
function into(c, f) {
  const axis = (at, size, lo, span, over) => (size <= span ? Math.min(Math.max(at, lo), lo + span - size) : over);
  return { ...c, x: axis(c.x, c.w, f.x, f.w, f.x + (f.w - c.w) / 2), y: axis(c.y, c.h, f.y, f.h, f.y) };
}

/** A key near the edge of what is in view is moved in: none is cut by the stage. */
const intoStage = (c, b) => (b ? { ...c, x: Math.min(Math.max(c.x, b.x), Math.max(b.x, b.x + b.w - c.w)), y: Math.min(Math.max(c.y, b.y), Math.max(b.y, b.y + b.h - c.h)) } : c);

/** A frame grown to hold a card with a margin round it; the same frame when the card already lies inside. */
function grow(f, c, margin) {
  const x = Math.min(f.x, c.x - margin); const y = Math.min(f.y, c.y - margin);
  const right = Math.max(f.x + f.w, c.x + c.w + margin); const bottom = Math.max(f.y + f.h, c.y + c.h + margin);
  const inside = c.x >= f.x && c.y >= f.y && c.x + c.w <= f.x + f.w && c.y + c.h <= f.y + f.h;
  return inside ? f : { x, y, w: right - x, h: bottom - y };
}
