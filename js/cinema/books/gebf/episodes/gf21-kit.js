/**
 * Station gf21 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf20's kit (and through it the boards, kerbs, plaques, lamps,
 * the slate and the back wall), read-only.
 *   the strongbox: a brass box (floor, four walls, iron bands and hasp on the front, four ball feet) with its lid hinged at the
 *     back edge, on a stone table (a top on two stone blocks); slips are dark wax tablets with gold letters that stand upright
 *     in the box, their written top above the rim; the seal of consistency is a red wax disc pressed on its slip.
 *   the rope bridge: two stone cliffs with a gap between, four wooden posts at the cliff edges, two main ropes hanging in a
 *     shallow sag with wooden planks laid across them, two hand ropes from the post tops (a simple suspension bridge: the
 *     deck lies on the main cables, the handrails run beside them), and a wooden sign on its post at the near end.
 *   the terraces (dive 1): stone platforms stepped down a hillside, one-way stone stairs from a higher to a lower one (a
 *     flight extruded from its stepped side), a lamp on an iron post on each; a stair that loops or climbs back is rust red.
 *   the tower (dive 2): a stone tower on a stone deck, the deck carried on iron piles down to a deeper foundation slab
 *     (underpinning: the load taken down to a deeper stratum); a flight of stone steps descends beside it.
 * Words stand beside the things on kerbs, plaques, signs, the slips or the slate, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, lamps, GOLD_LAMP, DIM_LAMP, backWall, sh, PAPER, RUST } from './gf20-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, range, SLATE, lamps, GOLD_LAMP, DIM_LAMP, backWall, sh, PAPER, RUST };
const PI = Math.PI;
/**
 * A plaque on an iron post: the post stands on o.base (the floor by default, or a table top) at the plaque's x, just behind it, and
 * ends at the plaque's lower edge, so the plaque never hovers.
 */
export function postedPlaque(id, x, words, o = {}) {
  const h = o.h ?? 0.15; const H = words.length * h * 1.5 + 0.18; const z = o.z ?? 0; const base = o.base ?? GROUND;
  return [...plaque(id, x, words, { ...o, float: 'a plaque fixed to the top of its post' }), { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, base, z - 0.06], b: [x, o.y - H / 2 + 0.02, z - 0.06], thick: 0.03, g: 14, ...sh(o) }];
}
export const BRASS_DARK = '#8a6a2a'; export const IRON = '#3e4248'; export const PILE = '#6f757d'; export const SEAL_RED = '#a8321f';

// ---- the table and the strongbox ---------------------------------------------------------------------------------------------
export const TBL = Object.freeze({ x: -2.7, z: 0.0, top: GROUND + 0.8, w: 4.4, d: 1.5 });
/** The stone table: a top on two stone blocks. */
export function table(id, o = {}) {
  const s = sh(o); const T = { ...TBL, ...(o.at ?? {}) }; const legH = T.top - 0.08 - GROUND;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [T.x, T.top - 0.04, T.z], size: [T.w, 0.08, T.d], g: 80, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-block${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [T.x + k * (T.w / 2 - 0.35), GROUND + legH / 2, T.z], size: [0.4, legH, T.d - 0.3], g: 50, ...s })),
  ];
}
/** The box's measures at x (w wide); y0 is its floor (the table top plus the feet). */
export const boxAt = (x, w = 1.7, o = {}) => { const h = o.h ?? 0.38; const d = o.d ?? 0.9; const y0 = (o.on ?? TBL.top) + 0.1; return { x, z: o.z ?? TBL.z, w, h, d, y0, rim: y0 + h }; };
/**
 * The strongbox, open by `open` (0 shut, 1 the lid upright behind). Its walls are thin brass slabs; the front carries two iron
 * bands and the hasp; four brass balls are its feet. A crack (o.crack 0..1) is a rust line running down the front wall.
 */
