/**
 * Deep dive rf24d1 of the CMRB foundations (book cmrbf), "Which goes with which" (plan section 4, rf24 dive 1; coverage/s6.json
 * ch24.D.1-D.3), branching from rf24's scene `two`. Two rows of identical lanterns stand for the two eyes' images of alike
 * features; every thread between them is a candidate match. Scenes: threads (n² candidates, n true), dots (a random-dot
 * stereogram from a seeded generator: the square no single image holds is found by matching), rules (uniqueness, continuity,
 * ordering, and a thin pole that breaks ordering), blind (the venetian blind) and network (cooperation along a depth plane,
 * competition along lines of sight, the shunting network's end state). The narration is ours; the constraints are standard
 * (Pollefeys's tutorial), the false-match symmetry is Ng and Farell's.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { cup } from './rf03-kit.js';
import { set, floor, txt, TOP, range, plotBoard, curve, bars, baseLine, bP, planMapZ, lamp, wallZ, bar, threads, post, beam, EYE_TINT } from './rf24-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { T5, deskCam, staged, phonePat, SLATEP } from './rf24-play.js';
import { sayT, gold, boardLab, objLab, SL } from './rf24-sets.js';
import * as V from './rf24-values.js';

export { PROOFS } from './rf24-rigor.js';
const fmt = V.fmt; const I = V.I; const F = V.F; const S = V.S;

// ---- the screenplay ---------------------------------------------------------------------------------------------------------------
const ROWS = fr([-3.75, -1.55, 0.1], 4.9); const TRAYS = fr([-3.85, -1.6, -0.35], 4.4); const WALLD = fr([-3.8, -1.4, 0.2], 4.4); const CUPS = fr([-3.7, -1.5, 0.0], 4.6); const BOARD = fr([-0.75, -0.40, -0.1], 2.7);
export const OBJ = Object.freeze({ threads: { o: ROWS, p: BOARD, w: SLATEP }, dots: { o: TRAYS, p: BOARD, w: SLATEP }, rules: { o: WALLD, p: BOARD, w: SLATEP }, blind: { o: ROWS, p: BOARD, w: SLATEP }, network: { o: CUPS, p: BOARD, w: SLATEP } });
/** One letter a beat: o close on the thing (no board, no slate), w the whole set while a slate line is spoken, p while the board is read. */
export const DPAT = Object.freeze({ threads: 'oovpo', dots: 'oooop', rules: 'ooowo', blind: 'opoov', network: 'oowoo' });
export const PAT = phonePat(DPAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const sc = (o) => { const beats = o.beats.map((b, i) => ({ ...b, at: T5[i] })); const s1 = { ...o, beats, dur: 17.6 }; return { ...s1, shots: shotsOf(beats), camera: deskCam(s1, DPAT[o.id], OBJ[o.id].o.look, o.id === 'dots' ? 5.2 : 6.6) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const C = V.CAND; const DT = V.DOTS; const BL = V.BLIND; const NT = V.NET;

export const PLAY = Object.freeze(kd({
  id: 'rf24d1',
  title: 'Which goes with which',
  scenes: [
    sc({ id: 'threads', title: 'Every thread', model: 'identical lanterns: our picture of alike features', beats: [
      B('Correspondence: which feature in one eye is which in the other?', 'correspondence problem'),
      B(`n alike features an eye give n² pairings: ${C[0].total} for 2, ${C[2].total} for 4.`),
      B(`Only n are true: ${C[0].wrong} false for 2, ${C[2].wrong} for 4, ${C[3].wrong} for 10.`),
      B(`The false share is 1 − 1/n: ${C[0].share}, ${C[2].share}, ${C[3].share}.`),
      B('False pairings lie mirror-symmetric about the true ones.'),
    ] }),
    sc({ id: 'dots', title: 'A square no eye sees', model: 'our stereogram: 16 × 16 seeded dots, a square shifted 2', beats: [
      B('A random-dot stereogram: each image alone is noise.', 'random-dot stereogram'),
      B('In the right image a central square is taken from two places along.'),
      B(`Slide one over the other: the surround matches at ${DT.surround}, the square at ${DT.centre}.`),
      B('So matching comes before shape: the square appears only in depth.'),
      B('Neither image alone holds the square: its edges are invisible in each.'),
    ] }),
    sc({ id: 'rules', title: 'Three rules and a pole', model: 'our pole: 30 cm away, the wall 60 cm', beats: [
      B('Uniqueness: one partner each; a window\'s reflection breaks it.', 'uniqueness'),
      B('Continuity: disparity changes smoothly, except at the edges that matter most.', 'continuity'),
      B('Ordering: on one opaque surface both eyes keep the same order.', 'ordering'),
      B('A thin pole before a wall: the mark between its sight lines swaps.'),
      B('Left eye: pole right of the mark; right eye: pole left of it.'),
    ] }),
    sc({ id: 'blind', title: 'A venetian blind', model: 'the bars of the c15 model', beats: [
      B(`Left bars every 3, right bars every 2: periods in the ratio ${BL.ratio}.`, 'venetian blind'),
      B(`Each right bar takes its nearest left bar: disparities ${BL.ds.slice(0, 3).join(', ')}, repeating.`),
      B(`Of ${BL.total} candidates within two, ${BL.removed} share a sight line with a fixation match.`),
      B(`Those ${BL.removed} are removed, ${BL.kept} kept: the slats tilt, which neither image shows.`),
      B('The surface judges the matches, not the single dot (c15).'),
    ] }),
    sc({ id: 'network', title: 'Helping and competing', model: 'our network: gains 1.5 and 6, input 0.3 a unit', beats: [
      B('One unit for each candidate, set by its position and disparity.'),
      B('Units in one depth plane help each other: continuity.', 'cooperation'),
      B('Units on one line of sight compete: uniqueness, the off-surround of rf13.', 'competition'),
      B(`True matches end at ${NT.right.join(', ')}; false at ${NT.d1} and ${NT.d2}.`),
      B('Where cortex does this globally is still open.'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets ---------------------------------------------------------------------------------------------------------------------
/** Two rows of n lanterns (the left eye's at the back, the right eye's in front) and all n² threads; true ones gold. */
export const ROW = Object.freeze({ x0: -5.2, x1: -2.4, zL: -0.8, zR: 0.8 });
export const rowX = (k, n) => (n === 1 ? (ROW.x0 + ROW.x1) / 2 : ROW.x0 + ((ROW.x1 - ROW.x0) * k) / (n - 1));
export function rows(id, n, o = {}) {
  const L = range(n).map((k) => lamp(`${id}-L${k}`, rowX(k, n), ROW.zL, 0.45)); const R = range(n).map((k) => lamp(`${id}-R${k}`, rowX(k, n), ROW.zR, 0.45));
  const pairs = []; for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) pairs.push([i, j]);
  const tr = pairs.filter(([i, j]) => i === j).map(([i, j]) => [L[i].flame, R[j].flame]); const fa = pairs.filter(([i, j]) => i !== j).map(([i, j]) => [L[i].flame, R[j].flame]);
  return { pairs, pieces: [...L.flatMap((x) => x.pieces), ...R.flatMap((x) => x.pieces), threads(`${id}-true`, tr, { tint: '#e0b04a', thick: 0.012 }), ...(fa.length ? [threads(`${id}-false`, fa, { tint: '#b7afa2', thick: 0.006, alpha: o.dim ?? 1 })] : [])] };
}
export const nAt = (l) => (beatOf(l, T5) === 0 ? 2 : 4);
const threadsSet = set('th', (l) => {
  const b = beatOf(l, T5); const n = nAt(l); const R = rows('th-r', n, { dim: b >= 2 ? 0.45 : 1 });
  return [
    floor('th-floor'), ...R.pieces,
    ...plotBoard('th'), baseLine('th-base'),
    ...(b >= 3 ? [bars('th-b', C.map((c) => 1.9 * Number(c.share)), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayT('th-r0', `${n} a row: ${R.pairs.length} threads, ${n} true`, 0),
    sayT('th-r1', b >= 4 ? 'false ones mirror the true' : 'gold: true;  grey: false', 1),
    ...slate('th-pf', l, T5, [[0, 'which left goes with which right?'], [1, 'n × n = n² pairings'], [2, 'n true,  n² − n false'], [3, '(n² − n)/n² = 1 − 1/n'], [4, 'false: symmetric about true']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('rw', 'back row: the left eye; front row: the right eye', [-3.8, TOP + 0.05, 1.45], l, 1.0, 17.6, 'gold'), boardLab('b', 'gold bars: false share for n = 2, 3, 4, 10', l, 10.6, 17.6)]);

// ---- dots: Julesz's random-dot stereogram, two trays of 16 × 16 dots ------------------------------------------------------------------
/** Two trays side by side (left image, right image); cell size C; the right tray slides onto the left one in the third caption. */
export const DOT = Object.freeze({ C: 0.09, xL: -4.75, xR: -2.95, z: 0.0, y: TOP + 0.13 });
const trayAt = (x0) => (cx, cy) => [x0 + (cx - 7.5) * DOT.C, DOT.y, DOT.z + (cy - 7.5) * DOT.C];
const tray = (id, x) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#ece6d6', pos: [x, TOP + 0.04, DOT.z], size: [16 * DOT.C + 0.06, 0.03, 16 * DOT.C + 0.06], g: 40 });
/** Dots of an image as two bodies (dark and pale), each cell at at(x, y), lifted by lift(x, y). */
const dotImage = (id, img, at, lift = () => 0) => {
  const dark = []; const pale = [];
  img.forEach((row, cy) => row.forEach((v, cx) => { const p = at(cx, cy); (v ? dark : pale).push([p[0], p[1] + lift(cx, cy), p[2]]); }));
  // black dots on a pale tray, as Julesz printed them: only the dark half of the cells needs a bead (cheap on a weak GPU)
  return [{ id: `${id}-d`, kind: 'spheres', material: 'stone', channel: 1, tint: '#16181b', points: dark, radius: 0.04, g: 160, float: 'dots laid on a tray', dots: dark, pale }];
};
/** Where the right tray stands at moment l: beside the left one, then slid on top of it at a disparity d (cells): 0, then 2. */
export function slideAt(l) {
  const b = beatOf(l, T5); if (b <= 1) return { x: DOT.xR, d: null };
  const t = l - T5[2]; const gap = DOT.xR - DOT.xL;
  if (b === 2 && t < 1.6) { const u = Math.min(1, Math.max(0, (t - 0.2) / 1.2)); const e = u * u * (3 - 2 * u); return { x: DOT.xR - gap * e, d: e >= 1 ? 0 : null }; }
  if (b === 2) { const u = Math.min(1, Math.max(0, (t - 1.7) / 0.8)); const e = u * u * (3 - 2 * u); return { x: DOT.xL + 2 * DOT.C * e, d: e >= 1 ? 2 : e <= 0 ? 0 : null }; }
  return { x: DOT.xL + 2 * DOT.C, d: 2 };
}
const MX = (d) => 0.1 + (d + 4) / 10; const MY = (f) => 0.15 + 1.6 * f;
const dotsSet = set('dt', (l) => {
  const b = beatOf(l, T5); const r = DT.r; const s = slideAt(l); const over = s.x < DOT.xR - 1e-9;
  const rise = b >= 3 ? Math.min(1, Math.max(0, (l - T5[3] - 0.3) / 1.0)) * 0.22 : 0;
  const sqLift = (cx, cy) => (DT.sq(cx, cy) ? rise : 0);
  // matched cells (the right image's cell over the left image's cell d along agrees): gold beads above the sliding tray
  const agree = s.d === null ? [] : r.right.flatMap((row, cy) => row.map((v, cx) => [cx, cy, v]).filter(([cx, cy, v]) => cx + s.d < r.n && r.left[cy][cx + s.d] === v && (s.d === 2 ? DT.sq(cx, cy) : DT.out(cx, cy))).map(([cx, cy]) => { const p = trayAt(s.x)(cx, cy); return [p[0], p[1] + 0.06 + sqLift(cx, cy) + (over ? 0.02 : 0), p[2]]; }));
  const ds = range(9).map((k) => k - 4);
  return [
    floor('dt-floor'), tray('dt-tL', DOT.xL), ...(s.d !== null && over ? [] : dotImage('dt-L', r.left, trayAt(DOT.xL))), // once slid home, the left image's beads lie under the right tray, unseen ...(over ? [] : [tray('dt-tR', DOT.xR)]),
    ...dotImage('dt-R', r.right, (cx, cy) => { const p = trayAt(s.x)(cx, cy); return [p[0], p[1] + (over ? 0.05 : 0), p[2]]; }, sqLift),
    ...(rise > 0 ? [{ id: 'dt-sq', kind: 'slab', material: 'glass', channel: 2, tint: '#e0b04a', pos: [trayAt(s.x)(7.5, 7.5)[0], DOT.y + 0.02 + rise - 0.06, DOT.z], size: [(r.hi - r.lo) * DOT.C, 0.01, (r.hi - r.lo) * DOT.C], g: 30, float: 'the matched square lifted on a pane of glass' }] : []),
    ...(agree.length ? [{ id: 'dt-agree', kind: 'spheres', material: 'gold', channel: 3, points: agree, radius: 0.014, g: 120, float: 'gold beads marking matched cells' }] : []),
    ...plotBoard('dt'), baseLine('dt-base'),
    curve('dt-c', ds.map((d) => [MX(d), MY(F.match2d(r.left, r.right, d, DT.sq))]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('dt-s', ds.map((d) => [MX(d), MY(F.match2d(r.left, r.right, d, DT.out))]), { thick: 0.008 }),
    sayT('dt-r0', s.d === 2 ? `at d ${DT.centre}: the square matches (${DT.centreF})` : s.d === 0 ? `at d ${DT.surround}: the surround matches` : `${DT.cells} dots an image; square ${DT.side} × ${DT.side}`, 0),
    sayT('dt-r1', b >= 3 ? 'the square rises: it is nearer' : over ? 'gold: cells that agree' : 'left image; right image', 1),
    ...slate('dt-pf', l, T5, [[0, 'each image alone: random dots'], [1, 'right square = left square, 2 along'], [2, `square at d = ${DT.centre}: ${DT.centreF}`], [2, `at d = 0 inside: ${DT.zeroInCentre}`], [3, 'depth first, shape after (Julesz)'], [4, 'no square in either image']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('m', 'match share by d: gold square, chalk rest', l, 10.6, 17.6), objLab('bd', 'left image, right image', [-3.85, TOP + 0.05, -1.0], l, 1.0, 7.2, 'gold')]);

// ---- rules: a thin pole before a wall breaks ordering --------------------------------------------------------------------------------
export const POLE = Object.freeze({ dp: 0.3, W: 0.6, m: 0.012 });
export const RP = planMapZ(-3.8, 1.45, 5.0);
const rulesSet = set('ru', (l) => {
  const b = beatOf(l, T5); const face = RP.at(0, POLE.W)[2]; const pl = RP.at(0, POLE.dp); const mk = RP.at(POLE.m, POLE.W);
  const eyes = ['left', 'right'].map((e) => RP.at(e === 'left' ? -I / 2 : I / 2, 0, 0.22));
  const o = F.order(I, [0, POLE.dp], [POLE.m, POLE.W]);
  return [
    floor('ru-floor'), wallZ('ru-wall', face, -5.5, -2.1, 0.55),
    { id: 'ru-mark', kind: 'slab', material: 'chalk', channel: 3, pos: [mk[0], TOP + 0.33, face + 0.058], size: [0.04, 0.4, 0.004], g: 30, float: 'a chalk mark painted on the wall' },
    bar('ru-pole', [pl[0], TOP, pl[2]], [pl[0], TOP + 0.7, pl[2]], 'iron', 0.03, { tint: '#3a3d42', g: 30 }),
    ...['left', 'right'].map((e, k) => post(`ru-eye${e[0]}`, eyes[k][0], eyes[k][2], 0.22, { tint: e === 'left' ? '#e2b8a8' : '#a8d8cc' })),
    ...(b >= 3 ? ['left', 'right'].flatMap((e, k) => [...beam(`ru-p${e[0]}`, eyes[k], (() => { const q = [pl[0], TOP + 0.22, pl[2]]; const dv = q.map((v, d) => v - eyes[k][d]); const L = Math.hypot(...dv); return q.map((v, d) => v - (0.04 * dv[d]) / L); })(), l, { tint: EYE_TINT[e], n: 40, thick: 0.008 }), ...beam(`ru-m${e[0]}`, eyes[k], [mk[0], TOP + 0.22, face + 0.12], l, { tint: EYE_TINT[e], n: 40, thick: 0.006 })]) : []),
    sayT('ru-r0', b >= 4 ? `pole: ${o.left ? 'left' : 'right'} of mark (L), ${o.right ? 'left' : 'right'} (R)` : ['uniqueness fails through glass', 'continuity fails at a depth edge', 'ordering holds on one surface', 'mark inside the pole\'s sight lines', ''][b], 0, { x: -5.9, y: TOP + 1.25, z: -2.15 }),
    sayT('ru-r1', 'pole 0.3 m, wall 0.6, mark 1.2 cm', 1, { x: -5.9, y: TOP + 1.25, z: -2.15 }),
    ...slate('ru-pf', l, T5, [[0, 'uniqueness: one partner'], [1, 'continuity: smooth, but edges'], [2, 'ordering: same order'], [3, `|m| < (I/2)(W − d)/d = ${fmt(100 * (I / 2) * (POLE.W - POLE.dp) / POLE.dp, 2)} cm`], [4, 'swapped order: ordering broken']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('pl', 'a thin pole before a marked wall', [-3.8, TOP + 0.05, 1.95], l, 1.0, 17.6, 'gold')]);

// ---- blind: the venetian blind --------------------------------------------------------------------------------------------------------
export const BX = (x) => -5.3 + 0.29 * x;
const blindSet = set('bl', (l) => {
  const b = beatOf(l, T5); const v = BL.v; const Lb = [0, 3, 6, 9]; const Rb = [0, 2, 4, 6, 8, 10];
  const pt = (x, z) => [BX(x), TOP + 0.3, z];
  const kept = v.kept.map((m) => [pt(m.xL, ROW.zL), pt(m.xR, ROW.zR)]); const fixed = v.kept.filter((m) => m.d === 0).map((m) => [pt(m.xL, ROW.zL), pt(m.xR, ROW.zR)]);
  const others = v.kept.filter((m) => m.d !== 0).map((m) => [pt(m.xL, ROW.zL), pt(m.xR, ROW.zR)]); const gone = v.removed.map((m) => [pt(m.xL, ROW.zL), pt(m.xR, ROW.zR)]);
  return [
    floor('bl-floor'),
    ...Lb.map((x, k) => post(`bl-L${k}`, BX(x), ROW.zL, 0.3, { tint: '#e2b8a8' })), ...Rb.map((x, k) => post(`bl-R${k}`, BX(x), ROW.zR, 0.3, { tint: '#a8d8cc' })),
    ...(b >= 1 ? [threads('bl-fix', fixed, { tint: '#e0b04a', thick: 0.012 }), threads('bl-kept', others, { tint: '#efe6cf', thick: 0.008 })] : []),
    ...(b >= 2 && b <= 2 ? [threads('bl-gone', gone, { tint: '#8a8276', thick: 0.006 })] : []),
    ...plotBoard('bl'), baseLine('bl-base'),
    ...(b >= 1 ? [bars('bl-d', BL.ds.map((d) => 0.5 + 0.4 * d), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayT('bl-r0', b >= 3 ? `${BL.removed} removed, ${BL.kept} kept` : b >= 1 ? `nearest: ${BL.ds.join(', ')}` : 'back: left bars 0, 3, 6, 9; front: right 0 … 10', 0),
    sayT('bl-r1', b >= 2 ? 'gold: fixation; grey: removed' : `period ratio ${BL.ratio}`, 1),
    ...slate('bl-pf', l, T5, [[0, `3/2 = ${BL.ratio}`], [1, `d: ${BL.ds.join(', ')}`], [2, `${BL.total} within |d| ≤ 2`], [3, `removed ${BL.removed}, kept ${kept.length}`], [4, 'slats tilt: a staircase']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('d', 'gold bars: each right bar\'s disparity', l, 4.4, 17.6), objLab('bb', 'back: left eye\'s bars; front: right eye\'s', [-3.8, TOP + 0.05, 1.3], l, 1.0, 17.6, 'gold')]);

// ---- network: cut-open cups in disparity space -------------------------------------------------------------------------------------------------
export const NX = (x) => -5.0 + 1.3 * x; export const NZ = (d) => -0.45 * d;
/** Cut-open cups (rf03's): a stone foot, a brass rod and rim, the liquid a lit column; a unit of activity stands H_PER high. */
export const CUP = Object.freeze({ R: 0.15, H: 0.75, H_PER: 1.2, S_PER: 0.1 });
const networkSet = set('nw', (l) => {
  const b = beatOf(l, T5); const t = NT.t; const lv = (k) => (b >= 3 ? CUP.H_PER * t.activity[k] : CUP.S_PER * t.strength[k]);
  const jars = t.matches.flatMap((m, k) => cup(`nw-j${k}`, NX(m.x), NZ(m.d), CUP.R, CUP.H, lv(k)));
  return [
    floor('nw-floor'), ...jars,
    ...plotBoard('nw'), baseLine('nw-base'),
    ...(b >= 3 ? [bars('nw-a', t.activity.map((a) => 3.2 * a), { thick: 0.1, g: 60, material: 'thread', tint: '#e0b04a' })] : [bars('nw-s', t.strength.map((s) => 0.5 * s), { thick: 0.1, g: 60, material: 'thread', tint: '#e0b04a' })]),
    sayT('nw-r0', b >= 3 ? `true: ${NT.right.join(', ')}` : 'a cup a pairing: across x, deep d', 0),
    sayT('nw-r1', b >= 3 ? `false: ${NT.d1}, ${NT.d2}` : b === 1 ? 'same disparity: they help' : b === 2 ? 'same line of sight: they compete' : 'middle row, d = 0: the true matches', 1),
    ...slate('nw-pf', l, T5, [[0, 'unit (x, d) for each pairing'], [1, 'same d, near x: excite'], [2, 'shared xL or xR: inhibit'], [2, 'ẋ = −x + (1 − x)(I + 1.5x²) − 6xΣx²'], [3, `RK4 to t = 60:  ${NT.right[0]}, ${NT.d1}, ${NT.d2}`], [4, 'open: which areas, which circuit']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('a', 'gold bars: input strengths, then end activities', l, 1.0, 17.6), objLab('jj', 'nine cups: the nine candidate matches', [-3.8, TOP + 0.05, 1.45], l, 1.0, 17.6, 'gold')]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The correspondence problem in our own words: n² candidate pairings and n true ones, a random-dot stereogram built from a seeded generator and matched by counting agreements, the three matching constraints and a pole that breaks ordering, the venetian blind and a cooperative network, worked from our own synthesis; C. Ng and B. Farell (2019), Solving the stereo correspondence problem with false matches, PLOS ONE (open on PubMed Central), for false matches far outnumbering true ones and lying mirror-symmetric about them for flat surfaces, and for coarse-to-fine matching; M. Pollefeys, Visual 3D modelling from images, tutorial notes (Czech Technical University, open), for the uniqueness, ordering and disparity-continuity constraints and the conditions under which each holds; Interactive Vision, The stereo correspondence problem (University of Edinburgh CVonline, open), for three dots giving nine candidates, three of them true, and matching as a low-level operation; Wikipedia (CC BY-SA 4.0), Random dot stereogram, Computer stereo vision; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Hurricane lamp (a fount, a burner with its wick, a glass globe)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6662999/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the station\'s rf24-film.js and the cmrb core stereo.js from the lanterns, dots, bars or cups the scene draws. Ours: the identical lanterns (real features differ in contrast and shape, which helps), the 16 × 16 stereogram and its seed, the pole\'s distances, the network\'s gains 1.5 and 6 and its input of 0.3 a unit of strength. The constraints are standard computer-vision ones; the claim that the surface judges the matches is our reading of the cmrb station.',
});
export const CAST = Object.freeze([
  part('correspondence', 'thread', 'thread', 'threads',
    'every lantern of the back row strung to every lantern of the front row: n² threads, the n true ones gold', 'two rows of oil lanterns and the threads between them',
    'rf24d1.threads', 'A thin pole placed in front would put its true thread across the order of the others; identical lanterns also hide the differences of contrast and shape real features carry.'),
  part('matching before shape', 'thread', 'thread', 'dots',
    'two trays of 16 × 16 dots; slid together, the central square agrees at a disparity of 2 and rises', 'black stone dots on two pale trays, gold beads on matched cells',
    'rf24d1.dots', 'Our stereogram has 256 dots; a real one has thousands, and the brain\'s matching is not a count of agreements.'),
  part('the ordering constraint', 'post', 'shadow', 'rules',
    'a thin pole before a marked wall: lines of sight from the two posts put the mark on opposite sides of the pole', 'an iron pole, a stone wall with a chalk mark, two short posts',
    'rf24d1.sides', 'A pole is the extreme case; ordering holds for any one opaque surface, and fails only where surfaces at very different depths overlap.'),
  part('the venetian blind', 'thread', 'thread', 'blind',
    'threads from each right bar to its nearest left bar, gold where disparity is 0; three rivals on a fixation match\'s line of sight are removed', 'two rows of posts at periods 3 and 2',
    'rf24d1.blind', 'Bars are identical and evenly spaced on purpose; with any texture the ambiguity that makes the blind tilt would vanish.'),
  part('cooperation and competition', 'thread', 'glass', 'network',
    'nine cut-open cups, one for each candidate, filled to the network\'s end activity: the three true at 0.494, 0.447 and 0.494', 'a grid of cut-open cups on the floor, the liquid\'s surface lit',
    'rf24d1.network', 'Cups fill and drain smoothly; the network\'s units only stand for cells, and real disambiguation unfolds over tens of milliseconds in later areas.'),
]);
export const SETS = Object.freeze(gl(staged({ threads: threadsSet, dots: dotsSet, rules: rulesSet, blind: blindSet, network: networkSet }, PLAY, DPAT), PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void txt; void bP; void gold;
