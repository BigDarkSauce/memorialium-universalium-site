/**
 * Deep dive rf02d1 of the CMRB foundations (book cmrbf), "Rates of decay and speed" (plan section 4, rf02 dive 1;
 * coverage/s1.json ch02.C.1-C.3), branching from rf02's scene `gate`. A stone cistern leaks through a brass spout in
 * proportion to its depth (leak); a slate with a log scale turns its fall into a straight line and a power law into a bent
 * one (slate); ln x is shown to have slope 1/x, so equal ratios make equal steps (ratios); a brass weight slides along a
 * measuring chain as the toy reach of c16 moves, its speed a bell (reach). Every value is computed (./rf02-values.js); the
 * narration is ours, from phase3/ch02.md part C.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, graph, jarRow, TOP } from './rf02-kit.js';
import { drops, groundChain } from './rf01-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import * as V from './rf02-values.js';

export { PROOFS } from './rf02-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ leak: fr([-2.8, -0.6, 0], 6.2), slate: fr([-2.75, -0.5, 0], 6.3), ratios: fr([-2.4, -0.5, 0], 4.8), reach: fr([-2.5, -0.7, 0], 6.0) });
export const PAT = Object.freeze({ leak: 'ooso', slate: 'osoos', ratios: 'ssoo', reach: 'soooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const J = (xs) => xs.join(', ');
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];

// ---- the cistern: an open water column on a turned stone cup (a level the eye can read; glass hid it), a brass ring at its
// full depth, a brass spout at its foot; and, for the slate scene, a log gauge: a post with marks e⁰ … e⁻³ equally spaced,
// a brass collar riding at the height of ln x, so it falls at a steady pace while the water slows.
const CX = -4.3; const CR = 0.42; const CH = 1.6; const GX = CX + 0.85; const LOGY = (v) => TOP + 0.25 + (3 + v) * 0.42;
function cistern(id, x, l, o = {}) {
  return [
    ...jarRow(`${id}-col`, CX, TOP, 0, [x], { H: CH, r: CR }),
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [CX, TOP + 0.12, CR * 0.8], b: [CX, TOP + 0.12, CR + 0.32], thick: 0.04, g: 14 },
    ...(x > 0.03 ? [drops(`${id}-run`, [[CX, TOP + 0.12, CR + 0.34], [CX, TOP + 0.07, CR + 0.46], [CX, TOP + 0.02, CR + 0.52]], l, { n: Math.max(2, Math.round(2 + 8 * x)), speed: 0.3 + 1.2 * x, r: 0.025 + 0.02 * x, float: 'water running from the spout' })] : []),
    ...(o.marks ? [
      { id: `${id}-gauge-post`, kind: 'bar', material: 'wood', channel: 1, a: [GX, TOP, 0.1], b: [GX, LOGY(0) + 0.2, 0.1], thick: 0.04, g: 20 },
      { id: `${id}-gauge-ticks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: [0, 1, 2, 3].map((k) => [[GX, LOGY(-k), 0.14], [GX + 0.16, LOGY(-k), 0.14]]), g: 20 },
      ...[0, 1, 2, 3].map((k) => txt(`${id}-gm${k}`, `e⁻${'⁰¹²³'[k]}`, [GX + 0.22, LOGY(-k), 0.16], { h: 0.17, align: 'left' })),
      { id: `${id}-gauge-collar`, kind: 'ring', material: 'brass', channel: 1, pos: [GX, LOGY(Math.max(-3, Math.log(Math.max(1e-9, x)))), 0.1], rot: [Math.PI / 2, 0, 0], radius: 0.06, thick: 0.02, g: 10 },
    ] : []),
  ];
}
const tt = (l, a = 1.2, b = 9) => 1.5 * ease((l - a) / b); // the cistern's clock: t = 0 … 1.5

const leakSet = set('lk', (l) => {
  const t = tt(l); const x = Math.exp(-2 * t);
  const gr = graph('lk-gr', [-1.2, -0.45, -0.2], [2.2, 1.5], [0, 1.5], [0, 1.05], [{ fn: (s) => Math.exp(-2 * s), upto: Math.max(0.02, t) }, { fn: (s) => Math.exp(-1) - 2 * Math.exp(-1) * (s - 0.5), upto: l >= 4.4 ? 1.0 : 0 }], { dots: [{ x: t, y: x }] });
  return [
    floor('lk-floor'), ...cistern('lk-c', x, l), ...gr.pieces,
    txt('lk-ax', 't →', [0.05, -1.36, 0.05], { h: 0.17 }),
    ...slate('lk-pf', l, T4, [[0, 'dx/dt = −A x,   A = 2'], [1, 'x = e^(−2t):  inner −2t'], [1, "x′ = −2 e^(−2t)"], [1, `t = 0.5:  −2e⁻¹ = ${V.DECAY.exact}`], [2, `quotient, h = 10⁻⁵: ${V.DECAY.check}`], [3, 'a real hole: v = √(2 g h)']]),
  ];
}, (l, end) => [
  lab('slow', 'the leak slows as the depth falls', [CX, 0.3, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 2.0, 2.6, 8.0, 8.4) }),
  lab('tan', 'tangent at t = 0.5', [-1.0, 0.35, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
  lab('torr', 'idealised: a real hole drains like √depth', [CX + 0.4, 0.55, 0.6], { tone: 'ember', size: 'xs', alpha: end(13.0) }),
]);

const slateSet = set('sl', (l) => {
  const t = tt(l, 0.8, 7); const gr = graph('sl-gr', [-1.25, -0.35, -0.2], [2.3, 1.7], [0, 8.5], [-4.3, 0.2], [{ fn: (s) => -0.5 * s, upto: Math.max(0.05, 8.5 * ease((l - 4.6) / 2)) }, { fn: (s) => Math.log(1 / Math.max(1, s)), upto: l >= 12.6 ? 8.5 : 0 }], { dots: V.LOGT.filter(() => l >= 4.4).map((s) => ({ x: s, y: -0.5 * s })) });
  return [
    floor('sl-floor'), ...cistern('sl-c', Math.exp(-2 * t), l, { marks: true }), ...gr.pieces,
    txt('sl-ax', 'ln x', [-2.6, 0.62, 0.05], { h: 0.15, align: 'left' }),
    ...slate('sl-pf', l, T5, [[0, 'ln(x₀e^(−At)) = ln x₀ − At'], [1, `e^(−0.5t), t = 1, 2, 4, 8:`], [1, `ln x: ${J(V.LN_EXP1)}`], [2, '(dx/dt)/x = d/dt ln x'], [2, `decay:  ${V.RELRATE[0]} at every t`], [3, `1/t, ln x:  ${V.LN_POW2.join(' ')}`], [3, `its rate:  ${V.RELPOW3.join(' ')}`], [4, 'power law: straight on ln t']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('marks', 'log gauge: the collar falls at a steady pace', [GX, 0.75, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.8, 2.4, 8.0, 8.4) }),
  lab('bent', 'the power law bends', [-0.6, -1.0, 0.2], { tone: 'gold', size: 'xs', alpha: end(13.2) }),
]);

const ratiosSet = set('ra', (l) => {
  const xs = [0.5, 1, 2];
  const gr = graph('ra-gr', [-2.4, -0.4, -0.2], [3.0, 2.0], [0.2, 4], [-1.7, 1.5], [{ fn: Math.log }], { dots: xs.map((x) => ({ x, y: Math.log(x) })) });
  const edges = xs.map((x0, i) => { const d = 0.55 * x0; const a = gr.map(x0 - d, Math.log(x0) - d / x0); const b = gr.map(x0 + d, Math.log(x0) + d / x0); return { id: `ra-e${i}-edge`, kind: 'bar', material: 'brass', channel: 1, a: [a[0], a[1], a[2] + 0.06 + 0.06 * i], b: [b[0], b[1], b[2] + 0.06 + 0.06 * i], thick: 0.022, g: 30, from: 1, float: 'a straight-edge held to the slate' }; });
  return [
    floor('ra-floor'), ...gr.pieces, ...edges,
    ...V.LN_SLOPE.slice(0, 3).map((s, i) => txt(`ra-s${i}`, `slope ${s.slope}`, [...gr.map(xs[i] + 0.3, Math.log(xs[i]) - 0.75).slice(0, 2), -0.04], { h: 0.16, ink: 'gold', align: 'left', from: 2 })),
    ...slate('ra-pf', l, T4, [[0, 'y = ln x   ⇔   x = eʸ'], [1, '1 = eʸ · dy/dx'], [1, '(ln x)′ = 1/eʸ = 1/x'], [2, `ln 1.1 − ln 1     = ${V.LN11.low}`], [2, `ln 110 − ln 100   = ${V.LN11.high}`], [3, 'sensitivity 1/I → ∞ as I → 0'], [3, 'a floor: ln(I + I₀), at most 1/I₀']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('same', 'every 10 percent, the same step', [-2.4, 0.9, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

const RX0 = -5.1; const RX1 = -2.2; const RZ = 0.6;
const reachSet = set('re', (l) => {
  const t = 3 * ease((l - 1.0) / 14);
  const gr = graph('re-gr', [-0.95, -0.4, -0.2], [2.1, 1.6], [0, 3], [0, 1.05], [{ fn: (s) => V.viteP(s), upto: Math.max(0.02, t) }, { fn: (s) => V.viteV(s), upto: l >= 8.4 ? Math.max(0.02, t) : 0 }, { fn: (s) => 1 - Math.exp(-s), upto: l >= 4.4 && l < 8.4 ? 3 : 0 }], { dots: l >= 12.6 ? [{ x: 1, y: V.viteV(1) }] : [] });
  return [
    floor('re-floor'), ...gr.pieces,
    groundChain('re', RX0, RX1, RZ),
    { id: 're-weight', kind: 'spheres', material: 'brass', channel: 2, points: [[RX0 + (RX1 - RX0) * V.viteP(t), TOP + 0.13, RZ]], radius: 0.11, g: 40 },
    ...[0, 1].map((k) => ({ id: `re-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [k ? RX1 : RX0, TOP, RZ - 0.25], b: [k ? RX1 : RX0, TOP + 0.5, RZ - 0.25], thick: 0.04, g: 16 })),
    txt('re-0', 'start', [RX0, TOP + 0.7, RZ - 0.25], { h: 0.16 }), txt('re-1', 'target', [RX1, TOP + 0.7, RZ - 0.25], { h: 0.16, ink: 'gold' }),
    ...slate('re-pf', l, T5, [[0, 'v = P′,   a = v′ = P″'], [1, `1 − e⁻ᵗ: v = e⁻ᵗ, v(0) = ${V.EXPREACH0}`], [2, 'P = D₀(1 − e^(−g t²/2))'], [2, 'v = g t D₀ e^(−g t²/2)'], [3, "v′ = g D₀ e^(−g t²/2)(1 − g t²)"], [3, `g = 1: t = ${V.VITE[0].tPeak}, v = ${V.VITE[0].peak} D₀`], [3, `scan:  t = ${V.VITE[0].scanT}, v = ${V.VITE[0].scanV}`], [4, `g = 4: t = ${V.VITE[1].tPeak}, v = ${V.VITE[1].peak} D₀`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('jump', 'full speed at once: a corner in speed', [-1.0, 0.45, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('bell', 'speed: slow, fast, slow', [-0.95, 0.65, 0.2], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf02d1',
  title: 'Rates of decay and speed',
  scenes: [
    sc({ id: 'leak', dur: 17, title: 'A cistern that leaks by its depth', model: 'our leak: A = 2', beats: [
      B(0.4, 'A cistern leaking in proportion to its depth: dx/dt = −A x.'),
      B(4.4, `Chain rule: d/dt e^(−2t) = −2e^(−2t); at t = 0.5, ${V.DECAY.exact}.`),
      B(8.4, `A quotient agrees, ${V.DECAY.check}: the rate is −2 times the depth.`),
      B(12.6, 'A real hole drains like √depth (Torricelli): the proportional leak is our idealisation.'),
    ] }),
    sc({ id: 'slate', dur: 21, title: 'A slate that straightens decay', beats: [
      B(0.4, 'On a log scale decay is straight: ln(x₀e^(−At)) = ln x₀ − At.'),
      B(4.4, 'e^(−0.5t): ln x falls in a straight line, slope −0.5.'),
      B(8.4, `The relative rate (dx/dt)/x equals d/dt ln x: constant, ${V.RELRATE[0]}, for decay.`, 'relative rate'),
      B(12.6, 'A power law 1/t bends on this slate: its relative rate −1/t fades.'),
      B(16.8, 'Each is straight on its own scale: ln x against t, or ln t.'),
    ] }),
    sc({ id: 'ratios', dur: 17, title: 'Equal ratios, equal steps', beats: [
      B(0.4, 'd/dx ln x: put y = ln x, so x = eʸ.', 'e and ln'),
      B(4.4, 'In x: 1 = eʸ · dy/dx, so (ln x)′ = 1/eʸ = 1/x.'),
      B(8.4, `1 → 1.1 and 100 → 110 both raise ln I by ${V.LN11.low}.`),
      B(12.6, 'Sensitivity 1/I explodes in the dark; real senses have a floor.'),
    ] }),
    sc({ id: 'reach', dur: 21, title: 'A reach whose speed is a bell', model: 'our toy: g = 1, D₀ = 1', beats: [
      B(0.4, 'Velocity is the slope of position; acceleration, the slope of velocity.'),
      B(4.4, `1 − e^(−t) starts at full speed, ${V.EXPREACH0}, at once: no arm can.`),
      B(8.4, 'Toy reach: D₀(1 − e^(−g t²/2)); its speed is g t D₀ e^(−g t²/2).'),
      B(12.6, `For g = 1 the speed peaks at t = ${V.VITE[0].tPeak}, height ${V.VITE[0].peak} D₀.`),
      B(16.8, 'A bell of speed: slope zero at both ends, so no infinite push.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: exponential decay, the logarithmic derivative and relative rates, velocity as the derivative of position; on Wikipedia, Logarithmic derivative and Torricelli\'s law (CC BY-SA 4.0); OpenStax Calculus Volume 1, sections 3.4 and 3.9 (CC BY-NC-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-1/pages/3-9-derivatives-of-exponential-and-logarithmic-functions',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores derivative.js and rf02-film.js and the cmrb core motor.js (the toy reach); the leak rate and the toy\'s gain are ours, labelled on screen. How the sources were used: the scenes were designed first from standard calculus; Logarithmic derivative, Torricelli\'s law and the OpenStax sections were read after the design and only confirmed it.',
});
export const CAST = Object.freeze([
  part('decay at a rate set by the amount', 'cistern', 'water', 'leak',
    'the cistern leaks faster when fuller: dx/dt = −2x, a slope of −0.7358 at t = 0.5', 'a stone cistern draining through a brass spout at its foot',
    'rf02d1.slate', 'A real hole drains like the square root of the depth (Torricelli) and empties in finite time; the proportional leak is our idealisation.'),
  part('the log scale', 'slate', 'stone', 'slate',
    'on a slate ruled in ln x the decay falls in a straight line of slope −0.5, while 1/t bends', 'a dark slate on an easel carrying ln x against t',
    'rf02d1.slate', 'A slate shows a few decades of scale, while ln x keeps falling without end as x shrinks.'),
  part('the outflow read as a rate', 'tap', 'brass', 'leak',
    'the brass spout runs fast while the cistern is full and slow as it empties: its run is dx/dt = −2x', 'a brass spout at the foot of the cistern with water running from it',
    'rf02d1.slate', 'A spout pours in drops and stops when the cistern is nearly empty, while the model\'s rate shrinks forever without reaching zero.'),
  part('the slope of ln x', 'ruler', 'brass', 'ratios',
    'brass straight-edges touch ln x at 0.5, 1 and 2 with slopes 2, 1 and 0.5: the slope is 1/x', 'three brass straight-edges held to the curve of ln x on a slate',
    'rf02d1.slate', 'A straight-edge touches at one place on a drawn curve, while 1/x is a rule for every positive x.'),
  part('start and target of a reach', 'surveyor\'s stake', 'wood', 'reach',
    'two wooden stakes mark start and target; the brass weight between them moves as P(t), its speed a bell peaking at t = 1.0000', 'two wooden stakes at the ends of a brass measuring chain, a brass weight sliding along it',
    'rf02d1.slate', 'A weight slides with friction, while the toy reach is a formula with no mass and no muscle in it.'),
]);

export const SETS = Object.freeze(gateLabels({ leak: leakSet, slate: slateSet, ratios: ratiosSet, reach: reachSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
