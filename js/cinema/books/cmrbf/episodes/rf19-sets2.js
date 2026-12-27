/**
 * Film rf19 (book cmrbf): its last seven scenes as sets for the shared dive kit (refractory, wave, bucket, lif, rates, dials,
 * coda) and the hold "Find the threshold". A trap stands re-set by the computed recovery of h, a patch springs at its computed
 * crossing of 0 mV, a bucket tips at the computed firing rate (model time slowed), and the board plots the same values.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, txt, vPlot, traceCurve, trap, ledge, LEDGE_Y, hand, bucket, TB } from './rf19-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf19-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, sayLow, gold } from './rf19-sets.js';
import * as V from './rf19-values.js';

const S = V.S; const fmt = V.fmt; const TZ = 0.15;

// ================================================ refractory: traps half re-set ==========================================================
const DX = V.REF_DELAYS.map((_, i) => -5.25 + 0.38 * i);
const HREST = S.rest().h;
/** How far each trap is re-set at its delay: h there over h at rest (the sodium doors free again), at most 1. */
export const RESET = V.REF_DELAYS.map((d) => Math.min(1, V.SPIKE.at(d).h / HREST));
const refrSet = set('rr', (l) => {
  const b = beatOf(l, T6); const shown = b >= 3 ? 8 : b === 2 ? 6 : b === 1 ? 3 : 0;
  const hx = -5.35 + 3.0 * go(l, 0.6, 18);
  return [
    floor('rr-floor'), ledge('rr-ledge', -5.5, -2.35, TZ), ...hand('rr-hand', -5.5, -2.35, hx, TZ - 0.3),
    ...DX.flatMap((x, i) => trap(`rr-t${i}`, x, TZ, 1 - RESET[i] * go(l, 0.8 + 0.4 * i, 1.2), { y: LEDGE_Y, scale: 0.9 })),
    ...DX.map((x, i) => txt(`rr-d${i}`, `${V.REF_DELAYS[i]}`, [x - 0.06, TOP + 0.12, 0.55], { h: 0.14, ink: 'chalk', align: 'left' })),
    ...plotBoard('rr'), baseLine('rr-base'), curve('rr-rest', [[0, (1.4 * V.TRAPS.thrV) / 300], [1, (1.4 * V.TRAPS.thrV) / 300]], { straight: true, material: 'brass', thick: 0.006 }),
    bars('rr-thr', V.REFR.thrV.map((x, i) => (i < shown ? (x === null ? 1.5 : (1.4 * Math.min(300, x)) / 300) : 0)), { thick: 0.05, g: 100, material: 'thread', tint: '#e0b04a' }),
    sayLow('rr-r0', b >= 4 ? `5 ms: h ${V.SPIKE.h5}, n ${V.SPIKE.n5}` : b >= 1 ? 'numbers: ms after the first pulse' : 'a slow hand re-sets the traps', 0),
    sayLow('rr-r1', b >= 5 ? 'the bar falls as h recovers' : 'the more re-set, the gentler the push', 1),
    ...slate('rr-pf', l, T6, [[0, 'pulse 20 for 1 ms; then pulse 2'], [1, '2, 3, 4 ms: none up to 400'], [2, `5: about ${V.REFR.five};  6: ${V.REFR.six}`], [2, `8: ${V.REFR.eight}`], [3, `10: ${V.REFR.ten};  15: ${V.REFR.fifteen}`], [4, `h ${V.SPIKE.h5} (${V.REST.h3}),  n ${V.SPIKE.n5} (${V.REST.n3})`], [5, 'h back over τh ≈ 8.5 ms']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'gold bars: the second pulse needed; full height: none', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
]);

// ================================================ wave: a row of patches ==================================================================
const NP = V.WAVE.shown; const WX = range(NP).map((i) => -5.3 + 0.31 * i);
const waveSet = set('wv', (l) => {
  const b = beatOf(l, T5); const live = b >= 2; const t0 = T5[2] + 0.3; const tm = live ? (((l - t0) % 5.5) + 5.5) % 5.5 * 1.4 : 0;
  const s = range(NP).map((i) => (live ? clamp01((tm - V.WAVE.cross[i]) / 0.2) : b === 1 ? 0.12 * clamp01((V.WAVE.passive[i] + 65) / 18) : 0));
  return [
    floor('wv-floor'), ledge('wv-ledge', -5.5, -2.35, TZ), ...WX.flatMap((x, i) => trap(`wv-t${i}`, x, TZ, s[i], { y: LEDGE_Y, scale: 0.78 })),
    ...plotBoard('wv'), baseLine('wv-base'), curve('wv-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, thick: 0.005 }),
    ...(b >= 1 ? [curve('wv-pas', range(NP).map((i) => [(i + 0.5) / NP, vPlot(V.WAVE.passive[i])]), { material: 'chalk', thick: 0.009 })] : []),
    ...(b >= 2 ? [curve('wv-act', range(NP).map((i) => [(i + 0.5) / NP, vPlot(V.WAVE.peaks[i])]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), gold('wv-pts', range(NP).map((i) => bP((i + 0.5) / NP, vPlot(V.WAVE.peaks[i]), 1, 0.05)))] : []),
    sayLow('wv-r0', live ? `t ${fmt(tm, 2)} ms after the pulse` : 'a row of patches: traps on one ledge', 0),
    sayLow('wv-r1', b >= 3 ? `one patch every ${V.WAVE.gap} ms` : 'board: each patch\'s highest voltage', 1),
    ...slate('wv-pf', l, T5, [[0, 'passive: V(x) ∝ e^(−x/λ)'], [1, `frozen: ${V.WAVE.p2}, … ${V.WAVE.p6} mV`], [2, `live, 1 to 10: ${V.WAVE.lo} … ${V.WAVE.hi} mV`], [3, `crossings ${fmt(V.WAVE.cross[0], 2)} … ${fmt(V.WAVE.cross[NP - 1], 2)} ms`], [4, 'behind: h low, n high']], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', 'chalk: gates frozen at rest;  gold: gates live', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.0, 10.3) }),
]);

// ================================================ the bucket's motion ==========================================================================
/** Tilt, fill and tip count of a bucket tipping at `hz` for model time tm (ms); between tips the up bucket fills. */
export function tipping(hz, tm, idle = 0.6) {
  if (!(hz > 0)) return { tilt: -1, fill: idle, tips: 0 };
  const n = (hz * tm) / 1000; const tips = Math.floor(n); const fr = n - tips; const side = tips % 2 ? 1 : -1;
  const sw = tips === 0 ? 1 : clamp01(fr / 0.18);
  return { tilt: -side + 2 * side * sw, fill: clamp01((fr - 0.18) / 0.82), tips };
}
const BK = 20; // model ms per second of film in the bucket scenes
const BIG = Object.freeze({ scale: 1.35, py: TOP + 1.0 });
const sayHi = (id, s, k) => sayLow(id, s, k, { y: TOP + 2.4 });
const bucketI = (l) => { const b = beatOf(l, T6); if (b === 0) return 6; if (b === 1) return [6.5, 10, 20, 40][Math.min(3, Math.floor((l - T6[1]) / 0.85))]; if (b === 4) return V.BISTABLE_I; return b === 5 ? 10 : 6.5; };
const XI = (I) => I / 80; const YR = (r) => (1.4 * r) / 110;
const hzOf = (I) => (I === V.BISTABLE_I ? V.TABLE.bistable.rate : V.TABLE.rates[V.RATE_CURRENTS.indexOf(I)]);
const bucketSet = set('bk', (l) => {
  const b = beatOf(l, T6); const I = bucketI(l); const hz = hzOf(I);
  const st = tipping(hz, (l % 30) * BK); const shown = b >= 1 ? V.RATE_CURRENTS.length : 3;
  return [
    floor('bk-floor'), ...bucket('bk-b', TB.X, st.tilt, hz > 0 ? st.fill : 0.5, Math.min(1, I / 40), l, BIG),
    ...plotBoard('bk'), baseLine('bk-base'),
    curve('bk-hh', V.RATE_CURRENTS.slice(0, -1).map((c, i) => [XI(c), YR(V.TABLE.rates[i])]), { material: 'chalk', thick: 0.008, straight: true }),
    gold('bk-pts', V.RATE_CURRENTS.slice(0, shown).map((c, i) => bP(XI(c), YR(V.TABLE.rates[i]), 1, 0.05))),
    ...(b >= 2 ? [curve('bk-rheo', [[XI(V.RATES.rheoV), 0], [XI(V.RATES.rheoV), 1.5]], { straight: true, material: 'brass', thick: 0.006 })] : []),
    ...(b >= 4 ? [gold('bk-two', [bP(XI(V.BISTABLE_I), YR(V.TABLE.bistable.rate), 1, 0.06), bP(XI(V.BISTABLE_I), 0, 1, 0.06)], { r: 0.05 })] : []),
    ...(b >= 5 ? [curve('bk-hopf', [[XI(V.RATES.hopfV), 0], [XI(V.RATES.hopfV), 1.5]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.006 })] : []),
    sayHi('bk-r0', b === 4 ? `${V.BISTABLE_I}: from rest ${V.RATES.bi.hz} Hz` : `${fmt(I, 1)} μA/cm²: ${fmt(hz, 1)} Hz`, 0),
    sayHi('bk-r1', b === 4 ? 'near its steady state: rests' : b === 5 ? 'rest unstable: only trains' : 'tips: spikes, fifty times slower', 1),
    ...slate('bk-pf', l, T6, [[0, 'rate = (n − 1)/(last − first time)'], [1, `6.5: ${V.RATES.at(6.5)};  7: ${V.RATES.at(7)};  10: ${V.RATES.at(10)}`], [1, `15: ${V.RATES.at(15)};  20: ${V.RATES.at(20)};  40: ${V.RATES.at(40)}`], [2, `rheobase ${V.RATES.rheo} μA/cm²`], [3, 'a train while rest is still stable'], [4, `${V.BISTABLE_I}: ${V.RATES.bi.hz} Hz from rest; rests near ${V.RATES.bi.steady}`], [5, `rest unstable from ${V.RATES.hopf} (Jacobian)`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curve', 'gold: crossings of 0 mV a second, from rest, 0 to 80 μA/cm²', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('two', `${V.BISTABLE_I} μA/cm²: two outcomes, by where it starts`, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
  lab('hopf', `gold line: ${V.RATES.hopf}, where rest turns unstable`, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 20.4, 20.7) }),
]);

// ================================================ block: swings that die =========================================================
const SWI = V.SWING_CURRENTS; const XS = (I) => (I - 50) / 120;
const blockI = (l) => { const b = beatOf(l, T4); if (b === 2) return l < T4[2] + 1.6 ? 155 : 160; return b === 3 ? 160 : 80; };
const blockSet = set('bl', (l) => {
  const b = beatOf(l, T4); const I = blockI(l); const k = SWI.indexOf(I); const [lo, hi] = V.TABLE.swings[k];
  const rock = -1 + 0.35 * Math.min(1, (hi - lo) / 60) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.9 * l));
  return [
    floor('bl-floor'), ...bucket('bl-b', TB.X, rock, 0.45, Math.min(1, I / 40), l, BIG),
    ...plotBoard('bl'), baseLine('bl-base'), curve('bl-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, material: 'brass', thick: 0.006 }),
    curve('bl-sw', SWI.map((c, i) => [[XS(c), vPlot(V.TABLE.swings[i][0])], [XS(c), vPlot(V.TABLE.swings[i][1]) + 0.01]]), { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.014 }),
    gold('bl-now', [bP(XS(I), vPlot(lo), 1, 0.05), bP(XS(I), vPlot(hi), 1, 0.05)]),
    sayHi('bl-r0', hi - lo < 0.05 ? `${I}: V still at ${fmt(lo, 1)} mV` : `${I}: V ${fmt(lo, 1)} to ${fmt(hi, 1)} mV`, 0),
    sayHi('bl-r1', b >= 2 ? 'the swing has died: block' : 'below the 0 mV line: no count', 1),
    ...slate('bl-pf', l, T4, [[0, `80: ${V.RATES.swing[80].lo} … ${V.RATES.swing[80].hi} mV`], [0, `h ${V.RATES.swing[80].hlo} … ${V.RATES.swing[80].hhi}`], [1, `60: up to +${V.RATES.swing[60].hi};  70: ${V.RATES.swing[70].hi}`], [1, `100: ${V.RATES.swing[100].hi};  140: ${V.RATES.swing[140].hi}`], [2, `155: ${V.RATES.swing[155].lo} … ${V.RATES.swing[155].hi}`], [2, `160: ${V.RATES.swing[160].lo} mV, still`], [3, 'two variables: the dive']], { h: 0.15 }),
  ];
}, (l) => [
  lab('swings', 'gold: the late swing at 60 … 160 μA/cm²; brass: 0 mV', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 10.0, 10.3) }),
]);

// ================================================ lif: the bucket as a rule ======================================================================
const LK = 10; // model ms per film second
/** The LIF state at model time tm for drive RI: the up bucket's fill V/θ, the tilt, the tips (dead time d held upright). */
export function lifState(RI, tm, { tau = 10, theta = 15, d = 2 } = {}) {
  const hz = S.lifRate(RI, { tau, theta, tref: d }); if (!(hz > 0)) return { fill: RI / theta * (1 - Math.exp(-tm / tau)), tips: 0, tilt: -1 };
  const T = 1000 / hz; const tips = Math.floor(tm / T); const u = tm - tips * T; const side = tips % 2 ? 1 : -1;
  const fill = u < d ? 0 : (RI / theta) * (1 - Math.exp(-(u - d) / tau));
  return { fill: clamp01(fill), tips, tilt: tips === 0 ? -1 : (u < d ? -side + 2 * side * clamp01(u / d) : side) };
}
const lifRI = (l) => { const b = beatOf(l, T6); return b === 3 ? (l < T6[3] + 1.6 ? 16 : 20) : b >= 4 ? 150 : 20; };
const lifSet = set('lf', (l) => {
  const b = beatOf(l, T6); const RI = lifRI(l); const st = lifState(RI, (l % 20) * (RI > 100 ? 2 : LK));
  const XR = (r) => r / 150; const Y5 = (r) => (1.4 * r) / 500;
  return [
    floor('lf-floor'), ...bucket('lf-b', TB.X, st.tilt, st.fill, Math.min(1, RI / 40), l, BIG),
    ...plotBoard('lf'), baseLine('lf-base'), curve('lf-ceil', [[0, 1.4], [1, 1.4]], { straight: true, material: 'brass', thick: 0.006 }),
    curve('lf-c', range(61).map((i) => { const r = 150 * (i / 60); return [XR(r), Y5(S.lifRate(r))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [gold('lf-pts', [16, 20, ...(b >= 4 ? [150] : [])].map((r) => bP(XR(r), Y5(S.lifRate(r)), 1, 0.05)))] : []),
    sayHi('lf-r0', `RI ${RI} mV: ${fmt(S.lifRate(RI), 1)} Hz`, 0),
    sayHi('lf-r1', 'fill V/θ; pause: the dead time', 1),
    ...slate('lf-pf', l, T6, [[0, 'τ dV/dt = −V + RI'], [1, 'V(t) = RI (1 − e^(−t/τ))'], [1, 'V = θ:  t = τ ln(RI/(RI − θ))'], [2, 'T = d + τ ln(RI/(RI − θ))'], [3, `20: 2 + 10 ln 4 = ${V.LIF.interval20} ms`], [4, `150: ${V.LIF.hz[6]} Hz;  ceiling ${V.LIF.ceiling}`], [5, 'RI ≤ θ: no spike at all']], { h: 0.15 }),
  ];
}, (l) => [
  lab('curve', 'gold: the rate for RI 0 to 150 mV; brass: 1/d', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ rates: many buckets ==============================================================================
const POPC = range(31).map((i) => { const r = 10 + 15 * (i / 30); return [r, V.R.lifPopulation(r, { n: 400 })]; });
const THETAS = [11, 13, 15, 17, 19]; const BX = [-5.1, -4.5, -3.9, -3.3, -2.7];
const ratesSet = set('rt', (l) => {
  const b = beatOf(l, T5); const XP = (r) => (r - 10) / 15; const YP = (r) => (1.4 * r) / 100;
  return [
    floor('rt-floor'), ...BX.flatMap((x, i) => { const st = lifState(16, (l % 20) * LK, { theta: THETAS[i] }); return bucket(`rt-b${i}`, x, st.tilt, st.fill, 0.4, l, { scale: 0.55, py: TOP + 0.45, z: TZ }); }),
    ...BX.map((x, i) => txt(`rt-th${i}`, `${THETAS[i]}`, [x - 0.08, TOP + 0.12, 0.55], { h: 0.14, ink: 'chalk', align: 'left' })),
    ...plotBoard('rt'), baseLine('rt-base'),
    curve('rt-one', range(61).map((i) => { const r = 10 + 15 * (i / 60); return [XP(r), YP(S.lifRate(r))]; }), { material: 'chalk', thick: 0.009 }),
    ...(b >= 1 ? [curve('rt-pop', POPC.map(([r, hz]) => [XP(r), YP(hz)]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      gold('rt-pts', [1, 2, 4, 6].map((k) => bP(XP(V.POP_RI[k]), YP(V.POP.hzV[k]), 1, 0.05)))] : []),
    sayLow('rt-r0', 'RI 16 for all; θ from 11 to 19', 0),
    sayLow('rt-r1', b >= 2 ? 'chalk: one cell; gold: the crowd' : 'two buckets never tip', 1),
    ...slate('rt-pf', l, T5, [[0, 'rate: spikes / (cells × time)'], [1, 'mean of rate(RI; θ), θ in 10 … 20'], [1, `12, 14: ${V.POP.hz[1]}, ${V.POP.hz[2]} Hz`], [1, `16, 20: ${V.POP.hz[4]}, ${V.POP.hz[6]} Hz`], [2, `one cell: ${V.POP.one[4]}, ${V.POP.one[6]}`], [3, 'a smooth f(x) from sharp corners'], [4, 'timing: synchrony, coincidence']], { h: 0.15 }),
  ];
}, (l) => [
  lab('nums', 'numbers: each bucket\'s threshold θ in mV', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);

// ================================================ dials: the hold ==================================================================================
export const START = Object.freeze({ amp: 4, dur: 1, amp2: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'amp', label: 'first pulse', min: 0, max: 12, step: 0.1, unit: 'μA/cm²' }),
  Object.freeze({ id: 'dur', label: 'its length', min: 0.5, max: 3, step: 0.5, unit: 'ms' }),
  Object.freeze({ id: 'amp2', label: 'second pulse, 10 ms later', min: 0, max: 150, step: 2.5, unit: 'μA/cm²' }),
]);
const snap = (v, lo, hi, st) => Math.min(hi, Math.max(lo, Math.round(v / st) * st));
const readS = (s) => ({ amp: snap(s.amp ?? START.amp, 0, 12, 0.1), dur: snap(s.dur ?? START.dur, 0.5, 3, 0.5), amp2: snap(s.amp2 ?? START.amp2, 0, 150, 2.5) });
const P1 = 5; const DELAY = V.HOLDV.delay; const HT = 40;
const runOf = (r, both) => S.simulate({ pulses: [{ at: P1, dur: r.dur, amp: r.amp }, ...(both && r.amp2 > 0 ? [{ at: P1 + DELAY, dur: 1, amp: r.amp2 }] : [])] }, { dt: 0.01, T: HT });
export const readings = (state) => {
  const r = readS(state); const one = S.spikes(runOf(r, false)).length; const two = S.spikes(runOf(r, true)).length;
  return { ...r, one, two };
};
/** The least second pulse 10 ms after this first one that fires again (bisection, cached), or null. */
const needed = (amp) => S.refractory([DELAY], { first: amp, duration: 1, at: P1, T: HT, max: 150 })[0].threshold;
const lateFails = (amp) => S.refractory([V.HOLDV.late], { first: amp, duration: 1, at: P1, T: HT, max: 400 })[0].threshold === null;
/** Won with one spike from a 1 ms pulse within 5 percent above threshold, and a second spike from the pulse 10 ms later. */
export function judge(state) {
  const m = readings(state);
  if (m.dur !== 1) return { won: false, say: `Set the length to 1 ms (now ${fmt(m.dur, 1)} ms).` };
  if (m.amp < V.TRAPS.thrV) return { won: false, say: `${fmt(m.amp, 1)} μA/cm² gives no spike: raise it a little.` };
  if (m.amp > 1.05 * V.TRAPS.thrV) return { won: false, say: `It fires, but ${fmt(m.amp, 1)} is more than 5% above the least. Lower it.` };
  if (m.two < 2) return { won: false, say: `One spike at ${fmt(m.amp, 1)}. Now raise the second pulse until it fires again.` };
  const need = needed(m.amp);
  return { won: true, say: `Two spikes: 10 ms on, a second pulse needs ${need === null ? 'more than 150' : fmt(need, 1)} μA/cm². At ${V.HOLDV.late} ms none up to 400 would${lateFails(m.amp) ? '' : ' not'}.` };
}
export const readout = (state) => { const m = readings(state); return `first ${fmt(m.amp, 1)} μA/cm² for ${fmt(m.dur, 1)} ms: ${m.one} spike${m.one === 1 ? '' : 's'}; with the second at ${fmt(m.amp2, 1)}: ${m.two}.`; };
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const tr = runOf(m, true); const sp = S.spikes(tr);
  const s1 = sp.length >= 1 ? 1 : 0; const s2 = sp.length >= 2 ? 1 : 0; void prev; void mix; void time;
  return [
    floor('dl-floor'), ledge('dl-ledge', -5.5, -2.35, TZ),
    ...trap('dl-t1', -4.6, TZ, s1, { scale: 2.4, y: LEDGE_Y, rod: 0.08 + 0.02 * m.amp }), ...trap('dl-t2', -3.2, TZ, s2, { scale: 2.4, y: LEDGE_Y, rod: 0.06 + 0.002 * m.amp2 }),
    ...plotBoard('dl'), baseLine('dl-base'), curve('dl-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, thick: 0.005 }),
    traceCurve('dl-tr', tr, 0, HT, HT, { n: 120 }),
    sayLow('dl-r0', `${sp.length} spike${sp.length === 1 ? '' : 's'}`, 0),
  ].filter(Boolean);
}
const dialsSet = set('dl', (l) => holdLayout(START, null, 1, l));

// ================================================ coda =================================================================================================
const codaSet = set('cd', (l) => { const st = tipping(55.06, (l % 30) * BK); return [floor('cd-floor'), ...bucket('cd-b', TB.X, st.tilt, st.fill, 0.3, l, BIG), sayHi('cd-r0', 'a trap re-sets; a bucket tips', 0)]; });

export const SETS2 = { refractory: refrSet, wave: waveSet, bucket: bucketSet, block: blockSet, lif: lifSet, rates: ratesSet, dials: dialsSet, coda: codaSet };
void T4;
