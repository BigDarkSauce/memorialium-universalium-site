/**
 * What stands in a bookcase where no scroll lies: rows of bound books, a stack laid flat, a document
 * box, an hourglass, a small globe, an armillary sphere, a candle. A case of a small library is a
 * furnished case, not an empty grid; every free run of cradles is filled from the left with things
 * picked by a hash of the case, the row and the cradle, so the same library always looks the same.
 * Arranging hides them (hall.css), so the free cradles show where a scroll can be laid. Pure
 * planning (`dressPlan`) is separate from drawing (`dressEls`) so it can be tested without a DOM.
 */
import { h, s } from '../dom.js';
import { CASE } from '../model/hall.js';

/** Things by kind: width and height in metres, how often they are picked. */
export const DRESS = Object.freeze({
  books: Object.freeze({ w: [0.24, 0.46], h: 0.42, weight: 5 }),
  stack: Object.freeze({ w: [0.3, 0.3], h: 0.2, weight: 2 }),
  box: Object.freeze({ w: [0.3, 0.3], h: 0.27, weight: 2 }),
  hourglass: Object.freeze({ w: [0.12, 0.12], h: 0.24, weight: 1 }),
  globe: Object.freeze({ w: [0.22, 0.22], h: 0.33, weight: 1 }),
  sphere: Object.freeze({ w: [0.26, 0.26], h: 0.34, weight: 1 }),
  candle: Object.freeze({ w: [0.1, 0.1], h: 0.24, weight: 1 }),
});
const KINDS = Object.keys(DRESS);
const GAP = 0.04;
const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);