export function strongbox(id, B, open, o = {}) {
  const s = { ...sh(o), ...(o.floatWhy ? { float: o.floatWhy } : {}) }; const { x, z, w, h, d, y0 } = B; const t = 0.05; const tint = o.tint; const a = (PI / 2 + 0.25) * clamp01(open);
  const fz = z + d / 2 - t / 2; const front = fz + t / 2 + 0.05;
  const hinge = [x, y0 + h + 0.03, z - d / 2]; const v = [0, -0.025, d / 2];
  const lc = [hinge[0], hinge[1] + v[1] * Math.cos(a) + v[2] * Math.sin(a), hinge[2] - v[1] * Math.sin(a) + v[2] * Math.cos(a)];
  const crack = clamp01(o.crack ?? 0);
  return [
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j], k) => ({ id: `${id}-foot${k}`, kind: 'spheres', material: 'brass', channel: 1, tint, points: [[x + i * (w / 2 - 0.1), y0 - 0.05, z + j * (d / 2 - 0.1)]], radius: 0.05, g: 8, ...s })),
    { id: `${id}-floor`, kind: 'slab', material: 'brass', channel: 1, tint, pos: [x, y0 + t / 2, z], size: [w, t, d], g: 40, ...s },
    { id: `${id}-front`, kind: 'slab', material: 'brass', channel: 1, tint, pos: [x, y0 + h / 2, fz], size: [w, h, t], g: 50, ...s },
    { id: `${id}-back`, kind: 'slab', material: 'brass', channel: 1, tint, pos: [x, y0 + h / 2, z - d / 2 + t / 2], size: [w, h, t], g: 50, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-side${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'brass', channel: 1, tint, pos: [x + k * (w / 2 - t / 2), y0 + h / 2, z], size: [t, h, d - 2 * t], g: 30, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-band${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'iron', channel: 1, tint: IRON, pos: [x + k * w * 0.3, y0 + h / 2, front + 0.005], size: [0.09, h, 0.01], g: 14, float: 'an iron band riveted to the front', ...s })),
    { id: `${id}-hasp`, kind: 'slab', material: 'iron', channel: 1, tint: IRON, pos: [x, y0 + h - 0.1, front + 0.015], size: [0.14, 0.2, 0.02], g: 10, float: 'the hasp riveted to the front', ...s },
    { id: `${id}-lid`, kind: 'slab', material: 'brass', channel: 1, tint, pos: lc, size: [w + 0.04, 0.05, d + 0.02], rot: [-a, 0, 0], g: 60, float: 'the lid held on its hinge at the back edge', ...s },
    ...(crack > 0.02 ? [{ id: `${id}-crack`, kind: 'tubes', material: 'iron', channel: 2, tint: RUST, straight: true, paths: [[[x - w * 0.15, y0 + h, front + 0.03], [x - w * 0.15 + 0.08, y0 + h - 0.1 * crack, front + 0.03], [x - w * 0.15 - 0.05, y0 + h - 0.2 * crack, front + 0.03], [x - w * 0.15 + 0.06, y0 + h - 0.3 * crack, front + 0.03], [x - w * 0.15 - 0.02, y0 + h * (1 - crack), front + 0.03]]], thick: 0.03, g: 30, float: 'a crack running down the front wall', ...s }] : []),
  ];
}
/** A slip's width for its words. */
export const slipW = (text, h = 0.2) => Math.max(0.4, textWidth(text, h) + 0.22);
export const SLIP_H = 0.92;
/**
 * A slip: a dark wax tablet standing upright with its words in gold near its top. `at` is the middle of its foot; o.seal adds the
 * red wax disc pressed below the words; o.ink colours the words.
 */
