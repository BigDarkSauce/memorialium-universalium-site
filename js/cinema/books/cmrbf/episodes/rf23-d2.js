/**
 * Deep dive rf23d2 of the CMRB foundations (book cmrbf), "Fields that grow" (plan section 4, rf23 dive 2; coverage/s6.json
 * ch23.E.1-E.3), branching from rf23's scene `needles`. A column of brass sieves in an iron frame stands for the stages of the
 * What stream: sand from a hopper spreads a little at each sieve, its spread the computed width of the stage (sieves); a wooden
 * return chute carries sand back up, feedback (feedback); the same column pooling MT's direction tuning into MST's (motion); and
 * a lantern whose flame is a gain-field unit's response (gains). Field sizes and feedback anatomy are external; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt, SV, sieveFrame, sieveY, sand, returnChute, gainLantern } from './rf23-kit.js';
import { A as An, G } from '../palettes/kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T4, T5, T6 } from './rf23-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold, boardLab, objLab } from './rf23-sets.js';
import * as V from './rf23-values.js';

/** The slate stands a little left of rf22's, its right edge inside the closer frame. */
const SL = [3.0, -0.35, -0.2];

export { PROOFS } from './rf23-rigor.js';
const fmt = V.fmt; const H = V.H; const A = V.A; const PO = V.POOL;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const COL = fr([-4.15, -0.8, 0.0], 3.9); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ sieves: { o: COL, p: BOARD }, feedback: { o: COL, p: BOARD }, motion: { o: COL, p: BOARD }, gains: { o: COL, p: BOARD } });
export const PAT = Object.freeze({ sieves: 'oopopp', feedback: 'oopoo', motion: 'oopoo', gains: 'oopop' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const level = (dur) => [{ at: 0, pos: [-0.45, 1.5, 8.4], look: [-0.35, -0.85, 0], span: 10.9 }, { at: dur, pos: [-0.25, 1.6, 8.2], look: [-0.35, -0.85, 0], span: 10.9 }];
const sc = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = n === 6 ? 21 : n === 5 ? 17.6 : 14.8; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });

