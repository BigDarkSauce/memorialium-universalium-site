/**
 * Deep dive rf03d1 of the CMRB foundations (book cmrbf), "The bell of a reach" (plan section 4, rf03 dive 1; coverage/s1.json
 * ch03.C.3), branching from rf03's scene `tanks`. The three tanks drain under one lever whose opening grows as G = g t; a
 * chalk graph beside them traces the drain speed. The speed is derived by the chain rule (bell), its peak by the product rule
 * (peak), the half and 98 percent times and their ratio 0.4209 (ratio), and the station's hold "Time the reach" (time).
 * Every value is computed by motor.toy (./rf03-values.js); the narration is ours, from phase3/ch03.md part C.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, graph, TOP, TANK } from './rf03-kit.js';
import { hourglass } from '../../../../core/cinema/props.js';
import { A, G } from '../palettes/kit.js';
import { slate } from './rf02-sets.js';
import { tanksAt } from './rf03-sets2.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import { badgesAfterCard } from './rf02.js';
import { toy } from '../../../../core/cmrb/motor.js';
import * as V from './rf03-values.js';

export { PROOFS } from './rf03-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const OB = fr([-2.05, -0.6, 0], 6.9);
export const OBJ = Object.freeze({ bell: OB, peak: OB, ratio: OB, time: OB });
export const PAT = Object.freeze({ bell: 'osso', peak: 'ossoo', ratio: 'osooo', time: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];
const F = V.fmt; const [G1, G4] = V.TOY;

// ---- the stage: the tanks of rf03 and a speed graph beside them -----------------------------------------------------------
const GP = [0.0, -0.45, -0.2]; const GS = [1.7, 1.3]; const TMAX = 3.2;
/** The tanks frozen at model time tm under gain g (their levels D₀e^(−g t²/2), the lever open as g t), the graph, a dot. */
function stage(id, g, tm, l, o = {}) {
  const gr = graph(`${id}-gr`, GP, GS, [0, TMAX], [0, 1.35], [{ fn: (t) => V.speed(t, g), upto: o.upto ?? TMAX }, ...(o.ghost ? [{ fn: (t) => V.speed(t, o.ghost) }] : [])], { dots: o.dot === false ? [] : [{ x: tm, y: V.speed(tm, g) }] });
  // the tanks drain as D₀ e^(−g t²/2): drawn by motor's synchrony through tanksAt with S = g t²/2, i.e. the time √g·tm at g = 1
  return [
    floor(`${id}-floor`),
    ...tanksAt(id, Math.sqrt(g) * tm, l),
    ...gr.pieces,
    ...hourglass(`${id}-hg`, { foot: [-2.75, TOP, 1.0], height: 0.72, done: 1 - Math.exp(-0.5 * g * tm * tm) }).pieces,
    txt(`${id}-ax`, 't →', [GP[0] + GS[0] / 2 - 0.1, GP[1] - GS[1] / 2 - 0.11, GP[2] + 0.08], { h: 0.17 }),
    txt(`${id}-ay`, 'drain speed', [GP[0] - GS[0] / 2 + 0.05, GP[1] + GS[1] / 2 + 0.45, GP[2] + 0.08], { h: 0.17, align: 'left' }),
    ...(o.say ? [txt(`${id}-say`, o.say, [GP[0] - 0.45, GP[1] + GS[1] / 2 + 0.85, GP[2] + 0.08], { h: 0.17, ink: 'gold' })] : []),
  ];
}
const run = (l, a, b) => TMAX * Math.min(1, Math.max(0, (l - a) / (b - a)));

const bellSet = set('bl', (l) => stage('bl', 1, run(l, 1.0, 15.5), l, { upto: run(l, 1.0, 15.5) }).concat(
  slate('bl-pf', l, T4, [[0, 'G = g t,  S = g t²/2'], [0, 'D(t) = D₀ e^(−g t²/2)'], [1, 's(t) = −dD/dt'], [2, '(e^u)′ = e^u u′,  u = −g t²/2'], [2, 's(t) = D₀ g t e^(−g t²/2)'], [3, 'g t rises;  e^(−g t²/2) falls']]),
), (l, end) => [
  lab('trace', 'chalk: the drain speed, traced as the tanks empty', [-3.0, 0.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 8.0, 8.4) }),
]);

const peakSet = set('pk', (l) => stage('pk', 1, l < 12.6 ? run(l, 0.6, 6) : 1, l, { say: l >= 12.6 ? `peak ${G1.peak} D₀ at t = ${G1.tPeak}` : '' }).concat(
  slate('pk-pf', l, T5, [[0, 's′(t) = 0 ?'], [1, 's′ = D₀ g [e^(−g t²/2)'], [1, '      + t (−g t) e^(−g t²/2)]'], [1, '   = D₀ g e^(−g t²/2) (1 − g t²)'], [2, 'e^(…) ≠ 0  ⇒  g t² = 1'], [3, `t = 1/√g:  ${G1.tPeak} at g = 1`], [3, `s = D₀ √g e^(−½) = ${G1.peak} D₀`], [4, 's′ > 0 before, s′ < 0 after']], { h: 0.16 }),
), (l, end) => [
  lab('top', 'the top of the bell: slope zero', [-3.1, 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.0) }),
]);

