/**
 * Film rf19 (book cmrbf): its first seven scenes as sets for the shared dive kit (turnstiles, powers, clamp, sluice, spike,
 * traps, duration). A turnstile stands open by the computed gate fraction at the dial's voltage, the cistern's level is the
 * computed voltage of the Hodgkin-Huxley run its caption names, its valve wheels the computed conductances, a trap springs
 * when the computed run crosses 0 mV; the board's curves are the same runs. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, txt, cistern, surfY, tap, branch, CS, vPlot, traceCurve, turnstiles, vDial, TS, trap, ledge, LEDGE_Y } from './rf19-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf19-play.js';
import { above, beatOf, go } from './rf14-sets.js';
import * as V from './rf19-values.js';

const S = V.S; const fmt = V.fmt;
/** Words above the objects (rows 0 and 1). */
export const say = (id, s, k, o = {}) => above(id, s, k, { x: -5.6, y: TOP + 2.75, z: -0.25, ...o });
/** Rows for the low scenes (traps on a ledge, buckets): nearer the objects, so a phone keeps them below the model badge. */
export const sayLow = (id, s, k, o = {}) => say(id, s, k, { x: -5.45, y: TOP + 2.05, ...o });
export const gold = (id, pts, o = {}) => ({ id, float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: o.r ?? 0.04, g: 12 * pts.length + 12 });

// ---- gates after voltage steps: exact first-order relaxation, model ms = k × film s -----------------------------------------------
/** The gate fractions [m, h, n] at film moment l for a program [[l0, V], ...] of held voltages, starting at rest. */
export function gatesAt(l, program, k = 1) {
  const g0 = S.gates(-65); let x = [g0.m, g0.h, g0.n]; let V0 = -65; let lPrev = -Infinity;
  for (const [ls, Vs] of program) {
    if (l < ls) break;
    if (lPrev > -Infinity) x = relax(x, V0, (ls - lPrev) * k);
    lPrev = ls; V0 = Vs;
  }
  if (lPrev > -Infinity) x = relax(x, V0, (l - lPrev) * k);
  return { x, V: V0 };
}
function relax(x, Vh, t) { const g = S.gates(Vh); const inf = [g.m, g.h, g.n]; const tau = [g.tm, g.th, g.tn]; return x.map((v, i) => inf[i] + (v - inf[i]) * Math.exp(-t / tau[i])); }
const VX = (v) => (v + 100) / 140; // board x of a voltage, −100 … +40 mV
const ssCurves = (id) => ['m', 'h', 'n'].map((g, i) => curve(`${id}-${g}`, range(57).map((j) => { const v = -100 + 2.5 * j; return [VX(v), 1.4 * S.gates(v)[g]]; }), { material: i === 0 ? 'thread' : i === 1 ? 'brass' : 'chalk', tint: i === 0 ? '#e0b04a' : undefined, thick: i === 0 ? 0.012 : 0.009 }));
const rowLabels = (id, x, l, o = {}) => ['m', 'h', 'n'].map((g, r) => txt(`${id}-${g}`, `${g} ${fmt(x[r], 3)}`, [TS.SX + TS.SW / 2 + 0.06, TS.Y[r] + 0.08, TS.Z + 0.1], { h: 0.14, ink: o.ink ?? 'chalk', align: 'left' }));

