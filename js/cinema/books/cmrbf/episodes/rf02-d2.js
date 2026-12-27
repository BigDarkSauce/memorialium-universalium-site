/**
 * Deep dive rf02d2 of the CMRB foundations (book cmrbf), "The gliding summit" (plan section 4, rf02 dive 2; coverage/s1.json
 * ch02.D.3), branching from rf02's scene `dunes`. Two brass lanterns stand at 0 and L, each flame as tall as its flash's
 * weight; the sand between them is the G-wave G(w) = x₀g(w) + xL g(w − L) of c12, and a gold bead rides its crest. The summit
 * equation h(w) = ln(xL/x₀) is set up (summit), its smallest slope 4/L − L/K² found (slope), the crest glides for L < 2K and
 * leaps for L > 2K, with the station's hold "Glide or leap" (glide), and the hypothesis of equal widths dropped (widths).
 * Every value is computed (./rf02-values.js, gwave.js, rf02-film.js); the narration is ours, from phase3/ch02.md part D.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, graph, TOP, flank, duneOf, marble } from './rf02-kit.js';
import { lantern } from '../../../../core/cinema/props.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { Gw, peak, hPrimeMid, regime } from '../../../../core/cmrb/gwave.js';
import { twoFlash, summitTrack, gridArgmax } from '../../../../core/cmrbf/rf02-film.js';
import * as V from './rf02-values.js';

export { PROOFS } from './rf02-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ summit: fr([-3.0, -0.7, 0], 5.6), slope: fr([-2.6, -0.6, 0], 6.5), glide: fr([-3.0, -0.7, 0], 5.6), widths: fr([-3.0, -0.7, 0], 5.6) });
export const PAT = Object.freeze({ summit: 'oosso', slope: 'ossoo', glide: 'oooooo', widths: 'soos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const J = (xs) => xs.join(', ');
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8]; const T4 = T5.slice(0, 4);

// ---- the stage: w from −2.5 to 4.5 laid on the floor; lanterns behind at 0 and L; a wooden rule in front -----------------
const M = flank({ x0: -2.5, x1: 4.5, sy: 1.5 });
const RZ = 0.75;
/** x₀ = 1/(1 + r), xL = r/(1 + r): the sand moved from the first dune to the second. */
const weights = (r) => ({ x0: 1 / (1 + r), xL: r / (1 + r) });
const fN = (L, K0, K1, r) => (w) => { const { x0 } = weights(r); return x0 * twoFlash(w, r, L, K0, K1) * 1.7; };
function stage(id, L, K0, K1, r, o = {}) {
  const m = o.m ?? M; const { x0, xL } = weights(r); const f = fN(L, K0, K1, r);
  const crest = K0 === K1 ? peak(L, K0, r).w : gridArgmax((w) => twoFlash(w, r, L, K0, K1), 0, L, 1e-3);
  const lamp = (k, w, x) => {
    const lt = lantern(`${id}-lamp${k}`, { foot: [m.X(w), TOP, -1.05], height: 0.75 });
    const fl = lt.at.flame;
    return [...lt.pieces, ...(x > 0.02 ? [{ id: `${id}-flame${k}`, kind: 'cloud', material: 'fire', body: false, g: Math.round(40 + 260 * x), points: (j) => { const u = ((j * 0.618) % 1); const a = j * 2.4; const h = 0.05 + 0.5 * x * u; const rr = 0.05 * (1 - u) * (0.5 + x); return [fl[0] + rr * Math.cos(a), fl[1] + h, fl[2] + rr * Math.sin(a)]; } }] : [])];
  };
  return [
    floor(`${id}-floor`),
    duneOf(`${id}-dune`, f, m, { g: 1700, d: 0.7 }),
    ...lamp(0, 0, x0), ...lamp(1, L, xL),
    { id: `${id}-rule`, kind: 'slab', material: 'wood', channel: 1, pos: [m.X(1), TOP + 0.03, RZ], size: [m.X(4.3) - m.X(-2.3), 0.06, 0.2], g: 40 },
    ...[[0, '0'], [L / 2, 'L/2'], [L, 'L']].map(([w, s], i) => txt(`${id}-t${i}`, s, [m.X(w), TOP + 0.22, RZ + 0.12], { h: 0.16, ink: i === 1 ? 'gold' : 'chalk' })),
    { id: `${id}-crest`, kind: 'spheres', material: 'gold', channel: 2, points: [[m.X(crest), m.Y(f(crest)) + 0.08, 0.3]], radius: 0.08, g: 30, float: 'a bead riding the crest of the sand' },
    ...(o.track ? [{ id: `${id}-track`, kind: 'spheres', material: 'gold', channel: 2, points: o.track.map((w) => [m.X(w), TOP + 0.1, RZ - 0.02]), radius: 0.035, g: 60 }] : []),
    ...(o.marble ? [marble(`${id}-m`, m.X(L / 2), m.Y(f(L / 2)))] : []),
  ];
}
const sweep = (l, a, b) => Math.exp(Math.log(0.01) + (Math.log(100) - Math.log(0.01)) * ease((l - a) / (b - a)));
const TR = Array.from({ length: 25 }, (_, i) => Math.exp(Math.log(0.01) + (Math.log(100) - Math.log(0.01)) * (i / 24)));

