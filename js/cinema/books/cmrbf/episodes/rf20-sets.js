/**
 * Film rf20 (book cmrbf): its first six scenes as sets for the shared dive kit (pods, quanta, average, wheel, step, closed). A seed
 * falls exactly where our fixed draw says a pod releases, the board's tally counts those seeds, a pod is ready while its index is
 * below the computed store, the cistern stands at the computed y, the sluice lifts with S, the wheel turns by the integral of S y,
 * and the board plots the same values. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, podBranch, PD, gateWheel, ONE, LIFT } from './rf20-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf20-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, gold } from './rf19-sets.js';
import * as V from './rf20-values.js';

const fmt = V.fmt; const P = V.P;
export { say, gold };

// ---- gusts: one every GP seconds from G0; a seed takes FALL s to land ---------------------------------------------------------------
export const G0 = 0.6; export const GP = 1.7; const FALL = 0.55;
/** The gust at film moment l (−1 before the first) and how far into it. */
export const gustAt = (l) => { const u = (l - G0) / GP; const g = Math.floor(u); return { g: Math.min(g, V.GUSTS.length - 1), into: (u - g) * GP }; };
/** The pods' state at moment l: which split this gust, where its seeds are, which doors stand open. */
export function podsAt(l) {
  const { g, into } = gustAt(l);
  if (g < 0) return { dropped: Array(PD.N).fill(false), fall: Array(PD.N).fill(null), open: Array(PD.N).fill(0), done: 0 };
  const now = V.GUSTS[g]; const u = into / FALL;
  return {
    dropped: now.slice(), fall: now.map((d) => (d && u < 1 ? u : null)), open: now.map((d) => (d ? clamp01((u - 1) / 0.3) * clamp01((GP - 0.15 - into) / 0.25) : 0)),
    done: g + (u >= 1 ? 1 : 0),
  };
}
const shareBars = (id, shares, o = {}) => bars(id, shares.map((s) => 3.2 * s), { thick: o.thick ?? 0.07, g: 110, material: o.material ?? 'brass', tint: o.tint, ...o });

// ================================================ pods: spike to conductance ================================================================
const podsSet = set('pd', (l) => {
  const b = beatOf(l, T6); const s = podsAt(l);
  return [
    floor('pd-floor'), ...podBranch('pd-br', s.dropped, s.fall, s.open),
    ...plotBoard('pd'), baseLine('pd-base'), shareBars('pd-bin', V.RELEASE.raw.shares),
    say('pd-r0', b >= 4 ? 'an open door: a channel' : 'a gust: one spike arriving', 0),
    say('pd-r1', `gust ${Math.max(0, gustAt(l).g + 1)}: ${s.dropped.filter(Boolean).length} seeds`, 1),
    ...slate('pd-pf', l, T6, [[0, '1  spike depolarises the terminal'], [1, '2  Ca²⁺ channels open'], [1, '   E_Ca ≈ +132 mV: Ca²⁺ rushes in'], [2, '3  vesicles fuse, empty their packets'], [2, '4  transmitter crosses ~20 nm'], [3, '5  binds receptors: channels open'], [4, '6  I = g (V − E):  E ≈ 0 or −75 mV'], [4, 'fast: < 1 ms;  refill: seconds']].map(([k, s2]) => [k, s2.replace('E_Ca', 'E(Ca)')]), { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'brass: the binomial shares of 0 to 10 seeds', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 17.8, 18.4, 20.4, 20.7) }),
]);

