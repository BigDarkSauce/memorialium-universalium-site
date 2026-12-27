/**
 * Formations of episode 8, "Typographical number theory" (pure given a glyph sampler; built once, cached by key). The
 * stage is a dim workshop floor of sand. A numeral is a wooden tally stick with one notch per S; the successor is a brass
 * odometer wheel; the numbers stand as stacks of stone pebbles under a net of thread; a wooden fence has one post per
 * instance; stone dominoes fall in a row (the station's palette, js/cinema/palettes.js, tnt). Positions come from the
 * laws in ep08-rigor.js.
 *
 * Grain map: [0, 3000) wood, brass and thread (channel 2) · [3000, 6000) stone (channel 3) · [6000, 8000) letters ·
 *   the rest: the floor (sand, no body).
 *
 *   createForms({ glyph, n }) -> { get(key), ... }
 * Keys: floor, numeral:k (k 0..3), wheel, sums:apart, sums:joined, open, squares, stamp, row, fence, fence:far, dominoes, rope,
 *   term:<string> (the hold).
 */
import { markBody } from '../../core/cinema/materials.js';
import { tnt } from '../../core/geb/index.js';
import { grain } from './ep01-forms.js';
import { createKit, toneOf } from './ep06-forms.js';
import { stickOf, ODOMETER, ROW, postX, NET, DOMINOES, dominoX, openRow } from './ep08-rigor.js';

export const FLOOR_Y = -1.45;
const WOOD = 0; const STONE = 3000; const TXT = 6000;
const T = Object.freeze({ chalk: toneOf('chalk'), root: toneOf('root'), wood: toneOf('wood'), iron: toneOf('iron'), brass: toneOf('brass'), thread: toneOf('thread'), stone: toneOf('stone'), sand: toneOf('sand'), light: toneOf('light'), shadow: toneOf('shadow') });

export const STICK_Y = 0.0; export const STICK_T = 0.11;
/** Where a stick for a numeral lies when centred at cx. */
export const stickAt = (numeral, cx = 0) => { const s0 = stickOf(numeral); return stickOf(numeral, cx - s0.length / 2); };
export const SUMS = Object.freeze({ left: Object.freeze({ s: 'SS0', cx: -2.3 }), right: Object.freeze({ s: 'SSS0', cx: 1.7 }) });
/** The joined stick starts where the left one started, so the left's notches stay where they were. */
export const joinedX0 = () => stickAt(SUMS.left.s, SUMS.left.cx).notches[0] - 0.35;

export const PEBBLE_R = 0.095; export const STACK_Y = -1.25;
export const pebblesOf = (k) => Array.from({ length: k }, (_, j) => [postX(k), STACK_Y + PEBBLE_R + j * 2 * PEBBLE_R * 0.98, 0]);
export const FENCE = Object.freeze({ y0: -1.3, y1: 0.35, rails: Object.freeze([-0.95, -0.1]) });
export const DOMINO_FLOOR = FLOOR_Y;
export function dominoPose(k, th) {
  const x = dominoX(k); const w = DOMINOES.w; const h = DOMINOES.h; const c = Math.cos(th); const s = Math.sin(th);
  return { pos: [x + w / 2 - (w / 2) * c + (h / 2) * s, DOMINO_FLOOR + (w / 2) * s + (h / 2) * c, 0], rot: [0, 0, th ? -th : 0] };
}

