/**
 * Deep dive rf12d1 of the CMRB foundations (book cmrbf), "Modes and their decay" (plan section 4, rf12 dive 1; coverage/s3.json
 * ch12.C.1 to C.3), branching from rf12's scene `ink`. Sand ripples flattening: the cosine modes of the closed row and their
 * rates (ripples); one mode's decay measured, the mean that never decays, fine detail first and why edges need walls (decay);
 * the continuous rod against the row of cells, and the ring (rod). Every value is computed by diffusion.js and linalg.js; the
 * narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, tray, plotBoard, bars, curve, baseLine, PB } from './rf12-kit.js';
import { slate, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { clampT, beatOf, above } from './rf12-sets.js';
import * as V from './rf12-values2.js';

export { PROOFS } from './rf12-rigor.js';
const F = V.fmt;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TRAYF = fr([-3.1, -1.2, 0.3], 3.6); const PLOT = fr([-0.6, -0.5, -0.1], 3.3); const RODF = fr([-3.6, -1.1, 0.3], 4.0);
export const OBJ = Object.freeze({ ripples: { o: TRAYF, p: PLOT }, decay: { o: fr([-3.6, -1.15, 0.3], 4.4), p: PLOT }, rod: { o: RODF, p: PLOT } });
export const PAT = Object.freeze({ ripples: 'ospps', decay: 'oppos', rod: 'opsop' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const M = V.MODES; const R = V.RODV;

export const PLAY = Object.freeze(keyed({
  id: 'rf12d1',
  title: 'Modes and their decay',
  scenes: [
    sc({ id: 'ripples', dur: 21, title: 'Ripples of three sizes', model: 'our example: 20 cells, D = 1', beats: [
      B(0.4, 'A closed row of 20 cells: try vᵢ = cos(kπ(i + ½)/20).'),
      B(4.4, 'Neighbours sum to 2cos(kπ/20)·vᵢ, so Lv = −4sin²(kπ/40)·v.'),
      B(8.4, 'At each end the mirror cell equals the end cell: closed ends hold.'),
      B(12.6, `Rates ${M.rate.join(', ')} for k = 1, 2, 5, 19.`),
      B(16.8, `Time constants ${M.tau.join(', ')}: the finest ripple goes first.`),
    ] }),
    sc({ id: 'decay', dur: 21, title: 'Edges blur first', model: 'our example: 20 cells, D = 1', beats: [
      B(0.4, `Mode 1 alone for ten units keeps ${M.kept}; exp(−10λ₁) = ${M.exp}.`),
      B(4.4, 'Mode 0 is the constant, rate 0: the mean never decays.'),
      B(8.4, `The finest mode fades ${M.ratio} times faster than the coarsest.`),
      B(12.6, 'For small k the rate grows as k²: half the wavelength, four times faster.'),
      B(16.8, 'A sharp edge is mostly fine modes: it blurs first. Edges need walls.'),
    ] }),
    sc({ id: 'rod', dur: 21, title: 'A rod beside a row of cells', model: 'our example: L = 20, D = 1', beats: [
      B(0.4, 'A rod of length L, closed ends: cos(kπx/L) decays at D(kπ/L)².'),
      B(4.4, `With L = 20: k = 1 gives ${R.c1} against the cells' ${R.d1}.`),
      B(8.4, `k = 2: ${R.c2} and ${R.d2}; k = 5: ${R.c5} and ${R.d5}.`),
      B(12.6, `k = 19: ${R.c19} against ${R.d19}. The cells cap the rate at 4D.`),
      B(16.8, `A ring of 20: rates ${V.RINGV.k1}, ${V.RINGV.k2}, …, ${V.RINGV.top}, in sine and cosine pairs.`),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const TR = (a, t) => ({ cx: -3.1, cz: 0.3, u: 1.15, half: 1.0, k: 0.22, h: (p) => 1 + V.profileAt(a, t, ((p[0] + 1) / 2) * V.N - 0.5) });
const THREE = Object.freeze(range(V.N).map((k) => (k === 2 || k === 5 || k === 19 ? 0.28 : 0)));
const spectrum = (id, a, t, sy) => bars(id, a.map((c, k) => (k === 0 ? 0 : sy * Math.abs(c) * Math.exp(-V.RATES[k] * t))), { thick: 0.045 });
const ripT = (l) => (l < 12.6 ? 0 : l < 16.8 ? 0.6 * clampT((l - 12.8) / 3.5, 0, 1) : 0.6 + 7.4 * clampT((l - 17.0) / 3.4, 0, 1) ** 1.5);
const ripplesSet = set('rp', (l) => {
  const b = beatOf(l, T5); const t = ripT(l); const k = b === 0 ? 5 : b === 1 ? 5 : b === 2 ? 19 : null;
  return [
    floor('rp-floor'), ...tray('rp-t', TR(THREE, t), { wall: 0.48, g: 1600 }),
    ...plotBoard('rp'), baseLine('rp-base'),
    ...(k !== null ? [curve('rp-mode', range(V.N).map((i) => [(i + 0.5) / V.N, 0.6 + 0.45 * V.modeVector(V.N, k)[i]]), { material: 'brass', thick: 0.012 })] : [spectrum('rp-spec', THREE, t, 3.5)]),
    above('rp-r0', k !== null ? `mode k = ${k}` : `t = ${F(t, 2)}`, 0, { y: TOP + 2.0 }),
    above('rp-r1', k !== null ? `rate ${F(V.RATES[k], 4)}` : 'bars: ripples k = 2, 5, 19', 1, { y: TOP + 2.0 }),
    ...slate('rp-pf', l, T5, [[0, 'vᵢ = cos(θ(i + ½)),  θ = kπ/n'], [1, 'vᵢ₋₁ + vᵢ₊₁ = 2cos θ · vᵢ'], [1, 'Lv = (2cos θ − 2)v = −4sin²(θ/2)v'], [2, 'v₋₁ = cos(−θ/2) = v₀'], [3, `k = 1, 2: ${M.rate[0]}, ${M.rate[1]}`], [3, `k = 5, 19: ${M.rate[2]}, ${M.rate[3]}`], [4, `1/λ: ${M.tau.join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('water', 'the finest ripples flatten in moments, the swell lingers', [-3.1, TOP + 0.05, 1.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);

/** The plucked string beside the tray: a thread between two posts swinging through its rest (the analogy's break). */
const string = (id, l) => {
  const y = TOP + 0.85; const d = 0.22 * Math.cos(4.2 * l) * Math.exp(-0.03 * l); const x0 = -5.55; const x1 = -4.5;
  return [
    { id: `${id}-postL`, kind: 'bar', material: 'wood', channel: 1, a: [x0, TOP, 0.3], b: [x0, y + 0.08, 0.3], thick: 0.05, g: 12 },
    { id: `${id}-postR`, kind: 'bar', material: 'wood', channel: 1, a: [x1, TOP, 0.3], b: [x1, y + 0.08, 0.3], thick: 0.05, g: 12 },
    { id: `${id}-string`, kind: 'tubes', material: 'thread', channel: 2, tint: '#e0b04a', paths: [range(17).map((q) => { const u = q / 16; return [x0 + (x1 - x0) * u, y + d * Math.sin(Math.PI * u), 0.3]; })], thick: 0.008, g: 30 },
  ];
};
const decayT = (l, b) => (b === 0 ? 10 * clampT((l - 0.8) / 3.2, 0, 1) : b <= 2 ? 2 * clampT((l - T5[b] - 0.3) / 3.2, 0, 1) : 6 * clampT((l - T5[b] - 0.3) / 3.4, 0, 1) ** 1.5);
const decaySet = set('dc', (l) => {
  const b = beatOf(l, T5); const t = decayT(l, b);
  const a = b === 0 ? range(V.N).map((k) => (k === 1 ? 0.5 : 0)) : b <= 2 ? THREE : V.EDGE.map((c, k) => (k === 0 ? 0 : c * 0.6));
  return [
    floor('dc-floor'), ...tray('dc-t', TR(a, t), { wall: 0.48, g: 1600 }), ...string('dc-s', l),
    ...plotBoard('dc'), baseLine('dc-base'),
    spectrum('dc-spec', a, t, b >= 3 ? 2.6 : 3.5),
    ...(b === 0 ? [curve('dc-kept', [[0, 3.5 * 0.5 * Number(M.exp)], [1, 3.5 * 0.5 * Number(M.exp)]], { straight: true, thick: 0.006 })] : []),
    above('dc-r0', `t = ${F(t, 2)}`, 0, { y: TOP + 2.0 }),
    above('dc-r1', b === 0 ? `mode 1 kept ${F(Math.exp(-V.RATES[1] * t), 4)}` : b >= 3 ? 'a step edge' : 'mean: unchanged', 1, { y: TOP + 2.0 }),
    ...slate('dc-pf', l, T5, [[0, `run: ${M.kept};  exp(−10λ₁): ${M.exp}`], [1, `λ₀ = ${M.zero}: Σuᵢ kept`], [2, `λ₁₉/λ₁ = ${M.ratio}`], [3, '4sin²(kπ/2n) ≈ (kπ/n)²'], [4, 'edge = many fine modes'], [4, 'protect edges by walls']], { h: 0.15 }),
  ];
}, (l) => [
  lab('pluck', 'a plucked string swings through its rest; a ripple only shrinks', [-5.0, TOP + 1.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

/** The rod scene: a bench, a brass rod lying on it, a thread held above the rod along cos(kπx/L), and 20 pins at the cells. */
const BX0 = -5.3; const BX1 = -1.95; const BY = TOP + 0.3; const RX0 = -5.2; const RX1 = -2.05;
const rodParts = (id, k) => {
  const cx = (BX0 + BX1) / 2; const cellX = (i) => RX0 + ((i + 0.5) / V.N) * (RX1 - RX0); const v = V.modeVector(V.N, k);
  return [
    { id: `${id}-bench`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [cx, BY - 0.03, 0.3], size: [BX1 - BX0, 0.06, 0.7], g: 60 },
    ...[BX0 + 0.12, BX1 - 0.12].map((x, i) => ({ id: `${id}-leg${i}`, kind: 'slab', material: 'wood', channel: 1, tint: '#35291f', pos: [x, TOP + (BY - 0.06 - TOP) / 2, 0.3], size: [0.08, BY - 0.06 - TOP, 0.6], g: 12 })),
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [RX0, BY + 0.025, 0.08], b: [RX1, BY + 0.025, 0.08], thick: 0.05, g: 30 },
    { id: `${id}-wave`, float: 'a thread held above the rod', kind: 'tubes', material: 'thread', channel: 2, tint: '#e0b04a', paths: [range(161).map((q) => { const u = q / 160; return [RX0 + u * (RX1 - RX0), BY + 0.6 + 0.3 * Math.cos(k * Math.PI * u), 0.08]; })], thick: 0.008, g: 80 },
    { id: `${id}-pins`, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: v.map((y, i) => [[cellX(i), BY, 0.5], [cellX(i), BY + 0.3 + 0.3 * y, 0.5]]), thick: 0.012, g: 60 },
    { id: `${id}-heads`, float: 'beads on the pins', kind: 'spheres', material: 'gold', channel: 3, points: v.map((y, i) => [cellX(i), BY + 0.3 + 0.3 * y, 0.5]), radius: 0.025, g: 40 },
  ];
};
const ratePts = (f, kmax = 19) => range(77).map((q) => { const k = (kmax * q) / 76; return [k / 19, Math.min(1.95, 0.2 * f(k))]; });
const rodSet = set('rd', (l) => {
  const b = beatOf(l, T5); const k = [1, 1, l < 10.5 ? 2 : 5, 19, 19][b];
  return [
    floor('rd-floor'), ...rodParts('rd-r', k),
    ...plotBoard('rd'), baseLine('rd-base'),
    curve('rd-cont', ratePts((q) => (q * Math.PI / V.N) ** 2)), curve('rd-cells', ratePts((q) => 4 * Math.sin((q * Math.PI) / (2 * V.N)) ** 2), { material: 'brass', thick: 0.012 }),
    { id: 'rd-now', float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: [[PB.x0 + PB.w * (k / 19), PB.base + 0.2 * V.RATES[k], -0.06]], radius: 0.035, g: 14 },
    above('rd-r0', `k = ${k}`, 0, { y: TOP + 2.0 }),
    above('rd-r1', `rod ${F((k * Math.PI / V.N) ** 2, 4)},  cells ${F(V.RATES[k], 4)}`, 1, { y: TOP + 2.0 }),
    ...slate('rd-pf', l, T5, [[0, 'u = exp(−λt) cos(kπx/L)'], [0, 'λ = D(kπ/L)²;  uₓ = 0 at 0, L'], [1, `${R.c1}  against  ${R.d1}`], [2, `${R.c2} / ${R.d2};  ${R.c5} / ${R.d5}`], [3, `${R.c19}  against  ${R.d19}`], [3, 'cells: at most 4D'], [4, 'long run: the rod\'s average']], { h: 0.15 }),
  ];
}, (l) => [
  lab('alias', 'beads: the cells see only 20 samples of the rod\'s wave', [-3.6, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
  lab('curves', 'chalk: the rod; brass: the cells', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the cosine modes of the closed-end row and their rates, decay measured on runs, the constant mode and conservation, the k² law, the continuous rod with insulated ends and the ring, worked from our own synthesis; K. R. Hiremath, Lecture notes on partial differential equations, insulated endpoint conditions (IIT Jodhpur, open notes); B. Seibold, Von Neumann stability analysis, MIT 18.336 lecture 14 (MIT OpenCourseWare, open); on Wikipedia (CC BY-SA 4.0), Discrete Laplace operator',
  href: 'https://home.iitj.ac.in/~k.r.hiremath/teaching/Lecture-notes-PDEs/node27.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every rate, fraction and time constant is computed by the foundations cores diffusion.js (rates by Jacobi rotations, decay by RK4) and linalg.js; the 20 cells, D = 1, the three ripple sizes and the step edge are examples, labelled on screen. Real sand ripples move sand by flow and are not linear: the sand stands where the computed modes put it.',
});
export const CAST = Object.freeze([
  part('modes and decay', 'sand ripples', 'sand', 'ripples',
    'wet sand in a wooden tray shaped by three ripple sizes k = 2, 5, 19, each shrinking at its computed rate 0.0979, 0.5858, 3.9754, the board\'s bars shrinking with them', 'a wooden tray with sides, wet sand as grains, the board\'s spectrum bars',
    'rf12d1.ripples', 'A plucked string swings back and forth while the ripples only shrink: diffusion has no overshoot, because every rate is real.'),
  part('the constant mode', 'sand ripples', 'sand', 'decay',
    'the flat level of the sand, the mean, never moves while every ripple fades: the total of mode 1 after ten units is computed as 0', 'the tray\'s sand and the board',
    'rf12d1.ripples', 'Real wet sand drains and settles, so its level falls a little; the model\'s mean is exactly kept.'),
  part('edges blur first', 'tile', 'wood', 'decay',
    'a step edge in the sand, half high and half low, made of many fine modes that the computed rates erase within moments while the broad tilt lingers', 'the tray and the spectrum of the edge',
    'rf12d1.ripples', 'A real edge in sand slumps by avalanches at its angle of repose, not by smooth exchange between neighbours.'),
  part('the rod and the cells', 'stepping stones', 'brass', 'rod',
    'a brass rod lying on a bench beside twenty brass pins at the cells, the rod\'s wave cos(kπx/L) held above it; for k = 19 the pins sample it so coarsely that the cells\' rate 3.975 is far below the rod\'s 8.907', 'a wooden bench, a brass rod, a thread, brass pins with gold heads',
    'rf12d1.ripples', 'A real rod conducts heat through its whole body and loses some to the air; the model rod has insulated ends and no surface loss.'),
]);

export const SETS = Object.freeze(gl({ ripples: ripplesSet, decay: decaySet, rod: rodSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
