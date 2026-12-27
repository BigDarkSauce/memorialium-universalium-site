/**
 * Station c02, deep dive 2: "Deriving the laws: gated steepest descent and the three memories" (plan dive c02d2, ch02.J and
 * K, one step of algebra per beat). It branches from the scene "two-traces". A thermometer that only climbs (Hebb's rule)
 * jams at its top; sand falls through a sieve onto two piles only while the gate is open, and the piles approach their mould
 * from below and above (the closed form, computed); pulsing moulds teach four piles their relative shape; a glass tank
 * that overflows under the Additive Model, and a float and drain that bound it under the Shunting Model; a cistern that
 * refills and is spent, turning a wheel (the transmitter law). Our words; every value from js/core/cmrb (learn, gate) and
 * c02-memory.js.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { gsd, hebbBounded } from '../../../../core/cmrb/learn.js';
import { trajectory, sampleAt, step } from '../../../../core/cmrb/gate.js';
import { syncTrace, sampleSeries, tankSeries } from '../../../../core/cmrb/c02-memory.js';
import { D2 as PROOFS } from './c02-rigor.js';
import { at, win, lab, set, cloud, trail, f2, slate, column } from './c02-kit.js';
import { phonedAt } from './c04-parts.js';

export { PROOFS };
const F = -1.9;
const HOME = { pos: [0, 1.0, 10.2], look: [0, 0.55, 0] }; // equations stand above their apparatus, so a phone frames both
const home = (t) => at(t, HOME.pos, HOME.look, 6.4);
const floor = (tint = '#2e2a26') => ({ id: 'c02d2-floor', kind: 'slab', material: 'stone', channel: 1, tint, pos: [0, F - 0.02, 0], size: [12, 0.06, 4], g: 200, k: 0.35 });

// ---- computed --------------------------------------------------------------------------------------------------------------
export const HEBB = hebbBounded({ rate: 0.4, max: 1 });
export const GSD_T = [1, 2, 4, 8];
export const UP = GSD_T.map((t) => gsd(0.2, 0.8, 0.5, 1, t)); export const DOWN = GSD_T.map((t) => gsd(1.0, 0.8, 0.5, 1, t));
export const THETA = [0.4, 0.3, 0.2, 0.1];
export const SYNC = syncTrace({ theta: THETA });
const ADD_P = { A: 1, B: 1, F: 1 };
export const ADD_EQ = [1.2, 2.4].map((exc) => (exc - 0) / ADD_P.A);
export const SHUNT_P = { A: 1, B: 1, C: 1, E: 1, F: 0.4 };
const pulse = (t, on, off) => (t % 4 >= on && t % 4 < off ? 1 : 0);
export const SHUNT = tankSeries('shunting', SHUNT_P, (t) => 12 * pulse(t, 0.4, 1.8), (t) => 12 * pulse(t, 2.4, 3.6), { T: 12 });
export const GATE_P = { A: 1, B: 1 };
export const GATE_TR = trajectory([[0, 1], [1, 3], [4, 1]], { ...GATE_P, dt: 0.005, T: 7 });
export const GATE_STEP = step(1, 3, GATE_P);

export const PLAY = Object.freeze({
  id: 'c02d2',
  title: 'Deriving the laws: gated steepest descent and the three memories',
  scenes: [
    {
      id: 'units-stm-1', dur: 26, title: 'Patterns, not single links',
      beats: [
        { at: 0.4, say: 'The unit of learning is a pattern of weights across many links.' },
        { at: 4.8, say: 'To copy a pattern, some weights must grow, and others shrink.' },
        { at: 9.2, say: 'Hebb\'s rule only grows: dz/dt = 0.4, capped at 1.' },
        { at: 13.6, say: 'It hits the cap at t = 2.5 and stays, whatever the world asks.' },
        { at: 18.0, say: 'Gated steepest descent brings the same weight down to 0.2.' },
        { at: 22.2, say: 'Targets are bounded by the cell\'s range: a ceiling crosses every mould.' },
      ],
      camera: phonedAt([home(0), at(8, [0.2, 0.9, 9.4], [0.2, 0.3, 0], 6.4), home(26)], [[0, [2.8, -0.6, 0], 3.4], [9.9, [-2.6, -0.2, 0], 3.0], [18.7, [0.4, -0.6, 0], 3.0], [22.9, [3.0, -0.4, 0.2], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
    },
    {
      id: 'units-stm-2', dur: 32, title: 'The law, step by step',
      beats: [
        { at: 0.4, say: 'The law: a trace z moves toward its target h, at rate M·f.', concept: 'gated steepest descent' },
        { at: 5.0, say: 'f is the sender\'s gate; h, the receiver\'s activity; the bracket, the gap.' },
        { at: 9.6, say: 'Step 1: shut the gate, f = 0, so dz/dt = 0: memory kept.' },
        { at: 14.2, say: 'Step 2: hold m = M·f; then z(t) = h + (z₀ − h)e^(−mt).' },
        { at: 18.8, say: 'From 0.2 the pile climbs: 0.436, 0.579, 0.719, 0.789.' },
        { at: 23.4, say: 'From 1.0 it sinks: 0.921, 0.874, 0.827, 0.804. One law, both ways.' },
        { at: 28.0, say: 'Singer and Levy began confirming such properties some twenty years later.' },
      ],
      camera: phonedAt([home(0), at(9, [-0.6, 0.9, 9.0], [-0.6, 0.4, 0], 6.4), at(22, [0.2, 0.9, 9.6], [0.2, 0.5, 0], 6.4), home(32)], [[0, [0, 0.7, -0.3], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our numbers: m = M·f = 0.5, h = 0.8', up: 0.86 },
    },
    {
      id: 'units-stm-3', dur: 30, title: 'A gated average learns the pattern',
      beats: [
        { at: 0.4, say: 'Step 3: let the target flicker; z becomes a weighted average of targets.' },
        { at: 5.0, say: 'Each sample counts by how open the gate was, discounted by later learning.' },
        { at: 9.6, say: 'Now one pattern θ is scaled by a common pulse c(t).' },
        { at: 14.2, say: 'Every trace is θ_i times the same average, so ratios equal θ exactly.' },
        { at: 18.8, say: 'The traces learn the relative pattern, the part that moves in step.' },
        { at: 23.4, say: 'It led to predictions of synchrony, later studied by Gray, Singer, Eckhorn.' },
      ],
      camera: phonedAt([home(0), at(10, [0.2, 1.0, 9.2], [0.2, 0.3, 0], 6.4), home(30)], [[0, [0, 0.0, -0.3], 4.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our pulse c(t) = 1 + 0.8 sin 1.7t, gate 0.6 + 0.5 cos 0.9t, θ = 0.4, 0.3, 0.2, 0.1', up: 0.86 },
    },
    {
      id: 'additive-shunting-1', dur: 28, title: 'The Additive Model',
      beats: [
        { at: 0.4, say: 'The Additive Model, 1957 to 1958: every influence adds to the rate.' },
        { at: 5.0, say: '−A·x: the tank leaks in proportion to its level.' },
        { at: 9.6, say: 'Σ f·B·z: inflow from each sender, times pipe width, times a learned valve.' },
        { at: 14.2, say: 'A product, because one zero anywhere shuts the pipe.' },
        { at: 18.8, say: 'Σ g·C·Z: inhibition, built the same way; I: input from outside.' },
        { at: 23.4, say: 'Its flaw: double the inflow and the level doubles. No brim holds it.' },
      ],
      camera: phonedAt([home(0), at(9, [0.6, 0.9, 9.4], [0.6, 0.5, 0], 6.4), home(28)], [[0, [-0.6, 0.7, -0.3], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our tank: A = 1, inflow 1.2 then 2.4', up: 0.86 },
    },
    {
      id: 'additive-shunting-2', dur: 34, title: 'The Shunting Model and its bounds',
      beats: [
        { at: 0.4, say: 'The Shunting Model: each input is multiplied by a gain set by x.', concept: 'Shunting Model' },
        { at: 5.0, say: 'Excitation\'s gain (B − C·x) closes like a float as the tank fills.' },
        { at: 9.6, say: 'Step 1: at x = B/C the float shuts; the rest only lowers x.' },
        { at: 14.2, say: 'Step 2: at x = −F/E the drain shuts; the rest only raises x.' },
        { at: 18.8, say: 'So x stays between −F/E and B/C, whatever the inputs.' },
        { at: 23.4, say: 'Set C = E = 0 and the Additive Model returns, its bounds gone.' },
        { at: 28.0, say: 'Our notes once misread this gain; the print has (E·x + F).' },
      ],
      camera: phonedAt([home(0), at(10, [0.4, 0.9, 9.6], [0.4, 0.5, 0], 6.4), home(34)], [[0, [-0.1, 0.8, -0.3], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'our cell: A = B = C = E = 1, F = 0.4, pulses of 12', up: 0.86 },
    },
    {
      id: 'additive-shunting-3', dur: 32, title: 'The transmitter law and three clocks',
      beats: [
        { at: 0.4, say: 'The transmitter law: a cistern refills toward K, and use drains it.' },
        { at: 5.0, say: 'H·(K − y) refills it; L·f·y is what the passing signal spends.' },
        { at: 9.6, say: 'Step 1: set the rate to zero: y = H·K/(H + L·f).' },
        { at: 14.2, say: 'Step 2: the gated signal f·y = H·K·f/(H + L·f), saturating at H·K/L.' },
        { at: 18.8, say: 'Signal 1 to 3: the output leaps to 1.50, then sinks to 0.75.' },
        { at: 23.4, say: 'Back to 1: it dips to 0.25, then recovers. That is habituation.' },
        { at: 28.0, say: 'Nested clocks: STM in milliseconds, MTM in tenths, LTM for life.' },
      ],
      camera: phonedAt([home(0), at(10, [0.2, 0.9, 9.4], [0.2, 0.4, 0], 6.4), home(32)], [[0, [-0.5, 0.5, -0.3], 5.8]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.5 }],
      model: { text: 'the book\'s illustrative H = K = L = 1; film 3× slower', up: 0.86 },
    },
  ],
});
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2, Figures 2.9 to 2.11, derived in our own words',
  href: 'https://en.wikipedia.org/wiki/Stephen_Grossberg',
  note: 'Each step is computed by js/core/cmrb (learn, gate, c02-memory); our parameters are labelled as ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Measures and moulds', anchors: [
    Object.freeze({ noun: 'thermometer', shares: 'a column that only climbs until it jams at the top' }),
    Object.freeze({ noun: 'mould', shares: 'sets the shape that poured sand takes' }),
    Object.freeze({ noun: 'valve', shares: 'a float closes the inflow as the level nears the brim' }),
  ],
});

export const CAST = Object.freeze([
  part('Hebb\'s grow-only postulate', 'thermometer', 'glass', 'units-stm-1', 'a trace that can only grow reaches its bound and stops learning', 'a ratchet thermometer that climbs, jams at its top and never falls', 'c02d2.thermometer',
    'A thermometer falls when cooled; the ratchet is added to act out a law that cannot.'),
  part('gated steepest descent learning', 'sieve', 'sand', 'units-stm-2', 'a trace moves toward its target only while the sender\'s gate is open', 'sand that passes a sieve only while it is open, heaping each pile toward its mould', 'c02d2.sieve',
    'Sand only adds; a pile lowered toward its mould is acting out the decay half of the law.'),
  part('learning the relative pattern', 'mould', 'wax', 'units-stm-3', 'traces learn θ_i exactly when every target is c(t) times θ_i', 'pulsing moulds whose piles keep the same proportions', 'c02d2.mould',
    'A mould fixes an absolute shape; here only the proportions are learned, not the size.'),
  part('the Additive Model', 'tank', 'glass', 'additive-shunting-1', 'activity grows in proportion to input, without bound', 'an open glass tank that overflows when the inflow doubles', 'c02d2.tank',
    'Water is conserved; activity is not, and it can fall below zero, which a tank cannot.'),
  part('the Shunting Model\'s automatic gain control', 'valve', 'brass', 'additive-shunting-2', 'gains that vanish at the bounds B/C and −F/E keep activity between them', 'a float valve that closes the inflow at the brim, and a drain that slackens at the floor', 'c02d2.valve',
    'The floor sits below the rest line, at −F/E: a tank\'s floor cannot be below empty.'),
  part('the MTM habituation law', 'cistern', 'water', 'additive-shunting-3', 'a transmitter refilling toward K at rate H and spent by the signal', 'a stone cistern that refills slowly and is drained by the wheel it turns', 'c02d2.cistern',
    'A cistern drains by volume; a transmitter is spent in proportion to signal times what is left.'),
]);

// ---- units-stm-1: the ratchet thermometer against the pile -------------------------------------------------------------------
const TH = [-2.6, F, 0]; const PILE = [0.4, F, 0]; const H1 = 3.0; // height of a value 1
const hebbAt = (l) => HEBB.at(Math.max(0, (l - 9.4) / 1.6));
const gsdAt = (l) => (l < 18 ? Math.min(1, hebbAt(l)) : gsd(1, 0.2, 0.4, 1, (l - 18) / 0.8));
const MOULD = [0.9, 0.5, 0.75, 0.3, 0.6];
const s1 = set('u1', (l) => {
  const out = [floor()];
  out.push({ id: 'u1-therm-glass', kind: 'bar', material: 'glass', channel: 1, a: [TH[0], F, 0], b: [TH[0], F + H1 + 0.3, 0], thick: 0.16, g: 80 });
  out.push({ ...column(TH[0], F, hebbAt(l) * H1, 0, { mat: 'gold', thick: 0.07, g: 50 }), id: 'u1-therm-fill' });
  out.push({ id: 'u1-therm-cap', kind: 'bar', material: 'iron', channel: 1, a: [TH[0] - 0.3, F + H1, 0], b: [TH[0] + 0.3, F + H1, 0], thick: 0.025, g: 30 });
  out.push({ ...column(PILE[0], F, gsdAt(l) * H1, 0, { mat: 'stone', thick: 0.3, tint: '#b49a72', g: 60 }), id: 'u1-pile-col' });
  out.push({ id: 'u1-pile-mark', kind: 'bar', material: 'chalk', channel: 1, a: [PILE[0] - 0.5, F + 0.2 * H1, 0.2], b: [PILE[0] + 0.5, F + 0.2 * H1, 0.2], thick: 0.015, g: 30, alpha: win(l, 18, 19) });
  MOULD.forEach((m, i) => {
    const x = 1.8 + i * 0.5; const u = win(l, 5, 9);
    out.push(column(x, F, m * H1 * 0.8, -0.3, { mat: 'wax', thick: 0.32, g: 40, alpha: 0.5 }));
    out.push(column(x, F, (0.5 + (m - 0.5) * u) * H1 * 0.8, 0.1, { mat: 'stone', thick: 0.18, tint: '#b49a72', g: 40 }));
  });
  { const a = win(l, 22.2, 23.2); out.push({ id: 'u1-ceil-bar', kind: 'bar', material: 'iron', channel: 1, a: [1.5, F + H1 * 0.8, 0.2], b: [4.1, F + H1 * 0.8, 0.2], thick: 0.02, g: 30, alpha: a });
    [1.5, 4.1].forEach((x, k) => out.push({ id: `u1-ceil-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, F + 0.02, 0.2], b: [x, F + H1 * 0.8 + 0.02, 0.2], thick: 0.03, g: 16, alpha: a })); }
  return out;
}, (l, end) => [
  lab('heb', `Hebb: z = ${f2(hebbAt(l))}`, [TH[0], F + hebbAt(l) * H1 + 0.5, 0], { tone: 'light', size: 'xs', alpha: end(9.4) }),
  lab('cap', `cap reached at t = ${f2(HEBB.reachesMaxAt, 1)}`, [TH[0], F + H1 + 0.75, 0], { tone: 'ember', size: 'xs', alpha: end(13.8) }),
  lab('gsd', `gated steepest descent: ${f2(gsdAt(l))}`, [PILE[0], F + gsdAt(l) * H1 + 0.35, 0], { tone: 'gold', size: 'xs', alpha: end(18.2) }),
  lab('pat', 'a pattern: some rise, some fall', [2.8, F + 2.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 17, 17.6) }),
  lab('ceil', 'the cell\'s ceiling', [4.5, F + H1 * 0.8 + 0.2, 0.2], { tone: 'dim', size: 'xs', alpha: end(22.6) }),
]);

// ---- units-stm-2: the sieve and two piles -------------------------------------------------------------------------------------
const OPEN = [[10.6, 13.6], [17.4, 27.0]]; // film seconds while the gate is open
const openAt = (l) => OPEN.some(([a, b]) => l >= a && l < b);
const tau = (l) => OPEN.reduce((s, [a, b]) => s + Math.max(0, Math.min(l, b) - a), 0) * (8 / ((13.6 - 10.6) + (27 - 17.4))); // model time: 8 s at the end
const PX = [-0.8, 0.8]; const H2 = 2.4;
const zP = (l, k) => gsd(k ? 1.0 : 0.2, 0.8, 0.5, 1, tau(l));
const s2 = set('u2', (l) => {
  const out = [floor()];
  [-1.32, 1.32].forEach((x, k) => out.push({ id: `u2-sieve-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, F + 0.02, 0], b: [x, 1.5, 0], thick: 0.04, g: 16 }));
  out.push({ id: 'u2-sieve-grid', kind: 'grid', material: 'iron', channel: 1, pos: [0, 1.0 + (openAt(l) ? 0.2 : 0), 0], xs: [-1.26, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.26], ys: [-0.2, 0, 0.2], z: 0, thick: 0.03, rot: [Math.PI / 2, 0, 0], g: 160 });
  PX.forEach((x, k) => {
    out.push(column(x, F, zP(l, k) * H2, 0, { mat: 'stone', thick: 0.42, tint: '#b49a72', g: 60 }));
    out.push(trail('sand', [[x, 0.9, 0], [x, F + 0.8 * H2 + 0.15, 0]], { g: 220, k: 1.1, jitter: 0.14 }));
  });
  out.push({ id: 'u2-target', float: 'the target h, a level drawn behind the piles', kind: 'bar', material: 'wax', channel: 1, a: [-1.5, F + 0.8 * H2, -0.52], b: [1.5, F + 0.8 * H2, -0.52], thick: 0.025, g: 40 });
  out.push(...slate([0, 2.55, -0.7], ['dz/dt = M·f·(h − z)', 'f = 0  ⇒  dz/dt = 0', 'm = M·f:  z(t) = h + (z₀ − h)·e^(−m·t)',
    `0.2 → ${UP.map((v) => f2(v, 3)).join(', ')}`, `1.0 → ${DOWN.map((v) => f2(v, 3)).join(', ')}`, `   at t = ${GSD_T.join(', ')}`],
  { id: 'u2-law', h: 0.17, pad: 0.4, alphas: [1, win(l, 9.8, 10.8), win(l, 14.4, 15.4), win(l, 19, 20), win(l, 23.6, 24.6), win(l, 19, 20)] }));
  return out;
}, (l, end) => [
  lab('gate', openAt(l) ? 'gate open: f > 0' : 'gate shut: f = 0', [0, 1.45, 0], { tone: openAt(l) ? 'gold' : 'dim', size: 'xs', alpha: end(5.2) }),
  ...PX.map((x, k) => lab(`z${k}`, `z = ${f2(zP(l, k), 3)}`, [x, F + zP(l, k) * H2 + 0.3, 0.3], { tone: 'light', size: 'xs', alpha: end(9.8) })),
  lab('h', 'target h = 0.8', [2.2, F + 0.8 * H2, 0.3], { tone: 'gold', size: 'xs', alpha: end(6) }),
  lab('tau', `model time ${f2(tau(l), 1)}`, [-2.0, 0.3, 0.2], { tone: 'dim', size: 'xs', alpha: end(10.4) }),
]);

// ---- units-stm-3: four pulsing moulds ------------------------------------------------------------------------------------------
const S3_0 = 9.6; const S3_SLOW = 2.4; const H3 = 4.0;
const st = (l) => Math.min(SYNC.t.at(-1), Math.max(0, (l - S3_0) / S3_SLOW));
const zS = (l, i) => sampleSeries(SYNC, (s) => SYNC.z[s][i], st(l));
const cS = (l) => sampleSeries(SYNC, (s) => SYNC.c[s], st(l));
const QX = (i) => -1.5 + i * 1.0;
const s3 = set('u3', (l) => {
  const out = [floor()];
  THETA.forEach((th, i) => {
    out.push({ ...column(QX(i), F, th * cS(l) * H3, -0.5, { mat: 'wax', thick: 0.42, g: 50 }), id: `u3-mould${i}` });
    out.push({ ...column(QX(i), F, zS(l, i) * H3, 0.36, { mat: 'stone', thick: 0.3, tint: '#b49a72', g: 50 }), id: `u3-pile${i}` });
  });
  out.push(...slate([0, 2.5, -0.8], ['z(t) = ∫₀ᵗ m(s)·h(s)·e^(−∫ₛᵗ m) ds', 'hᵢ = c(t)·θᵢ  ⇒  zᵢ = θᵢ·(same average)', '⇒  zᵢ / Σ z = θᵢ'],
    { id: 'u3-law', h: 0.16, pad: 0.35, alphas: [1, win(l, 9.8, 10.8), win(l, 14.4, 15.4)] }));
  return out;
}, (l, end) => {
  const z = THETA.map((_, i) => zS(l, i)); const s = z.reduce((a, b) => a + b, 0);
  return [
    lab('rat', s > 1e-6 ? `z / Σz = ${z.map((v) => f2(v / s)).join(' · ')}` : 'z / Σz = —', [QX(1.5), 1.3, 0.3], { tone: 'gold', size: 'sm', alpha: end(14.4) }),
    lab('th', `θ = ${THETA.map((v) => f2(v)).join(' · ')}`, [QX(1.5), 1.68, 0.3], { tone: 'light', size: 'xs', alpha: end(9.8) }),
    lab('c', `c(t) = ${f2(cS(l))}`, [QX(0) - 0.9, 0.5, 0], { tone: 'dim', size: 'xs', alpha: end(10) }),
  ];
});

// ---- additive-shunting-1: the open tank ----------------------------------------------------------------------------------------
const TANK = [-1.6, 0, 0]; const BRIM = 1.0; const HT = 1.0; // a level of 1 per unit of activity; brim at activity 2
const addLevel = (l) => (l < 9.6 ? ADD_EQ[0] * win(l, 2, 6) : l < 23.4 ? ADD_EQ[0] : ADD_EQ[0] + (ADD_EQ[1] - ADD_EQ[0]) * win(l, 23.6, 26.4));
const lv = (x) => F + 0.1 + x * HT;
const a1 = set('k1', (l) => {
  const out = [floor()];
  out.push({ kind: 'slab', material: 'glass', channel: 1, pos: [TANK[0], F + 1.15, 0], size: [1.4, 2.3, 1.0], g: 160 });
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [TANK[0], Math.min(lv(addLevel(l)), BRIM + 0.4), 0], radius: 0.5, g: 120 });
  out.push(cloud('water', [TANK[0] + 0.9, F + 0.05, 0.3], [0.9, 0.05, 0.8], { g: 200, k: 0.9 }));
  [[-3.6, 1.9], [-3.6, 0.9], [0.4, 1.9]].forEach(([x, y], i) => out.push({ kind: 'tubes', straight: true, material: 'iron', channel: 1, paths: [[[x, y, 0], [TANK[0] + (x < 0 ? -0.5 : 0.5), y, 0], [TANK[0] + (x < 0 ? -0.5 : 0.5), F + 2.4, 0]]], thick: 0.06, g: 80, ...(i === 2 ? { tint: '#5a6a7a' } : {}) }));
  out.push({ kind: 'bar', material: 'iron', channel: 1, a: [TANK[0] + 0.7, F + 0.3, 0], b: [TANK[0] + 1.3, F + 0.1, 0], thick: 0.05, g: 30 });
  out.push(...slate([0.9, 2.55, -0.4], ['dxᵢ/dt = −Aᵢ·xᵢ', '  + Σⱼ fⱼ(xⱼ)·Bⱼᵢ·zⱼᵢ', '  − Σⱼ gⱼ(xⱼ)·Cⱼᵢ·Zⱼᵢ', '  + Iᵢ'],
    { id: 'k1-law', h: 0.18, pad: 0.4, alphas: [1, win(l, 9.6, 10.6), win(l, 18.8, 19.8), win(l, 18.8, 19.8)] }));
  return out;
}, (l, end) => [
  lab('lvl', `level x = ${f2(addLevel(l))}`, [TANK[0], Math.min(lv(addLevel(l)), BRIM + 0.4) + 0.35, 0.6], { tone: 'light', size: 'xs', alpha: end(2) }),
  lab('brim', 'brim', [TANK[0] + 0.95, F + 2.3, 0.5], { tone: 'dim', size: 'xs', alpha: end(2) }),
  lab('dbl', `inflow ${f2(1.2, 1)} → ${f2(2.4, 1)}: level ${f2(ADD_EQ[0], 1)} → ${f2(ADD_EQ[1], 1)}, over the brim`, [2.2, -0.4, 0.2], { tone: 'ember', size: 'xs', alpha: end(24) }),
  lab('leak', '−A·x: the leak', [TANK[0] + 1.3, F + 0.45, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.2, 9.8) }),
  lab('prod', 'sender × width × valve', [-3.0, 2.25, 0], { tone: 'gold', size: 'xs', alpha: win(l, 9.8, 10.4, 18.4, 19) }),
]);

// ---- additive-shunting-2: float and drain -------------------------------------------------------------------------------------
const SX = -1.8; const S2_0 = 3.0; const S2_SLOW = 2.4;
const lvS = (x) => F + 0.5 + (x + 0.4) * 2.0; // −F/E = −0.4 at F + 0.5; rest (0) at F + 1.3; B/C = 1 at F + 3.3
const xS = (l) => sampleSeries(SHUNT, (s) => SHUNT.x[s], Math.min(SHUNT.t.at(-1), Math.max(0, (l - S2_0) / S2_SLOW)));
const a2 = set('k2', (l) => {
  const out = [floor()];
  out.push({ id: 'k2-tank-glass', kind: 'slab', material: 'glass', channel: 1, pos: [SX, F + 1.75, 0], size: [1.4, 3.5, 1.0], g: 160 });
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [SX, lvS(xS(l)), 0], radius: 0.5, g: 120 });
  out.push({ id: 'k2-tank-float', float: 'a float riding the water in the tank', kind: 'disc', material: 'brass', channel: 2, pos: [SX + 0.3, lvS(xS(l)) + 0.06, 0.2], radius: 0.16, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 50 });
  out.push({ id: 'k2-tank-stem', float: 'the float\'s stem, carried by the float', kind: 'bar', material: 'brass', channel: 2, a: [SX + 0.3, lvS(xS(l)) + 0.1, 0.2], b: [SX + 0.3, lvS(1) + 0.15, 0.2], thick: 0.02, g: 20 });
  [[1, '#ffd36b'], [0, '#8f877c'], [-0.4, '#ff7438']].forEach(([x, tint]) => out.push({ kind: 'bar', material: 'chalk', channel: 1, tint, a: [SX - 0.9, lvS(x), 0.55], b: [SX + 0.9, lvS(x), 0.55], thick: 0.015, g: 30 }));
  out.push(...slate([0.4, 2.65, -0.4], ['dx/dt = −A·x + (B − C·x)·exc − (E·x + F)·inh', 'x = B/C:   dx/dt = −A·B/C − (E·B/C + F)·inh ≤ 0', 'x = −F/E:  dx/dt = A·F/E + (B + C·F/E)·exc ≥ 0',
    '−F/E ≤ x ≤ B/C, whatever the inputs', 'C = E = 0:  the Additive Model'],
  { id: 'k2-law', h: 0.15, pad: 0.35, alphas: [1, win(l, 9.8, 10.8), win(l, 14.4, 15.4), win(l, 19, 20), win(l, 23.6, 24.6)] }));
  return out;
}, (l, end) => [
  lab('x', `x = ${f2(xS(l))}`, [SX - 0.75, lvS(xS(l)) + 0.25, 0.6], { tone: 'light', size: 'xs', alpha: end(3) }),
  lab('up', 'B/C = 1', [SX + 1.25, lvS(1), 0.55], { tone: 'gold', size: 'xs', alpha: end(9.8) }),
  lab('rest', 'rest 0', [SX + 1.25, lvS(0), 0.55], { tone: 'dim', size: 'xs', alpha: end(9.8) }),
  lab('lo', '−F/E = −0.40', [SX + 1.35, lvS(-0.4), 0.55], { tone: 'ember', size: 'xs', alpha: end(14.4) }),
  lab('float', 'float: (B − C·x)', [SX + 0.3, lvS(1) + 0.45, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 9.4, 10) }),
  lab('slip', 'printed (E·x + F), once misread (E + F·x)', [0.6, -1.25, 0.2], { tone: 'ember', size: 'xs', alpha: end(28.2) }),
]);

// ---- additive-shunting-3: cistern and wheel ------------------------------------------------------------------------------------
const C0 = 10.0; const CSLOW = 3;
const mtC = (l) => Math.min(GATE_TR.t.at(-1), Math.max(0, (l - C0) / CSLOW));
const yC = (l) => sampleAt(GATE_TR, 'y', mtC(l)); const tC = (l) => sampleAt(GATE_TR, 'T', mtC(l)); const sC = (l) => sampleAt(GATE_TR, 'S', mtC(l));
const CIS = [-2.4, F, 0];
const wheelAngle = (l) => { let a = 0; const h = 0.1; for (let s = 0; s < l; s += h) a += 1.2 * tC(s) * h; return a; };
const a3 = set('k3', (l) => {
  const out = [floor()];
  out.push({ id: 'k3-cis-back', kind: 'slab', material: 'stone', channel: 1, tint: '#6b635a', pos: [CIS[0], F + 0.6, -0.55], size: [1.8, 1.2, 0.1], g: 80 });
  out.push({ id: 'k3-cis-sideL', kind: 'slab', material: 'stone', channel: 1, tint: '#6b635a', pos: [CIS[0] - 0.85, F + 0.6, 0.0], size: [0.1, 1.2, 1.0], g: 50 }, { id: 'k3-cis-sideR', kind: 'slab', material: 'stone', channel: 1, tint: '#6b635a', pos: [CIS[0] + 0.85, F + 0.6, 0.0], size: [0.1, 1.2, 1.0], g: 50 });
  out.push({ kind: 'water', material: 'water', channel: 2, pos: [CIS[0], F + 0.1 + yC(l) * 1.0, 0], radius: 0.75, g: 160 });
  out.push(trail('water', [[CIS[0] + 0.85, F + 0.9, 0], [-0.6, F + 0.9, 0], [-0.4, F + 0.4, 0]], { g: 200, k: 1.0, jitter: 0.06 }));
  out.push({ kind: 'gear', material: 'brass', channel: 2, pos: [0.0, F + 0.95, 0], radius: 0.8, teeth: 12, angle: -wheelAngle(l), g: 180 });
  out.push(...slate([0.4, 2.5, -0.4], ['dy/dt = H·(K − y) − L·f·y', 'H·(K − y) = L·f·y  ⇒  y = H·K/(H + L·f)', 'f·y = H·K·f/(H + L·f)  →  H·K/L', 'STM ms · MTM 0.1 s · LTM s to life'],
    { id: 'k3-law', h: 0.15, pad: 0.35, alphas: [1, win(l, 9.8, 10.8), win(l, 14.4, 15.4), win(l, 28.2, 29.2)] }));
  return out;
}, (l, end) => [
  lab('y', `transmitter y = ${f2(yC(l))}`, [CIS[0], F + 1.55, 0.3], { tone: 'light', size: 'xs', alpha: end(1.2) }),
  lab('s', `signal f = ${f2(sC(l))}`, [0.0, F + 2.15, 0], { tone: 'dim', size: 'xs', alpha: end(9.8) }),
  lab('t', `gated output f·y = ${f2(tC(l))}`, [0.0, F + 2.5, 0], { tone: 'gold', size: 'xs', alpha: end(10) }),
  lab('os', `overshoot ${f2(GATE_STEP.overshoot)} → ${f2(GATE_STEP.habituated)} · undershoot ${f2(GATE_STEP.undershoot)} → ${f2(GATE_STEP.recovered)}`, [2.6, -0.3, 0.2], { tone: 'gold', size: 'xs', alpha: end(19) }),
]);

const SETS = { 'units-stm-1': s1, 'units-stm-2': s2, 'units-stm-3': s3, 'additive-shunting-1': a1, 'additive-shunting-2': a2, 'additive-shunting-3': a3 };
export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}