/** The net: threads along and across, lying over the row of numbers once dropped (drop 1), lifted 3.2 above it at 0. */
export function netPaths(drop) {
  const lift = 3.2 * (1 - drop);
  const top = (x) => STACK_Y + 2 * PEBBLE_R * 0.98 * Math.max(0, Math.min(ROW.count - 1, (x - ROW.x0) / ROW.step)) + PEBBLE_R;
  // the middle thread lies on the top pebbles; the edges droop to the sand, never into it
  const ys = (x, z) => Math.max(FLOOR_Y + 0.03, top(x) - PEBBLE_R + 0.02 - 0.35 * (z / 0.8) ** 2) + lift;
  const zs = Array.from({ length: NET.rows }, (_, r) => -0.8 + (1.6 * r) / (NET.rows - 1));
  const xs = Array.from({ length: NET.cols }, (_, c) => NET.x0 + ((NET.x1 - NET.x0) * c) / (NET.cols - 1));
  return [...zs.map((z) => xs.map((x) => [x, ys(x, z), z])), ...xs.map((x) => zs.map((z) => [x, ys(x, z), z]))];
}
/** The open formula's row: numbers 0..7 as pebble stacks, each tested by (b+S0)=SS0. */
export const OPEN_X = (b) => -3.5 + b * 1.0;
export const openPebbles = (b) => Array.from({ length: b }, (_, j) => [OPEN_X(b), STACK_Y + PEBBLE_R + j * 2 * PEBBLE_R * 0.98, 0]);
/** Squares of pebbles: b by b for b = 1, 2, 3, and two pebbles that make no square. */
export const SQUARE_AT = Object.freeze([[1, -3.6], [2, -1.6], [3, 0.8], [0, 3.4]]);
export function squarePebbles(b, cx) {
  if (b === 0) return [[cx - 0.17, -0.9, 0], [cx + 0.17, -0.9, 0]];
  const out = []; for (let i = 0; i < b; i += 1) for (let j = 0; j < b; j += 1) out.push([cx + (i - (b - 1) / 2) * 0.34, -0.9 + j * 0.34, 0]);
  return out;
}
/** The stamp scene: a tablet of wax, and a brass stamp that presses each line of the derivation into it. */
export const WAX = Object.freeze({ c: Object.freeze([0, 0.55, -0.1]), size: Object.freeze([7.4, 3.6, 0.3]) });
export const lineAt = (k) => [-1.6 + (k % 2) * 0.0, 2.05 - k * 0.46, 0.1];
export const STAMP = Object.freeze({ r: 0.32, thick: 0.5 });
/** Hilbert's ropes between two stone banks. */
export const BANKS = Object.freeze([[-3.8, -0.2, 0], [3.8, -0.2, 0]].map(Object.freeze));
export const BANK = Object.freeze([1.3, 2.6, 1.6]);
/** A rope across the gap at height y, sagging by `sag`; snapped (two halves hanging) when `snap` reaches 1. */
export function ropePath(y, sag, snap = 0) {
  const a = [BANKS[0][0] + BANK[0] / 2, y, 0]; const b = [BANKS[1][0] - BANK[0] / 2, y, 0]; const n = 16;
  const pts = Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return [a[0] + (b[0] - a[0]) * u, y - sag * 4 * u * (1 - u), 0]; });
  if (snap <= 0) return [pts];
  const half = (from, dir) => Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [from[0] + dir * u * (b[0] - a[0]) / 2 * (1 - snap * 0.85), from[1] - snap * u * 2.2 - (1 - snap) * sag * 2 * u, 0]; });
  return [half(a, 1), half(b, -1)];
}

/** The strings a viewer must read in each formation: chalk letters that solidify into a text body (channel ch). */
export function textsOf(key) {
  const m = /^numeral:(\d)$/.exec(key);
  if (m) return [{ s: tnt.numeral(+m[1]), c: [0, 1.15, 0], h: 0.75, ch: 3 }];
  if (key === 'clash') return [{ s: 'S0', c: [-1.7, 1.15, 0], h: 0.75, ch: 3 }, { s: '0', c: [1.7, 1.15, 0], h: 0.75, ch: 3 }];
  if (key === 'clash') return [{ s: 'S0', c: [-1.7, 1.15, 0], h: 0.75, ch: 3 }, { s: '0', c: [1.7, 1.15, 0], h: 0.75, ch: 3 }];
  if (key.startsWith('term:')) { const t = key.slice(5); return [{ s: t, c: [0, 3.0, 0], h: t.length > 8 ? 0.62 : 0.8, ch: 3 }]; }
  return [];
}

