/**
 * Deep dive rf04d1 of the CMRB foundations (book cmrbf), "Three vessels and a sieve" (plan section 4, rf04 dive 1;
 * coverage/s1.json ch04.E.1-E.3), branching from rf04's scene `wheel`. One supply feeds a cup, a cistern and a lake behind a
 * stone dam: separated time scales (vessels); the quasi-steady state and where it fails (quasi); a sieve over the lake's
 * inlet that learns only while open, gated steepest descent (sieve); and a row of graded cisterns timing many delays
 * (spectrum). Every value is computed (./rf04-values.js: decay.js, rf04-film.js, learn.js, timing.js); the narration is
 * ours, from phase3/ch04.md part E.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, graph, TOP, threeVessels, VS, cisternRow } from './rf04-kit.js';
import { slate } from './rf02-sets.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import * as V from './rf04-values.js';
import { gsd } from '../../../../core/cmrb/learn.js';

export { PROOFS } from './rf04-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const OV = fr([-3.4, -0.45, 0], 5.4);
export const OBJ = Object.freeze({ vessels: OV, quasi: OV, sieve: OV, spectrum: fr([-2.7, -0.6, 0], 5.6) });
export const PAT = Object.freeze({ vessels: 'ooooo', quasi: 'ososs', sieve: 'sooos', spectrum: 'oooso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8];
const F = V.fmt; const run = (l, a, b, T) => T * Math.min(1, Math.max(0, (l - a) / (b - a)));
const fill = (r, t) => -Math.expm1(-r * t);
const say = (id, s, x, y, o = {}) => txt(id, s, [x, TOP + y, VS.Z + 0.5], { h: 0.16, align: 'left', ...o });

// ---- vessels: three rates on one supply ----------------------------------------------------------------------------------------
const vesselsSet = set('vs', (l) => {
  const tm = run(l, 1.0, 8.0, 1); const lv = [fill(10, tm), fill(1, tm), fill(0.1, tm)];
  return [
    floor('vs-floor'), ...threeVessels('vs', lv, [lv[0] < 0.999, lv[1] < 0.999, true], 1, l),
    say('vs-t', `t = ${F(tm, 2)}`, VS.CUP - 0.3, 2.85, { ink: 'gold' }),
    say('vs-c', `lake ${F(lv[2], 4)}`, VS.LAKE - 0.6, 1.0, { ink: 'gold' }),
    ...slate('vs-pf', l, T5, [[0, 'rates: cup 10, cistern 1, lake 0.1'], [1, `cup gap e^(−10) = ${V.FS_SHOW.gap}`], [2, `lake 1 − e^(−0.1) = ${V.FS_SHOW.prog}`], [3, 'fast: done before slow begins'], [4, 'one kind of vessel, three rates']], { h: 0.16 }),
  ];
}, (l) => [
  lab('pic', 'time scales, not mechanisms', [VS.CIS, 0.45, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ---- quasi: the cup follows the cistern --------------------------------------------------------------------------------------
const quasiSet = set('qs', (l) => {
  const tm = run(l, 1.0, 11.0, 1); const p = R2(tm); const two = l >= 16.8;
  const q = two ? V.R.fastSlow2({ Af: 2, As: 1 }, tm) : p;
  return [
    floor('qs-floor'), ...threeVessels('qs', [q.x, q.y, 0.3], [false, false, false], 0, l),
    say('qs-x', `x = ${F(q.x, 4)}`, VS.CUP - 0.65, 0.95, { ink: 'gold' }),
    say('qs-y', `y = ${F(q.y, 4)}`, VS.CIS - 0.3, 1.75),
    ...slate('qs-pf', l, T5, [[0, 'fast x at its balance; slow y frozen'], [1, 'x′ = −10(x − y),  y′ = −0.1 y'], [2, `t = 1:  x = ${V.PAIR_SHOW.x},  y = ${V.PAIR_SHOW.y}`], [3, `lag ${V.PAIR_SHOW.lag} ≈ (0.1/10) y = ${V.PAIR_SHOW.est}`], [4, `rates 2 and 1:  x ${V.PAIR2_SHOW.x},  y ${V.PAIR2_SHOW.y}`], [4, 'and just after a step: no balance']], { h: 0.16 }),
  ];
}, (l) => [
  lab('trail', 'the cup trails the cistern by a sliver', [VS.CUP, 0.25, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);
const R2 = (t) => V.R.fastSlow2({ Af: 10, As: 0.1 }, t);

// ---- sieve: gated steepest descent ----------------------------------------------------------------------------------------------
/** Model time and the gate: open (f = 0.5) for t in [0, 2], shut from 2 (l 8.4 … 12.6), then the alternating target. */
function sieveAt(l) {
  if (l < 8.4) { const t = run(l, 4.4, 8.0, 2); return { t, f: 0.5, z: gsd(0, 1, 1, 0.5, t) }; }
  if (l < 16.8) return { t: 2, f: 0, z: V.GSD[2] * 1 };
  const t = (l - 16.8) * 0.8; const k = Math.floor(t / 0.5) % 2; return { t, f: 0.2, z: k ? V.BAND.hi : V.BAND.lo, band: true };
}
const sieveSet = set('sv', (l) => {
  const s = sieveAt(l); const z = Number(s.z);
  return [
    floor('sv-floor'), ...threeVessels('sv', [0.2, 0.3, z], [false, false, false], s.f, l),
    say('sv-z', `lake z = ${F(z, s.band ? 3 : 4)}`, VS.LAKE - 0.6, 1.0, { ink: 'gold' }),
    say('sv-f', s.f > 0 ? `sieve open, f = ${F(s.f, 1)}` : 'sieve shut, f = 0', VS.LAKE - 1.0, 2.75),
    ...slate('sv-pf', l, T5, [[0, 'dz/dt = M f (h − z)'], [1, `M = 1, f = 0.5, h = 1:`], [1, `z(0, 1, 2) = ${V.GSD.join(', ')}`], [2, `f = 0:  z′ = 0,  z stays ${V.SHUT}`], [3, 'no forgetting without sampling'], [4, `h = 1, 0, 1 … every 0.5, M f = 0.2:`], [4, `z between ${V.BAND_SHOW[0]} and ${V.BAND_SHOW[1]}`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('shut', 'the sieve shut: the lake neither rises nor drains', [VS.LAKE, 0.4, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ---- spectrum: graded cisterns ---------------------------------------------------------------------------------------------------
const PICK = Array.from({ length: 15 }, (_, k) => 4 * k); // every fourth of the sixty rates
const tSpec = (l) => 0.1 * 150 ** Math.min(1, Math.max(0, (l - 4.4) / 12));
const specSet = set('sp', (l) => {
  const t = tSpec(l); const lv = PICK.map((i) => { const r = V.RATES60[i]; return r * t * Math.exp(1 - r * t); });
  const gr = graph('sp-gr', [-2.6, 0.95, -0.3], [3.2, 0.7], [0, 6], [0, 0.32], [{ fn: (u) => Math.exp(-u) - Math.exp(-2 * u) }], { dots: l >= 12.6 ? [{ x: Number(V.DIFF[0]), y: 0.25 }] : [] });
  return [
    floor('sp-floor'), ...cisternRow('sp-c', -5.2, -0.6, lv, { H: 0.85 }),
    ...(l >= 12.6 ? gr.pieces : []),
    say('sp-t', `t = ${F(t, 2)} s after the kick`, -5.3, 1.45, { ink: 'gold' }),
    say('sp-lo', `${V.R60_SHOW.lo}/s`, -5.45, 1.05), say('sp-hi', `${V.R60_SHOW.hi}/s`, -1.15, 1.05),
    ...slate('sp-pf', l, T5, [[0, `${V.R60_SHOW.n} rates, ${V.R60_SHOW.lo} … ${V.R60_SHOW.hi} per s`], [0, `each × ${V.R60_SHOW.step}`], [1, 'two stages:  r t e^(−r t),  peak 1/r'], [2, `peaks ${V.CASCADE.slow} s … ${V.CASCADE.fast} s`], [3, 'e^(−r₁t) − e^(−r₂t): ln(r₂/r₁)/(r₂ − r₁)'], [3, `rates 1, 2: ${V.DIFF[0]};  0.1, 0.2: ${V.DIFF[1]}`], [4, 'weights pick the delay']], { h: 0.15 }),
  ];
}, (l) => [
  lab('peak', 'the cistern now at its peak: r t = 1', [-2.9, 0.15, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 12.0, 12.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf04d1',
  title: 'Three vessels and a sieve',
  scenes: [
    sc({ id: 'vessels', dur: 21, title: 'Three vessels, one tap', model: 'our rates: cup 10, cistern 1, lake 0.1', beats: [
      B(0.4, 'One supply feeds three stores: a cup, a cistern and a lake.'),
      B(4.4, `At t = 1 the cup's gap is e^(−10) = ${V.FS_SHOW.gap}.`),
      B(8.4, `The lake, at rate 0.1, has gone only ${V.FS_SHOW.prog} of its way.`),
      B(12.6, 'Separated time scales: the fast store finishes before the slow one starts.', 'separated time scales'),
      B(16.8, 'In CMRB the three memories obey different laws; this shows only their pace.'),
    ] }),
    sc({ id: 'quasi', dur: 21, title: 'The cup follows the cistern', model: 'our rates: 10 and 0.1', beats: [
      B(0.4, 'Quasi-steady state: freeze the slow store, put the fast one at balance.', 'quasi-steady state'),
      B(4.4, 'x′ = −10(x − y), y′ = −0.1y, from (0, 1).'),
      B(8.4, `At t = 1: x = ${V.PAIR_SHOW.x}, y = ${V.PAIR_SHOW.y}, a lag of ${V.PAIR_SHOW.lag}.`),
      B(12.6, `The lag is about (0.1/10) y = ${V.PAIR_SHOW.est}: the ratio of the rates.`),
      B(16.8, `Rates only twice apart: x = ${V.PAIR2_SHOW.x} against y = ${V.PAIR2_SHOW.y}. It fails.`),
    ] }),
    sc({ id: 'sieve', dur: 21, title: 'A sieve that learns', beats: [
      B(0.4, 'The lake learns: dz/dt = Mf(h−z), only through the sieve.', 'gated steepest descent'),
      B(4.4, `M = 1, f = 0.5, h = 1: z climbs ${V.GSD.join(', ')}.`),
      B(8.4, `Sieve shut, f = 0: the rate is zero, and z keeps ${V.SHUT}.`),
      B(12.6, 'No forgetting without sampling: silence leaves an old memory alone.'),
      B(16.8, `At rate 0.2, target flicking every 0.5: z stays between ${V.BAND_SHOW[0]} and ${V.BAND_SHOW[1]}.`),
    ] }),
    sc({ id: 'spectrum', dur: 21, title: 'Sixty graded cisterns', beats: [
      B(0.4, `Sixty sites, rates ${V.R60_SHOW.lo} to ${V.R60_SHOW.hi} per second, each ${V.R60_SHOW.step} times the last.`),
      B(4.4, 'One leaky stage peaks at once; two stages in a row peak at 1/r.'),
      B(8.4, `So the peaks run from ${V.CASCADE.slow} s to ${V.CASCADE.fast} s across the row.`),
      B(12.6, `A difference e^(−r₁t) − e^(−r₂t) peaks at ${V.DIFF[0]} for rates 1 and 2.`),
      B(16.8, 'Weighting the sites puts a summed peak at any delay: c20\'s timing.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: separated time scales, the quasi-steady-state approximation and its failure, gated steepest descent, and peaked responses from cascades and differences of exponentials, with c20\'s sixty rates worked from our own synthesis; OpenStax Calculus Volume 2, section 4.5 (CC BY-NC-SA 4.0); on Wikipedia, Exponential decay (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations cores decay.js and rf04-film.js and the cmrb cores learn.js (gsd) and timing.js (rates); the rates 10, 1 and 0.1 and the flickering target are ours, labelled on screen. The row shows every fourth of the sixty rates.',
});
export const CAST = Object.freeze([
  part('time scales and learning', 'sieve', 'sand', 'vessels',
    'the cup, the cistern and the lake fill at rates 10, 1 and 0.1 from one supply: the cup\'s gap is 0.000045 when the lake has gone 0.0952; the sand sieve over the lake\'s inlet is the learning gate', 'a cup, a cistern and a lake behind a stone dam on one supply, a sand-laden sieve over the lake\'s inlet',
    'rf04d1.vessels', 'In CMRB the three memories obey different laws; one tap and three vessels show their pace, not their mechanisms.'),
  part('the fast store at balance', 'cup', 'water', 'quasi',
    'the cup\'s water x follows the cistern\'s y, trailing by 0.0091, about (0.1/10) y: the quasi-steady state', 'a small open cup and a cistern draining slowly',
    'rf04d1.vessels', 'Just after a sudden change the cup is in its transient, and with rates only twice apart it never catches up.'),
  part('gated steepest descent', 'dam', 'stone', 'sieve',
    'the lake behind the dam rises toward the target only while the sieve is open: 0.0000, 0.3935, 0.6321, and keeps 0.3000 when it is shut', 'a lake behind a stone dam fed through a wooden sieve',
    'rf04d1.sieve', 'A real lake leaks and evaporates when no water comes; the learned weight keeps its value exactly while the gate is shut.'),
  part('a spectrum of rates', 'cistern', 'glass', 'spectrum',
    'fifteen of sixty cisterns, rates 0.080 to 6.000 per second: after one kick each peaks at its own delay 1/r, from 0.167 s to 12.5 s', 'a row of graded open water columns with brass spouts',
    'rf04d1.spectrum', 'The row shows the delays one by one; the learned weighting that makes a timed peak is a sum the picture does not do.'),
]);

export const SETS = Object.freeze(gateLabels({ vessels: vesselsSet, quasi: quasiSet, sieve: sieveSet, spectrum: specSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