// ================================================ turnstiles ======================================================================
const TU = [[0, -65], [T6[5] + 0.2, 0]];
const turnSet = set('tu', (l) => {
  const b = beatOf(l, T6); const { x, V: v } = gatesAt(l, TU, 1);
  return [
    floor('tu-floor'), ...turnstiles('tu-ts', x), ...vDial('tu-dial', v), ...rowLabels('tu-rl', x, l),
    ...plotBoard('tu'), baseLine('tu-base'), ...ssCurves('tu-ss'),
    gold('tu-pts', ['m', 'h', 'n'].map((g) => bP(VX(v), 1.4 * S.gates(v)[g], 1, 0.05))),
    say('tu-r0', b >= 5 ? 'step to 0 mV: m first, h and n later' : b >= 3 ? `m∞ = α/(α + β) at ${fmt(v, 0)} mV` : 'gates: shut lie flat, open stand up', 0),
    say('tu-r1', b >= 4 ? `open shares ${fmt(x[0], 3)}, ${fmt(x[1], 3)}, ${fmt(x[2], 3)}` : 'top row m, middle h, bottom n', 1),
    ...slate('tu-pf', l, T6, [[1, 'shut → open at α;  open → shut at β'], [2, 'dm/dt = α(1 − m) − β m'], [2, '       = α − (α + β) m'], [3, 'm∞ = α/(α + β),  τ = 1/(α + β)'], [4, `−65 mV: ${V.GATES.m65}, ${V.GATES.h65}, ${V.GATES.n65}`], [5, `τ: ${V.GATES.tm65}, ${V.GATES.th65}, ${V.GATES.tn65} ms`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('dial', 'the dial: the voltage across the wall', [-4.1, TOP + 2.4, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('curves', 'gold m∞, brass h∞, chalk n∞ against voltage', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
]);

// ================================================ powers: m³h and inactivation ======================================================
const PW = [[0, -65], [T5[2] + 0.3, 0]];
const PK = 0.5; // ms of the model per second of film: slow, so m's lead shows
const powersSet = set('pw', (l) => {
  const b = beatOf(l, T5); const { x, V: v } = gatesAt(l, PW, PK); const tm = Math.max(0, (l - PW[1][0]) * PK);
  const fr = range(61).map((i) => i / 30); const F = V.R.stepFractions(fr);
  return [
    floor('pw-floor'), ...turnstiles('pw-ts', x), ...vDial('pw-dial', v), ...rowLabels('pw-rl', x, l),
    ...plotBoard('pw'), baseLine('pw-base'), curve('pw-top', [[0, 1.4], [1, 1.4]], { straight: true, thick: 0.005 }),
    curve('pw-m', F.map((q, i) => [i / 60, 1.4 * q.m]), { material: 'brass', thick: 0.009 }),
    curve('pw-m3', F.map((q, i) => [i / 60, 1.4 * q.m3]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 2 ? [gold('pw-pt', V.STEPS.raw.slice(0, 1 + Math.min(3, Math.floor(tm / 0.25))).flatMap((q) => [bP(q.t / 2, 1.4 * q.m, 1, 0.05), bP(q.t / 2, 1.4 * q.m3, 1, 0.05)]))] : []),
    say('pw-r0', b >= 3 ? `h shuts toward ${V.GATES.h0} at 0 mV` : b >= 2 ? `${fmt(tm, 2)} ms after the step to 0 mV` : 'a passage clears only with all four open', 0),
    say('pw-r1', `open passages m³h: ${fmt(x[0] ** 3 * x[1], 4)}`, 1),
    ...slate('pw-pf', l, T5, [[0, 'gNa = ḡNa m³ h,  gK = ḡK n⁴'], [1, 'P(three open) = m · m · m = m³'], [1, `0.5³ = ${V.GATES.half3},  0.5⁴ = ${V.GATES.half4}`], [2, `t 0.1: m ${V.STEPS.m[0]},  m³ ${V.STEPS.m3[0]}`], [2, `t 0.5: m ${V.STEPS.m[2]},  m³ ${V.STEPS.m3[2]}`], [3, `h∞(0 mV) = ${V.GATES.h0}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', 'over 2 ms after the step: brass m, gold m³', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

// ================================================ clamp: fitting the gates ============================================================
const CL = [[0, -65], [T4[1] + 0.3, -40], [T4[2] + 0.3, 0], [T4[3] + 0.3, -40]];
const AM = (v) => S.rates(v).am;
const clampSet = set('cl', (l) => {
  const b = beatOf(l, T4); const { x, V: v } = gatesAt(l, CL, 1);
  const taus = ['tm', 'th', 'tn'].map((g, i) => curve(`cl-${g}`, range(57).map((j) => { const vv = -100 + 2.5 * j; return [VX(vv), (1.4 * S.gates(vv)[g] * (i === 0 ? 10 : 1)) / 9]; }), { material: i === 0 ? 'thread' : i === 1 ? 'brass' : 'chalk', tint: i === 0 ? '#e0b04a' : undefined, thick: i === 0 ? 0.012 : 0.009 }));
  const amCurve = curve('cl-am', range(57).map((j) => { const vv = -100 + 2.5 * j; return [VX(vv), (1.4 * AM(vv)) / 9]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 });
  return [
    floor('cl-floor'), ...turnstiles('cl-ts', x), ...vDial('cl-dial', v),
    { id: 'cl-pin', kind: 'bar', material: 'iron', channel: 1, tint: '#6a6058', a: [-4.1 - 0.24, TOP + 2.08, 0.2], b: [-4.1 + 0.24, TOP + 2.08, 0.2], thick: 0.014, g: 10 }, ...rowLabels('cl-rl', x, l),
    ...plotBoard('cl'), baseLine('cl-base'), ...(b >= 3 ? [amCurve, gold('cl-am1', [bP(VX(-40), (1.4 * AM(-40)) / 9, 1, 0.05)])] : taus),
    say('cl-r0', `clamped at ${fmt(v, 0)} mV`, 0),
    say('cl-r1', b >= 3 ? `αₘ(−40) = ${V.GATES.amLimit}: the gap filled` : 'each row settles at its own pace', 1),
    ...slate('cl-pf', l, T4, [[0, 'clamp current = membrane current'], [1, 'x(t) = x∞ + (x₀ − x∞) e^(−t/τ)'], [2, 'α = x∞/τ,  β = (1 − x∞)/τ'], [3, 'αₘ = 0.1 u/(1 − e^(−u/10))'], [3, 'u = V + 40 → 0:  αₘ → 1']], { h: 0.15 }),
  ];
}, (l) => [
  lab('pin', 'an iron pin: the clamp holds the voltage still', [-4.1, TOP + 2.4, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('taus', 'τ against voltage: gold m (×10), brass h, chalk n', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('am', 'gold: αₘ, smooth through −40 mV', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.0, 11.6, 14.2, 14.5) }),
]);

// ================================================ the cistern with its sluice and drain ==================================================
export const XC = CS.X; export const AH = 2.0;
/** The water's depth at voltage v (mV): −95 at the floor, +55 near the brim. */
export const LV = (v) => ((Math.max(-95, Math.min(55, v)) + 95) / 150) * 1.85;
export const vY = (v) => surfY(LV(v), { H: AH });
/** The membrane cistern at voltage v with sodium's raised basin (+50) and potassium's drain (−77), wheels as gNa and gK. */
export function spikeCistern(id, l, v, gNa, gK, pulse, o = {}) {
  const Vy = vY(v);
  // the live reading's word moves off a fixed mark's word when the level is near it (40.5 by +50, âˆ’76.2 by âˆ’77), so they never print over each other
  const off = (fixed) => { const g = Vy - vY(fixed); return Math.abs(g) < 0.18 ? (g >= 0 ? 0.18 - g : -(0.18 + g)) : 0; };
  return [
    ...cistern(`${id}-cis`, XC, LV(v), { H: AH, ticks: [{ lev: LV(50), say: '+50' }, { lev: LV(-77), say: '−77' }, ...(o.tick ? [{ lev: LV(v), say: fmt(v, 1), ink: 'gold', dy: off(50) || off(-77) }] : [])], gx: CS.R + 0.14, gz: 0.38, th: 0.14 }),
    ...branch(`${id}-na`, XC, -1, vY(50), gNa, Vy, l, { feed: true, gmax: 40 }),
    ...branch(`${id}-k`, XC, 1, vY(-77), gK, Vy, l, { dx: 0.62, gmax: 15 }),
    // rf18's tap puts its key on the left of the spout; this tap is fed from the right, so the key sits on the right
    ...tap(`${id}-tap`, XC + 1.45, XC, CS.Z - 0.3, AH + 0.12, pulse ? 0.8 : 0, Vy, l).map((p) => (p.id === `${id}-tap-key` ? { ...p, a: [XC + 0.25, p.a[1], p.a[2]], b: [XC + 0.25 + (p.b[0] - p.a[0]), p.b[1], p.b[2]] } : p)),
  ];
}
const TRC = V.TRACE; const CUR = V.R.currents(TRC);
const stateAt = (t) => { const k = Math.max(0, Math.min(TRC.v.length - 1, Math.round(t / TRC.dt))); return { k, v: TRC.v[k], gNa: CUR.gNa[k], gK: CUR.gK[k] }; };
const gPlot = (id, arr, t1, o) => curve(id, range(81).map((i) => { const t = (t1 * i) / 80; return [t / 20, (1.5 * arr[Math.round(t / TRC.dt)]) / 36]; }), o);

// ================================================ sluice: the four equations, rest ============================================================
const sluiceSet = set('sl', (l) => {
  const b = beatOf(l, T5); const tNow = b >= 4 ? Math.min(20, Math.max(0, (l - T5[4] - 0.3) * 4)) : 0; const s = stateAt(tNow);
  return [
    floor('sl-floor'), ...spikeCistern('sl', l, s.v, s.gNa, s.gK, b >= 4 && tNow < 1, { tick: b >= 3 }),
    ...plotBoard('sl'), baseLine('sl-base'), curve('sl-rest', [[0, vPlot(V.REST.V)], [1, vPlot(V.REST.V)]], { straight: true, material: 'brass', thick: 0.006 }),
    ...(b >= 4 ? [traceCurve('sl-tr', TRC, 0, 20, tNow)].filter(Boolean) : []),
    say('sl-r0', b >= 3 ? `rest ${V.REST.v} mV: the flows balance` : 'basin +50: sodium;  drain −77: potassium', 0),
    say('sl-r1', b >= 3 ? `gates ${V.REST.m}, ${V.REST.h}, ${V.REST.n}` : 'wheel size: each conductance', 1),
    ...slate('sl-pf', l, T5, [[0, 'C dV/dt = −Σ g (V − E) + I'], [1, 'gNa = ḡNa m³h,  gK = ḡK n⁴'], [1, '+ the three gate laws: four in all'], [2, 'ENa +50, EK −77, EL −54.4 mV'], [2, 'ḡ 120, 36, 0.3 mS/cm²;  C 1 μF/cm²'], [3, `rest: ${V.REST.v} mV`], [4, 'V ↑ → m ↑ → gNa ↑ → V ↑']], { h: 0.15 }),
  ];
}, (l) => [
  lab('basin', 'the raised basin: sodium\'s level, +50 mV', [-5.0, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('drain', 'the drain\'s mouth: potassium\'s level, −77 mV', [-2.9, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

// ================================================ spike: one action potential ==================================================================
/** Model ms shown at film moment l: up to the peak, on to the trough, on to 10 ms, back to the peak, then the whole run. */
export function spikeTime(l) {
  const tp = 1.53; const b = beatOf(l, T6);
  if (b === 0) return tp * go(l, 0.6, 2.6);
  if (b === 1) return tp + (5 - tp) * go(l, T6[1] + 0.2, 2.4);
  if (b === 2) return 5 + 5 * go(l, T6[2] + 0.2, 2.6);
  if (b === 3) return 10 - (10 - tp) * go(l, T6[3] - 0.1, 0.9);
  return tp + (20 - tp) * go(l, T6[4] + 0.2, 4.5);
}
const spikeSet = set('sk', (l) => {
  const b = beatOf(l, T6); const tNow = spikeTime(l); const s = stateAt(tNow);
  return [
    floor('sk-floor'), ...spikeCistern('sk', l, s.v, s.gNa, s.gK, tNow < 1 && b === 0, { tick: true }),
    ...plotBoard('sk'), baseLine('sk-base'), curve('sk-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, thick: 0.005 }),
    traceCurve('sk-tr', TRC, 0, 20, b >= 2 ? Math.max(tNow, b >= 4 ? tNow : 10) : tNow) ?? curve('sk-none', [[0, vPlot(-65)], [0.01, vPlot(-65)]], { straight: true, thick: 0.004 }),
    ...(b >= 2 ? [gPlot('sk-gna', CUR.gNa, 20, { material: 'brass', thick: 0.009 }), gPlot('sk-gk', CUR.gK, 20, { material: 'chalk', thick: 0.008 })] : []),
    gold('sk-now', [bP(tNow / 20, vPlot(s.v), 1, 0.05)], { r: 0.045 }),
    say('sk-r0', b === 3 ? `peak: Na ${V.SPIKE.INa} in, K ${V.SPIKE.IK} out` : `t ${fmt(tNow, 2)} ms:  V ${fmt(s.v, 1)} mV`, 0, { y: TOP + 2.85 }), // both rows a little higher, clear of the tap's key
    say('sk-r1', b >= 2 ? `gNa ${fmt(s.gNa, 1)},  gK ${fmt(s.gK, 1)} mS/cm²` : 'the tap: a 1 ms pulse of 20 μA/cm²', 1, { y: TOP + 2.85 }),
    ...slate('sk-pf', l, T6, [[0, `peak ${V.SPIKE.peak} mV at ${V.SPIKE.tPeak} ms`], [1, `above 0: ${V.SPIKE.width} ms;  trough ${V.SPIKE.trough}`], [2, `h ${V.SPIKE.h1} → ${V.SPIKE.h3},  n ${V.SPIKE.n1} → ${V.SPIKE.n3}`], [3, `INa −${V.SPIKE.INa},  IK +${V.SPIKE.IK},  IL +${V.SPIKE.IL}`], [4, `Na in ${V.SPIKE.qNa},  least C·ΔV ${V.SPIKE.least}`], [4, `nC/cm²:  ratio ${V.SPIKE.ratio}`], [5, 'V = Σ gE/Σ g:  EK < V < ENa']], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', `brass gNa (peak ${V.SPIKE.gNa}), chalk gK (peak ${V.SPIKE.gK})`, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.0, 10.3) }),
  lab('agree', 'so the last film\'s count of spikes was an upper estimate', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

// ================================================ traps: threshold and all-or-none ==============================================================
const TX = [-5.0, -3.9, -2.8]; const TZ = 0.15; const TK = 2.4;
const TRAPRUNS = V.TRAPS.ks.map((k) => S.simulate({ pulses: [{ at: 5, dur: 1, amp: k * V.TRAPS.thrV }] }, { dt: 0.01, T: 30 }));
/** The bisection's bracket after j halvings of [0, 50]: a middle fires exactly when it is at or above the found threshold. */
export const bracket = (j) => { let lo = 0; let hi = 50; for (let i = 0; i < j; i += 1) { const m = (lo + hi) / 2; if (m >= V.TRAPS.thrV) hi = m; else lo = m; } return [lo, hi]; };
const PUSH = [T5[2] + 0.3, T5[2] + 1.2, T5[2] + 2.1];
const trapsSet = set('tp', (l) => {
  const b = beatOf(l, T5); const j = b === 1 ? Math.min(12, Math.floor((l - T5[1]) / 0.25)) : b >= 2 ? 30 : 0; const [lo, hi] = bracket(j);
  const sprung = TX.map((_, i) => (b >= 2 && V.TRAPS.peaksV[i] > 0 ? go(l, PUSH[i] + 0.25, 0.18) : 0));
  const rod = TX.map((_, i) => (b >= 2 ? (0.12 + 0.05 * V.TRAPS.ks[i]) * (l > PUSH[i] ? 1 : 0.4) : 0.06));
  return [
    floor('tp-floor'), ledge('tp-ledge', -5.55, -2.25, TZ), ...TX.flatMap((x, i) => trap(`tp-t${i}`, x, TZ, sprung[i], { scale: TK, y: LEDGE_Y, rod: rod[i] })),
    ...TX.map((x, i) => txt(`tp-k${i}`, `${V.TRAPS.ks[i]}×`, [x - 0.12, TOP + 0.12, 0.55], { h: 0.14, ink: 'chalk', align: 'left' })),
    ...plotBoard('tp'), baseLine('tp-base'), curve('tp-zero', [[0, vPlot(0)], [1, vPlot(0)]], { straight: true, thick: 0.005 }),
    ...(b === 1 ? [bars('tp-br', range(10).map((i) => (i === 3 ? (1.4 * lo) / 50 : i === 6 ? (1.4 * hi) / 50 : 0)), { thick: 0.08, g: 80, material: 'thread', tint: '#e0b04a' })] : []),
    ...(b >= 2 ? TRAPRUNS.map((tr, i) => traceCurve(`tp-tr${i}`, tr, 4, 20, l > PUSH[i] ? 20 : 4.01, { material: i === 2 ? undefined : i === 1 ? 'brass' : 'chalk', thick: i === 2 ? 0.012 : 0.009 })).filter(Boolean) : []),
    sayLow('tp-r0', b === 1 ? `bracket ${fmt(lo, 2)} to ${fmt(hi, 2)}, ${j} halvings` : b >= 2 ? `peaks ${V.TRAPS.peaks.join(', ')} mV` : 'push rods of three strengths', 0),
    sayLow('tp-r1', b >= 4 ? 'bump or spike: set by the gates' : `threshold ${V.TRAPS.thr} μA/cm² for 1 ms`, 1),
    ...slate('tp-pf', l, T5, [[0, 'threshold: least pulse with V > 0'], [1, '[0, 50]: fires? halve the bracket'], [1, `30 halvings: ${V.TRAPS.thr} μA/cm²`], [2, `0.9×: ${V.TRAPS.peaks[0]};  1.1×: ${V.TRAPS.peaks[1]}`], [2, `3×: ${V.TRAPS.peaks[2]} mV`], [3, '1.1× to 3×: peaks within 4 mV'], [4, 'a steep boundary in (V, m, h, n)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'gold bars: the bracket, halved each step', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('runs', 'chalk 0.9×, brass 1.1×, gold 3× threshold', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 8.2, 8.8, 10.0, 10.3) }),
]);

// ================================================ duration: strength against duration ==============================================================
export const RX = [-5.1, -4.5, -3.9, -3.3, -2.7];
const durSet = set('du', (l) => {
  const b = beatOf(l, T4); const at = RX.map((_, i) => 0.8 + 0.5 * i);
  const sprung = RX.map((_, i) => go(l, at[i] + 0.3, 0.18));
  return [
    floor('du-floor'), ledge('du-ledge', -5.45, -2.35, TZ), ...RX.flatMap((x, i) => trap(`du-t${i}`, x, TZ, sprung[i], { y: LEDGE_Y, scale: 1.4 })),
    ...RX.map((x, i) => txt(`du-d${i}`, `${V.SD.durs[i]}`, [x - 0.08, TOP + 0.12, 0.55], { h: 0.14, ink: 'chalk', align: 'left' })),
    ...plotBoard('du'), baseLine('du-base'),
    bars('du-amp', V.SD.ampV.map((a) => (1.4 * a) / 14), { thick: 0.06, g: 100, material: b >= 1 ? 'brass' : 'thread', tint: b >= 1 ? undefined : '#e0b04a' }),
    ...(b >= 1 ? [bars('du-q', V.SD.ampV.map((a, i) => (1.4 * a * V.SD.durs[i]) / 23), { thick: 0.03, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayLow('du-r0', b >= 1 ? `charge = amplitude × duration` : 'numbers: the pulse\'s length in ms', 0),
    sayLow('du-r1', b >= 2 ? 'longer: less current, more charge' : `1 ms needs ${V.TRAPS.thr} μA/cm²`, 1),
    ...slate('du-pf', l, T4, [[0, `${V.SD.amp.slice(0, 3).join(', ')} …`], [0, `… ${V.SD.amp.slice(3).join(', ')} μA/cm²`], [1, 'Q = I · duration'], [1, `${V.SD.charge.join(', ')}`], [2, 'leak drains;  h falls, n rises'], [3, 'short pulse → a charge threshold']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'brass: amplitude needed;  gold: its charge', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

export const SETS1 = { turnstiles: turnSet, powers: powersSet, clamp: clampSet, sluice: sluiceSet, spike: spikeSet, traps: trapsSet, duration: durSet };
void clamp01; void T6;