export function slip(id, text, at, o = {}) {
  const s = sh(o); const h = o.h ?? 0.2; const w = slipW(text, h); const H = o.H ?? SLIP_H; const [x, y, z] = at; const D = 0.04; const face = z + D / 2 + 0.05;
  return [
    { id: `${id}-tablet`, kind: 'slab', material: 'wax', channel: 2, tint: PAPER, pos: [x, y + H / 2, z], size: [w, H, D], g: 70, ...(o.floatWhy ? { float: o.floatWhy } : {}), ...s },
    { ...txt(`${id}-w`, text, [x, y + H - 0.24, face + 0.012], { h, ink: o.ink ?? 'gold', ...s }), g: Math.max(80, 12 * [...text].length) },
    ...(o.seal ? [{ id: `${id}-seal`, kind: 'disc', material: 'wax', channel: 2, tint: SEAL_RED, pos: [x, y + H - 0.55, face + 0.02], radius: 0.11, thick: 0.03, g: 20, float: 'a wax seal pressed on the tablet', ...s }] : []),
  ];
}
/** Where a slip stands in the box: in slot k of n, on the box floor. */
export const inBox = (B, k, n) => [B.x + (n === 1 ? 0 : lerp(-B.w * 0.3, B.w * 0.3, k / (n - 1))), B.y0 + 0.05, B.z - 0.05];
/** From a to b over u: an arc high enough to clear the rim; it is over its place first and then comes straight down, past nothing. */
export const lift = (a, b, u) => { const e = ease(clamp01(u)); const h = ease(clamp01(u * 1.6)); return [lerp(a[0], b[0], h), lerp(a[1], b[1], e) + 1.25 * Math.sin(PI * e), lerp(a[2], b[2], h)]; };

// ---- the rope bridge ------------------------------------------------------------------------------------------------------------
export const BR = Object.freeze({ xl: -3.2, xr: -1.0, top: GROUND + 1.5, zr: 0.42, sag: 0.26, rail: 0.8, rsag: 0.18, sign: -3.95 });
/** A point on the deck at u (0 near end, 1 far end), at side z. */
export const deckAt = (u, z = 0) => [lerp(BR.xl - 0.1, BR.xr + 0.1, u), BR.top + 0.1 - BR.sag * Math.sin(PI * u), z];
const rope = (u, z, y, sag) => [lerp(BR.xl - 0.1, BR.xr + 0.1, u), y - sag * Math.sin(PI * u), z];
/** The cliffs, posts, ropes, planks and sign; `far` 0..1 sets how much of the deck is laid (planks appear from the near end). */
export function bridge(id, far = 1, o = {}) {
  const s = sh(o); const { xl, xr, top, zr, sag, rail, rsag } = BR; const N = 9;
  const posts = [[xl - 0.1, -zr], [xl - 0.1, zr], [xr + 0.1, -zr], [xr + 0.1, zr]];
  return [
    { id: `${id}-cliffL`, kind: 'slab', material: 'stone', channel: 1, tint: '#4d4741', pos: [xl - 0.8, GROUND + (top - GROUND) / 2, 0], size: [1.6, top - GROUND, 1.9], g: 160, ...s },
    { id: `${id}-cliffR`, kind: 'slab', material: 'stone', channel: 1, tint: '#4d4741', pos: [xr + 0.8, GROUND + (top - GROUND) / 2, 0], size: [1.6, top - GROUND, 1.9], g: 160, ...s },
    ...posts.map(([px, pz], k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [px, top + 0.05, pz], b: [px, top + rail + 0.08, pz], thick: 0.05, g: 14, ...s })),
    { id: `${id}-ropes`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c8a464', paths: [-zr, zr].map((z) => range(13).map((j) => rope(j / 12, z, top + 0.1, sag))), thick: 0.03, g: 120, float: 'the main ropes hung between the posts', ...s },
    { id: `${id}-rails`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c8a464', paths: [-zr, zr].map((z) => range(13).map((j) => rope(j / 12, z, top + rail, rsag))), thick: 0.025, g: 100, float: 'the hand ropes hung from the post tops', ...s },
    ...range(N).filter((i) => (i + 0.5) / N <= far + 1e-6).map((i) => { const u = (i + 0.5) / N; const p = deckAt(u); return { id: `${id}-plank${i}`, kind: 'slab', material: 'wood', channel: 1, tint: i % 2 ? '#7a5634' : '#6b4a2c', pos: [p[0], p[1] + 0.035, 0], size: [0.17, 0.04, 2 * zr + 0.1], rot: [0, 0, Math.cos(PI * u) * -sag * PI / (xr - xl + 0.2)], g: 16, float: 'a plank laid across the main ropes', ...s }; }),
  ];
}
/** The sign at the near end: a wooden board on a post, lines of words on its face. */
export function sign(id, lines, o = {}) {
  const s = sh(o); const h = o.h ?? 0.17; const w = Math.max(...lines.map((t) => textWidth(t, h))) + 0.36; const H = lines.length * h * 1.5 + 0.2;
  const x = BR.sign; const z = 0.55; const y = BR.top + 0.95 + H / 2;
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x, BR.top, z - 0.05], b: [x, y - H / 2, z - 0.05], thick: 0.05, g: 14, ...s },
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#3d2a1a', pos: [x, y, z], size: [w, H, 0.05], g: 40, ...s },
    ...lines.map((t, i) => txt(`${id}-w${i}`, t, [x, y + ((lines.length - 1) / 2 - i) * h * 1.5 - h / 2, z + 0.025 + 0.05 + 0.012], { h, ink: (o.inks ?? [])[i] ?? 'gold', ...s })),
  ];
}
/** The walker: a gold lantern-ball on the deck at u. */
export const walker = (id, u, o = {}) => { const p = deckAt(clamp01(u)); return { id: `${id}-walker`, kind: 'spheres', material: 'gold', channel: 2, tint: GOLD_LAMP, points: [[p[0], p[1] + 0.2, 0]], radius: 0.14, g: 60, ...sh(o) }; };

