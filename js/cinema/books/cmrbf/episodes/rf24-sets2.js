/**
 * Film rf24 (book cmrbf): its last six scenes as sets for the shared dive kit (shadows, threshold, relative, two, merge, coda).
 * Two lamps 6.5 cm apart (to scale) throw two shadows of one post onto a wall; the shadows stand where the lamps' rays through
 * the post land (rf24-film.js shadowGap), so their gap over the wall's distance is the post's disparity against the wall. The
 * board plots the computed disparities and thresholds; the bridge scenes preview the dives with threads, dunes and bells.
 */
import { set, lab, win, floor, txt, TOP, range, plotBoard, curve, bars, baseLine, bP, planMapZ, lamp, wallZ, shadowOnZ, bar, threads, dune, bell, EYE_TINT } from './rf24-kit.js';
import { slate } from './rf07-sets.js';
import { beatOf } from './rf14-sets.js';
import { sayT, gold, boardLab, objLab, SL, shore } from './rf24-sets.js';
import { T4, T5, T6 } from './rf24-play.js';
import * as V from './rf24-values.js';

const fmt = V.fmt; const I = V.I; const F = V.F; const S = V.S;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (u) => { const v = cl(u, 0, 1); return v * v * (3 - 2 * v); };

// ================================================ the wall: two lamps, a post, two shadows ======================================
/** The wall's plan: the lamps' midpoint at (−3.8, 1.45) looking away from the camera, 6.4 floor units a metre; the wall faces us. */
export const WP = planMapZ(-3.8, 1.6, 6.4);
export const POST_T = 0.11; export const POST_H = 0.75; export const LAMP_H = 0.6; export const FLAME_H = LAMP_H * 0.56;
/** The lamps, post, wall and both shadows for a post at d (m) and a wall at W (m); the shadows' world x and width. */
export function wallScene(id, l, d, W, o = {}) {
  const g = F.shadowGap(I, d, W); const face = WP.at(0, W)[2]; const pp = WP.at(o.lat ?? 0, d);
  const L = ['left', 'right'].map((e) => { const w = WP.at(e === 'left' ? -I / 2 : I / 2, 0); return lamp(`${id}-${e[0]}`, w[0], w[2], LAMP_H); });
  const mag = W / d; const sw = POST_T * mag; const shH = Math.min(0.88, FLAME_H + (POST_H - FLAME_H) * mag);
  const xs = [g.ofLeft, g.ofRight].map((x) => WP.at(x, W)[0]);
  return {
    g, xs, face, sw,
    pieces: [
      ...L.flatMap((x) => x.pieces), wallZ(`${id}-wall`, face, -5.6, -2.0, 0.92),
      bar(`${id}-post`, [pp[0], TOP, pp[2]], [pp[0], TOP + POST_H, pp[2]], 'wood', POST_T, { tint: '#8a6a44', g: 30 }),
      ...xs.flatMap((x, k) => shadowOnZ(`${id}-sh${k}`, face, x, sw, shH)),
    ],
  };
}
/** The post's distance in the shadows scene: 0.25 m, then sliding back toward the wall, then forward again. */
export function postD(l) { const b = beatOf(l, T6); if (b <= 1) return 0.25; if (b === 2) return 0.25 + 0.17 * ease((l - T6[2] - 0.5) / 2.2); if (b === 3) return 0.42 - 0.17 * ease((l - T6[3] - 0.5) / 2.2); return 0.25; }
const DZ = (z) => 0.03 + (z - 0.5) / 2.6; const DD = (d) => 0.12 + 0.19 * d;
const shadowsSet = set('sw', (l) => {
  const b = beatOf(l, T6); const d = postD(l); const W = 0.5; const Wc = wallScene('sw-w', l, d, W);
  const disp = S.disparity({ I, Z: d, dZ: W - d }).exactArcmin;
  return [
    floor('sw-floor'), ...Wc.pieces,
    ...plotBoard('sw'), baseLine('sw-base'),
    curve('sw-d', range(60).map((k) => { const z = 0.5 + (2.5 * k) / 59; return [DZ(z), DD(S.disparity({ I, Z: z, dZ: 0.01 }).exactArcmin)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [gold('sw-pts', [1, 2].slice(0, b >= 5 ? 2 : 1).map((z) => bP(DZ(z), DD(S.disparity({ I, Z: z, dZ: 0.01 }).exactArcmin), 1, 0.05)), { r: 0.04 })] : []),
    sayT('sw-r0', `post ${fmt(d, 2)} m, wall 0.5: ${fmt(100 * Wc.g.gap, 2)} cm`, 0, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    sayT('sw-r1', `gap ÷ wall = ${fmt(disp, 1)}′: disparity`, 1, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    ...slate('sw-pf', l, T6, [[0, 'δ = v(Z) − v(Z + dZ)'], [1, 'δ = I/Z − I/(Z + dZ)'], [1, '  = I dZ/(Z(Z + dZ))'], [2, 'dZ ≪ Z:  δ ≈ I dZ/Z²'], [3, `Z 1, dZ 0.01: ${V.DISP.exact}′, ${V.DISP.approx}′`], [4, 'ratio (Z + dZ)/Z = 1 + dZ/Z'], [5, `Z 2: ${V.DISP.exact2}′, error ${V.DISP.rel2}`]], { h: 0.165, pos: SL }),
  ];
}, (l) => [
  objLab('sh', 'two shadows of one post', [-3.8, TOP + 0.05, -1.2], l, 1.0, 21.0, 'gold'),
  boardLab('d', 'gold: disparity of 1 cm against Z, 0.5 to 3 m', l, 7.6, 21.0),
]);

// ================================================ threshold: the smallest step ===================================================
const LY = (mm) => 0.15 + 0.42 * (Math.log10(mm) + 0.5); // millimetres on a log scale, 0.3 mm to 3 m
const thresholdSet = set('tr', (l) => {
  const b = beatOf(l, T5); const Wc = wallScene('tr-w', l, 0.25, 0.5);
  const mm = V.TZ.map((z) => 1000 * S.depthThreshold({ etaArcsec: V.ETA, Z: z, I }));
  return [
    floor('tr-floor'), ...Wc.pieces,
    ...plotBoard('tr'), baseLine('tr-base'),
    ...(b >= 2 ? [bars('tr-b', mm.slice(0, b >= 3 ? 4 : 2).map(LY), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayT('tr-r0', b >= 3 ? `10 m: ${V.THR.mm[2]} mm;  50 m: ${V.THR.far} m` : b >= 2 ? `1 m: ${V.THR.mm[0]} mm;  2 m: ${V.THR.mm[1]} mm` : `η = ${V.ETA}″ = ${V.SENS.etaMin}′`, 0, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    sayT('tr-r1', b >= 3 ? `twice as far: ×${V.THR.ratio} (Z squared)` : 'the smallest step registered', 1, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    ...slate('tr-pf', l, T5, [[0, 'η = I dZ/Z²  ⇒  dZ_min = η Z²/I'], [1, `η = ${V.ETA}″ = ${fmt(((V.ETA / 3600) * Math.PI / 180) * 1e5, 2)} × 10⁻⁵ rad`], [2, `1 m: ${V.THR.mm[0]} mm;  2 m: ${V.THR.mm[1]} mm`], [3, `10 m: ${V.THR.mm[2]} mm;  50 m: ${V.THR.far} m`], [4, 'far: perspective, size, haze, parallax']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('b', 'gold bars, log scale: smallest step at 1, 2, 10, 50 m', l, 7.6, 17.6)]);

// ================================================ relative: the scale is missing =================================================
/** The relative scene: post and wall slide toward the lamps together, keeping W/d = 2, so the gap stays 6.5 cm. */
export function pairAt(l) { const b = beatOf(l, T5); const u = b >= 4 ? ease((l - T5[4] - 0.5) / 2.0) : 0; return { d: 0.25 - 0.05 * u, W: 0.5 - 0.1 * u }; }
const relativeSet = set('rl', (l) => {
  const b = beatOf(l, T5); const p = pairAt(l); const Wc = wallScene('rl-w', l, p.d, p.W);
  return [
    floor('rl-floor'), ...Wc.pieces,
    ...plotBoard('rl'), baseLine('rl-base'),
    ...(b >= 1 ? [bars('rl-b', V.REL.cm.map((c) => 0.9 * Number(c)), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayT('rl-r0', b >= 4 ? `post ${fmt(p.d, 2)}, wall ${fmt(p.W, 2)}: gap ${fmt(100 * Wc.g.gap, 2)} cm` : `1′: ${V.REL.cm[0]} cm at 0.5 m, ${V.REL.cm[1]} at 2 m`, 0, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    sayT('rl-r1', b >= 4 ? 'the same gap at two distances' : 'one disparity, two depths', 1, { x: -5.9, y: TOP + 1.4, z: -2.15 }),
    ...slate('rl-pf', l, T5, [[0, 'dZ = δ Z²/I'], [1, `δ = 1′:  ${V.REL.cm[0]} cm,  ${V.REL.cm[1]} cm`], [2, `(2/0.5)² = ${V.REL.ratio}`], [3, 'scale from vergence, vertical δ, size'], [4, 'gap = I (W − d)/d: only W/d']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('b', 'gold bars: depth of 1′ at 0.5 m and at 2 m (cm)', l, 4.4, 17.6), objLab('w', 'post and wall slide together: one gap', [-3.8, TOP + 0.05, 1.95], l, 14.4, 17.6, 'gold')]);

// ================================================ two: threads between two rows (bridge) ========================================
export const ROW = Object.freeze({ xs: [-4.6, -2.9, -1.2], zL: -1.15, zR: 1.15 });
/** The bridge's threads: every left lantern to every right lantern (n² of them); the true ones join equal places. */
export function rowThreads(l) {
  const b = beatOf(l, T5); const n = ROW.xs.length; const pairs = [];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) pairs.push({ i, j, ok: i === j });
  return { b, pairs, n };
}
const twoSet = set('tw', (l) => {
  const { b, pairs } = rowThreads(l);
  const lamps = ['L', 'R'].flatMap((s) => ROW.xs.map((x, k) => lamp(`tw-${s}${k}`, x, s === 'L' ? ROW.zL : ROW.zR, 0.5)));
  const fl = (s, k) => lamps[(s === 'L' ? 0 : 3) + k].flame;
  const tr = pairs.filter((p) => p.ok).map((p) => [fl('L', p.i), fl('R', p.j)]); const fa = pairs.filter((p) => !p.ok).map((p) => [fl('L', p.i), fl('R', p.j)]);
  return [
    floor('tw-floor'), ...lamps.flatMap((L) => L.pieces),
    threads('tw-true', tr, { tint: '#e0b04a', thick: 0.012 }),
    threads('tw-false', fa, { tint: '#9a948a', thick: 0.006, alpha: b >= 1 ? 0.35 : 1 }),
    sayT('tw-r0', `${pairs.length} threads, ${tr.length} true, ${fa.length} false`, 0, { x: -5.4, h: 0.2 }),
    sayT('tw-r1', ['every left lantern to every right one', 'uniqueness: one thread a lantern', 'continuity: neighbours agree', 'ordering: true threads never cross', 'the dive: which threads survive'][b], 1, { x: -5.4, h: 0.2 }),
    ...slate('tw-pf', l, T5, [[0, `n alike: n² pairs, n true; n = 3: ${V.CAND[1].total}`], [1, 'uniqueness: one partner each'], [2, 'continuity: smooth disparity'], [3, 'ordering: same order, both eyes'], [4, 'dive: which goes with which']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('rw', 'back row: left eye; front row: right eye', [-2.9, TOP + 0.05, 1.75], l, 1.0, 17.6, 'gold')]);

// ================================================ merge: dunes and bells (bridge) ================================================
export const DUNE = Object.freeze({ X: -4.35, U: 1.1, H: 0.85, Z: 0.0 });
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
/** The two dunes' summed height at plan x for separation D (σ = 0.5). */
export const duneH = (X, D) => { const x = (X - DUNE.X) / DUNE.U; return DUNE.H * (gauss(x, -D / 2, V.SIGMA) + gauss(x, D / 2, V.SIGMA)) / 2; };
/** Which bell sounds at film moment l: the rivalry toy's dominance, its model seconds the film's (0 or 1). */
export function ringing(l) { const sw = V.RIVAL.r1.switches; let k = 0; for (const t of sw) if (t <= l + 3) k += 1; return k % 2; }
export const mergeD = (l) => { const b = beatOf(l, T5); return b === 1 ? 0.5 + 1.0 * ease((l - T5[1] - 0.5) / 2.2) : b >= 2 ? 1.5 : 0.5; };
const mergeSet = set('mg', (l) => {
  const b = beatOf(l, T5); const D = mergeD(l); const r = ringing(l);
  const bells = [0, 1].flatMap((k) => bell(`mg-b${k}`, { top: [-2.2 + 1.3 * k, TOP + 1.1, 0.0], height: 0.48, floorY: TOP, swing: (k === r ? 0.32 : 0) * Math.sin(l * 5) }).pieces);
  const peaks = S.sizeDisparity({ D, sigma: V.SIGMA }).peaks.length;
  return [
    floor('mg-floor'), dune('mg-dune', (X) => duneH(X, D), DUNE.X - 1.7, DUNE.X + 1.7, TOP, { g: 2000, d: 1.3, z: DUNE.Z }), ...bells,
    sayT('mg-r0', `dunes ${fmt(D, 2)} apart: ${peaks === 1 ? 'one summit' : 'two summits'}`, 0, { x: -5.4, h: 0.2 }),
    sayT('mg-r1', `bell ${r + 1} rings (our rivalry toy)`, 1, { x: -5.4, h: 0.2 }),
    ...slate('mg-pf', l, T5, [[0, 'Panum\'s area: fusion near the horopter'], [1, `σ = ${V.SIGMA}:  D ≤ 2σ = ${V.FUSE.limit} fuses`], [2, 'monocular strip: a depth edge'], [3, 'rivalry: competition + fatigue'], [4, 'dive: dunes, a fence, two bells']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('du', 'two dunes: two images', [-4.4, TOP + 0.05, 1.5], l, 1.0, 17.6, 'gold'), lab('bl', 'bells take turns', [-1.95, TOP + 0.05, 1.2], { tone: 'light', size: 'xs', alpha: win(l, 10.6, 11.2, 17.6, 17.9) })]);

// ================================================ coda ===========================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...shore('cd-s', 0.4, l).pieces]);

export const SETS2 = { shadows: shadowsSet, threshold: thresholdSet, relative: relativeSet, two: twoSet, merge: mergeSet, coda: codaSet };
void T4; void txt; void EYE_TINT;