export const PLAY = Object.freeze(kd({
  id: 'rf23d2',
  title: 'Fields that grow',
  scenes: [
    sc({ id: 'sieves', title: 'A column of sieves', model: 'our stages: Gaussian pooling of width 1; field sizes measured', beats: [
      B('Near the centre of gaze V1 fields are under a degree, IT\'s many.', 'receptive field growth'),
      B('Each stage sums the last with Gaussian weights: a convolution.'),
      B('Gaussians of widths s₁ and s₂ convolve to one of width √(s₁² + s₂²).'),
      B(`Sampled widths 1 and 2 give ${PO.conv}, the square root of 5.`),
      B(`Stages of width 1: ${PO.w.join(', ')}. Twentyfold would need ${PO.q20}.`),
      B(`Measured fields double instead: ${PO.at10[0]}°, ${PO.at10[1]}°, ${PO.at10[2]}° in V1, V2, V4 at 10°.`),
    ] }),
    sc({ id: 'feedback', title: 'A chute that returns', model: 'our cell for matching; the rival is a textbook scheme', beats: [
      B('Cortical areas send back about as much as they send forward.', 'feedback'),
      B('Feedback is thought to serve attention, expectation and grouping.'),
      B(`Subtract the prediction: an expected 0.05 sends ${V.RIVAL.sub} forward.`, 'predictive coding'),
      B(`Match it instead: the same faint input rises, ${V.ATTEND.x0[0]} to ${V.ATTEND.x1[0]}.`),
      B('Opposite signs for a faint, expected input: an experiment can decide.'),
    ] }),
    sc({ id: 'motion', title: 'Directions pooled', model: 'the tuning widths of Grossberg\'s model, 38° and 61°', beats: [
      B('MT cells prefer one direction of motion, with fields far larger than V1\'s.'),
      B(`The book's model tunes MT ${V.MOTION.mt}° wide; one more stage pools ${V.MOTION.spread}°.`),
      B(`In quadrature: √(38² + 47.7²) = ${V.MOTION.mst}°, MST\'s width.`),
      B('MST answers expansion and rotation: a uniform flow on the log-polar map.'),
      B('Where that flow is centred tells the heading (c13).'),
    ] }),
    sc({ id: 'gains', title: 'A lantern and a gaze', model: 'the gain fields of Grossberg\'s model: Gaussians 3° wide', beats: [
      B('Parietal cells keep a retinal field but scale with where the eye points.', 'gain field'),
      B(`Our unit, eye at 0, 3, 6°: ${V.GAIN.unit.join(', ')}.`),
      B('A population of such units reads out retinal plus eye position.'),
      B(`Retinal 8, eye −3 reads ${V.GAIN.head[0]}; retinal −10, eye 6 reads ${V.GAIN.head[2]}.`),
      B('Each unit is eye-centred; together they know the head\'s frame (c10).'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets -------------------------------------------------------------------------------------------------------------------------
const GX = (x) => 0.5 + x / 12; const GY = (v) => 0.2 + 1.5 * v; // Gaussians on x from −6 to 6
const gauss = (id, s, o = {}) => curve(id, range(81).map((i) => { const x = -6 + (12 * i) / 80; return [GX(x), GY(Math.exp(-(x * x) / (2 * s * s)) / s)]; }), { material: o.material ?? 'thread', tint: o.material ? undefined : '#e0b04a', thick: o.thick ?? 0.012 });
const widthLabels = (id, n, ws) => range(n).map((k) => txt(`${id}-w${k}`, ws[k], [SV.X + SV.R + 0.2, sieveY(k) - 0.12, SV.Z + 0.35], { h: 0.11, ink: 'gold', align: 'left' }));
const sievesSet = set('sv', (l) => {
  const b = beatOf(l, T6); const n = b >= 4 ? 4 : b >= 1 ? 2 : 4;
  return [
    floor('sv-floor'), ...sieveFrame('sv-fr', 4), ...sand('sv-sd', l, n === 4 ? 3 : 1, { widths: (k) => SV.S0 * Math.sqrt(k + 1) }),
    ...(b >= 4 ? widthLabels('sv-l', 4, PO.w) : []),
    ...plotBoard('sv'), baseLine('sv-base'),
    ...(b === 5 ? [bars('sv-ext', PO.at10.map((d) => 0.18 * Number(d)), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })]
      : b === 3 ? [gauss('sv-g1', 1, { material: 'chalk', thick: 0.007 }), gauss('sv-g2', 2, { material: 'chalk', thick: 0.007 }), gauss('sv-g5', Math.sqrt(5))]
        : [1, 2, 3, 4].slice(0, b >= 4 ? 4 : 1).map((k) => gauss(`sv-n${k}`, Math.sqrt(k), k === 4 || b < 4 ? {} : { material: 'chalk', thick: 0.007 }))),
    say('sv-r0', b === 5 ? `measured: ${PO.ext.join(', ')} × E` : b >= 4 ? `widths ${PO.w.join(', ')}` : b === 3 ? `widths 1 and 2 → ${PO.conv}` : 'sand spreads at each sieve', 0),
    say('sv-r1', b === 5 ? `each stage about ×${PO.grow[0]}, ×${PO.grow[1]}` : b >= 4 ? `doubling: ${PO.dbl.join(', ')}; ×20 in ${PO.d20w} stages` : 'the heap below: the widest field', 1),
    ...slate('sv-pf', l, T6, [[0, 'gaze centre: V1 < 1°, IT ≥ 10°'], [1, 'field₂ = field₁ * weights'], [2, 'transforms: e^(−ω²s₁²/2) e^(−ω²s₂²/2)'], [2, '= e^(−ω²(s₁² + s₂²)/2)'], [3, `√(1 + 4) = ${PO.conv}`], [4, `√n:  ${PO.w.join(', ')}`], [4, `×20 needs 20² = ${PO.q20}`], [5, 'position lost, invariance gained']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('g', 'gold: a field\'s Gaussian; chalk: its parts', l, 1.0, 17.0),
  boardLab('e', 'gold bars: field diameters at 10°: V1, V2, V4', l, 17.8, 21.0),
  objLab('s', 'each sieve spreads the falling sand', [SV.X, TOP + 0.05, 0.75], l, 1.0, 6.8),
  objLab('brk', 'real stages pick features; sieves only blur', [SV.X, TOP + 0.05, 0.75], l, 7.8, 13.6, 'gold'),
]);

const feedbackSet = set('fb', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('fb-floor'), ...sieveFrame('fb-fr', 4), ...sand('fb-sd', l, 3), ...returnChute('fb-ch', l, b >= 0 ? 1 : 0),
    ...plotBoard('fb'), baseLine('fb-base'),
    bars('fb-b', [V.RIVAL.sub, V.ATTEND.x0[0], V.ATTEND.x1[0]].map((v) => 8 * Number(v) + 0.004), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' }),
    say('fb-r0', b === 2 ? `subtracting: ${V.RIVAL.sub}` : b >= 3 ? `matching: ${V.ATTEND.x0[0]} → ${V.ATTEND.x1[0]}` : 'the chute carries sand back up', 0),
    say('fb-r1', b <= 1 ? 'attention, expectation, grouping' : 'an expected input of 0.05', 1),
    ...slate('fb-pf', l, T5, [[0, 'forward ≈ back (reciprocal)'], [1, 'attend, expect, group'], [2, 'error = input − prediction'], [3, 'matched, below the crossover: up'], [4, 'fewer or more spikes: a test']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('b', 'gold bars: subtracted; unattended; matched (×8)', l, 7.8, 17.0),
  objLab('c', 'the return chute: feedback', [SV.X + 0.6, TOP + 0.05, 0.75], l, 1.0, 10.2),
]);

const DEG = 0.0026;
const motionSet = set('mo', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('mo-floor'), ...sieveFrame('mo-fr', 1), ...sand('mo-sd', l, 1, { widths: (k) => DEG * (k ? H.pooledWidth(38, 47.7) : 38) }),
    txt('mo-w0', '38°', [SV.X + SV.R + 0.2, SV.TOPY - 0.45, SV.Z + 0.35], { h: 0.11, ink: 'gold', align: 'left' }),
    ...(b >= 2 ? [txt('mo-w1', `${V.MOTION.mst}°`, [SV.X + SV.R + 0.2, sieveY(0) - 0.35, SV.Z + 0.35], { h: 0.11, ink: 'gold', align: 'left' })] : []),
    ...plotBoard('mo'), baseLine('mo-base'),
    curve('mo-mt', range(81).map((i) => { const d = -180 + (360 * i) / 80; return [0.5 + d / 380, 0.2 + 1.6 * H.mtTuning(d, 0)]; }), { material: 'chalk', thick: 0.008 }),
    ...(b >= 2 ? [curve('mo-mst', range(81).map((i) => { const d = -180 + (360 * i) / 80; return [0.5 + d / 380, 0.2 + 1.6 * H.mtTuning(d, 0, H.pooledWidth(38, 47.7))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    say('mo-r0', b >= 2 ? `√(38² + 47.7²) = ${V.MOTION.mst}°` : 'MT: tuned 38° wide', 0),
    say('mo-r1', b >= 3 ? 'expansion: one shift on the log map' : 'one sieve: one more stage', 1),
    ...slate('mo-pf', l, T5, [[0, 'MT: direction, speed, large fields'], [1, 'MT 38°,  pooling 47.7°'], [2, `√(38² + 47.7²) = ${V.MOTION.mst}°`], [3, 'dz/dt = kz  →  uniform on (ln r, θ)'], [4, 'heading = centre of expansion']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('t', 'chalk: MT\'s tuning; gold: MST\'s, −180 to 180°', l, 1.0, 17.0),
]);

/** The eye's position the gains scene shows at moment l (degrees): 0, 3, 6 in turn during the second caption. */
export const eyeAt = (l) => { const b = beatOf(l, T5); if (b !== 1) return 0; const u = l - T5[1]; return u < 1.1 ? 0 : u < 2.2 ? 3 : 6; };
const unit = (r, e) => Math.exp(-(r * r + e * e) / 18);
const gainsSet = set('gn', (l) => {
  const b = beatOf(l, T5); const e = eyeAt(l); const g = unit(0, e); const lx = -3.2;
  const pointer = { id: 'gn-eye', kind: 'bar', material: 'brass', channel: 2, a: [lx - 0.85, TOP + 0.7, 0.25], b: [lx - 0.85 + 0.35 * Math.cos(((90 - 6 * e) * Math.PI) / 180), TOP + 0.7 + 0.35 * Math.sin(((90 - 6 * e) * Math.PI) / 180), 0.25], thick: 0.025, g: 10, float: 'a pointer pinned to its post' };
  return [
    floor('gn-floor'), ...sieveFrame('gn-fr', 2), ...sand('gn-sd', l, 1), ...gainLantern('gn-l', lx, g, l),
    { id: 'gn-post', kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [lx - 0.85, TOP, 0.25], b: [lx - 0.85, TOP + 0.7, 0.25], thick: 0.04, g: 10 }, pointer,
    ...plotBoard('gn'), baseLine('gn-base'),
    ...(b >= 2 ? [curve('gn-id', [[0.1, 0.2], [0.9, 1.8]], { straight: true, material: 'chalk', thick: 0.006 }), gold('gn-rd', [[8, -3], [0, 0], [-10, 6]].map(([r, ee]) => { const h = A.gainField(r, ee).head; return bP(0.5 + h / 20, 1.0 + h / 20 * 1.6, 1, 0.05); }), { r: 0.04 })]
      : [bars('gn-u', [0, 3, 6].map((x) => 1.6 * unit(0, x)), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('gn-r0', b >= 2 ? `read out ${V.GAIN.head.join(', ')}` : `eye at ${e}°: flame ${fmt(g, 3)}`, 0),
    say('gn-r1', b >= 2 ? 'chalk: the head\'s position itself' : 'same retinal spot, a different gaze', 1),
    ...slate('gn-pf', l, T5, [[0, 'gain = retinal tuning × eye tuning'], [1, `e^(−e²/18):  ${V.GAIN.unit.join(', ')}`], [2, 'Σ a (r + e) / Σ a'], [3, `8 − 3 → ${V.GAIN.head[0]};  −10 + 6 → ${V.GAIN.head[2]}`], [4, 'eye-centred parts, head-centred whole']], { h: 0.12, pos: SL }),
  ];
}, (l) => [
  boardLab('u', 'gold bars: one unit\'s gain, eye at 0, 3, 6°', l, 1.0, 6.8),
  boardLab('r', 'gold dots: read-out; chalk: head position', l, 7.8, 17.0),
  objLab('l', 'flame: one unit\'s response; pointer: gaze', [-3.6, TOP + 0.05, 0.75], l, 1.0, 10.2),
]);

export const INDEX = indexOf(PLAY);
export const ANCHORS = G('The yard', An('chute', 'carries sand back up the way it fell'), An('lantern', 'burns brighter or dimmer as its wick is turned'));
export const CREDIT = Object.freeze({
  text: 'Growing receptive fields, feedback, motion pooling and gain fields in our own words: convolution of Gaussians and widths in quadrature, stages needed for growth, matching against subtracting feedback, MT to MST pooling, and a gain-field population, worked from our own synthesis; J. Freeman and E. Simoncelli (2011), Metamers of the ventral stream, Nature Neuroscience (open on PubMed Central), for receptive-field diameter as a fraction of eccentricity, about 0.21 in V1, 0.46 in V2 and 0.84 in V4, roughly doubling a stage; The Book of Statistical Proofs, Linear combination of independent normal random variables (open), for variances adding; J. Reynolds and D. Heeger (2009), The normalization model of attention (open on PubMed Central), for attention as contrast gain; Wikipedia (CC BY-SA 4.0), Receptive field, Predictive coding, Visual area V5, Posterior parietal cortex; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Sieve analysis (a column of woven-wire sieves over a pan, shaken)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3164938/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the station\'s rf23-film.js and the cmrb cores heading.js, attention.js and laminar.js from the sieves, chute and lantern the scene draws. Measured, not ours: the field sizes along the stream and the reciprocity of connections. Ours: the stages of width 1, the cmrb tuning widths 38° and 47.7°, the gain units\' 3° widths. The sieves are an analogy: a real sieve column sorts grains by size, and real stages pick features where sieves only blur, said on screen; no approved three-dimensional model of cortex exists to open.',
});
export const CAST = Object.freeze([
  part('growing fields', 'sieve', 'sand', 'sieves',
    'the sand\'s spread below each sieve is the field\'s width after that many stages: 1.000, 1.414, 1.732, 2.000, the heap in the pan the widest', 'an iron frame holding four brass sieves under a hopper, a pan below',
    'rf23d2.sieves', 'Real stages pick features, combining edges into corners and shapes; sieves only blur, so the column shows growth, not what is detected.'),
  part('feedback', 'chute', 'wood', 'feedback',
    'sand rides back up a wooden chute from the pan to the hopper: what lower stages receive from above, matched to what falls rather than taken from it', 'a wooden return chute bolted to the frame',
    'rf23d2.feedback', 'The chute returns the very sand that fell; feedback returns a prediction, a different signal, which is why its sign matters.'),
  part('pooling motion', 'funnel', 'brass', 'motion',
    'one sieve under the hopper spreads a stream 38 units wide to 61.0, as MST pools MT\'s direction tuning', 'the brass hopper and one sieve',
    'rf23d2.motion', 'Directions wrap round a circle; sand falls on a line, so the picture holds only while tuning is narrow next to 360°.'),
  part('gain fields', 'lantern', 'brass', 'gains',
    'the lantern\'s flame is one unit\'s response, 1.000, 0.607, 0.135 as the gaze pointer turns to 0, 3, 6°, the retinal spot held still', 'an oil lantern on a stone step, a brass pointer on a post',
    'rf23d2.gains', 'A lantern has one wick; a cell multiplies two tunings, and the population, not any one flame, carries the head\'s frame.'),
]);

export const SETS = Object.freeze(gl({ sieves: sievesSet, feedback: feedbackSet, motion: motionSet, gains: gainsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void cl; void PB;
