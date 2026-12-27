/**
 * Deep dive rf06d1 of the CMRB foundations (book cmrbf), "Components, apertures and the population vector" (plan section 4,
 * rf06 dive 1; coverage/s2.json ch06.E.1, E.2, E.3), branching from rf06's scene `shadow`. The projection derived by
 * perpendicularity on the pond (project); ropes from posts pulling a brass ring, three cells and then eight (ring, eight);
 * a stone wall with round apertures over a board of moving shadow stripes, one slit and then two (slit, cross). Every value
 * is computed (./rf06-values.js: linalg.js, motion.js, motor.js); the narration is ours, from phase3/ch06.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, range, lerp, pond, at, legend, pondFloor, stoneAt, arrow, vecArrow, postRing, RG, postAt, wall, stripes, WL, board } from './rf06-kit.js';
import { rope } from './rf02-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait about 2.2 s for the shot to settle). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.9 } : p));
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { cosineRates } from '../../../../core/cmrb/motor.js';
import * as V from './rf06-values.js';

export { PROOFS } from './rf06-rigor.js';

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({
  project: { o: fr([-3.05, -1.8, 0.55], 5.2) }, ring: { o: fr([-3.0, -1.6, -0.2], 4.9) }, eight: { o: fr([-3.0, -1.6, -0.2], 4.9) },
  slit: { o: fr([-3.15, -0.8, 0.3], 5.0) }, cross: { o: fr([-3.15, -0.8, 0.3], 5.0) },
});
export const PAT = Object.freeze({ project: 'osooo', ring: 'osooo', eight: 'ooooo', slit: 'ooooo', cross: 'osoos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const high = (dur) => [at3(0, [-0.3, 4.6, 8.3], [-0.2, -1.4, -0.3]), at3(dur, [-0.1, 4.7, 8.1], [-0.1, -1.4, -0.3])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8];
const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const word = (id, s, i, j, o = {}) => txt(id, s, at(i + (o.dx ?? 0.25), j, 0.32), { h: o.h ?? 0.16, ink: o.ink ?? 'gold', align: 'left' });

// ---- project: the part along d -------------------------------------------------------------------------------------------------
const D = [1, 1]; const P = V.P11;
const projectSet = set('pj', (l) => {
  const shown = l >= 8.4 ? 1 : run(l, 4.6, 8.0);
  const tip = at(V.U[0], V.U[1], 0.19); const foot = at(P[0], P[1], 0.14);
  return [
    pondFloor('pj-floor'), ...pond('pj-pd'), stoneAt('pj-s0', 0, 0),
    ...vecArrow('pj-u', V.U, 0, 0, { y: 0.19 }), legend('pj-wu', 'u = (3, 4)', 0, 0, { ink: 'chalk' }),
    { id: 'pj-ruler', kind: 'bar', material: 'brass', channel: 1, a: at(0.2, 0.2, 0.06), b: at(6, 6, 0.06), thick: 0.03, g: 40, float: 'a brass ruler laid across the stones along d' },
    legend('pj-wd', 'd = (1, 1)', 1, 0, { ink: 'chalk' }),
    ...(shown > 0.05 ? [{ id: 'pj-dark', kind: 'bar', material: 'stone', channel: 1, tint: '#14110f', a: at(0.2, 0.2, 0.115), b: at(0.2 + (P[0] - 0.2) * shown, 0.2 + (P[1] - 0.2) * shown, 0.115), thick: 0.022, g: 20, float: 'the shadow of u lying on the ruler' }] : []),
    ...(shown > 0.02 ? [{ id: 'pj-shadow', kind: 'cloud', material: 'shadow', body: false, g: 300, k: 1.3, points: (j) => { const u = ((j * 0.618034) % 1) * shown; const q = ((j * 0.7548777) % 1) - 0.5; const a = at(P[0] * u, P[1] * u, 0.1); return [a[0] + q * 0.05, a[1], a[2] + q * 0.05]; } }] : []),
    ...(l >= 8.4 ? [{ ...rope('pj-r', tip, foot, { thick: 0.012, inset: 0.02 }), float: 'a plumb thread from the tip of u down to the ruler' }] : []),
    ...(l >= 12.6 ? [legend('pj-wp', `p = ${V.vec(V.P11, 1)}`, 2, 0)] : []),
    ...slate('pj-pf', l, T5, [[0, 'u = p + r,  p ∥ d,  r ⊥ d'], [1, 'p = t d;  (u − t d)·d = 0'], [2, 'u·d − t d·d = 0'], [2, 't = u·d/d·d   (d ≠ 0)'], [3, `onto (1, 0): ${V.PROJ.px}`], [3, `onto (1, 1): t = ${V.PROJ.t}`], [3, `p ${V.PROJ.p11}, r ${V.PROJ.rest}`], [4, `|p| = ${V.PROJ.lp} ≤ |u| = 5`], [4, 'unique: (t − t′) d·d = 0']], { h: 0.15 }),
  ];
}, (l) => [
]);

// ---- ring: three cells -----------------------------------------------------------------------------------------------------------
const P3 = [0, 120, 240]; const R3 = [1, 0.5, 0.5];
const rateWords = (id, prefs, rates, o = {}) => prefs.map((a, k) => { const p = postAt(a, RG.R + 0.32); return txt(`${id}${k}`, V.fmt(rates[k], o.d ?? 1), [p[0] - 0.12, TOP + 0.85, p[2]], { h: 0.16, ink: 'gold', align: 'left' }); });
const ringSet = set('r3', (l) => [
  floor('r3-floor'), ...postRing('r3-pr', P3, l >= 8.4 ? R3 : [0, 0, 0], l >= 8.4 ? [V.PV3.x, V.PV3.y] : [0, 0]),
  ...(l >= 8.4 ? [...rateWords('r3-w', P3, R3), txt('r3-p', `P = ${V.PV3_S.v}, at ${V.PV3_S.a}°`, [RG.X - 1.5, TOP + 0.25, RG.Z + RG.R + 0.55], { h: 0.15, ink: 'gold', align: 'left' })] : []),
  ...slate('r3-pf', l, T5, [[0, 'cell i: direction eᵢ, rate rᵢ'], [1, 'P = Σ rᵢ eᵢ'], [2, '1 (1, 0) + 0.5 (−0.5, 0.866)'], [2, '    + 0.5 (−0.5, −0.866)'], [2, `= ${V.PV3_S.v}`], [3, 'ropes pull only: rates ≥ 0'], [4, 'a readout, not a force']], { h: 0.16 }),
], (l) => [
  lab('ring', 'the ring stands where the pulls balance', [RG.X + 2.0, -1.5, RG.Z + 0.6], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 16.4, 16.8) }),
]);

// ---- eight: eight cells, then a crowd on one side ------------------------------------------------------------------------------------
const CL = V.CLUSTER; const clRates = cosineRates(120, CL);
const eightSet = set('r8', (l) => {
  const crowd = l >= 16.8;
  const prefs = crowd ? CL : V.PREFS8; const rates = crowd ? clRates : V.RATES8; const pv = crowd ? [V.PVC.x, V.PVC.y] : [V.PV8.x, V.PV8.y];
  return [
    floor('r8-floor'), ...postRing(crowd ? 'r8-pc' : 'r8-pr', prefs, l >= 4.4 ? rates : prefs.map(() => 0), l >= 8.4 ? pv : [0, 0]),
    ...(l >= 4.4 && !crowd ? rateWords('r8-w', V.PREFS8, V.RATES8, { d: 3 }) : []),
    ...(l >= 8.4 ? [txt('r8-p', crowd ? `move 120°: read ${V.PVC_S}°` : `ring at ${V.PV8_S.a}°, length ${V.PV8_S.len}`, [RG.X - 1.5, TOP + 0.47, RG.Z + RG.R + 0.55], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...(l >= 12.6 && !crowd ? [txt('r8-o', `three cells: 10° → ${V.ODD.a10}°, 50° → ${V.ODD.a50}°`, [RG.X - 1.5, TOP + 0.25, RG.Z + RG.R + 0.55], { h: 0.14, align: 'left' })] : []),
    ...slate('r8-pf', l, T5, [[0, 'rᵢ = max(0, cos(30° − θᵢ))'], [1, V.PV8_S.rates.slice(0, 4).join(', ')], [1, V.PV8_S.rates.slice(4).join(', ')], [2, `P = ${V.PV8_S.v}`], [2, `${V.PV8_S.a}°, length ${V.PV8_S.len} = N/4`], [3, `3 cells: ${V.ODD.a10}°, ${V.ODD.a50}°: biased`], [4, `posts 0–80°, 180°: ${V.PVC_S}°`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('crowd', 'a crowd of posts on one side drags the ring', [RG.X + 0.6, -1.05, RG.Z + 1.0], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ---- slit and cross: apertures over moving stripes ----------------------------------------------------------------------------------
const WX = -4.4; const WW = 2.2; const HX = [-4.95, -3.85]; const BD = [-1.75, -0.65, 0.25]; const BS = 1.7; const K = 0.55;
const bp = (v) => [BD[0] - 0.55 + K * v[0], BD[1] - 0.1 + K * v[1], BD[2] + 0.06];
const line = (id, a, b, mat, th = 0.012) => ({ id, kind: 'tubes', material: mat, channel: 1, straight: true, paths: [[bp(a), bp(b)]], thick: th, g: 30, float: 'drawn on the board' });
const head = (id, v, mat) => { const L = Math.hypot(...v) || 1; const u = [v[0] / L, v[1] / L]; const h = 0.22; const c = Math.cos(2.7); const s = Math.sin(2.7); return [line(`${id}a`, v, [v[0] + h * (u[0] * c - u[1] * s), v[1] + h * (u[0] * s + u[1] * c)], mat), line(`${id}b`, v, [v[0] + h * (u[0] * c + u[1] * s), v[1] + h * (-u[0] * s + u[1] * c)], mat)]; };
const vecLine = (id, v, mat) => [line(`${id}-s`, [0, 0], v, mat, 0.016), ...head(`${id}-h`, v, mat)];
const n45 = [Math.SQRT1_2, Math.SQRT1_2]; const nm45 = [Math.SQRT1_2, -Math.SQRT1_2];
const cLine = (id, n, s) => { const p = [n[0] * s, n[1] * s]; const e = [-n[1], n[0]]; return line(id, [p[0] - 1.3 * e[0], p[1] - 1.3 * e[1]], [p[0] + 1.3 * e[0], p[1] + 1.3 * e[1]], 'chalk'); };
const boardPieces = (id) => board(id, { pos: BD, size: [BS, BS], floorY: TOP }).pieces;
const slitSet = set('sl', (l, t = l) => [
  floor('sl-floor'), ...wall('sl-w', [HX[1]], { x: WX, w: WW }), stripes('sl-st', HX[1], WL.AY, -45, [1, 0], t, { g: 900 }), ...boardPieces('sl-bd'),
  ...(l >= 8.4 ? [...vecLine('sl-v', [1, 0], 'iron'), ...vecLine('sl-n', NCV, 'brass'), txt('sl-tn', `seen ${V.NC_S.vec}`, [BD[0] - 0.75, BD[1] + 0.95, BD[2] + 0.14], { h: 0.13, ink: 'gold', align: 'left' })] : []),
  ...(l >= 12.6 ? [cLine('sl-c', n45, V.NC.speed), ...vecLine('sl-v2', V.SLIDE, 'iron'), txt('sl-tc', 'one line of velocities', [BD[0] - 0.75, BD[1] - 1.1, BD[2] + 0.14], { h: 0.13, align: 'left' })] : []),
  ...slate('sl-pf', l, T5, [[0, 'a straight edge, no ends seen'], [1, 'seen: (v·n) n,  n the normal'], [2, 'n = (0.707, 0.707), v = (1, 0)'], [2, `v·n = ${V.NC_S.speed}: ${V.NC_S.vec}`], [3, `${V.SLIDE_S.v}·n = ${V.SLIDE_S.speed}`], [4, 'constraint line: v·n = 0.707']], { h: 0.16 }),
], (l) => [
  lab('stripes', 'stripes slide right; through the hole they seem to move across', [HX[1] - 0.2, 0.15, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);
const NCV = V.NC.vec;
const crossSet = set('cr', (l, t = l) => [
  floor('cr-floor'), ...wall('cr-w', HX, { x: WX, w: WW }), stripes('cr-s1', HX[0], WL.AY, -45, [1, 0], t, { g: 600 }), stripes('cr-s2', HX[1], WL.AY, 45, [1, 0], t, { g: 600 }), ...boardPieces('cr-bd'),
  cLine('cr-c1', n45, 1), cLine('cr-c2', nm45, 1),
  ...(l >= 8.4 ? [...vecLine('cr-v', V.IOC, 'brass'), txt('cr-t', `crossing ${V.IOC_S}`, [BD[0] - 0.75, BD[1] + 0.95, BD[2] + 0.14], { h: 0.13, ink: 'gold', align: 'left' })] : []),
  ...(l >= 12.6 && l < 16.8 ? [cLine('cr-c3', n45, 0.5), txt('cr-p', `parallel: ${V.PARALLEL}`, [BD[0] - 1.2, BD[1] - 1.1, BD[2] + 0.14], { h: 0.13, align: 'left' })] : []),
  ...slate('cr-pf', l, T5, [[0, 'v·n₁ = 1,  v·n₂ = 1'], [0, 'n₁ = (0.707, 0.707)'], [0, 'n₂ = (0.707, −0.707)'], [1, 'add: 1.414 v₁ = 2'], [1, 'subtract: 1.414 v₂ = 0'], [2, `v = ${V.IOC_S}`], [3, `n₁ ∥ n₂: det = ${V.DET_PAR}`], [4, '20 velocities rebuilt: 0 miss']], { h: 0.16 }),
], (l) => [
]);
void range; void lerp; void arrow;

export const PLAY = Object.freeze(keyed({
  id: 'rf06d1',
  title: 'Components, apertures and the population vector',
  scenes: [
    sc({ id: 'project', dur: 21, title: 'The part along a ruler', camera: high(21), model: 'our example: u = (3, 4), d = (1, 1)', beats: [
      B(0.4, 'Split u into p along d plus a rest r perpendicular to d.'),
      B(4.4, 'Try p = t d; ask the rest to be perpendicular to d.'),
      B(8.4, 'So (u − t d)·d = 0 gives t = u·d/d·d.'),
      B(12.6, `Onto (1, 1): p = ${V.PROJ.p11}, rest ${V.PROJ.rest}, perpendicular.`),
      B(16.8, `Unique, and never longer: |p| = ${V.PROJ.lp} ≤ |u| = 5, by Cauchy–Schwarz.`),
    ] }),
    sc({ id: 'ring', dur: 21, title: 'Three ropes on a ring', camera: high(21), model: 'our example: three cells at 0°, 120°, 240°', beats: [
      B(0.4, 'Cells prefer directions eᵢ and fire at rates rᵢ.'),
      B(4.4, 'Population vector: P = Σ rᵢ eᵢ, each direction weighted by its rate.'),
      B(8.4, `Rates 1, 0.5, 0.5 at 0°, 120°, 240°: P = ${V.PV3_S.v}.`),
      B(12.6, 'Ropes only pull, like firing rates, which are never negative.'),
      B(16.8, 'It is a readout an experimenter computes, not necessarily the brain\'s sum.'),
    ] }),
    sc({ id: 'eight', dur: 21, title: 'Eight posts, then a crowd', camera: high(21), model: 'our example: cosine tuning to a movement at 30°', beats: [
      B(0.4, 'Eight cells every 45°, tuned to a movement at 30°: rectified cosines.'),
      B(4.4, `Rates ${V.PV8_S.rates.slice(0, 3).join(', ')}, then four zeros, then ${V.PV8_S.rates[7]}.`),
      B(8.4, `The ring settles at ${V.PV8_S.a}°, length ${V.PV8_S.len}: exact for even counts from four.`),
      B(12.6, `Three cells read 10° as ${V.ODD.a10}° and 50° as ${V.ODD.a50}°.`),
      B(16.8, `Posts crowded on one side drag it: a 120° movement reads ${V.PVC_S}°.`),
    ] }),
    sc({ id: 'slit', dur: 21, title: 'A striped board through a hole', model: 'our example: an edge with its normal at 45°, moving at (1, 0)', beats: [
      B(0.4, 'Through a small hole, a moving straight edge shows no ends.'),
      B(4.4, 'Motion along the edge changes nothing: only the normal component shows.'),
      B(8.4, `Normal at 45°, true velocity (1, 0): seen ${V.NC_S.vec}, speed ${V.NC_S.speed}.`),
      B(12.6, `Slide along the edge: ${V.SLIDE_S.v} reads ${V.SLIDE_S.speed} too.`),
      B(16.8, 'One hole knows only the line its velocity\'s tip lies on.'),
    ] }),
    sc({ id: 'cross', dur: 21, title: 'Two holes, one crossing', model: 'our example: normals at +45° and −45°, speed 1 each', beats: [
      B(0.4, 'Two holes, edge normals at +45° and −45°, each read speed 1.'),
      B(4.4, 'Add the two equations: 1.414 v₁ = 2; subtract them: v₂ = 0.'),
      B(8.4, `The constraint lines cross at ${V.IOC_S}: the intersection of constraints.`),
      B(12.6, 'Parallel normals give parallel lines: no single crossing, determinant 0.'),
      B(16.8, 'Twenty random velocities, rebuilt from two holes: none missed.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard linear algebra and vision science in our own words: orthogonal projection derived by perpendicularity, the population vector of cosine-tuned cells and its biases, the aperture problem and the intersection of constraints, worked from our own synthesis; OpenStax Calculus Volume 3, section 2.3 The Dot Product (CC BY-NC-SA 4.0); K. Kuttler, A First Course in Linear Algebra, section 4.7, on LibreTexts (CC BY 4.0); the population vector\'s even-spacing condition as our synthesis cites it from Wikipedia, Population vector (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-3/pages/2-3-the-dot-product',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations core linalg.js and the cmrb cores motion.js (normalComponent, intersectionOfConstraints) and motor.js (populationVector, cosineRates); the vectors, cells and edges are our examples, labelled on screen. The ring is a readout: no rope pulls anything in a brain.',
});
export const CAST = Object.freeze([
  part('projection', 'rod', 'brass', 'project',
    'a brass ruler along d = (1, 1) receives the shadow of u, p = (3.50, 3.50), and a plumb thread drops the rest (−0.50, 0.50) to it at a right angle', 'a brass arrow and a brass ruler across stepping stones, a shadow on the ruler, a plumb thread',
    'rf06d1.ring', 'In more than three dimensions there is no ruler to lay: the formula u·d/d·d does the dropping.'),
  part('projection and the population vector', 'thread', 'thread', 'ring',
    'each rope pulls the ring toward its post as hard as its cell fires; rates 1, 0.5, 0.5 at 0°, 120°, 240° hold the ring at (0.5, 0)', 'wooden posts round a stone disc, ropes to a brass ring',
    'rf06d1.ring', 'The ring suggests a force; the population vector is arithmetic a reader does, labelled a readout on screen.'),
  part('preferred directions', 'post', 'wood', 'eight',
    'eight posts every 45° with ropes as thick as cosine-tuned rates pull the ring to exactly 30.00°, length 2.000; posts crowded at 0–80° drag a 120° movement to 89.29°', 'eight wooden posts, then six crowded on one side, each with its rope',
    'rf06d1.ring', 'A post stands still while a cell\'s preference is only a number; uneven posts show the bias, not the brain\'s layout.'),
  part('the aperture problem', 'slit', 'shadow', 'slit',
    'shadow stripes slide right behind a round hole, yet through it they seem to move across themselves: only (v·n) n = (0.5, 0.5) is seen', 'a stone wall with a round hole over a lit board of moving shadow stripes, a chalk board with the arrows',
    'rf06d1.slit', 'The stripes in the hole are seen by the camera at once; a real detector reads them over time, cell by cell.'),
]);

export const SETS = Object.freeze(gl({ project: projectSet, ring: ringSet, eight: eightSet, slit: slitSet, cross: crossSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
