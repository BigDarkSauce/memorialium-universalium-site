/**
 * Deep dive rf02d3 of the CMRB foundations (book cmrbf), "Tangents that solve" (plan section 4, rf02 dive 3; coverage/s1.json
 * ch02.E.1-E.3), branching from rf02's scene `window`. A curved brass rail is fixed to an oak board; a brass straight-edge
 * touches it at one point and a thread bent to a parabola hugs it longer (tangent); Taylor polynomials, their condition and
 * their warning, and the sensitivity of a resting cell (taylor); a stone pebble slides down tangents into the riverbed to √2
 * (newton); and starts where Newton fails (fail). Every value is computed (./rf02-values.js); the narration is ours, from
 * phase3/ch02.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, ease, floor, txt, TOP, range, struck } from './rf02-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { taylorExp, newton } from '../../../../core/cmrbf/derivative.js';
import * as V from './rf02-values.js';

export { PROOFS } from './rf02-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ tangent: fr([-3.0, -0.5, 0], 5.6), taylor: fr([-3.0, -0.5, 0], 5.6), newton: fr([-3.0, -0.5, 0], 5.6), fail: fr([-3.0, -0.5, 0], 5.6) });
export const PAT = Object.freeze({ tangent: 'oooso', taylor: 'ossoo', newton: 'oooo', fail: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const J = (xs) => xs.join(', ');
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];

// ---- the board: an oak board on two feet; a plot map from (x, y) to its face ---------------------------------------------
const BC = [-3.0, TOP + 1.4]; const BW = 5.0; const BH = 2.6; const FACE = 0.06;
function board(id) {
  return [
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#2e251d', pos: [BC[0], BC[1], -0.04], size: [BW, BH, 0.08], g: 140 },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [BC[0] + k * (BW / 2 - 0.4), TOP + 0.04, -0.04], size: [0.2, 0.08, 0.6], g: 20 })),
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [BC[0] + k * (BW / 2 - 0.4), TOP + 0.06, -0.04], b: [BC[0] + k * (BW / 2 - 0.4), BC[1] - BH / 2, -0.04], thick: 0.05, g: 12 })),
  ];
}
const plotMap = (xr, yr) => (x, y, dz = 0) => [BC[0] - BW / 2 + 0.25 + ((x - xr[0]) / (xr[1] - xr[0])) * (BW - 0.5), BC[1] - BH / 2 + 0.2 + ((y - yr[0]) / (yr[1] - yr[0])) * (BH - 0.4), FACE + dz];
const pathOf = (map, f, a, b, yr, n = 60) => range(n + 1).map((k) => a + ((b - a) * k) / n).filter((x) => f(x) >= yr[0] - 1e-9 && f(x) <= yr[1] + 1e-9).map((x) => map(x, f(x)));
const rail = (id, map, f, a, b, yr, o = {}) => ({ id: `${id}-rail`, kind: 'tubes', material: 'brass', channel: 1, paths: [pathOf(map, f, a, b, yr)], thick: 0.035, g: 160, ...o });
const thread = (id, map, f, a, b, yr, o = {}) => ({ id: `${id}-thread`, kind: 'tubes', material: 'thread', channel: 2, paths: [pathOf(map, f, a, b, yr, 40).map((p) => [p[0], p[1], p[2] + 0.03])], thick: 0.018, g: 80, ...o });
const edge = (id, map, f, a, b, yr, o = {}) => { const p = pathOf(map, f, a, b, yr, 2); const z = FACE + 0.06 + (o.dz ?? 0); const { dz, ...rest } = o; void dz; return { id: `${id}-edge`, kind: 'bar', material: 'brass', channel: 1, a: [p[0][0], p[0][1], z], b: [p.at(-1)[0], p.at(-1)[1], z], thick: 0.03, g: 40, ...rest }; };
const axis = (id, map, xr, o = {}) => ({ id: `${id}-axis`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[map(xr[0], 0), map(xr[1], 0)]], thick: 0.012, g: 30, ...o });

// ================================================ tangent: eˣ at 0 =======================================================
const XR = [-1.2, 1.5]; const YR = [0, 4.6]; const MT = plotMap(XR, YR);
const tangentSet = set('tg', (l) => {
  const h = l < 4.4 ? 1 : 1 - 0.9 * ease((l - 4.8) / 2.5);
  const gap = (g, k) => [{ id: `tg-gap${k}`, kind: 'spheres', material: 'gold', channel: 3, points: [MT(h, Math.exp(h), 0.08), MT(h, g(h), 0.08)], radius: 0.05, g: 24 }];
  return [
    floor('tg-floor'), ...board('tg'), axis('tg', MT, XR),
    rail('tg', MT, Math.exp, XR[0], XR[1], YR),
    edge('tg', MT, (x) => 1 + x, XR[0], XR[1], YR),
    thread('tg', MT, (x) => taylorExp(x, 2), XR[0], XR[1], YR, { from: 2 }),
    ...gap((x) => 1 + x, 0),
    txt('tg-a', 'a = 0', [...MT(0, 0.3).slice(0, 2), FACE + 0.14], { h: 0.16, ink: 'chalk' }),
    ...slate('tg-pf', l, T5, [[0, 'f(a + h) ≈ f(a) + f′(a) h'], [1, `e⁰·¹ = ${V.E01}`], [1, `1 + h:          error ${V.ERR1.lin}`], [2, `1 + h + h²/2:   error ${V.ERR1.quad}`], [3, `h = 0.1, 0.05, 0.025 (×10⁻³):`], [3, `ruler   ${V.ERR_LIN.join(' ')}`], [3, `thread  ${(V.ERR_QUAD.map((x) => V.fmt(Number(x) / 100, 4))).join(' ')}`], [4, 'errors ≈ f″h²/2,  f‴h³/6']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('ruler', 'the straight-edge: the tangent at 0', [BC[0], 1.05, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 8.0, 8.4) }),
  lab('thread', 'the thread: the parabola, closer for longer', [BC[0], 1.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 16.4, 16.8) }),
]);

// ================================================ taylor: degrees, the warning, a resting cell =============================
const MS = plotMap([0, 2.2], [0, 1.1]);
const sat = (I) => I / (1 + I);
const taylorSet = set('ty', (l) => {
  return [
    floor('ty-floor'), ...board('ty'),
    axis('tyc', MS, [0, 2.2], { from: 3 }), rail('ty-c', MS, sat, 0, 2.2, [0, 1.1], { from: 3 }), edge('ty-c', MS, (I) => 0.5 + 0.25 * (I - 1), 0.2, 2.2, [0, 1.1], { from: 3 }),
    { id: 'ty-gap', kind: 'spheres', material: 'gold', channel: 3, points: [MS(1.1, sat(1.1), 0.08), MS(1.1, 0.5 + 0.025, 0.08), MS(1, 0.5, 0.08)], radius: 0.05, g: 24, from: 3 },
    txt('ty-I', 'I = 1', [...MS(1, 0.38).slice(0, 2), FACE + 0.14], { h: 0.16, from: 3 }),
    axis('ty', MT, XR, { to: 3 }), rail('ty', MT, Math.exp, XR[0], XR[1], YR, { to: 3 }),
    thread('ty2', MT, (x) => taylorExp(x, 2), XR[0], XR[1], YR, { to: 1 }), thread('ty3', MT, (x) => taylorExp(x, 3), XR[0], XR[1], YR, { from: 1, to: 3 }),
    ...slate('ty-pf', l, T5, [[0, 'Tₙ(h) = f(a) + f′(a)h + …'], [0, '        + f⁽ⁿ⁾(a)hⁿ/n!'], [1, 'n + 1 smooth derivatives:'], [1, '|f − Tₙ| ≤ C |h|ⁿ⁺¹'], [2, `e^(−1/x²): Tₙ = 0, f(0.5) = ${V.FLAT05}`], [3, `I/(1+I) at 1: slope ${V.SENS.slope}`], [3, `+0.1: estimate ${V.SENS.est}`], [4, `exact ${V.SENS.exact};  f″ = ${V.SENS.bend}`], [4, `+ f″h²/2:  ${V.SENS.fixed}`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('deg', 'the thread bent to degree 3', [BC[0], 1.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('above', 'the tangent lies above a curve that bends down', [BC[0], 1.05, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.2) }),
]);

// ================================================ newton: x² − 2 =========================================================
const NXR = [0.85, 2.05]; const NYR = [-1.2, 2.3]; const MN = plotMap(NXR, NYR);
const f2 = (x) => x * x - 2;
/** The pebble's path through k Newton steps: up from the bed to the curve, down the tangent to the bed. */
function pebbleAt(xs, u) {
  const k = Math.min(xs.length - 2, Math.floor(u)); const s = u - k; const a = xs[k]; const b = xs[k + 1];
  if (s < 0.4) return MN(a, f2(a) * ease(s / 0.4), 0.12);
  const v = ease((s - 0.4) / 0.6); const x = a + (b - a) * v; return MN(x, f2(a) * (1 - v), 0.12);
}
const newtonSet = set('nw', (l) => {
  const xs = V.NEWTON.slice(0, 4); const u = Math.min(2.99, 3 * ease((l - 4.6) / 7.6));
  const tangents = xs.slice(0, 3).map((x, i) => edge(`nw-t${i}`, MN, (t) => f2(x) + 2 * x * (t - x), Math.max(NXR[0], x - 0.6), Math.min(NXR[1], x + 0.6), NYR, { thick: 0.016, dz: 0.06 * i, from: 1, alpha: Math.max(0.001, win(l, 4.6 + i * 2.5, 5.2 + i * 2.5)) }));
  return [
    floor('nw-floor'), ...board('nw'),
    { id: 'nw-bed', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[MN(NXR[0], 0), MN(NXR[1], 0)]], thick: 0.025, g: 40 },
    rail('nw', MN, f2, NXR[0], NXR[1], NYR), ...tangents,
    { id: 'nw-pebble', kind: 'spheres', material: 'stone', channel: 2, points: [pebbleAt(xs, l < 4.4 ? 0 : u)], radius: 0.07, g: 30, float: 'a pebble sliding on the rail' },
    txt('nw-root', '√2', [...MN(Math.SQRT2, -0.45).slice(0, 2), FACE + 0.14], { h: 0.18, ink: 'gold' }),
    ...slate('nw-pf', l, T4, [[0, 'tangent: y = f(x) + f′(x)(t − x)'], [1, 'xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)'], [2, `x² − 2 from 1:`], [2, `  ${V.NEWTON_SHOW.slice(0, 2).join('  ')}`], [2, `  ${V.NEWTON_SHOW.slice(2).join('  ')}`], [3, 'errors:'], [3, `  ${V.NEWTON_ERR.slice(0, 3).map((e) => V.fmt(e, 4)).join('  ')}`], [3, `  ${V.fmt(V.NEWTON_ERR[3] * 1e6, 1)}×10⁻⁶  ${V.fmt(V.NEWTON_ERR[4] * 1e12, 1)}×10⁻¹²`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('bed', 'the iron bar: the riverbed, f = 0', [BC[0], 1.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.0, 8.4) }),
]);

// ================================================ fail: where Newton goes wrong =======================================
const AXR = [-3.2, 3.2]; const AYR = [-1.5, 1.5]; const MA = plotMap(AXR, AYR);
const ATAN = newton(Math.atan, (x) => 1 / (1 + x * x), 1.5, 3);
const failSet = set('fl', (l) => {
  const out = l >= 4.4 && l < 12.6;
  const tangents = ATAN.slice(0, 2).map((x, i) => edge(`fl-t${i}`, MA, (t) => Math.atan(x) + (t - x) / (1 + x * x), AXR[0], AXR[1], AYR, { thick: 0.016, dz: 0.06 * i, from: 1, to: 3, alpha: Math.max(0.001, win(l, 4.8 + i * 1.8, 5.4 + i * 1.8)) }));
  const k = Math.min(2, Math.floor(Math.max(0, l - 4.8) / 1.8)); const px = out ? ATAN[k] : 1.5;
  return [
    floor('fl-floor'), ...board('fl'),
    { id: 'fl-bed', kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[MA(AXR[0], 0), MA(AXR[1], 0)]], thick: 0.025, g: 40 },
    rail('fl-sq', MA, (x) => (x * x - 2) / 3, -2.6, 2.6, AYR, { to: 1 }), rail('fl', MA, Math.atan, AXR[0], AXR[1], AYR, { from: 1 }),
    { id: 'fl-flat', kind: 'bar', material: 'brass', channel: 1, a: MA(-1.2, -2 / 3, 0.06), b: MA(1.2, -2 / 3, 0.06), thick: 0.016, g: 20, to: 1 }, ...struck('fl-no', MA(0, -0.2, 0.1), 0.15, { to: 1 }),
    ...tangents,
    { id: 'fl-pebble', kind: 'spheres', material: 'stone', channel: 2, points: [l < 4.4 ? MA(0, -2 / 3, 0.12) : MA(Math.max(AXR[0], Math.min(AXR[1], px)), Math.atan(px), 0.12)], radius: 0.07, g: 30, float: 'a pebble sliding on the rail' },
    ...slate('fl-pf', l, T4, [[0, 'x² − 2 from 0:  f′(0) = 0'], [0, '  no crossing: refused'], [1, `arctan from 1.5:`], [1, V.ATAN_OUT.join(' ')], [2, 'arctan from 1.3:'], [2, V.ATAN_IN.join(' ')], [3, `x³ − 2x + 2 from 0:  ${V.CYCLE.slice(0, 4).join(' ')} …`]], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('flat', 'a level tangent never meets the bed', [BC[0], -0.25, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 1.2, 1.8, 4.0, 4.4) }),
  lab('off', 'shallow tangents overshoot, ever farther', [BC[0], 1.05, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 6.6, 7.2, 8.0, 8.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf02d3',
  title: 'Tangents that solve',
  scenes: [
    sc({ id: 'tangent', dur: 21, title: 'A ruler on a curved rail', beats: [
      B(0.4, 'Near a, smooth f hugs its tangent: f(a+h) ≈ f(a) + f′(a)h.'),
      B(4.4, `eʰ ≈ 1 + h: at h = 0.1, e⁰·¹ = ${V.E01}, error ${V.ERR1.lin}.`),
      B(8.4, `Bend the thread to 1 + h + h²/2: error ${V.ERR1.quad}.`),
      B(12.6, 'Halve h: the ruler\'s error falls about 4 times, the thread\'s about 8.'),
      B(16.8, 'The tangent misses the bending, about f″h²/2; the parabola catches it.'),
    ] }),
    sc({ id: 'taylor', dur: 21, title: 'Bending the thread further', beats: [
      B(0.4, 'A Taylor polynomial matches f and its first n derivatives at a point.', 'Taylor polynomial'),
      B(4.4, 'With n + 1 smooth derivatives, the error is at most C|h|ⁿ⁺¹.'),
      B(8.4, `Warning: e^(−1/x²) has every derivative 0 at 0, yet ${V.FLAT05} at 0.5.`),
      B(12.6, `I/(1 + I) at 1: slope ${V.SENS.slope}, so +0.1 gives about ${V.SENS.est}.`),
      B(16.8, `Exact ${V.SENS.exact}: the curve bends down; the h² term corrects to ${V.SENS.fixed}.`),
    ] }),
    sc({ id: 'newton', dur: 17, title: 'Down the tangents to a root', beats: [
      B(0.4, 'Newton: replace f by its tangent and step to where it crosses zero.', 'Newton\'s method'),
      B(4.4, 'xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ): where the tangent meets the riverbed.'),
      B(8.4, `x² = 2 from 1: ${J(V.NEWTON_SHOW)}.`),
      B(12.6, 'Each error is roughly the last one squared: digits double each step.'),
    ] }),
    sc({ id: 'fail', dur: 17, title: 'Where Newton fails', beats: [
      B(0.4, 'Flat tangent: x² − 2 from 0 has f′ = 0, no next step.'),
      B(4.4, `arctan from 1.5: ${V.ATAN_OUT.slice(0, 4).join(', ')}, ever farther.`),
      B(8.4, `From 1.3 it settles: ${J(V.ATAN_IN)}.`),
      B(12.6, `x³−2x+2 from 0 cycles ${V.CYCLE.slice(0, 4).join(', ')}: Newton needs a near start.`),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: linear approximation, Taylor polynomials and their remainder, Newton\'s method and its failures; on Wikipedia, Taylor\'s theorem, Non-analytic smooth function and Newton\'s method and Flat spline (CC BY-SA 4.0); OpenStax Calculus Volume 1, sections 4.2 and 4.9 (CC BY-NC-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-1/pages/4-9-newtons-method',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations core derivative.js (taylorExp, newton); the warning e^(−1/x²) is an external fact, its value computed. How the sources were used: the scenes were designed first from standard calculus; Taylor\'s theorem, Non-analytic smooth function, Newton\'s method, Flat spline (how the drawing rail is built) and the OpenStax sections were read after the design and only confirmed it.',
});
export const CAST = Object.freeze([
  part('the tangent line', 'ruler', 'brass', 'tangent',
    'the straight-edge touches the rail at 0 as 1 + h; the gap is the error, 0.005171 at h = 0.1, falling about four times per halving', 'a brass straight-edge touching a curved brass rail on an oak board',
    'rf02d3.ruler', 'A straight-edge is only geometry: the orders h² and h³ have to be computed, and no ruler shows e^(−1/x²), where every bending lies flat.'),
  part('the quadratic term', 'rope', 'thread', 'tangent',
    'a thread bent to 1 + h + h²/2 hugs the rail for longer: error 0.000171 at h = 0.1', 'a thread pinned along the parabola beside the rail',
    'rf02d3.ruler', 'A thread can be bent to any shape, while a Taylor polynomial is fixed by the derivatives at one point.'),
  part('a Newton step', 'ruler', 'brass', 'newton',
    'each tangent is a straight-edge from the pebble to the riverbed; four slides reach 1.414216', 'a stone pebble sliding down brass tangents to an iron riverbed',
    'rf02d3.ruler', 'A pebble slides in a smooth path, while Newton\'s method jumps from guess to guess.'),
  part('a guess', 'pebble', 'stone', 'newton',
    'the pebble is the current guess xₙ; it climbs to the rail, then slides down the tangent to the bed at xₙ₊₁', 'a stone pebble on a brass rail above an iron riverbed',
    'rf02d3.ruler', 'A real pebble would roll down the rail itself, while a Newton guess moves only along the tangent it is given.'),
]);
/** This dive's own anchors (concrete nouns of the lexicon), held to the palette's rules. */
export const ANCHORS = G('River and stones', A('pebble', 'a guess that slides down a tangent to the bed'), A('river', 'the level f = 0 that every step aims for'));

export const SETS = Object.freeze(gateLabels({ tangent: tangentSet, taylor: taylorSet, newton: newtonSet, fail: failSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