const ratioSet = set('ra', (l) => {
  const g = l < 12.6 ? 1 : 4; const tm = l < 4.4 ? 0 : l < 12.6 ? (l < 8.4 ? Number(G1.tHalf) : Number(G1.t98)) : (l < 16.8 ? Number(G4.tHalf) : Number(G4.t98));
  return stage('ra', g, tm, l, { ghost: g === 4 ? 1 : 0, say: l < 4.4 ? '' : `g = ${g}: t = ${F(tm, 4)}` }).concat(
    slate('ra-pf', l, T5, [[0, 'e^(−g t²/2) = 1/2'], [1, `t½ = √(2 ln 2/g) = ${G1.tHalf}`], [1, `t₉₈ = √(2 ln 50/g) = ${G1.t98}`], [2, `t½/t₉₈ = √(ln 2/ln 50) = ${G1.SR}`], [3, `g = 4:  ${G4.tHalf},  ${G4.t98}`], [3, `peak at ${G4.tPeak};  ratio ${G4.SR}`], [4, 'time scales as 1/√g, speed as √g']], { h: 0.16 }),
  );
}, (l, end) => [
  lab('faster', 'g = 4: the same bell, faster and taller', [-2.9, 0.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 20.4, 20.8) }),
]);

const timeSet = set('tm', (l) => stage('tm', 1, 1, l, { say: 'g = 1: peak at t = 1.0000' }));

// ---- the hold: Time the reach ----------------------------------------------------------------------------------------------
export const START = Object.freeze({ g: 1 });
export const DIALS = Object.freeze([Object.freeze({ id: 'g', label: 'GO gain g', min: 0.25, max: 9, step: 0.25 })]);
const read = (s) => { const d = DIALS[0]; const v = Math.round(((s.g ?? START.g) - d.min) / d.step) * d.step + d.min; return { g: Math.round(Math.min(d.max, Math.max(d.min, v)) * 100) / 100 }; };
export function judge(state) {
  const { g } = read(state); const t = toy(g);
  if (Math.abs(t.tPeak - 0.5) < 1e-9) return { won: true, say: `Done: g = ${F(g, 2)} puts the peak ${F(t.peak, 4)} D₀ at t = ${F(t.tPeak, 4)}, and the ratio is still ${F(t.SR, 4)}.` };
  return { won: false, say: `The peak comes at t = ${F(t.tPeak, 4)}: ${t.tPeak > 0.5 ? 'raise' : 'lower'} the gain until it comes at 0.5000. The ratio stays ${F(t.SR, 4)}.` };
}
export const readout = (state) => { const { g } = read(state); const t = toy(g); return `g = ${F(g, 2)}: peak ${F(t.peak, 4)} D₀ at t = ${F(t.tPeak, 4)}; half ${F(t.tHalf, 4)}, 98% ${F(t.t98, 4)}, ratio ${F(t.SR, 4)}`; };
export function layout(state) {
  const { g } = read(state); const t = toy(g);
  // the dial moves the bell and the sand glass; the tanks stay in the film, so a phone can frame what the dial changes
  const gr = graph('tm-gr', GP, GS, [0, TMAX], [0, 1.35], [{ fn: (u) => V.speed(u, g) }], { dots: [{ x: t.tPeak, y: t.peak }] });
  return [
    floor('tm-floor'), ...gr.pieces,
    ...hourglass('tm-hg', { foot: [-1.45, TOP, 0.3], height: 0.72, done: 1 - Math.exp(-0.5) }).pieces,
    txt('tm-ax', 't →', [GP[0] + GS[0] / 2 - 0.1, GP[1] - GS[1] / 2 - 0.11, GP[2] + 0.08], { h: 0.17 }),
    txt('tm-ay', 'drain speed', [GP[0] - GS[0] / 2 + 0.05, GP[1] + GS[1] / 2 + 0.45, GP[2] + 0.08], { h: 0.17, align: 'left' }),
    txt('tm-say', `g = ${F(g, 2)}: peak at t = ${F(t.tPeak, 4)}`, [GP[0] - 0.45, GP[1] + GS[1] / 2 + 0.85, GP[2] + 0.08], { h: 0.17, ink: 'gold' }),
  ];
}
export const HOLD = Object.freeze({
  id: 'time', start: START, dials: DIALS, title: 'Time the reach', grains: true,
  goal: 'Turn the gain until the peak drain speed comes at t = 0.5, and watch the ratio of half time to 98 percent time as you turn.',
  judge, readout, layout,
  camera: Object.freeze({ pos: [0.6, 0.6, 8.6], look: [0.6, -0.5, 0], span: 7, phone: Object.freeze({ look: [-0.45, -0.2, 0], span: 3.5 }) }),
});