// ================================================ quanta: the binomial and its limits ==========================================================
const UNEVEN = V.F.releaseSites([0.1, 0.1, 0.1, 0.1, 0.1, 0.5, 0.5, 0.5, 0.5, 0.5]);
const quantaSet = set('qn', (l) => {
  const b = beatOf(l, T6); const lg = l + 21; const s = podsAt(lg); const n = s.done;
  return [
    floor('qn-floor'), ...podBranch('qn-br', s.dropped, s.fall, s.open),
    ...plotBoard('qn'), baseLine('qn-base'),
    ...(b >= 5 ? [shareBars('qn-une', UNEVEN.shares, { thick: 0.05 }), shareBars('qn-even', V.RELEASE.raw.shares, { thick: 0.02, material: 'chalk' })]
      : [shareBars('qn-bin', V.RELEASE.raw.shares, { thick: 0.04 }), ...(n > 0 ? [bars('qn-tally', V.tally(n).map((x) => 3.2 * x), { thick: 0.09, g: 110, material: 'thread', tint: '#e0b04a', base: PB.base - 0.002 })] : [])]),
    say('qn-r0', `after ${n} gusts: mean ${n ? fmt(V.COUNTS.slice(0, n).reduce((a, c) => a + c, 0) / n, 2) : '–'} seeds`, 0),
    say('qn-r1', b >= 5 ? 'pods differ: same mean, less spread' : `predicted mean ${V.RELEASE.mean}`, 1),
    ...slate('qn-pf', l, T6, [[0, 'one vesicle = one quantum'], [1, 'n = 10 sites,  p = 0.3 each'], [2, 'P(k) = C(10, k) 0.3ᵏ 0.7¹⁰⁻ᵏ'], [2, `mean ${V.RELEASE.mean},  variance ${V.RELEASE.variance}`], [3, `P(0) ${V.RELEASE.p0},  P(3) ${V.RELEASE.p3}`], [4, `m = −ln P(0) = −ln 0.1 = ${V.RELEASE.failures}`], [5, `uneven: variance ${V.RELEASE.uneven.variance}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('tally', 'gold: our gusts; brass: the binomial', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 16.8, 17.1) }),
  lab('uneven', 'brass: uneven pods; chalk: ten at 0.3', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 18.0, 18.6, 20.4, 20.7) }),
]);

// ================================================ average: many synapses and the mean law =========================================================
const PS = V.PULSED[0]; const RATE = PS.r; const TS = 10; // film seconds per model time unit
/** The store just now under spikes at rate r using share f: the periodic saw, exact between spikes. */
export const sawAt = (tm, ps = PS) => { const per = 1 / ps.r; const s = ((tm % per) + per) % per; return P.B + (ps.after - P.B) * Math.exp(-P.A * s); };
const averageSet = set('av', (l) => {
  const b = beatOf(l, T5); const tm = Math.max(0, l - T5[2] - 0.3) / TS; const y = b >= 2 ? sawAt(tm) : 1;
  const ready = range(PD.N).map((i) => clamp01(y * PD.N - i));
  const spike = b >= 2 && ((tm * RATE) % 1) < 0.25;
  const XT = (t) => t / 0.4; const YY = (v) => Math.max(0, (v - 0.17) * 13); // 0.17 … 0.28 of B fills the board's height
  return [
    floor('av-floor'), ...podBranch('av-br', ready.map(() => false), Array(PD.N).fill(spike ? 0.1 : null).map((x, i) => (x !== null && ready[i] > 0.5 && i === Math.floor(y * PD.N - 0.01) ? x : null)), Array(PD.N).fill(0), { ready }),
    ...plotBoard('av'), baseLine('av-base'),
    ...(b <= 1 ? [bars('av-cv', V.CVS.map((c) => 2.6 * c), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [curve('av-saw', range(161).map((i) => { const t = (0.4 * i) / 160; return [XT(t), YY(sawAt(t))]; }), { material: 'chalk', thick: 0.008 }),
        curve('av-mean', [[0, YY(PS.average)], [1, YY(PS.average)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.01 }),
        ...(b >= 4 ? [curve('av-smooth', [[0, YY(PS.smooth)], [1, YY(PS.smooth)]], { straight: true, material: 'brass', thick: 0.008 })] : []),
        gold('av-now', [bP(XT(tm % 0.4), YY(y), 1, 0.05)], { r: 0.04 })]),
    say('av-r0', b >= 2 ? `ready pods: the store y = ${fmt(y, 3)}` : 'N branches, one sum', 0),
    say('av-r1', b >= 2 ? `share ${PS.f} at each of ${RATE} spikes a unit` : 'the spread shrinks like 1/√N', 1),
    ...slate('av-pf', l, T5, [[0, 'mean ∝ N,  spread ∝ √N'], [1, 'CV = 0.4830 / √N'], [2, 'spike: y → (1 − f) y'], [2, 'between: y refills at rate A'], [3, `mean y: ${V.AVERAGE.avg1},  then ${V.AVERAGE.avg2}`], [4, 'use per unit time: f r y = S y'], [4, `y* = AB/(A + S) = ${V.AVERAGE.smooth4}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('cv', 'gold: spread/mean, 1 to 1000 synapses', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('saw', 'chalk: the store, 0.17 to 0.28; gold: its mean', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
  lab('smooth', 'brass: the smooth law\'s 0.25', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 15.2, 15.8, 17.0, 17.3) }),
]);

// ================================================ wheel: the law and its steady state ==============================================================
const SX = (S) => S / 10; const YT = (v) => 1.35 * v;
const wheelS = (l) => { const b = beatOf(l, T6); if (b <= 2) return 1; if (b === 3 || b === 4) return [0, 0.5, 1, 3][Math.min(3, Math.floor((l - T6[3]) / 1.7) % 4)]; return l < T6[5] + 1.6 ? 3 : 6; };
const wheelSet = set('wl', (l) => {
  const b = beatOf(l, T6); const S = wheelS(l); const g = V.Gt.steady(S, P);
  return [
    floor('wl-floor'), ...gateWheel('wl', g.y, Math.min(S, 4), 2.2 * g.T * l, l),
    ...plotBoard('wl'), baseLine('wl-base'),
    curve('wl-y', range(81).map((i) => { const s = (10 * i) / 80; return [SX(s), YT(V.Gt.steady(s, P).y)]; }), { material: 'chalk', thick: 0.009 }),
    ...(b >= 2 ? [curve('wl-T', range(81).map((i) => { const s = (10 * i) / 80; return [SX(s), YT(V.Gt.steady(s, P).T)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      curve('wl-AB', [[0, YT(1)], [1, YT(1)]], { straight: true, material: 'brass', thick: 0.005 })] : []),
    gold('wl-now', [bP(SX(S), YT(g.y), 1, 0.05), ...(b >= 2 ? [bP(SX(S), YT(g.T), 1, 0.05)] : [])], { r: 0.045 }),
    say('wl-r0', `S = ${fmt(S, 1)}:  y* = ${fmt(g.y, 4)},  T* = ${fmt(g.T, 4)}`, 0),
    say('wl-r1', b >= 1 ? 'water y,  plate S,  wheel S y' : 'the spring refills; the sluice spends', 1),
    ...slate('wl-pf', l, T6, [[0, 'refill A(B − y);  use S y'], [1, 'dy/dt = A(B − y) − S y'], [2, '0 = AB − Ay − Sy'], [2, 'y* = AB/(A + S),  T = S y'], [3, `y*: ${V.WHEEL.y.slice(0, 3).join(', ')} …`], [3, `… ${V.WHEEL.y.slice(3).join(', ')}`], [4, 'T* = ABS/(A + S) < AB'], [5, `S 3 → 6:  ${V.WHEEL.T[3]} → ${V.WHEEL.T6}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', 'S 0 to 10: chalk y*, gold T*, brass AB', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.9, 14.2) }),
  lab('off', 'S = 99 lies off the board: T* = 0.99', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 16.8, 17.1) }),
]);

// ================================================ step: overshoot, habituation, undershoot ================================================================
const R1 = V.STEP_RUN; const R01 = V.STEP_RUN01;
/** Model time of the step run at film moment l: up-step 0.8 s into the first caption, down-step 0.8 s into the third. */
export function stepTime(l) {
  const u = T6[0] + 0.8; const d = T6[2] + 0.8;
  if (l < u) return 2 - (u - l) * 0.5;
  if (l < d) return 2 + ((l - u) * 4) / (d - u);
  return Math.min(10, 6 + (l - d) * 0.75);
}
const cum = (tr) => { const c = new Float64Array(tr.T.length); for (let k = 1; k < c.length; k += 1) c[k] = c[k - 1] + tr.T[k] * tr.dt; return c; };
const C1 = cum(R1); const C01 = cum(R01);
const XS = (t) => t / 10;
const trace = (id, tr, tEnd, key, o) => { const n = Math.max(2, Math.round((tEnd / (tr.t.at(-1))) * 120)); return curve(id, range(n + 1).map((i) => { const t = (tEnd * i) / n; return [t / tr.t.at(-1), (o.sy ?? 0.9) * V.Gt.sampleAt(tr, key, t)]; }), o); };
const stepSet = set('sp', (l) => {
  const b = beatOf(l, T6); const slow = b >= 4; const tr = slow ? R01 : R1; const tm = slow ? Math.min(100, (l - T6[4] - 0.2) * 22) : stepTime(l);
  const t = Math.max(0, tm); const k = Math.min(tr.T.length - 1, Math.round(t / tr.dt)); const y = tr.y[k]; const S = tr.S[k]; const T = tr.T[k];
  const sy = slow ? 4.5 : 0.9;
  return [
    floor('sp-floor'), ...gateWheel('sp', y, S, 2.2 * (slow ? C01[k] * 3 : C1[k]), l),
    ...plotBoard('sp'), baseLine('sp-base'),
    trace('sp-S', tr, tr.t.at(-1), 'S', { material: 'chalk', thick: 0.006, sy: slow ? 0.3 : 0.3 }),
    trace('sp-T', tr, Math.max(0.05, t), 'T', { material: 'thread', tint: '#e0b04a', thick: 0.012, sy }),
    gold('sp-now', [bP(t / tr.t.at(-1), sy * T, 1, 0.05)], { r: 0.045 }),
    say('sp-r0', `S ${fmt(S, 0)}:  y ${fmt(y, 3)},  T = S y = ${fmt(T, 3)}`, 0),
    say('sp-r1', slow ? 'A = 0.1: ten times slower' : b >= 3 ? `rate A + S: ${fmt(1 + S, 0)}` : 'the plate jumps; the water lags', 1),
    ...slate('sp-pf', l, T6, [[0, `before ${V.STEP.v[0]};  just after: 3 × 0.5`], [0, `= ${V.STEP.v[1]}  (overshoot)`], [1, `settles: 3 × 0.25 = ${V.STEP.v[2]}`], [2, `down: 1 × 0.25 = ${V.STEP.v[3]};  then ${V.STEP.v[4]}`], [3, 'dy/dt = −(A + S)(y − y*)'], [4, `A 0.1: ${V.STEP.slow.slice(0, 3).join(', ')} …`], [5, `rates ${V.STEP.up01} and ${V.STEP.down01}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('traces', 'chalk: signal S; gold: output T', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 13.6, 13.9) }),
  lab('slow', 'gold: A = 0.1, 100 units, 5× taller', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 15.0, 15.6, 20.4, 20.7) }),
]);

// ================================================ closed: the exact solution, RK4 and recovery ================================================================
const RK = V.Gt.trajectory([[0, 3]], { A: 1, B: 1, dt: 0.01, T: 2, y0: 0.5 });
const closedSet = set('cl', (l) => {
  const b = beatOf(l, T5); const rec = b >= 3; const tm = rec ? Math.min(4, (l - T5[3] - 0.3) * 0.9) : Math.min(2, Math.max(0, (l - 0.6) * 0.22));
  const t = Math.max(0, tm); const y = rec ? 1 - 0.75 * Math.exp(-P.A * t) : V.Gt.yAt(t, 3, 0.5, P); const S = rec ? 0 : 3;
  const XT = (s) => s / (rec ? 4 : 2); const YY = (v) => 1.35 * v;
  return [
    floor('cl-floor'), ...gateWheel('cl', y, S, 2.2 * (rec ? 0 : 0.75 * l), l),
    ...plotBoard('cl'), baseLine('cl-base'),
    ...(rec ? [curve('cl-rec', range(81).map((i) => { const s = (4 * i) / 80; return [XT(s), YY(1 - 0.75 * Math.exp(-s))]; }), { material: 'chalk', thick: 0.009 }),
      curve('cl-90', [[0, YY(0.9)], [1, YY(0.9)]], { straight: true, material: 'brass', thick: 0.006 }), gold('cl-r', [bP(XT(Number(V.CLOSED.rec)), YY(0.9), 1, 0.05)])]
      : [curve('cl-ex', range(81).map((i) => { const s = (2 * i) / 80; return [XT(s), YY(V.Gt.yAt(s, 3, 0.5, P))]; }), { material: 'chalk', thick: 0.009 }),
        ...(b >= 2 ? [gold('cl-rk', range(9).map((i) => bP(XT(0.25 * i), YY(RK.y[25 * i]), 1, 0.05)), { r: 0.04 })] : [])]),
    gold('cl-now', [bP(XT(t), YY(y), 1, 0.05)], { r: 0.05 }),
    say('cl-r0', `t ${fmt(t, 2)}:  y = ${fmt(y, 4)}`, 0),
    say('cl-r1', rec ? 'sluice shut: only the spring' : 'S = 3: rate A + S = 4', 1),
    ...slate('cl-pf', l, T5, [[0, 'dy/dt = −(A + S)(y − y*)'], [0, 'y = y* + (y₀ − y*) e^(−(A+S)t)'], [1, `${V.CLOSED.y.join(', ')}`], [2, `RK4 ${V.CLOSED.rk4};  exact ${V.CLOSED.exact}`], [2, `difference ${V.CLOSED.diff}`], [3, 'off: y = 1 − 0.75 e^(−t) = 0.9'], [3, `t = ln 7.5 = ${V.CLOSED.rec}`], [4, `A 0.1: ${V.CLOSED.rec01} time units`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', 'chalk: the formula; gold: RK4', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('rec', 'chalk: refilling; brass: 90%', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 17.0, 17.3) }),
]);

export const SETS1 = { pods: podsSet, quanta: quantaSet, average: averageSet, wheel: wheelSet, step: stepSet, closed: closedSet };
void go; void ONE; void LIFT;