export function createForms({ glyph, n = 12000 }) {
  if (n < 9000) throw new RangeError('episode 8 needs at least 9000 grains');
  const K = createKit({ glyph, n }); const cache = new Map();
  const floor = K.pool(FLOOR_Y, { mat: 'sand', tone: T.sand, dim: 0.07, channel: 0, radius: 12 });
  const base = () => K.copy(floor);
  const text = (f, at, count, s, c, height = 0.55, tone = T.chalk) => K.text(f, at, count, s, { c, height, tone, k: 1.5, mat: 'chalk', seed: 5, advance: 0.62 });
  function texts(f, key) {
    let at = TXT;
    for (const t of textsOf(key)) { const end = text(f, at, 1800, t.s, t.c, t.h); markBody(f, at, end - at, t.ch); at = end; }
    return f;
  }

  /** A stick with its notches, grains from `at`; returns the next free grain. */
  function stick(f, at, numeral, cx, y = STICK_Y, x0 = null) {
    const s = x0 === null ? stickAt(numeral, cx) : stickOf(numeral, x0); const from = s.notches.length ? s.notches[0] - 0.35 : cx - s.length / 2;
    at = K.rod(f, at, 360, [from, y, 0], [from + s.length, y, 0], T.wood, 0.9, 'wood', STICK_T * 1.6);
    for (const x of s.notches) at = K.rod(f, at, 70, [x, y - 0.22, 0.04], [x, y + 0.22, 0.04], T.iron, 1.0, 'iron', 0.03);
    return at;
  }

  function numeral(k) {
    const f = base(); const s = tnt.numeral(k); const end = stick(f, WOOD, s, 0);
    markBody(f, WOOD, end - WOOD, 2);
    return f;
  }

  function wheel() {
    const f = base(); const { c, r, teeth } = ODOMETER; let at = WOOD;
    for (let j = 0; j < 1100; j += 1) { const i = at + j; const a = ((j + grain(i, 71)) / 1100) * Math.PI * 2; const tooth = Math.max(0, Math.cos(teeth * a)) ** 0.35; const rr = r - 0.12 + 0.3 * tooth;
      K.put(f, i, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), (grain(i, 73) - 0.5) * 0.12], T.brass, 1.0, 'brass'); }
    at += 1100; at = K.ring(f, at, 160, c, r * 0.2, T.brass, 0.9, 'brass');
    at = K.rod(f, at, 140, [c[0] + r + 0.75, c[1] + 0.9, 0.1], [c[0] + r + 0.1, c[1] + 0.25, 0.1], T.iron, 0.9, 'iron', 0.05);
    markBody(f, WOOD, at - WOOD, 2);
    return f;
  }

  function sums(joined) {
    const f = base(); let at = WOOD;
    if (joined) at = stick(f, at, 'SSSSS0', 0, STICK_Y, joinedX0());
    else { at = stick(f, at, SUMS.left.s, SUMS.left.cx); at = stick(f, at, SUMS.right.s, SUMS.right.cx); }
    markBody(f, WOOD, at - WOOD, 2);
    text(f, TXT, 1400, joined ? 'SSSSS0' : '(SS0+SSS0)', [joined ? joinedX0() + 1.1 : -0.3, 1.2, 0], 0.62);
    return f;
  }

  function row() {
    const f = base(); let at = STONE;
    for (let k = 0; k < ROW.count; k += 1) for (const p of pebblesOf(k)) at = K.ball(f, at, 40, p, PEBBLE_R, T.stone, 0.9, 'stone');
    markBody(f, STONE, at - STONE, 3);
    // the zero: an empty place marked by a ring of sand
    K.ring(f, at, 120, [postX(0), STACK_Y + 0.02, 0], 0.16, T.sand, 0.6, 'sand', { wob: 0.02 });
    // the net, still high above: the same threads the net body is drawn along
    const paths = netPaths(0); let w = WOOD; const per = Math.floor(2400 / paths.length);
    for (const p of paths) w = K.path(f, w, per, p, T.thread, 0.8, 'thread', 0.03);
    markBody(f, WOOD, w - WOOD, 2);
    return f;
  }

  function fence(far) {
    const f = base(); let at = WOOD;
    const count = far ? ROW.count + 4 : ROW.count;
    for (let k = 0; k < count; k += 1) at = K.rod(f, at, 110, [postX(k), FENCE.y0, 0], [postX(k), FENCE.y1, 0], k < ROW.count ? T.wood : T.shadow, k < ROW.count ? 0.9 : 1.2 - 0.15 * (k - ROW.count), k < ROW.count ? 'wood' : 'shadow', 0.1);
    for (const y of FENCE.rails) at = K.rod(f, at, 300, [postX(0) - 0.3, y, 0.08], [postX(ROW.count - 1) + 0.3, y, 0.08], T.wood, 0.8, 'wood', 0.06);
    markBody(f, WOOD, ROW.count * 110, 2); markBody(f, WOOD + count * 110, 600, 2);
    return f;
  }

  function dominoes() {
    const f = base(); let at = STONE;
    for (let k = 0; k < DOMINOES.count; k += 1) at = K.box(f, at, 200, dominoPose(k, 0).pos, [DOMINOES.w / 2, DOMINOES.h / 2, 0.35], T.stone, 0.85, 'stone');
    markBody(f, STONE, at - STONE, 3);
    return f;
  }

  function openForm() {
    const f = base(); let at = STONE;
    openRow().forEach(({ b }) => { for (const p of openPebbles(b)) at = K.ball(f, at, 40, p, PEBBLE_R, T.stone, 0.9, 'stone'); });
    markBody(f, STONE, at - STONE, 3);
    K.ring(f, at, 120, [OPEN_X(0), STACK_Y + 0.02, 0], 0.16, T.sand, 0.6, 'sand', { wob: 0.02 });
    return f;
  }
  function squares() {
    const f = base(); let at = STONE;
    for (const [b, cx] of SQUARE_AT) for (const p of squarePebbles(b, cx)) at = K.ball(f, at, 60, p, 0.15, T.stone, 0.9, 'stone');
    return markBody(f, STONE, at - STONE, 3);
  }
  function stamp() {
    const f = base(); K.box(f, STONE, 1400, WAX.c, [WAX.size[0] / 2, WAX.size[1] / 2, 0.05], toneOf('wax'), 0.5, 'wax'); markBody(f, STONE, 1400, 3);
    K.ring(f, WOOD, 400, [3.0, 1.2, 0.9], STAMP.r, T.brass, 1.0, 'brass'); markBody(f, WOOD, 400, 2);
    return f;
  }
  function rope() {
    const f = base(); let at = STONE;
    for (const c of BANKS) at = K.box(f, at, 700, c, [BANK[0] / 2, BANK[1] / 2, BANK[2] / 2], T.stone, 0.7, 'stone');
    markBody(f, STONE, at - STONE, 3);
    let w = K.path(f, WOOD, 500, ropePath(1.0, 0.25)[0], T.thread, 0.9, 'thread', 0.03);
    w = K.path(f, w, 700, ropePath(0.1, 0.35)[0], T.root, 0.9, 'root', 0.1);
    markBody(f, WOOD, w - WOOD, 2);
    return f;
  }
  function term() { return base(); }

  function make(key) {
    if (key.startsWith('term:')) return term();
    if (key === 'floor') return K.copy(floor);
    const m = /^numeral:([0-3])$/.exec(key); if (m) return numeral(+m[1]);
    switch (key) {
      case 'wheel': return wheel();
      case 'sums:apart': return sums(false);
      case 'sums:joined': return sums(true);
      case 'open': return openForm();
      case 'squares': return squares();
      case 'stamp': return stamp();
      case 'rope': return rope();
      case 'clash': { const f = base(); let at = stick(f, WOOD, 'S0', -1.7); at = stick(f, at, '0', 1.7); return markBody(f, WOOD, at - WOOD, 2); }
      case 'row': return row();
      case 'fence': return fence(false);
      case 'fence:far': return fence(true);
      case 'dominoes': return dominoes();
      default: throw new RangeError(`no formation "${key}"`);
    }
  }
  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(texts(make(key), key))); return cache.get(key); } };
}
