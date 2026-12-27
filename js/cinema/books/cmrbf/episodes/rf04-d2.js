/**
 * Deep dive rf04d2 of the CMRB foundations (book cmrbf), "Where the transmitter model stops" (plan section 4, rf04 dive 2;
 * coverage/s1.json ch04.D.3), branching from rf04's scene `wheel`. A tired store recovers along one exponential whatever its
 * history (recover); a second, slower reserve pool [ours] makes recovery depend on how long the store was used, as real
 * synapses' does (pools); and production without the factor B − y has no ceiling (factor). Every value is computed
 * (./rf04-values.js: rf04-film.js, gate.js); the narration is ours, from phase3/ch04.md part D.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, graph, TOP, lawCistern } from './rf04-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import * as V from './rf04-values.js';

export { PROOFS } from './rf04-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ recover: fr([-2.85, -0.5, 0], 5.9), pools: fr([-3.0, -0.5, 0], 6.2), factor: fr([-3.9, -0.3, 0], 4.6) });
export const PAT = Object.freeze({ recover: 'oooo', pools: 'osoos', factor: 'osoo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T4 = [0.4, 4.4, 8.4, 12.6]; const T5 = [...T4, 16.8];
const F = V.fmt; const run = (l, a, b, T) => T * Math.min(1, Math.max(0, (l - a) / (b - a)));
const SYD = 1.1; const GP = [-1.25, -0.55, -0.2]; const GS = [1.7, 1.1];
const GY = GP[1] + GS[1] / 2 + 0.36 - TOP; // a line of words just above the graph
const word = (id, s, x, y, o = {}) => txt(id, s, [x, TOP + y, 0.45], { h: 0.16, align: 'left', ...o });

// ---- recover: one exponential from any start ---------------------------------------------------------------------------------
const one = (y0) => (t) => V.R.onePool(V.GP, y0, t);
const recoverSet = set('rv', (l) => {
  const t = run(l, 4.4, 15.5, 3); const y = one(0.25)(t);
  const gr = graph('rv-gr', GP, GS, [0, 3], [0, 1.05], [{ fn: one(0.25), upto: t }, ...(l >= 8.4 ? [{ fn: one(0.6), upto: t }] : [])], { dots: l >= 8.4 ? [{ x: Number(V.REC_HALF[0]), y: one(0.25)(Math.LN2) }, { x: Number(V.REC_HALF[1]), y: one(0.6)(Math.LN2) }] : [] });
  const c = lawCistern('rv-c', -4.0, y * SYD, { t: l, flow: 1 - y, ring: SYD, R: 0.42, H: 1.35 });
  return [
    floor('rv-floor'), ...c.pieces, ...gr.pieces,
    word('rv-y', `y = ${F(y, 4)}`, -4.4, 1.75, { ink: 'gold' }),
    word('rv-g', 'recovery y(t)', GP[0] - 0.8, GY),
    ...slate('rv-pf', l, T4, [[0, 'after long use: y = A B/(A + S)'], [1, 'S = 0:  y = B − (B − y₀) e^(−At)'], [1, `y₀ = 0.25, t = 1:  ${V.REC}`], [2, `half the gap at ln 2/A = ${V.REC_HALF[0]}`], [2, `from 0.25 and from 0.6 alike`], [3, 'one rate, whatever the history']], { h: 0.16 }),
  ];
}, (l) => [
  lab('same', 'both starts: half way at the same time', [GP[0], -1.55, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 16.4, 16.8) }),
]);

// ---- pools: our two-pool store -------------------------------------------------------------------------------------------------
const RX = -2.85; const SX = -4.2;
const poolsSet = set('pl', (l) => {
  const use = l < 12.6 ? 1 : 20; const t = run(l, use === 1 ? 8.6 : 12.8, use === 1 ? 12.4 : 16.6, 6); const s = V.poolAt(use, t);
  const curve = (u) => (k) => V.poolAt(u, k).y;
  const gr = graph('pl-gr', GP, GS, [0, 6], [0, 1.05], [...(l >= 8.4 ? [{ fn: curve(1), upto: use === 1 ? t : 6 }] : []), ...(l >= 12.6 ? [{ fn: curve(20), upto: t }] : [])], { dots: [] });
  const ready = lawCistern('pl-r', RX, s.y * 0.9, { t: l, flow: 0, R: 0.32, H: 1.05, ring: 0.9, noSupply: true });
  const res = lawCistern('pl-s', SX, s.r * 1.3, { t: l, flow: 0.4 * (1 - s.r), R: 0.5, H: 1.45, ring: 1.3 });
  return [
    floor('pl-floor'), ...ready.pieces, ...res.pieces,
    { id: 'pl-link', kind: 'bar', material: 'brass', channel: 1, a: [SX + 0.5 * 0.95, TOP + 0.3, 0.1], b: [RX - 0.32 * 0.95, TOP + 0.3, 0.1], thick: 0.04, g: 20 },
    word('pl-a', `ready ${F(s.y, 2)}`, RX - 0.45, 1.5, { ink: 'gold' }),
    word('pl-b', `reserve ${F(s.r, 2)}`, SX - 0.35, 1.9),
    ...(l >= 8.4 ? [word('pl-g', `used 1 s: half ${V.POOL_HALF[0]}`, GP[0] - 0.8, GY + 0.28)] : []),
    ...(l >= 12.6 ? [word('pl-h', `used 20 s: half ${V.POOL_HALF[1]}`, GP[0] - 0.8, GY, { ink: 'gold' })] : []),
    ...slate('pl-pf', l, T5, [[0, 'depletion model: n′ = (1 − n)/τ − p ν n'], [0, '= A(B − y) − S y,  A = 1/τ, S = p ν'], [1, 'y′ = a(r − y) − S y'], [1, 'r′ = b(1 − r) − c a(r − y)'], [2, `used 1 s: half at ${V.POOL_HALF[0]}`], [3, `used 20 s: half at ${V.POOL_HALF[1]}`], [4, 'overshoot, rebound: signs kept']], { h: 0.15 }),
  ];
}, (l) => [
  lab('feed', 'the reserve refills the ready store', [(RX + SX) / 2, -1.45, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ---- factor: without B − y there is no ceiling ---------------------------------------------------------------------------------
const SYF = 0.6;
const factorSet = set('fc', (l) => {
  const t = run(l, 8.6, 12.4, 3); const yNo = V.R.noFactor({ ...V.GP, S: 0 }, 0, t); const yWith = V.R.onePool(V.GP, 0, t);
  const a = lawCistern('fc-a', -4.4, yWith * SYF, { t: l, flow: 1 - yWith, ring: SYF, R: 0.36, H: 2.1 });
  const b = lawCistern('fc-b', -2.55, yNo * SYF, { t: l, flow: 1, ring: SYF, R: 0.36, H: 2.1 });
  return [
    floor('fc-floor'), ...a.pieces, ...b.pieces,
    word('fc-wa', `with B − y: ${F(yWith, 2)}`, -4.95, 2.45),
    word('fc-wb', `without: ${F(yNo, 2)}`, -3.05, 2.45, { ink: 'gold' }),
    ...slate('fc-pf', l, T4, [[0, 'y′ = A B − S y   (no B − y)'], [1, `equilibrium A B/S = ${V.NOF.without} at S = 0.1`], [1, `with B − y:  A B/(A + S) = ${V.NOF.with}`], [2, `S = 0:  y = A B t,  ${V.NOF.grow} at t = 3`], [3, 'B − y: a finite store fills and stops']], { h: 0.16 }),
  ];
}, (l) => [
  lab('ring', 'the brass ring: the store\'s maximum B', [-1.25, -1.24, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf04d2',
  title: 'Where the transmitter model stops',
  scenes: [
    sc({ id: 'recover', dur: 17, title: 'A tired store recovers', beats: [
      B(0.4, 'After long use at signal S the store sits at A B/(A + S).'),
      B(4.4, `Signal off: y = B − (B−y₀)e^(−At); from 0.25, ${V.REC} after one unit.`),
      B(8.4, `Half the gap closes at ln 2/A = ${V.REC_HALF[0]}, from any start.`),
      B(12.6, 'So the law predicts one exponential, whatever the history of use.'),
    ] }),
    sc({ id: 'pools', dur: 21, title: 'A second, slower pool', model: 'our two-pool store: a = 4, b = 0.25, c = 0.3, S = 3', beats: [
      B(0.4, 'Real synapses often recover in two parts, a fast one and a slow one.'),
      B(4.4, 'Add a reserve that refills the ready store: our two-pool model.'),
      B(8.4, `After 1 s of use the ready store is half back at ${V.POOL_HALF[0]}.`),
      B(12.6, `After 20 s of use it takes ${V.POOL_HALF[1]}: the reserve ran low too.`),
      B(16.8, 'Overshoot, habituation, undershoot and rebound keep their signs with one pool.'),
    ] }),
    sc({ id: 'factor', dur: 17, title: 'Why B − y stays', beats: [
      B(0.4, 'Drop the factor B − y: production becomes a constant A B.'),
      B(4.4, `Its balance AB/S is ${V.NOF.without} at S = 0.1, against ${V.NOF.with} with it.`),
      B(8.4, `With no signal it never stops: y = ABt, ${V.NOF.grow} by t = 3.`),
      B(12.6, 'The factor B − y is the finite store: it fills, then stops.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: recovery of a depleted store, the vesicle depletion model and its two-pool extension, and the ceiling set by the factor B − y, worked from our own synthesis; Hennig, Theoretical models of synaptic short term plasticity, Frontiers in Computational Neuroscience 2013, open on PubMed Central (CC BY); on Wikipedia, Synaptic fatigue (CC BY-SA 4.0)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3630333/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations core rf04-film.js (onePool, twoPool, halfRecovery, noFactor) and the cmrb core gate.js; the two-pool store and its rates a = 4, b = 0.25, c = 0.3 are ours, labelled on screen.',
});
export const CAST = Object.freeze([
  part('the transmitter gate', 'cistern', 'water', 'recover',
    'the store\'s water is the transmitter y, refilled by its tap toward the brass ring B: from 0.25 it stands at 0.7241 after one unit, half way at 0.6931 from any start', 'a cistern with a slow tap and a brass ring at its maximum',
    'rf04d2.pools', 'A real synapse refills from vesicle pools of uncertain number; one cistern has one rate and no history.'),
  part('a second pool', 'tap', 'brass', 'pools',
    'a reserve cistern feeds the ready one through a brass pipe and is itself refilled slowly: after 1 s of use half recovery takes 1.47, after 20 s 3.10', 'a small ready cistern linked by a brass pipe to a larger reserve cistern with a slow tap',
    'rf04d2.pools', 'Our two pools and their rates are a choice that shows the shape of real recovery, not measured values.'),
  part('the ceiling', 'drain', 'glass', 'factor',
    'with the factor B − y the column stops at its brass ring; without it, a constant inflow raises the water past the ring as y = A B t: 3 by t = 3', 'two open water columns side by side, each with a brass ring at B',
    'rf04d2.pools', 'A real vessel would spill over its rim; the law without the factor has no rim at all.'),
  part('production without a ceiling', 'cup', 'water', 'factor',
    'the right-hand column is fed at the constant rate A B with nothing to slow it: its water passes the ring and keeps rising, while the left one, with B − y, settles at the ring', 'an open water column whose water rises past its brass ring',
    'rf04d2.pools', 'Water rises only as long as a vessel lasts; the bare law grows without end.'),
]);

export const SETS = Object.freeze(gateLabels({ recover: recoverSet, pools: poolsSet, factor: factorSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