const summitSet = set('sm', (l) => {
  const rr = l < 4.6 ? 0.25 : l < 16.8 ? Math.min(4, sweep(l, 4.6, 8.2)) : [0.5, 1, 2][Math.min(2, Math.floor((l - 16.8) / 1.2))];
  return [
    ...stage('sm', V.GW_L, 1, 1, rr),
    ...slate('sm-pf', l, T5, [[0, 'g(w) = e^(−w²/2K²)'], [0, 'G = x₀ g(w) + xL g(w − L)'], [1, 'x₀ wanes, xL waxes'], [2, "G′ = 0:  x₀ w g(w) = xL(L−w) g(w−L)"], [3, 'g(w)/g(w−L) = e^(L(L−2w)/2K²)'], [3, 'ln(xL/x₀) = h(w)'], [3, 'h = ln(w/(L−w)) + L(L−2w)/2K²'], [4, `ratio ${J(V.SUMMIT_R)}:`], [4, `  summit ${J(V.SUMMIT.map((s) => s.w))}`], [4, `  h = ${J(V.SUMMIT.map((s) => s.h))}`]], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('flames', 'flame height: the weights x₀ and xL', [M.X(0.75), 0.75, -0.5], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('crest', 'gold bead: the summit', [M.X(0.75), 0.4, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.2) }),
]);

/** The slope scene's dunes sit left of its graph, on a map of their own. */
const MS = flank({ x0: -2.5, x1: 4.5, X0: -5.7, X1: -2.9, sy: 1.2 });
const slopeSet = set('sp', (l) => {
  const Ls = V.LS; const hp = (L) => (u) => { const w = u * L; return L / (w * (L - w)) - L; };
  const gr = graph('sp-gr', [-1.25, -0.45, -0.2], [2.3, 1.7], [0.08, 0.92], [-1.4, 4.2], Ls.map((L, i) => ({ fn: hp(L), upto: l >= 12.6 || i === 0 ? 0.92 : 0.08 })), { dots: l >= 12.6 ? Ls.map((L) => ({ x: 0.5, y: hPrimeMid(L, 1) })) : [] });
  return [
    floor('sp-floor'), ...gr.pieces,
    txt('sp-ax', 'w/L →', [-0.2, -1.42, 0.05], { h: 0.17 }), txt('sp-y', "h′", [-2.55, 0.55, 0.05], { h: 0.15, align: 'left' }),
    ...stage('sp', V.GW_L, 1, 1, 1, { m: MS }).filter((p) => !/floor/.test(p.id)),
    ...slate('sp-pf', l, T5, [[0, "h′ = 1/w + 1/(L − w) − L/K²"], [0, '   = L/(w(L − w)) − L/K²'], [1, 'w(L − w) ≤ (L/2)² = L²/4'], [2, "min h′ = h′(L/2) = 4/L − L/K²"], [3, `K = 1:  L = 1.5   ${V.HMID[0]}`], [3, `        L = 2     ${V.HMID[1]}`], [3, `        L = 2.5   ${V.HMID[2]}`], [4, 'sign: 4K² − L²;  > 0 ⇔ L < 2K']], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('min', 'each curve is lowest at L/2', [-1.25, -0.1, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
]);

const LEAP_R = TR;
const glideSet = set('gl', (l) => {
  const L = l < 8.4 ? 1.5 : 2.5;
  const r = l < 4.4 ? 0.01 : l < 8.4 ? sweep(l, 4.8, 7.8) : l < 12.6 ? sweep(l, 8.8, 11.8) : 1;
  const track = l >= 4.4 ? summitTrack(L, 1, 1, LEAP_R, 1e-3) : null;
  return [
    ...stage('gl', L, 1, 1, r, { track, marble: l >= 16.8 }),
    ...slate('gl-pf', l, [...T5, 20.8], [[0, "L < 2K:  h′ > 0, h rises"], [0, 'each ln(xL/x₀) meets h once'], [1, `L = 1.5: ${V.TRACK[0]} … ${V.TRACK.at(-1)}`], [2, `L = 2.5: h falls on ${V.WPM.lo} … ${V.WPM.hi}`], [2, `leap: ${V.LEAP_SHOW.from} → ${V.LEAP_SHOW.to}`], [3, `x₀ = xL = ${V.EQUAL.x}:`], [3, `L = 1.5: G(0) ${V.EQUAL.near[0]} < G(L/2) ${V.EQUAL.near[1]}`], [3, `L = 2.5: G(0) ${V.EQUAL.far[0]} > G(L/2) ${V.EQUAL.far[1]}`], [4, 'marble: a hollow;  crest: a summit']], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('beads', 'small beads: the crest for 25 ratios', [M.X(1), -1.95, 1.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.2, 12.6) }),
  lab('gap', 'a gap: the crest leaps', [M.X(1.25), -0.95, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 16.4, 16.8) }),
  lab('marb', 'the marble sits in the hollow; watch the crest', [M.X(1.25), 0.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

const widthsSet = set('wi', (l) => {
  const K1 = l < 8.4 ? 0.7 : 0.5; const r = l < 4.4 ? 0.01 : l < 8.4 ? sweep(l, 4.8, 7.8) : l < 12.6 ? sweep(l, 8.8, 11.8) : 1;
  const track = l >= 4.4 ? summitTrack(1.5, 1, K1, LEAP_R, 1e-3) : null;
  return [
    ...stage('wi', 1.5, 1, K1, r, { track }),
    ...slate('wi-pf', l, T4, [[0, 'assumed: equal widths K'], [0, '         and two flashes'], [1, `K₀ = 1, K₁ = 0.7, L = 1.5:`], [1, `   largest step ${V.UNEQUAL.wide}`], [2, `K₁ = 0.5:  a jump of ${V.UNEQUAL.narrow}`], [3, 'three flashes: no single h']]),
  ];
}, (l, end) => [
  lab('narrow', 'the second flash narrower', [M.X(1.5), -0.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ---- the hold: Glide or leap -----------------------------------------------------------------------------------------
export const START = Object.freeze({ L: 1.5, K: 1, s: 0.5 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'L', label: 'flash separation L', min: 0.5, max: 4, step: 0.05 }),
  Object.freeze({ id: 'K', label: 'kernel width K', min: 0.5, max: 2, step: 0.05 }),
  Object.freeze({ id: 's', label: 'sand moved to the second dune', min: 0.05, max: 0.95, step: 0.05 }),
]);
const snap = (v, d) => Math.round(Math.min(d.max, Math.max(d.min, Math.round((v - d.min) / d.step) * d.step + d.min)) * 100) / 100;
const read = (s) => ({ L: snap(s.L ?? START.L, DIALS[0]), K: snap(s.K ?? START.K, DIALS[1]), s: snap(s.s ?? START.s, DIALS[2]) });
const SAY = { travels: 'glides', critical: 'on the boundary', leaps: 'leaps' };
export function judge(state) {
  const { L, K } = read(state); const reg = regime(L, K);
  if (Math.abs(L - 2 * K) <= 0.01 + 1e-9) return { won: true, say: `Done: L = ${V.fmt(L, 2)} = 2K, where h′(L/2) = ${V.fmt(hPrimeMid(L, K), 4)}: the crest is on the boundary.` };
  return { won: false, say: `h′(L/2) = ${V.fmt(hPrimeMid(L, K), 4)}: the crest ${SAY[reg]}. ${L < 2 * K ? 'Pull the flashes apart, or narrow K' : 'Bring the flashes closer, or widen K'} until h′(L/2) = 0.` };
}
export const readout = (state) => { const { L, K, s } = read(state); const r = s / (1 - s); return `L = ${V.fmt(L, 2)}, K = ${V.fmt(K, 2)}: 4/L − L/K² = ${V.fmt(hPrimeMid(L, K), 4)}; crest at ${V.fmt(peak(L, K, r).w, 3)}`; };
export function layout(state) {
  const { L, K, s } = read(state); const r = s / (1 - s);
  return [
    ...stage('gl', L, K, K, r, { track: summitTrack(L, K, K, LEAP_R, 2e-3) }),
    txt('hold-reg', `the crest ${SAY[regime(L, K)]}`, [M.X(Math.max(0.2, L / 2)), TOP + 2.25, 0.2], { h: 0.2, ink: regime(L, K) === 'critical' ? 'gold' : 'chalk' }),
  ];
}
export const HOLD = Object.freeze({
  id: 'glide', start: START, dials: DIALS, title: 'Glide or leap', grains: true,
  goal: 'Move sand with the third dial and watch the crest glide (L < 2K) or leap (L > 2K). Then set L exactly on the boundary L = 2K, where h′(L/2) = 0.',
  judge, readout, layout,
  camera: Object.freeze({ pos: [-2.6, 0.7, 7.6], look: [-3.0, -0.6, 0], span: 6.2 }),
});

export const PLAY = Object.freeze(keyed({
  id: 'rf02d2',
  title: 'The gliding summit',
  scenes: [
    sc({ id: 'summit', dur: 21, title: 'Where the crest stands', model: 'our flashes: K = 1, L = 1.5', beats: [
      B(0.4, 'Two flashes, at 0 and L: G(w) = x₀g(w) + xL g(w − L).'),
      B(4.4, 'Sand moves from one dune to the other: x₀ wanes, xL waxes.'),
      B(8.4, 'Summit: G′ = 0 gives x₀ w g(w) = xL(L−w) g(w−L).'),
      B(12.6, 'Take logs: ln(xL/x₀) = h(w) = ln(w/(L − w)) + L(L − 2w)/(2K²).'),
      B(16.8, `Ratios 0.5, 1, 2 put the summit at ${J(V.SUMMIT.map((s) => s.w))}.`),
    ] }),
    sc({ id: 'slope', dur: 21, title: 'The smallest slope of h', beats: [
      B(0.4, 'Slope of h, term by term: L/(w(L − w)) − L/K².'),
      B(4.4, 'w(L − w) is largest at w = L/2, two equal parts of L.'),
      B(8.4, 'So the smallest slope is h′(L/2) = 4/L − L/K².'),
      B(12.6, `K = 1: L = 1.5, 2, 2.5 give ${J(V.HMID)}.`),
      B(16.8, 'Its sign is that of 4K² − L²: positive exactly when L < 2K.'),
    ] }),
    sc({ id: 'glide', dur: 25, title: 'Glide or leap', hold: { at: 22.6, id: 'glide' }, beats: [
      B(0.4, 'Equal widths, L < 2K: h only rises, so each ratio meets it once.'),
      B(4.4, `L = 1.5: the crest glides from ${V.TRACK[0]} to ${V.TRACK.at(-1)}, never jumping.`),
      B(8.4, `L = 2.5: h dips, and the crest leaps ${V.LEAP_SHOW.from} → ${V.LEAP_SHOW.to}.`),
      B(12.6, `Equal weights: ${V.EQUAL.near[0]} < ${V.EQUAL.near[1]} at L = 1.5; ${V.EQUAL.far[0]} > ${V.EQUAL.far[1]} at 2.5.`),
      B(16.8, 'Watch the crest, not the marble: the marble only finds hollows.'),
      B(20.8, 'Your turn: see a glide and a leap, then stop on L = 2K.'),
    ] }),
    sc({ id: 'widths', dur: 17, title: 'Drop a hypothesis', beats: [
      B(0.4, 'The proof assumed equal widths and exactly two flashes.'),
      B(4.4, `Widths 1 and 0.7 at L = 1.5: largest step ${V.UNEQUAL.wide}, a glide.`),
      B(8.4, `Widths 1 and 0.5: the summit jumps ${V.UNEQUAL.narrow}; L < 2K no longer decides.`),
      B(12.6, 'With three flashes h is no single curve: no simple rule at all.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: stationary points of a sum of two Gaussians and the sign of a derivative; the G-wave rule L < 2K of Grossberg and Rudd (1989) derived anew; on Wikipedia, Stationary point and Beta movement (CC BY-SA 4.0); OpenStax Calculus Volume 1, section 4.3 (CC BY-NC-SA 4.0); on apparent motion, Wagemans and others, A century of Gestalt psychology in visual perception I (Psychological Bulletin 2012, open author manuscript in PubMed Central), section 2.1 on Wertheimer\'s two flashed lines',
  href: 'https://openstax.org/books/calculus-volume-1/pages/4-3-maxima-and-minima',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the cmrb core gwave.js and the foundations core rf02-film.js (the summit on a grid for unequal widths); the flash parameters are ours, labelled on screen. How the sources were used: the scenes were designed first from the mathematics; Stationary point, Beta movement and the OpenStax section were read after the design and only confirmed it; the Gestalt review was read last, as a third independent source on apparent motion, and agrees with what is shown (two flashes seen as one moving light at intervals near 60 ms, and the coupling of best distance and best interval found by Korte depending on the stimuli, in keeping with the film\'s warning that L < 2K decides only for equal widths and two flashes); it changed nothing on screen.',
});
export const CAST = Object.freeze([
  part('the summit between two flashes', 'sand dune', 'sand', 'summit',
    'the sand between two lanterns is G(w); moving sand from one dune to the other moves the crest, which stands where h(w) = ln(xL/x₀)', 'sand heaped between two brass lanterns, a gold bead on its crest',
    'rf02d2.glide', 'Sand is moved by a hand in steps, while the weights x₀ and xL change smoothly with time.'),
  part('the flashes', 'lamp', 'brass', 'summit',
    'each lantern is a flash; its flame is as tall as its weight, the first waning as the second waxes', 'two brass oil lanterns behind the sand',
    'rf02d2.glide', 'A lantern burns steadily, while a flash is brief and its trace in the brain rises and fades.'),
  part('a hollow is not the summit', 'marble', 'glass', 'glide',
    'the marble rests in the hollow at L/2 while the crest the theorem is about leaps across it', 'a glass marble in the hollow between two crests',
    'rf02d2.glide', 'The marble seeks minima, while the G-wave summit is a maximum: the marble shows where the crest is not.'),
  part('the summit\'s track', 'ruler', 'wood', 'glide',
    'a wooden rule marked 0, L/2 and L; small gold beads on it mark the crest for 25 ratios, evenly spread when it glides, split by a gap when it leaps', 'a wooden rule under the sand with a row of gold beads',
    'rf02d2.glide', 'Twenty-five beads sample the ratios, while the theorem speaks of every ratio between and beyond them.'),
]);

export const SETS = Object.freeze(gateLabels({ summit: summitSet, slope: slopeSet, glide: glideSet, widths: widthsSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
void Gw;