export const PLAY = Object.freeze(keyed({
  id: 'rf03d1',
  title: 'The bell of a reach',
  scenes: [
    sc({ id: 'bell', dur: 17, title: 'The speed of a draining tank', model: 'our toy: G = g t, g = 1, D₀ = 1', beats: [
      B(0.4, 'Toy reach, G = g t: the distance left is D₀ e^(−g t²/2).'),
      B(4.4, 'The speed is how fast that distance is eaten: s = −dD/dt.'),
      B(8.4, 'Chain rule, inner slope −g t: s(t) = D₀ g t e^(−g t²/2).'),
      B(12.6, 'Two factors fight: g t rises from 0 while e^(−g t²/2) falls.'),
    ] }),
    sc({ id: 'peak', dur: 21, title: 'The top of the bell', beats: [
      B(0.4, 'Find the peak: set the slope of the speed to zero.'),
      B(4.4, 'Product rule: s′ = D₀ g e^(−g t²/2)(1 − g t²).'),
      B(8.4, 'e^(…) is never 0, so s′ = 0 exactly when g t² = 1.'),
      B(12.6, `t = 1/√g: for g = 1, peak ${G1.peak} D₀ at t = ${G1.tPeak}.`),
      B(16.8, 's′ is positive before and negative after: a maximum.'),
    ] }),
    sc({ id: 'ratio', dur: 21, title: 'A ratio no gain can change', beats: [
      B(0.4, 'Half the distance is gone when e^(−g t²/2) = 1/2.'),
      B(4.4, `t½ = √(2 ln 2/g) = ${G1.tHalf}; 98 percent at ${G1.t98}.`),
      B(8.4, `Their ratio √(ln 2/ln 50) = ${G1.SR}: the gain cancels.`),
      B(12.6, `g = 4: ${G4.tHalf} and ${G4.t98}, peak at ${G4.tPeak}; ratio again ${G4.SR}.`),
      B(16.8, 'A faster reach is the same bell, played faster: a testable claim.'),
    ] }),
    sc({ id: 'time', dur: 17, title: 'Time the reach', hold: { at: 14.6, id: 'time' }, beats: [
      B(0.4, 'Your turn: one dial sets the GO gain g.'),
      B(4.4, 'Find the gain whose peak speed comes at t = 0.5.'),
      B(8.4, 'Watch the ratio of half time to 98 percent time as you turn.'),
      B(12.6, `It stays ${G1.SR} at every gain: the shape never changes.`),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the chain and product rules, a maximum where the derivative vanishes, and the bell-shaped speed of the VITE toy reach (Bullock and Grossberg) worked from our own synthesis; OpenStax Calculus Volume 1, sections 3.5 and 4.3 (CC BY-NC-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-1/pages/4-3-maxima-and-minima',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the cmrb core motor.js (toy) and checked by a scan (rf02-film.js speedScan); the toy GO signal G = g t is ours, labelled on screen.',
});
export const CAST = Object.freeze([
  part('synchrony in reaching', 'lever', 'iron', 'bell',
    'the lever opens every gate as G = g t; each tank keeps D₀ e^(−g t²/2) of its water, and the drain speed rises and falls in a bell', 'three glass tanks whose iron gates hang from one link bar and one lever',
    'rf03d1.bell', 'Joints are driven by muscles, not by gravity: the tanks show the arithmetic of equal fractions, not the force.'),
  part('the remaining distance', 'tank', 'glass', 'peak',
    'each tank\'s water is a joint\'s distance left; the speed it drains at peaks at t = 1/√g, 0.6065 D₀ for g = 1', 'three glass tanks of depths 0.6, 0.3 and 0.45',
    'rf03d1.bell', 'A real tank drains faster when fuller by gravity alone, while here the lever\'s growing opening sets the pace.'),
  part('the share of the reach done', 'hourglass', 'wood', 'ratio',
    'the sand run through is the fraction of the distance covered, 1 − e^(−g t²/2): half at 1.1774, 98 percent at 2.7971 for g = 1', 'a sand glass in a wooden frame standing before the tanks',
    'rf03d1.bell', 'An hourglass runs at one steady pace, while the reach covers its distance slowly, then fast, then slowly.'),
  part('the speed traced', 'chalk board', 'chalk', 'peak',
    'the chalk curve on the board is s(t) = D₀ g t e^(−g t²/2); a gold bead rides it and stops at its top, t = 1/√g', 'a chalk graph on a slate on an easel beside the tanks',
    'rf03d1.bell', 'The board shows three seconds of one gain, while the formula holds for every gain and every time.'),
]);

export const ANCHORS = G('Classroom', A('chalk board', 'where the speed is traced as a curve'), A('easel', 'holds the board beside the tanks'));
export const SETS = Object.freeze(gateLabels({ bell: bellSet, peak: peakSet, ratio: ratioSet, time: timeSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => badgesAfterCard(makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) }));
void TANK; void ease;
