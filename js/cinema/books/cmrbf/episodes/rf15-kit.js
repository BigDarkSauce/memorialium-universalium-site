/**
 * Station rf15 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf14's kits (read only:
 * floor, slates, text, the upright board and its plots, rf12's grains and hashes, props.bell and props.jar). New here, each
 * built as the real thing is (sources in the films' credits):
 * - two heaps of sand (pale and dark grains) and a sieve as a riddle is made: a turned beech rim with a woven iron mesh
 *   across its bottom, standing on three wooden legs over a glass jar; streams of grains pour into it and fall through;
 * - a long stone tray with two lanes of salt, a pale heap (noise) and a tinted heap (signal), each heap's grains placed at
 *   the quantiles of its bell so any count beyond a line is the computed share; a glass wall standing across the tray on
 *   a stone sill is the criterion, and grains beyond it change colour (gold: hits; blue: false alarms);
 * - a quill on a short wooden stem pressed to the board, tied by a thread to the wall's top: the pen that draws the ROC;
 * - a bell (props.bell) with two ropes tied to its crown and running to two iron cleats on posts: the alarm and two causes;
 * - a balance with a sliding fulcrum: a brass beam ruled in evidence, resting on an iron prism that slides along a stone
 *   rail, two brass pans on chains at its ends holding stones (priors and payoffs), a pointer showing level;
 * - a reading lens: a glass lens in a brass rim on a brass arm, the arm clamped to a brass post on a stone foot.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash } from './rf12-kit.js';
import { bell, jar, chain } from '../../../../core/cinema/props.js';
import { cdfNormal, invNormal, pdfNormal } from '../../../../core/cmrbf/prob.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a tied thread sags';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, bell, jar };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- sand, the sieve and the jar ----------------------------------------------------------------------------------------------
export const SV = Object.freeze({ x: -2.85, z: 0.15, rimY: TOP + 1.35, r: 0.55, rimH: 0.14, jarH: 0.85, jarR: 0.4, pale: [-4.75, 0.25], dark: [-3.9, 0.4] });
/** A heap of sand grains: a cone of radius r and height h at (x, z), tone 'sand' (pale) or 'earth' (dark). */
export function sandHeap(id, x, z, r, h, tone, g, o = {}) {
  return { id, kind: 'cloud', material: 'sand', tone, body: false, g, k: 0.95, points: (j) => { const a = 2 * Math.PI * hash(j, 21); const u = Math.sqrt(hash(j, 23)); const rr = r * u; return [x + rr * Math.cos(a), TOP + 0.005 + h * (1 - u) * hash(j, 25) ** 0.35, z + rr * Math.sin(a) * 0.8]; }, ...sh(o) };
}
/** The sieve on its stand: rim (up the outside, back down the inside), woven iron mesh, three wooden legs. */
export function sieve(id, o = {}) {
  const { x, z, rimY, r, rimH } = SV; const mesh = []; const step = 0.06; const my = rimY + 0.015;
  for (let u = -r + step; u < r - 1e-6; u += step) { const w = Math.sqrt(r * r - u * u) - 0.012; mesh.push([[x + u, my, z - w], [x + u, my, z + w]], [[x - w, my + 0.006, z + u], [x + w, my + 0.006, z + u]]); }
  const legs = [0, 1, 2].map((k) => { const a = Math.PI / 2 + (k * 2 * Math.PI) / 3; return [Math.cos(a), Math.sin(a)]; });
  return [
    { id: `${id}-rim`, kind: 'lathe', material: 'wood', channel: 1, tint: '#c49a6a', pos: [x, rimY, z], profile: [[r, 0], [r + 0.03, 0], [r + 0.03, rimH], [r, rimH], [r, 0.004]], g: 60, ...sh(o) },
    { id: `${id}-mesh`, float: 'a woven iron mesh fixed across the rim\'s bottom', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: mesh, thick: 0.004, g: 120, ...sh(o) },
    ...legs.map(([cx, cz], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6a5038', a: [x + (r + 0.2) * cx, TOP, z + (r + 0.2) * cz * 0.8], b: [x + (r + 0.015) * cx, rimY, z + (r + 0.015) * cz * 0.8], thick: 0.035, g: 16, ...sh(o) })),
  ];
}
/** The glass jar under the sieve (props.jar, empty glass; its grains are drawn as sand). */
export const sieveJar = (id, x = SV.x, o = {}) => jar(id, { foot: [x, TOP, SV.z], height: SV.jarH, radius: SV.jarR, level: 0, ...sh(o) }).pieces;
/** n grains of one tone settled in a jar at x, stacked from layer `below` (grains of an earlier pile) upward. */
export function jarGrains(id, x, n, tone, below = 0, o = {}) {
  const per = 260; const inner = SV.jarR * 0.86;
  return { id, kind: 'cloud', material: 'sand', tone, body: false, g: Math.max(8, n), k: 1.0, points: (j) => { const m = (j % Math.max(1, n)) + below; const lay = Math.floor(m / per); const a = 2 * Math.PI * hash(m, 31); const rr = inner * Math.sqrt(hash(m, 33)); return [x + rr * Math.cos(a), TOP + SV.jarH * 0.05 + 0.012 + 0.03 * lay + 0.03 * hash(m, 35), SV.z + rr * Math.sin(a)]; }, ...sh(o) };
}
/** A stream of grains falling along a parabola from a to b; u (0..1) is how far its head has come. */
export function stream(id, a, b, u, tone, o = {}) {
  const lift = o.lift ?? 0.5; const n = o.g ?? 120;
  return { id, kind: 'cloud', material: 'sand', tone, body: false, g: n, k: 1.0, points: (j) => { const s = ((j / n + (o.phase ?? 0)) % 1) * clamp01(u); return [lerp(a[0], b[0], s) + 0.02 * (hash(j, 41) - 0.5), lerp(a[1], b[1], s) + lift * 4 * s * (1 - s), lerp(a[2], b[2], s) + 0.02 * (hash(j, 43) - 0.5)]; }, ...sh(o) };
}
/** Grains resting on the mesh (those the sieve holds back). */
export const kept = (id, n, o = {}) => ({ id, kind: 'cloud', material: 'sand', tone: 'sand', body: false, g: n, k: 0.9, points: (j) => { const a = 2 * Math.PI * hash(j, 51); const rr = (SV.r - 0.04) * Math.sqrt(hash(j, 53)); return [SV.x + rr * Math.cos(a), SV.rimY + 0.03 + 0.04 * hash(j, 55) * (1 - rr / SV.r), SV.z + rr * Math.sin(a)]; }, ...sh(o) });

// ---- the salt tray, two heaps and the glass wall ---------------------------------------------------------------------------------
/** The tray runs over internal values x in [X0, X1]; world x = TR.ox + TR.s x. */
export const TR = Object.freeze({ ox: -3.85, s: 0.5, X0: -2.8, X1: 4.0, z: 0.1, lane: 0.3, depth: 0.3, base: 0.05, rim: 0.08, sy: 2.4 });
export const tx = (x) => TR.ox + TR.s * x;
const FLOOR_T = TOP + TR.base;
/** The stone tray: floor, rims, and a low stone divider between the two lanes. */
export function saltTray(id, o = {}) {
  const x0 = tx(TR.X0) - 0.08; const x1 = tx(TR.X1) + 0.08; const W = x1 - x0; const cx = (x0 + x1) / 2; const D = 2 * (TR.lane + TR.depth / 2) + 0.16; const y = TOP + TR.base / 2; const ry = TOP + TR.base + TR.rim / 2;
  const m = { kind: 'slab', material: 'stone', channel: 1, ...sh(o) };
  return [
    { id: `${id}-floor`, ...m, tint: '#2e2a26', pos: [cx, y, TR.z], size: [W, TR.base, D], g: 120 },
    { id: `${id}-rimB`, ...m, tint: '#57514a', pos: [cx, ry, TR.z - D / 2 + 0.04], size: [W, TR.rim, 0.08], g: 30 },
    { id: `${id}-rimF`, ...m, tint: '#57514a', pos: [cx, ry, TR.z + D / 2 - 0.04], size: [W, TR.rim, 0.08], g: 30 },
    { id: `${id}-rimL`, ...m, tint: '#57514a', pos: [x0 + 0.04, ry, TR.z], size: [0.08, TR.rim, D - 0.16], g: 20 },
    { id: `${id}-rimR`, ...m, tint: '#57514a', pos: [x1 - 0.04, ry, TR.z], size: [0.08, TR.rim, D - 0.16], g: 20 },
  ];
}
/** The lane centres: noise in front, signal behind. */
export const LANE = Object.freeze({ noise: TR.z + TR.lane, signal: TR.z - TR.lane });
const inTray = (x) => Math.min(TR.X1, Math.max(TR.X0, x));
/**
 * One heap of salt as grains: N(mu, s^2) scaled to height peak·pdf, n grains on the quantiles; grains beyond the wall at c
 * take the tone `beyond`, so the count beyond is round(n (1 − Φ((c − mu)/s))). Two clouds: near side and far side.
 */
export function saltHeap(id, lane, mu, s, c, n, tones, o = {}) {
  const z = LANE[lane]; const hk = o.height ?? 1; const p0 = c === null ? 1 : cdfNormal((c - mu) / s); const nb = Math.round(n * (1 - p0)); const na = n - nb;
  const at = (q, j) => { const x = inTray(mu + s * invNormal(Math.min(0.9995, Math.max(0.0005, q)))); const h = TR.sy * hk * pdfNormal(x, mu, s); return [tx(x) + 0.012 * (hash(j, 61) - 0.5), FLOOR_T + 0.006 + h * hash(j, 63) ** 0.7, z + TR.depth * (hash(j, 65) - 0.5)]; };
  const order = (j, m) => (j * 7919) % Math.max(1, m);
  return [
    ...(na > 0 ? [{ id: `${id}-near`, kind: 'cloud', material: 'salt', tone: tones[0], body: false, g: na, k: 0.95, points: (j) => at((p0 * (order(j, na) + 0.5)) / na, j), ...sh(o) }] : []),
    ...(nb > 0 ? [{ id: `${id}-far`, kind: 'cloud', material: 'salt', tone: tones[1], body: false, g: nb, k: 1.15, points: (j) => at(p0 + ((1 - p0) * (order(j, nb) + 0.5)) / nb, j + 5000), ...sh(o) }] : []),
  ];
}
export const NOISE_T = ['salt', 'ink']; export const SIGNAL_T = ['rust', 'gold'];
/** Both heaps: noise N(0, 1) in front, signal N(d, sS^2) behind, the wall at c (null: no wall). */
export const heapsPair = (id, d, c, o = {}) => [
  ...saltHeap(`${id}-n`, 'noise', 0, o.sN ?? 1, c, o.n ?? 800, NOISE_T, { height: o.hn ?? 1, ...sh(o) }),
  ...saltHeap(`${id}-s`, 'signal', d, o.sS ?? 1, c, o.n ?? 800, o.signalTones ?? SIGNAL_T, { height: o.hs ?? 1, ...sh(o) }),
];
/** The glass wall standing across both lanes on a stone sill at criterion c. */
export function glassWall(id, c, o = {}) {
  const x = tx(c); const D = 2 * (TR.lane + TR.depth / 2) + 0.02; const h = o.h ?? 0.6;
  return [
    { id: `${id}-sill`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a645c', pos: [x, FLOOR_T + 0.02, TR.z], size: [0.09, 0.04, D], g: 16, ...sh(o) },
    { id: `${id}-pane`, kind: 'slab', material: 'glass', channel: 2, tint: '#d8eef6', pos: [x, FLOOR_T + 0.04 + h / 2, TR.z], size: [0.025, h, D - 0.04], g: 60, ...sh(o) },
  ];
}
export const wallTop = (c, h = 0.6) => [tx(c), FLOOR_T + 0.04 + h, TR.z];
/** The ROC point (F, H) on the board, and a quill pressed to the board there. */
export const rocP = (F, H, h = 0.02) => bP(F, 1.8 * H, 1, h);
export function quill(id, F, H, o = {}) {
  const p = rocP(F, H, 0.03);
  return [
    { id: `${id}-nib`, kind: 'bar', material: 'wood', channel: 3, tint: '#e8dcc0', a: p, b: [p[0] + 0.1, p[1] + 0.22, p[2] + 0.12], thick: 0.014, g: 10, float: 'a quill held to the board by its thread', ...sh(o) },
    { id: `${id}-vane`, kind: 'extrude', material: 'wax', channel: 3, tint: '#f2ead8', pos: [p[0] + 0.1, p[1] + 0.22, p[2] + 0.12], rot: [0, 0, -0.45], outline: [[0, 0], [0.05, 0.06], [0.05, 0.2], [0, 0.26], [-0.03, 0.14]], depth: 0.006, bevel: 0.001, g: 14, float: 'the quill\'s vane', ...sh(o) },
  ];
}
/** A thread from the wall's top to the quill's nib. */
export const tie = (id, c, F, H, o = {}) => ({ id, float: 'a thread tied from the glass wall to the quill', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 3, tint: '#e0b04a', paths: [[wallTop(c), [wallTop(c)[0] * 0.5 + rocP(F, H)[0] * 0.5, Math.max(wallTop(c)[1], rocP(F, H)[1]) + 0.25, 0.3], rocP(F, H, 0.03)]], thick: 0.006, g: 50, ...sh(o) });
/** Gold dust under a traced ROC on the board: n grains under H(F). */
export const goldDust = (id, Hof, n = 500, o = {}) => ({ id, kind: 'cloud', material: 'gold', body: false, g: n, k: 1.1, points: (j) => { const F = hash(j, 71); return bP(F, 1.8 * Hof(F) * hash(j, 73), 1, 0.015); }, ...sh(o) });
/** Beads of a marble race on the tray: pairs [s, n] at d, each pair tied by a thread (gold where the signal bead is ahead). */
export function race(id, pairs, k, o = {}) {
  const at = (v, lane, i) => [tx(inTray(v)), FLOOR_T + 0.05, LANE[lane] + 0.02 * ((i % 3) - 1)];
  const show = pairs.slice(0, k);
  if (!show.length) return [];
  const won = show.map((p, i) => [p, i]).filter(([[s, n]]) => s > n).map(([[s, n], i]) => [at(s, 'signal', i), at(n, 'noise', i)]);
  return [
    { id: `${id}-s`, kind: 'spheres', material: 'glass', channel: 3, tint: '#e0a060', points: show.map(([s], i) => at(s, 'signal', i)), radius: 0.045, g: 10 * show.length, ...sh(o) },
    { id: `${id}-n`, kind: 'spheres', material: 'glass', channel: 3, tint: '#e8f2f6', points: show.map(([, n], i) => at(n, 'noise', i)), radius: 0.045, g: 10 * show.length, ...sh(o) },
    ...(won.length ? [{ id: `${id}-t`, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', straight: true, paths: won, thick: 0.006, g: 40, float: 'threads laid on the salt between each pair the signal bead wins', ...sh(o) }] : []),
  ];
}

// ---- the bell with two ropes ------------------------------------------------------------------------------------------------------
export const BL = Object.freeze({ x: -3.5, z: 0.1, top: TOP + 1.85, h: 0.55, cleat: [[-4.55, 0.55], [-2.45, 0.55]] });
/** The bell (props.bell, in its wooden frame) swinging by `swing`, two ropes from its crown to cleats on posts; pull k (0..1) each. */
export function alarmBell(id, swing, pull = [0, 0], o = {}) {
  const b = bell(id, { top: [BL.x, BL.top, BL.z], height: BL.h, swing, floorY: TOP, ...sh(o) });
  const crown = [BL.x, BL.top - 0.05, BL.z + 0.06];
  const posts = BL.cleat.map(([x, z], k) => [
    { id: `${id}-cpost${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a4632', a: [x, TOP, z], b: [x, TOP + 0.55, z], thick: 0.05, g: 12, ...sh(o) },
    { id: `${id}-cleat${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x - 0.07, TOP + 0.5, z + 0.03], b: [x + 0.07, TOP + 0.5, z + 0.03], thick: 0.022, g: 8, ...sh(o) },
  ]).flat();
  const ropes = BL.cleat.map(([x, z], k) => { const end = [x, TOP + 0.5, z + 0.03]; const mid = [lerp(crown[0], x, 0.5), lerp(crown[1], end[1], 0.5) - 0.18 * (1 - pull[k]), lerp(crown[2], z, 0.5)]; return { id: `${id}-rope${k}`, kind: 'tubes', material: 'thread', channel: 3, tint: k ? '#8fb0c8' : '#d08a5a', paths: [[crown, mid, end]], thick: 0.014, g: 40, float: 'a rope tied from the bell\'s crown to its cleat', ...sh(o) }; });
  return [...b.pieces, ...posts, ...ropes];
}

// ---- the balance with a sliding fulcrum -----------------------------------------------------------------------------------------
export const BA = Object.freeze({ cx: -3.7, z: 0.15, y: TOP + 1.0, arm: 1.4, s: 0.45 });
/** World x of evidence value v on the beam. */
export const bx = (v) => BA.cx + BA.s * v;
/**
 * The beam ruled in evidence (values −3 … 4) rests on an iron prism at value f, which slides along a stone rail; pans on chains
 * at the ends hold stones: nLeft (noise side) and nRight (signal side). tilt is the beam's angle (computed by the caller).
 */
export function slideBalance(id, f, nLeft, nRight, tilt = 0, o = {}) {
  const px = bx(f); const py = BA.y; const L = BA.cx - 1.5 - px; const R = BA.cx + 1.5 - px; const m = { channel: 1, ...sh(o) };
  const on = (u, w = 0) => [px + u * Math.cos(tilt) - w * Math.sin(tilt), py + u * Math.sin(tilt) + w * Math.cos(tilt), BA.z];
  const ends = [on(L), on(R)]; const drop = 0.5;
  const pans = ends.map((e, k) => {
    const rim = [e[0], e[1] - drop, e[2]]; const r = 0.22; const n = k ? nRight : nLeft;
    const stones = range(Math.max(0, Math.min(12, n))).map((i) => [rim[0] + 0.1 * Math.cos(2.4 * i) * Math.min(1, i / 3), rim[1] - 0.035 + 0.045 * Math.floor(i / 5), rim[2] + 0.1 * Math.sin(2.4 * i) * Math.min(1, i / 3)]);
    return [
      ...[0, 1, 2].map((q) => { const a = Math.PI / 2 + (q * 2 * Math.PI) / 3; return chain(`${id}-ch${k}${q}`, [e[0], e[1] - 0.02, e[2]], [rim[0] + r * 0.95 * Math.cos(a), rim[1], rim[2] + r * 0.95 * Math.sin(a)], { link: 0.05, thick: 0.007, ...m }); }),
      { id: `${id}-pan${k}`, kind: 'lathe', material: 'brass', channel: 2, pos: [rim[0], rim[1] - 0.07, rim[2]], profile: [[0, 0.016], [r * 0.6, 0.022], [r * 0.9, 0.045], [r, 0.07], [r * 1.04, 0.075], [r * 0.92, 0.024], [r * 0.6, 0], [0, -0.004]], g: 50, ...sh(o) },
      ...(stones.length ? [{ id: `${id}-stones${k}`, kind: 'spheres', material: 'stone', channel: 2, points: stones, radius: 0.035, g: 8 * stones.length, ...sh(o) }] : []),
    ];
  }).flat();
  const ticks = range(8).map((i) => { const u = bx(i - 3) - px; return [on(u, 0.07).map((q, d) => (d === 2 ? q + 0.03 : q)), on(u, 0.12).map((q, d) => (d === 2 ? q + 0.03 : q))]; });
  return [
    { id: `${id}-rail`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a544c', pos: [BA.cx + 0.05, TOP + 0.06, BA.z], size: [3.4, 0.12, 0.26], g: 60, ...sh(o) },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [px, TOP + 0.12, BA.z], b: [px, py - 0.07, BA.z], thick: 0.04, g: 20, ...sh(o) },
    { id: `${id}-prism`, kind: 'extrude', material: 'iron', channel: 1, pos: [px, py - 0.075, BA.z], outline: [[-0.06, 0], [0.06, 0], [0, 0.075]], depth: 0.14, bevel: 0.002, g: 10, ...sh(o) },
    { id: `${id}-beam`, kind: 'extrude', material: 'brass', channel: 1, pos: [px, py, BA.z], rot: [0, 0, tilt], outline: [[L - 0.04, 0], [R + 0.04, 0], [R + 0.04, 0.07], [L - 0.04, 0.07]], depth: 0.05, bevel: 0.008, g: 80, ...sh(o) },
    { id: `${id}-ticks`, float: 'iron ticks set into the beam\'s face', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: ticks, thick: 0.006, g: 30, ...sh(o) },
    { id: `${id}-needle`, kind: 'bar', material: 'iron', channel: 1, a: on(0, 0.07).map((q, d) => (d === 2 ? q + 0.04 : q)), b: on(0, 0.45).map((q, d) => (d === 2 ? q + 0.04 : q)), thick: 0.01, g: 8, float: 'a pointer fixed upright on the beam over the fulcrum', ...sh(o) },
    ...pans,
  ];
}
/** The beam's tilt for the stones' torque about the fulcrum, clamped (left pan heavier tips left down). */
export const tiltOf = (f, nL, nR) => { const L = BA.cx - 1.5 - bx(f); const R = BA.cx + 1.5 - bx(f); const t = nL * L + nR * R; return Math.max(-0.16, Math.min(0.16, 0.05 * t)); };

// ---- the reading lens ----------------------------------------------------------------------------------------------------------
/** A lens in a brass rim on a brass arm from a post on a stone foot; the lens hangs over (x, z) at height y. */
export function readingLens(id, x, z, y, r = 0.32, o = {}) {
  const postX = x; const postZ = z - r - 0.28; const m = { channel: 1, ...sh(o) };
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', pos: [postX, TOP, postZ], profile: [[0, 0], [0.2, 0], [0.2, 0.05], [0.12, 0.08], [0, 0.08]], g: 30, ...m },
    { id: `${id}-post`, kind: 'bar', material: 'brass', a: [postX, TOP + 0.08, postZ], b: [postX, y + 0.12, postZ], thick: 0.03, g: 16, ...m },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', a: [postX, y + 0.1, postZ], b: [x, y, z - r + 0.01], thick: 0.022, g: 16, ...m },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', pos: [x, y, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.02, g: 30, ...m },
    { id: `${id}-glass`, kind: 'lens', material: 'glass', channel: 2, pos: [x, y, z], rot: [Math.PI / 2, 0, 0], radius: r - 0.01, thick: 0.05, g: 60, ...sh(o) },
  ];
}
