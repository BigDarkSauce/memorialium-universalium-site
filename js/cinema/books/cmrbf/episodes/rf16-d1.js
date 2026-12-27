/**
 * Deep dive rf16d1 of the CMRB foundations (book cmrbf), "Measuring sensation" (plan section 4, rf16 dive 1; coverage/s4.json
 * ch16.C.1 to C.3), branching from rf16's scene `candles`. A glass staircase over a floor of tiles brightening tenfold a tile:
 * Fechner's integration of Weber's law, with its extra assumption named (staircase); equal decades, equal climbs (decades);
 * a curved glass ramp beside it for Stevens' power law with the tabulated exponents (ramp); scales, concatenation and d′
 * (scales). Every value is computed by psychophysics.js and the station's rf16-film.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, baseLine, PB, bP, tiles, glassStair, glassRamp, rampPosts, GS } from './rf16-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { G, A } from '../palettes/kit.js';
import { T5, T6 } from './rf16-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say } from './rf16-sets.js';
import * as V from './rf16-values.js';

export { PROOFS } from './rf16-rigor.js';
const FE = V.FECH; const SV = V.STEV;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const STAIRF = fr([-3.85, -1.1, 0.2], 3.8); const BOARD = fr([-0.6, -0.55, -0.1], 3.0);
export const OBJ = Object.freeze({ staircase: { o: STAIRF }, decades: { o: STAIRF, p: BOARD }, ramp: { o: STAIRF, p: BOARD }, scales: { o: STAIRF } });
export const PAT = Object.freeze({ staircase: 'osssoo', decades: 'oppos', ramp: 'osppps', scales: 'ooooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s) => ({ at: 0, say: s });

export const PLAY = Object.freeze(keyed({
  id: 'rf16d1',
  title: 'Measuring sensation',
  scenes: [
    sc({ id: 'staircase', title: 'A glass staircase over a brightening floor', model: 'our example: c = 1, threshold I₀ = 1', beats: [
      B('Fechner\'s assumption: every JND adds the same amount of sensation.'),
      B('By Weber a JND is kI wide, so dI adds dS = c dI/I.'),
      B('Integrate both sides (rf03): S = c ln I + a constant.'),
      B('Set S = 0 at the threshold I₀: Fechner\'s law, S = c ln(I/I₀).'),
      B(`At I = 1, 10, 100, 1000: S = ${FE.S.join(', ')}.`),
      B('Weber\'s law alone does not force this: equal felt JNDs is the extra step.'),
    ] }),
    sc({ id: 'decades', title: 'Equal decades, equal climbs', model: 'our example: c = 1, threshold I₀ = 1', beats: [
      B(`Every tenfold step of light adds the same ${FE.dec}: one glass step.`),
      B(`A million to one, daylight to a dim room: ${FE.million}, six equal steps.`),
      B(`From 10 to 20, and from 100 to 200: each adds ${FE.pair}.`),
      B('Equal ratios of light give equal differences of sensation.'),
      B(`No logarithm called: 2000 trapezoids under 1/I give ${FE.bySum} at 1000.`),
    ] }),
    sc({ id: 'ramp', title: 'A curved glass ramp beside the stair', model: 'exponents: tabulated measurements, not ours', beats: [
      B('Stevens asked people for numbers in proportion to what they felt.'),
      B('They grew as a power, S = cIᵃ, its exponent set by the sense.'),
      B('Tabulated exponents: brightness of a small target 0.33, length 1, shock 3.5.'),
      B(`Brightness ×2 gives ×${SV.b2}; ×8 gives only ×${SV.b8}, about twice as bright.`),
      B(`A shock ×2 gives ×${SV.s2}; a length ×2 gives ×${SV.l2}.`),
      B(`10 to 20 and 100 to 200: ratio ${SV.r1} both times. Ratios give ratios.`),
    ] }),
    sc({ id: 'scales', title: 'Rulers laid end to end', model: 'scales of measurement: order, interval, ratio', beats: [
      B('An ordinal scale only orders; a ratio scale has a true zero.'),
      B('Lengths add: rulers laid end to end. Sensations cannot be laid so.'),
      B('So critics held that sensation is measured only as an order.'),
      B('Signal detection steps round it: d′ measures telling apart, not felt size.'),
      B('Most claims of c06, c08 and c09 need only order, or ratios of light.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const TOPH = GS.rise * GS.steps; // the stair's top
const rampH = (u) => (TOPH * (10 ** (0.33 * u) - 1)) / (10 ** 0.99 - 1); // Stevens on the tens scale, scaled to meet the stair at 1000 (our scaling)
const RAMP_PTS = range(13).map((i) => { const u = (3 * i) / 12; return [GS.x0 + GS.run * (u + 0.5) * (GS.steps / 3.5), TOP + 0.02 + rampH(u)]; });
const RZ = GS.z + 0.6;
const stairScene = (id, o = {}) => [floor(`${id}-floor`), ...tiles(`${id}-tl`, 4), ...glassStair(`${id}-gs`), ...(o.ramp ? [...glassRamp(`${id}-rp`, RAMP_PTS, RZ), rampPosts(`${id}-rpp`, RAMP_PTS, RZ)] : [])];
const ball = (id, k) => ({ id, kind: 'spheres', material: 'brass', channel: 3, points: [[GS.x0 + GS.run * (k + 0.5), TOP + GS.rise * (k + 1) + 0.05, GS.z]], radius: 0.05, g: 12 });
const BRD = { y: TOP + 2.05 };
const logPts = (f, lo = 0, hi = 3) => range(61).map((i) => { const u = lo + ((hi - lo) * i) / 60; return [(u - lo) / (hi - lo), f(u)]; });

const staircaseSet = set('sc', (l) => {
  const b = beatOf(l, T6); const k = b >= 4 ? Math.min(3, Math.floor(go(l, T6[4], 2.4) * 3.99)) : 0;
  return [
    ...stairScene('sc'), ...(b >= 4 ? [ball('sc-ball', k)] : []),
    say('sc-r0', b >= 4 ? `I = ${10 ** k}: S = ${FE.S[k]}` : 'tiles: 1, 10, 100, 1000', 0, { y: TOP + 2.05 }),
    say('sc-r1', b >= 5 ? 'is each step felt alike?' : 'each glass step: one decade', 1, { y: TOP + 2.05 }),
    ...slate('sc-pf', l, T6, [[0, 'one JND ↦ one unit of S'], [1, 'JND = k I   (Weber)'], [1, 'dS = c dI / I'], [2, '∫ dS = c ∫ dI / I'], [2, 'S = c ln I + a'], [3, 'S(I₀) = 0:  S = c ln(I/I₀)'], [4, `ln 10 = ${FE.dec},  ln 1000 = ${FE.S[3]}`], [5, 'assumed: equal felt JNDs']], { h: 0.15 }),
  ];
}, (l) => [
  lab('tiles', 'the floor brightens tenfold a tile', [GS.x0 + 1.2, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('assume', 'two steps: does each feel as high?', [GS.x0 + 1.2, TOP + 0.05, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 17.8, 18.4, 20.6, 20.9) }),
]);

const decadesSet = set('dc', (l) => {
  const b = beatOf(l, T5);
  return [
    ...stairScene('dc'), ball('dc-ball', Math.min(3, Math.floor(go(l, 0.6, 2.6) * 3.99))),
    ...plotBoard('dc'), baseLine('dc-base'),
    curve('dc-ln', logPts((u) => (1.8 * u) / 6, 0, 6), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('dc-ticks', range(7).map((k) => [[k / 6, 0], [k / 6, 0.06]]), { straight: true, thick: 0.005 }),
    ...(b >= 2 ? [curve('dc-pairA', [[Math.log10(10) / 6, 1.6], [Math.log10(20) / 6, 1.6]], { straight: true, material: 'brass', thick: 0.02 }), curve('dc-pairB', [[Math.log10(100) / 6, 1.6], [Math.log10(200) / 6, 1.6]], { straight: true, material: 'brass', thick: 0.02 })] : []),
    say('dc-r0', b >= 1 ? `10⁶ : 1 = ${FE.million}` : `one decade = ${FE.dec}`, 0, BRD),
    say('dc-r1', b >= 2 ? `10→20, 100→200: ${FE.pair} each` : 'tens scale across, S up', 1, BRD),
    ...slate('dc-pf', l, T5, [[0, `S(10I) − S(I) = ln 10 = ${FE.dec}`], [1, `ln 10⁶ = 6 × ${FE.dec} = ${FE.million}`], [2, `ln 20 − ln 10 = ln 2 = ${FE.pair}`], [3, 'S(rI) − S(I) = c ln r'], [4, `Σ trapezoids, 1 → 1000: ${FE.bySum}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('pairs', 'brass: 10 to 20 and 100 to 200, equal widths', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

const STEV_PTS = (a) => logPts((u) => Math.min(1.8, (1.8 * (10 ** (a * u) - 1)) / (10 ** (3 * a) - 1)));
const rampSet = set('rp', (l) => {
  const b = beatOf(l, T6);
  return [
    ...stairScene('rp', { ramp: true }),
    ...plotBoard('rp'), baseLine('rp-base'),
    curve('rp-fech', logPts((u) => (1.8 * u) / 3), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [curve('rp-b', STEV_PTS(0.33), { material: 'brass', thick: 0.01 }), curve('rp-s', STEV_PTS(3.5), { material: 'chalk', thick: 0.008 })] : []),
    say('rp-r0', b >= 3 ? `brightness ×2: ×${SV.b2}; ×8: ×${SV.b8}` : 'ramp: S = I⁰·³³ (our scaling)', 0, BRD),
    say('rp-r1', b >= 4 ? `shock ×2: ×${SV.s2}` : 'gold: Fechner\'s log; brass: a power', 1, BRD),
    ...slate('rp-pf', l, T6, [[1, 'S = c Iᵃ'], [2, 'a: 0.33, 1, 3.5 (tabulated)'], [3, `2⁰·³³ = ${SV.b2},  8⁰·³³ = ${SV.b8}`], [4, `2³·⁵ = ${SV.s2},  2¹ = ${SV.l2}`], [5, 'S(rI)/S(I) = rᵃ  for every I'], [5, `20⁰·³³/10⁰·³³ = ${SV.r1}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('ramp', 'the curved glass ramp: a power law (our scaling)', [GS.x0 + 1.2, TOP + 0.05, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('curves', 'brass: brightness, a = 0.33; chalk: shock, a = 3.5', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 17.0, 17.3) }),
]);

/** A wooden ruler lying on the floor from x to x + len, with chalk ticks. */
const ruler = (id, x, len) => [
  { id: `${id}-body`, kind: 'slab', material: 'wood', channel: 1, tint: '#c49a6a', pos: [x + len / 2, TOP + 0.015, 0.95], size: [len, 0.03, 0.12], g: 20 },
  { id: `${id}-ticks`, float: 'chalk ticks ruled on the ruler', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: range(11).map((k) => [[x + (len * k) / 10, TOP + 0.031, 0.9], [x + (len * k) / 10, TOP + 0.031, k % 5 ? 0.93 : 0.96]]), thick: 0.005, g: 12 },
];
const scalesSet = set('sl', (l) => {
  const b = beatOf(l, T5);
  return [
    ...stairScene('sl', { ramp: true }), ...ruler('sl-ra', -5.2, 1.0), ...(b >= 1 ? ruler('sl-rb', -4.18, 1.0) : []),
    say('sl-r0', b >= 3 ? 'd′: a distance in noise widths' : b >= 1 ? 'two rulers end to end: lengths add' : 'order, or true ratios?', 0, { y: TOP + 2.05 }),
    say('sl-r1', b >= 2 ? 'no loud sound is two quiet ones' : 'a ratio scale: a zero and ratios', 1, { y: TOP + 2.05 }),
  ];
}, (l) => [
  lab('rulers', 'lengths add end to end; sensations do not', [-4.2, TOP + 0.05, 1.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Fechner\'s integration of Weber\'s law and its extra assumption, equal decades, Stevens\' power law, scales of measurement and why signal detection side-steps them, worked from our own synthesis; Stanford Encyclopedia of Philosophy, Measurement in Science (Fechner, Stevens\' scale types, Campbell\'s concatenation objection); E. N. Dzhafarov and H. Colonius, The Fechnerian Idea (American Journal of Psychology 2011, open copy); D. Algom, The Weber–Fechner law: a misnomer that persists but that should go away (Psychological Review 2021, open copy); on Wikipedia (CC BY-SA 4.0), Stevens\'s power law (the tabulated exponents 0.33, 1 and 3.5); how a stair is built: Wikipedia, Stairs (treads, risers, stringers, open-riser and glass-treaded stairs)',
  href: 'https://plato.stanford.edu/entries/measurement-science/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. c = 1 and I₀ = 1 are examples; the exponents are external measurements (said on screen); the ramp is scaled by us to meet the stair at 1000. Every value is computed by psychophysics.js and the station\'s rf16-film.js.',
});
export const ANCHORS = G('Measures', A('ruler', 'a length laid end to end, the model of a scale that adds'), A('tile', 'one floor tile, one tenfold step of light'));
export const CAST = Object.freeze([
  part('Fechner\'s law', 'staircase', 'glass', 'staircase',
    'four open glass treads on glass stringers over floor tiles brightening tenfold each: each tread one decade, the climb S = ln I: 0, 2.3026, 4.6052, 6.9078 at 1, 10, 100, 1000', 'glass treads and stringers on a floor of stone tiles',
    'rf16d1.staircase', 'Every tread is cut the same height, but whether a step at the top is felt as high as one at the bottom is nothing threshold data can show: the equal step is assumed.'),
  part('equal decades', 'tile', 'stone', 'decades',
    'floor tiles, each ten times brighter than the last, under equal treads: equal ratios of light, equal climbs (2.3026 a decade; 0.6931 from 10 to 20 and from 100 to 200)', 'stone tiles graded from dark to light',
    'rf16d1.staircase', 'A tile is a fixed grey, but the eye adapts as it walks: the same tile looks different after a bright one, which no floor shows.'),
  part('Stevens\' power law', 'staircase', 'glass', 'ramp',
    'a curved glass ramp on brass posts beside the stair, rising as a power of the light (our scaling to meet the stair at 1000); the board gives 1.2570 and 1.9862 for brightness ×2 and ×8 and 11.3137 for a shock ×2', 'a glass band on brass posts',
    'rf16d1.staircase', 'One ramp stands for every observer, while magnitude estimates differ widely between people and averaging them can make a power law that fits no one.'),
  part('scales of measurement', 'ruler', 'wood', 'scales',
    'two wooden rulers laid end to end make one length twice as long: the concatenation that founds an additive scale, which sensations lack', 'two wooden rulers with chalk ticks',
    'rf16d1.staircase', 'Rulers add because lengths do; a scale built from matches or thresholds may still be a ratio scale of a physical input without being one of feeling.'),
]);

export const SETS = Object.freeze(gl({ staircase: staircaseSet, decades: decadesSet, ramp: rampSet, scales: scalesSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void bP;