// ---- the terraces (dive 1) ----------------------------------------------------------------------------------------------------
export const TER = Object.freeze({ xs: Object.freeze([-4.5, -3.0, -1.5]), tops: Object.freeze([GROUND + 2.2, GROUND + 1.45, GROUND + 0.85]), w: 0.9, d: 1.4, z: 0.0, zs: Object.freeze([0.0, 0.45, 0.0]), down: 0.3, back: 0.6, short: -0.55 });
export const terraceTop = (i) => [TER.xs[i], TER.tops[i], TER.zs[i]];
/** The terraces: stone platforms (n of them) with a lamp on each, lit(i) gold. */
export function terraces(id, lit, o = {}) {
  const s = sh(o); const n = o.n ?? 3;
  return range(n).flatMap((i) => {
    const x = TER.xs[i]; const t = TER.tops[i]; const z = TER.zs[i]; const lx = x - TER.w / 2 + 0.16; const lz = z - TER.d / 2 + 0.25;
    return [
      { id: `${id}${i}-terrace`, kind: 'slab', material: 'stone', channel: 1, tint: ['#6a6258', '#5d564d', '#514b44'][i % 3], pos: [x, GROUND + (t - GROUND) / 2, z], size: [TER.w, t - GROUND, TER.d], g: 120, ...s },
      txt(`${id}${i}-num`, String(i), [x, Math.max(GROUND + 0.62, t - 0.3), z + TER.d / 2 + 0.05 + 0.012], { h: 0.24, ink: 'gold', ...s }),
      { id: `${id}${i}-lamppost`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [lx, t + 0.05, lz], b: [lx, t + 0.62, lz], thick: 0.025, g: 10, ...s },
      { id: `${id}${i}-lamp`, kind: 'spheres', material: lit(i) ? 'gold' : 'stone', channel: 2, tint: lit(i) ? GOLD_LAMP : DIM_LAMP, points: [[lx, t + 0.72, lz]], radius: 0.1, g: 30, float: 'a lamp on its post', ...s },
    ];
  });
}
/**
 * A one-way stair from terrace i down to terrace j (or, red, back up): a stone flight extruded from its stepped side, laid in the
 * lane at z. Steps descend from i's edge to j's edge.
 */
export function stair(id, i, j, z, o = {}) {
  const s = sh(o); const ax = TER.xs[i] + Math.sign(TER.xs[j] - TER.xs[i]) * TER.w / 2; const bx = TER.xs[j] - Math.sign(TER.xs[j] - TER.xs[i]) * TER.w / 2;
  const ya = TER.tops[i]; const yb = TER.tops[j]; const run = Math.abs(bx - ax); const n = o.steps ?? Math.max(3, Math.round(Math.abs(ya - yb) / 0.2));
  const pts = [[0, ya]]; for (let k = 1; k <= n; k += 1) { const u = k / n; pts.push([run * (k - 1) / n + run / n, lerp(ya, yb, (k - 1) / n)]); pts.push([run * u, lerp(ya, yb, u)]); }
  const outline = [...pts, [run, yb - 0.12], [0, ya - 0.12]];
  const dir = Math.sign(bx - ax);
  return { id: `${id}-stair`, kind: 'extrude', material: 'stone', channel: 1, tint: o.tint ?? '#8a8278', pos: [ax, 0, z], rot: [0, dir > 0 ? 0 : PI, 0], outline, depth: 0.28, bevel: 0.01, g: 50, float: o.float ?? 'a flight carried between its two terraces', ...s };
}
/** A stair that leads back to its own terrace: a rust ring standing on the terrace. */
export const loopStair = (id, i, o = {}) => { const [x, y, zt] = terraceTop(i); const r = 0.26; return { id: `${id}-loop`, kind: 'tubes', material: 'iron', channel: 2, tint: RUST, paths: [range(25).map((k) => { const a = (2 * PI * k) / 24; return [x + 0.12 + r * Math.sin(a), y + 0.05 + r * (1 - Math.cos(a)), zt + 0.1]; })], thick: 0.035, g: 60, ...sh(o) }; };