/** A small deterministic hash of a string, 0..1. */
export function hash01(text) {
  let x = 2166136261;
  for (let i = 0; i < text.length; i += 1) { x ^= text.charCodeAt(i); x = Math.imul(x, 16777619); }
  x ^= x >>> 13; x = Math.imul(x, 0x5bd1e995); x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

function pick(seed) {
  const total = KINDS.reduce((n, k) => n + DRESS[k].weight, 0);
  let r = hash01(seed) * total;
  for (const k of KINDS) { r -= DRESS[k].weight; if (r < 0) return k; }
  return KINDS[0];
}

/**
 * The free runs of cradles on each row, and what stands in them.
 * @param {{ id: string, kind: string }} c the bookcase
 * @param {{ tiers: number, slots: number, need: number, width: number }} spec
 * @param {Array<{ tier: number, slot: number, hang: object|null }>} taken the places of the scrolls on it
 * @param {{ keep?: { tier: number, slot: number }|null }} [o] a place left free (where a new scroll would land)
 * @returns {Array<{ kind: string, tier: number, x: number, w: number, h: number, seed: string }>} x, w in metres from the left of the rows
 */
export function dressPlan(c, spec, taken, o = {}) {
  const pitch = (spec.width - 2 * CASE.side) / spec.slots;
  const used = new Set();
  for (const p of taken) if (!p.hang) for (let i = 0; i < spec.need; i += 1) used.add(`${p.tier}:${p.slot + i}`);
  if (o.keep) for (let i = 0; i < spec.need; i += 1) used.add(`${o.keep.tier}:${o.keep.slot + i}`);
  const out = [];
  for (let tier = 0; tier < spec.tiers; tier += 1) {
    let from = null;
    for (let slot = 0; slot <= spec.slots; slot += 1) {
      const free = slot < spec.slots && !used.has(`${tier}:${slot}`);
      if (free && from === null) from = slot;
      if (!free && from !== null) { fillRun(out, c.id, tier, from * pitch, (slot - from) * pitch); from = null; }
    }
  }
  return out;
}

function fillRun(out, id, tier, x0, width) {
  let x = x0 + GAP;
  for (let n = 0; n < 40; n += 1) {
    const seed = `${id}|${tier}|${n}|${Math.round(x0 * 100)}`;
    let kind = pick(seed);
    const span = DRESS[kind].w;
    let w = span[0] + (span[1] - span[0]) * hash01(`${seed}w`);
    const room = x0 + width - GAP - x;
    if (w > room) {
      // the last of a run is a thinner row of books, or nothing when not even that fits
      if (room < 0.1) break;
      kind = room >= 0.24 ? 'books' : room >= 0.12 ? 'hourglass' : 'candle';
      w = Math.min(room, kind === 'books' ? room : DRESS[kind].w[0]);
    }
    out.push({ kind, tier, x, w, h: DRESS[kind].h, seed });
    x += w + GAP;
  }
}

/** A row of bound books, some leaning: their number and heights from the seed. */
function booksSvg(item) {
  const n = Math.max(3, Math.round(item.w / 0.062));
  const step = 100 / n;
  const kids = [];
  for (let i = 0; i < n; i += 1) {
    const r = hash01(`${item.seed}b${i}`);
    const top = 4 + r * 36;
    const x = i * step;
    const w = step - 0.8;
    const lean = i === n - 1 && r > 0.6;
    const g = s('g', { class: 'mu-dress__spine', dataset: { tone: TONES[Math.floor(hash01(`${item.seed}t${i}`) * TONES.length)] }, transform: lean ? `rotate(-9 ${x + w} 100)` : undefined },
      s('rect', { x, y: top, width: w, height: 100 - top, class: 'mu-dress__cover' }),
      s('path', { d: `M${x + 1} ${top + 8} H${x + w - 1} M${x + 1} ${top + 11} H${x + w - 1} M${x + 1} ${96 - r * 6} H${x + w - 1}`, class: 'mu-dress__gilt' }));
    kids.push(g);
  }
  return s('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'mu-dress__art', 'aria-hidden': 'true' }, kids);
}

const ART = Object.freeze({
  books: booksSvg,
  stack: (item) => s('svg', { viewBox: '0 0 60 40', preserveAspectRatio: 'none', class: 'mu-dress__art', 'aria-hidden': 'true' },
    ...[0, 1, 2, 3].map((i) => s('g', { class: 'mu-dress__spine', dataset: { tone: TONES[Math.floor(hash01(`${item.seed}s${i}`) * TONES.length)] } },
      s('rect', { x: 2 + (i % 2) * 4 + hash01(`${item.seed}x${i}`) * 3, y: 30 - i * 9.6, width: 50 - (i % 2) * 6, height: 9.2, class: 'mu-dress__cover' }),
      s('path', { d: `M${8 + i} ${34.6 - i * 9.6} H${46 - i}`, class: 'mu-dress__gilt' })))),
  box: () => s('svg', { viewBox: '0 0 60 54', preserveAspectRatio: 'none', class: 'mu-dress__art', 'aria-hidden': 'true' },
    s('path', { d: 'M2 10 L10 2 H58 V46 L50 54 H2 Z', class: 'mu-ink-body' }),
    s('path', { d: 'M2 10 H50 V54 M50 10 L58 2', class: 'mu-ink-line' }),
    s('rect', { x: 14, y: 20, width: 24, height: 12, class: 'mu-ink-paperfill' }),
    s('path', { d: 'M17 24 H35 M17 28 H30', class: 'mu-ink-hair' }),
    s('circle', { cx: 26, cy: 42, r: 2.6, class: 'mu-hall__brass' })),
  hourglass: () => s('svg', { viewBox: '0 0 24 48', class: 'mu-dress__art', 'aria-hidden': 'true' },
    s('path', { d: 'M2 2 H22 M2 46 H22 M4 2 V46 M20 2 V46', class: 'mu-ink-line' }),
    s('path', { d: 'M6 4 C6 16 11 20 12 24 C13 20 18 16 18 4 Z M6 44 C6 32 11 28 12 24 C13 28 18 32 18 44 Z', class: 'mu-ink-paperfill' }),
    s('path', { d: 'M8 12 C9 18 11 20 12 22 C13 20 15 18 16 12 Z M7 44 C8 38 10 36 12 35 C14 36 16 38 17 44 Z', class: 'mu-dress__sand' })),
  globe: () => s('svg', { viewBox: '0 0 44 66', class: 'mu-dress__art', 'aria-hidden': 'true' },
    s('circle', { cx: 22, cy: 22, r: 18, class: 'mu-hall__sky' }),
    s('path', { d: 'M10 12 C16 16 14 24 20 26 S18 36 13 37 M28 8 C33 13 36 17 34 24', class: 'mu-hall__hills' }),
    s('circle', { cx: 22, cy: 22, r: 18, class: 'mu-ink-line' }),
    s('path', { d: 'M22 4 V40 M4 22 H40 M22 4 C11 12 11 32 22 40 M22 4 C33 12 33 32 22 40', class: 'mu-ink-hair' }),
    s('path', { d: 'M1 22 A21 21 0 0 0 43 22', class: 'mu-ink-bold' }),
    s('path', { d: 'M22 43 V58 M12 64 L22 58 L32 64 M10 64 H34', class: 'mu-ink-line' })),
  sphere: () => s('svg', { viewBox: '0 0 52 68', class: 'mu-dress__art', 'aria-hidden': 'true' },
    s('circle', { cx: 26, cy: 26, r: 22, class: 'mu-ink-line' }),
    s('ellipse', { cx: 26, cy: 26, rx: 22, ry: 7, class: 'mu-dress__ring' }),
    s('ellipse', { cx: 26, cy: 26, rx: 7, ry: 22, class: 'mu-ink-hair' }),
    s('path', { d: 'M8 13 L44 39', class: 'mu-dress__ring' }),
    s('circle', { cx: 26, cy: 26, r: 4, class: 'mu-hall__brass' }),
    s('path', { d: 'M26 48 V60 M14 66 H38 M18 66 L26 60 L34 66', class: 'mu-ink-line' })),
  candle: () => s('svg', { viewBox: '0 0 20 48', class: 'mu-dress__art', 'aria-hidden': 'true' },
    s('path', { d: 'M10 2 C7 7 8 11 10 13 C12 11 13 7 10 2 Z', class: 'mu-hall__flame' }),
    s('rect', { x: 6, y: 14, width: 8, height: 26, class: 'mu-ink-paperfill' }),
    s('path', { d: 'M2 44 H18 L16 40 H4 Z', class: 'mu-hall__brass' })),
});

/** A book press: rows of bound books and a few instruments behind a frame, as deep as a bookcase. */
export const PRESS_ROWS = 5;
const PRESS_PITCH = 0.085;   // metres to one cradle of a press's rows, so its runs fill like a case's
const px = (v) => `${Math.round(v * 10) / 10}px`;

/**
 * A book press standing against a wall beside a scroll case: the case's front frame, back, cheeks
 * and boards (hall.css .mu-case__*), every row filled by `dressPlan`. It holds no scroll and takes
 * no click; arranging leaves it as it is.
 * @param {string} seed what picks its books (its wall and metre)
 * @param {number} w metres wide
 * @param {number} hgt metres high
 * @param {number} depth metres deep
 * @param {number} S pixels to the metre
 * @returns {HTMLElement}
 */
export function pressEl(seed, w, hgt, depth, S) {
  const slots = Math.max(4, Math.floor((w - 2 * CASE.side) / PRESS_PITCH));
  const spec = { tiers: PRESS_ROWS, slots, need: 1, width: w };
  const inner = (w - 2 * CASE.side) * S;
  const open = (hgt - CASE.cornice - CASE.plinth) * S;
  const tierH = open / PRESS_ROWS;
  const D = depth * S;
  const box = (node, x, y, bw, bh) => { node.style.left = px(x); node.style.top = px(y); node.style.width = px(bw); node.style.height = px(bh); return node; };
  const back = box(h('div.mu-case__back', { 'aria-hidden': 'true', style: { '--mu-tiers': PRESS_ROWS } }), CASE.side * S, CASE.cornice * S, inner, open);
  back.style.transform = `translateZ(${px(-D)})`;
  const boards = Array.from({ length: PRESS_ROWS }, (_, t) => box(h('div.mu-case__board', { 'aria-hidden': 'true' }), CASE.side * S, CASE.cornice * S + (t + 1) * tierH - 2, inner, D));
  const cheek = (x, y, ch, side) => box(h('div.mu-case__cheek', { 'aria-hidden': 'true', dataset: { side } }), x, y, D, ch);
  const cheeks = [cheek(0, 0, hgt * S, 'out'), cheek(w * S, 0, hgt * S, 'out'), cheek(CASE.side * S, CASE.cornice * S, open, 'in'), cheek((w - CASE.side) * S, CASE.cornice * S, open, 'in')];
  const stiles = [box(h('div.mu-case__stile', { 'aria-hidden': 'true' }), 0, CASE.cornice * S, CASE.side * S, open), box(h('div.mu-case__stile', { 'aria-hidden': 'true' }), (w - CASE.side) * S, CASE.cornice * S, CASE.side * S, open)];
  const rows = box(h('div.mu-case__rows', { 'aria-hidden': 'true', style: { '--mu-tiers': PRESS_ROWS, '--mu-slots': slots } }, Array.from({ length: PRESS_ROWS }, () => h('div.mu-case__tier'))), CASE.side * S, CASE.cornice * S, inner, open);
  const books = dressEls(dressPlan({ id: `press|${seed}` }, spec, []), tierH / S, S);
  const cornice = h('div.mu-press__cornice', { 'aria-hidden': 'true' });
  cornice.style.height = px(CASE.cornice * S);
  const plinth = h('div.mu-press__plinth', { 'aria-hidden': 'true' });
  plinth.style.height = px(CASE.plinth * S);
  const node = h('div.mu-case.mu-press', { 'aria-hidden': 'true' }, back, cheeks, boards, stiles, cornice, rows, books, plinth);
  node.style.transform = `translateZ(${px(D)})`;
  return node;
}

/**
 * Draw a plan into elements for a bookcase.
 * @param {ReturnType<typeof dressPlan>} plan
 * @param {number} tierH metres of one row
 * @param {number} S pixels to the metre
 * @returns {HTMLElement[]}
 */
export function dressEls(plan, tierH, S) {
  return plan.map((item) => {
    const el = h('span.mu-dress', { 'aria-hidden': 'true', dataset: { kind: item.kind } }, ART[item.kind](item));
    const tall = Math.min(item.h, tierH - 0.06);
    el.style.left = `${Math.round((CASE.side + item.x) * S * 10) / 10}px`;
    el.style.top = `${Math.round((CASE.cornice + (item.tier + 1) * tierH - tall) * S * 10) / 10 - 2}px`;
    el.style.width = `${Math.round(item.w * S * 10) / 10}px`;
    el.style.height = `${Math.round(tall * S * 10) / 10}px`;
    return el;
  });
}