// ---- the tower (dive 2) --------------------------------------------------------------------------------------------------------
export const TOW = Object.freeze({ x: -3.5, deck: GROUND + 0.95, base: GROUND + 0.12, w: 2.0, d: 1.4 });
/** The deeper foundation, the iron piles, the deck and the tower on it. `piles` 0..1 drives the piles down; sway tilts the tower. */
export function tower(id, piles = 1, sway = 0, o = {}) {
  const s = sh(o); const { x, deck, base, w, d } = TOW; const shaftH = 1.8; const pl = clamp01(piles); const lean = 0.08 * sway;
  const pilePts = [[-0.75, -0.45], [0.75, -0.45], [-0.75, 0.45], [0.75, 0.45], [0, 0.45]];
  const c = [x + Math.sin(lean) * (shaftH / 2), deck + 0.05 + shaftH / 2, 0];
  return [
    { id: `${id}-found`, kind: 'slab', material: 'stone', channel: 1, tint: '#2f3a3e', pos: [x, (GROUND + base) / 2, 0], size: [w + 0.4, base - GROUND, d + 0.3], g: 80, ...s },
    ...(pl > 0.02 ? pilePts.map(([px, pz], k) => ({ id: `${id}-pile${k}`, kind: 'bar', material: 'iron', channel: 1, tint: PILE, a: [x + px, base + 0.05, pz], b: [x + px, lerp(base + 0.05, deck - 0.06, pl), pz], thick: 0.06, g: 16, ...s })) : []),
    { id: `${id}-deck`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, deck - 0.03, 0], size: [w, 0.1, d], g: 60, ...(pl < 0.98 ? { float: 'the deck held up while its piles are driven' } : {}), ...s },
    { id: `${id}-shaft`, kind: 'slab', material: 'stone', channel: 1, tint: '#7a7064', pos: c, size: [0.9, shaftH, 0.9], rot: [0, 0, -lean], g: 120, ...s },
    { id: `${id}-crown`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a6258', pos: [c[0] + Math.sin(lean) * (shaftH / 2 + 0.1), deck + 0.05 + shaftH + 0.1, 0], size: [1.15, 0.2, 1.15], rot: [0, 0, -lean], g: 40, ...s },
  ];
}
/** A flight of n stone steps descending to the right from x0 (step k's top at top − k·rise). */
export const DESC = Object.freeze({ x0: -4.7, dx: 0.42, top: GROUND + 2.1, rise: 0.095, d: 0.9, z: 0.0 });
export const descX = (k) => DESC.x0 + k * DESC.dx;
export const descTop = (k) => DESC.top - k * DESC.rise;
export function descent(id, n, o = {}) {
  const s = sh(o);
  return [
    ...range(n).map((k) => ({ id: `${id}-step${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k % 2 ? '#6a6258' : '#5d564d', pos: [descX(k), GROUND + (descTop(k) - GROUND) / 2, DESC.z], size: [DESC.dx, descTop(k) - GROUND, DESC.d], g: 40, ...s })),
    ...(o.marks ?? []).slice(0, n).map((t, k) => txt(`${id}-m${k}`, t, [descX(k), descTop(k) - 0.24, DESC.z + DESC.d / 2 + 0.05 + 0.012], { h: 0.17, ink: 'gold', ...s })),
  ];
}
