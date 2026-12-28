/**
 * Film rf21 (book cmrbf): its last seven scenes as sets for the shared dive kit (flicker, fade, tally, bowl, balance, candle, coda)
 * and the hold "Teach a prototype". The moulds fill to the RK4 run of the outstar, the stones and rods stand at the samples and the
 * running estimates, the marble lies at the computed error from the bottom of the bowl and stops exactly while the candle is out,
 * the balance tilts by the delta rule's error, and the hold's two tablets move by the instar law under the dialled candle rule.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, tablet, WT, lanternRow, LN, stacks, TL, tlX, bowl, BW, errBalance, BL, txt } from './rf21-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf21-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf21-sets.js';
import * as V from './rf21-values.js';

const fmt = V.fmt; const F = V.F; const Lr = V.Lr;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const boardLab = (id, s, l, a, b, tone = 'light') => lab(id, s, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });

// ================================================ flicker: the outstar theorem ============================================================
const RUN = V.FLICK_RUN.run; const DT = 0.001;
const atRun = (t) => RUN[Math.min(RUN.length - 1, Math.max(0, Math.round(t / DT)))].x;
const SEQ_AT = (t) => (t <= 2 ? Lr.instar([0, 0, 0], [0.5, 0.3, 0.2], 1, t) : Lr.instar(Lr.instar([0, 0, 0], [0.5, 0.3, 0.2], 1, 2), [0.2, 0.3, 0.5], 1, t - 2));
const flickerSet = set('fk', (l) => {
  const b = beatOf(l, T5); const wrong = b >= 4;
  const tm = wrong ? cl((l - T5[4] - 0.2) * 1.2, 0, 4) : cl((l - 0.6) * 0.62, 0, 7);
  const z = wrong ? SEQ_AT(tm) : atRun(tm); const s = z.reduce((a, c) => a + c, 0) || 1;
  const c = wrong ? 1 : F.flickerC(tm); const f = wrong ? 1 : F.flickerF(tm);
  const theta = wrong ? (tm <= 2 ? [0.5, 0.3, 0.2] : [0.2, 0.3, 0.5]) : V.THETA;
  return [
    floor('fk-floor'), ...lanternRow('fk-row', f / 1.1, theta.map((x) => 2 * x), z.map((v) => v / 0.6), { c: c / 1.8, beams: true }),
    ...plotBoard('fk'), baseLine('fk-base'),
    ...(wrong ? [bars('fk-sh', z.map((v) => 2.4 * (v / s)), { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [...range(3).map((i) => curve(`fk-sh${i}`, range(41).map((j) => { const t = 0.05 + ((tm - 0.05) * j) / 40; const x = atRun(Math.max(0.05, t)); return [t / 7, 2.4 * x[i] / (x[0] + x[1] + x[2])]; }), { material: 'thread', tint: '#e0b04a', thick: 0.011 })),
        curve('fk-c', range(61).map((j) => { const t = (7 * j) / 60; return [t / 7, 0.25 * F.flickerC(t)]; }), { material: 'chalk', thick: 0.006 })]),
    say('fk-r0', z.reduce((a, c) => a + c, 0) > 1e-9 ? `shares ${z.map((v) => fmt(v / s, 4)).join(', ')}` : 'shares –  (nothing learned yet)', 0),
    say('fk-r1', wrong ? (tm <= 2 ? 'lit while pattern A stands' : 'still lit: pattern B now') : `intensity c ${fmt(c, 2)},  gate f ${fmt(f, 2)}`, 1),
    ...slate('fk-pf', l, T5, [[0, 'targets c(t) θᵢ,  gate f(t)'], [1, 'zᵢ = θᵢ u:  θᵢ u′ = M f (c θᵢ − θᵢ u)'], [1, 'u′ = M f (c − u)'], [2, 'z(0) = 0:  unique, so zᵢ = θᵢ u'], [3, `${V.FLICKER.z}`], [4, `A then B:  ${V.FLICKER.wrong}`]], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('r', 'gold: the three shares; chalk: intensity c', l, 1.0, 13.6),
  boardLab('w', 'gold bars: shares after A, then B', l, 14.4, 17.0),
]);

// ================================================ fade: passive and gated decay ============================================================
const Z0 = [0.8, 0.48, 0.32];
const fadeSet = set('fd', (l) => {
  const b = beatOf(l, T5); const tm = cl((l - 0.6) * 0.75, 0, 5); let z; let lit = 0; let theta = V.TARGETS;
  if (b <= 1) z = Lr.passiveDecay(Z0, 0, [0, 0, 0], 0.2, tm);
  else if (b === 2) z = Z0;
  else if (b === 3) { const t = cl((l - T5[3] - 0.4) * 0.8, 0, 2.5); theta = [0.4, 0.6, 1]; lit = 1; z = Lr.instar(Z0, [0.32, 0.48, 0.8], 1, t); }
  else z = Z0;
  const s = z.reduce((a, c) => a + c, 0);
  return [
    floor('fd-floor'), ...lanternRow('fd-row', lit, theta, z, { c: lit, beams: lit > 0 }),
    ...plotBoard('fd'), baseLine('fd-base'),
    curve('fd-p', range(61).map((j) => { const t = (5 * j) / 60; return [t / 5, 1.5 * Lr.passiveDecay([0.8], 0, [0], 0.2, t)[0]]; }).filter(([x]) => b >= 2 || x <= tm / 5 + 1e-9), { material: 'chalk', thick: 0.009 }),
    ...(b >= 2 ? [curve('fd-g', [[0, 1.2], [1, 1.2]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
    say('fd-r0', `z = ${V.vec(z)}`, 0),
    say('fd-r1', b === 3 ? 'new pattern, same lantern: overwritten' : `shares ${z.map((v) => fmt(v / s, 2)).join(', ')}`, 1),
    ...slate('fd-pf', l, T5, [[0, 'dz/dt = −M z + f h;  f = 0'], [1, `z = 0.8 e^(−0.2t):  ${V.FADE.z.slice(1).join(', ')}`], [2, 'dz/dt = M f (h − z);  f = 0 ⇒ 0'], [3, 'all × e^(−Mt):  shares kept'], [4, 'long silence, memory kept']], { h: 0.15 }),
  ];
}, (l) => [boardLab('d', 'chalk: passive decay from 0.8; gold: gated', l, 4.4, 13.6)]);

// ================================================ tally: learning rates and memory ========================================================
const TR = V.TALLY_RUNS;
const tallySet = set('tl', (l) => {
  const b = beatOf(l, T6); const n = b <= 3 ? Math.min(8, Math.floor(cl((l - 0.6) * 1.2, 0, 8))) : 8;
  const rods = [{ v: TR.mean[n], material: 'brass' }, ...(b >= 2 ? [{ v: TR.exp[n], material: 'iron' }] : [])];
  const XS = (k) => k / 8; const YS = (v) => 0.25 * v;
  return [
    floor('tl-floor'), ...stacks('tl-st', V.SAMPLES, n, rods),
    ...plotBoard('tl'), baseLine('tl-base'),
    ...(b <= 3 ? [curve('tl-m', range(n + 1).map((k) => [XS(k), YS(TR.mean[k])]), { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
      ...(b >= 2 ? [curve('tl-e', range(n + 1).map((k) => [XS(k), YS(TR.exp[k])]), { straight: true, material: 'chalk', thick: 0.009 })] : []),
      ...(b === 3 ? [bars('tl-w', V.L.expAverage(V.SAMPLES, 0.25).weights.map((w) => 3 * w), { thick: 0.06, g: 40, material: 'brass', base: PB.base + 1.3 })] : [])]
      : [bars('tl-rms', [V.NOISE.mean, V.NOISE.constant, V.NOISE.fast].map((x) => 2.2 * x), { thick: 0.16, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('tl-r0', b <= 3 ? `${n} stones:  ${fmt(TR.mean[n], 4)}${b >= 2 ? ` and ${fmt(TR.exp[n], 4)}` : ''}` : 'errors after 2000 noisy samples', 0),
    say('tl-r1', b <= 3 ? (b >= 2 ? 'brass rod: 1/n;  iron rod: 0.25' : 'the brass rod: the running mean') : 'rates 1/n, 0.25 and 1/n²', 1),
    ...slate('tl-pf', l, T6, [[0, 'zₙ = ((n − 1) zₙ₋₁ + xₙ)/n'], [1, `= the mean:  ${V.TALLY.mean}`], [2, 'zₙ = 0.75 zₙ₋₁ + 0.25 xₙ'], [3, `weights 0.25 × 0.75ᵏ;  start ${V.TALLY.start}`], [4, `theory ${V.TALLY.theory[0]} and ${V.TALLY.theory[1]}`], [5, 'Σa = ∞:  reach;  Σa² < ∞:  settle']], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('m', 'gold: rate 1/n; chalk: rate 0.25', l, 1.0, 10.2),
  boardLab('w', 'brass bars: the eight weights, oldest left', l, 11.0, 13.6, 'gold'),
  boardLab('rms', 'gold bars: errors for 1/n, 0.25, 1/n²', l, 14.4, 20.4),
]);

// ================================================ bowl: the Lyapunov argument =============================================================
const S0 = Math.hypot(...V.PAT);
/** Model time and gate of the bowl: candle out between 2.4 and 3.4 s of beat 4, so the marble rests. */
export function bowlAt(l) {
  const b = beatOf(l, T6);
  if (b <= 3) { const t = cl((l - 0.6) * 0.1, 0, 1); return { t, lit: 1 }; }
  if (b === 4) { const t0 = 1 + cl((l - T6[4]) * 0.25, 0, 0.3); return { t: t0, lit: l - T6[4] > 1.2 ? 0 : 1, rest: l - T6[4] > 1.2 }; }
  return { t: 1.3 + cl((l - T6[5]) * 0.4, 0, 1.7), lit: 1 };
}
const bowlSet = set('bw', (l) => {
  const b = beatOf(l, T6); const s = bowlAt(l); const tt = s.rest ? 1.0 + cl((T6[4] + 1.2 - T6[4]) * 0.25, 0, 0.3) : s.t;
  const k = Math.min(V.BOWL_RUN.length - 1, Math.round(tt / 0.01)); const r = V.BOWL_RUN[k]; const dist = Math.sqrt(2 * r.V);
  return [
    floor('bw-floor'), ...bowl('bw', dist / S0, 2.4, s.lit),
    ...plotBoard('bw'), baseLine('bw-base'),
    curve('bw-V', range(61).map((j) => { const t = (tt * j) / 60; return [t / 3, 5 * V.BOWL_RUN[Math.round(t / 0.01)].V]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('bw-now', [bP(tt / 3, 5 * r.V, 1, 0.05)], { r: 0.045 }),
    say('bw-r0', `V = ${fmt(r.V, 4)},  dV/dt = ${fmt(s.lit ? r.claim : 0, 4)}`, 0),
    say('bw-r1', s.lit ? 'candle lit: the marble rolls' : 'candle out: it rests', 1),
    ...slate('bw-pf', l, T6, [[0, 'V = Σ (Sᵢ − zᵢ)²/2 ≥ 0'], [1, 'dV/dt = Σ ∂V/∂zᵢ · dzᵢ/dt'], [1, '     = Σ −(Sᵢ − zᵢ) · f (Sᵢ − zᵢ)'], [2, '     = −f Σ (Sᵢ − zᵢ)² ≤ 0'], [3, `V₀ ${V.BOWL.V0},  V(1) = 0.23 e⁻² = ${V.BOWL.V1exact}`], [4, 'f = 0  ⇒  dV/dt = 0'], [5, 'z = S + (z₀ − S) e^(−M∫f dt)'], [5, 'z → S  ⇔  ∫ f dt = ∞'], [5, `e^(−t) stops at ${V.BOWL.short}`]], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('V', 'gold: V, the marble\'s height, t 0 to 3', l, 1.0, 20.4),
  lab('mom', 'a real marble overshoots; learning cannot', [BW.X, TOP + 1.25, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
]);

// ================================================ balance: the delta rule ==================================================================
const balanceSet = set('dl', (l) => {
  const b = beatOf(l, T5); const k = b <= 1 ? Math.min(600, Math.floor(cl((l - 0.6) * (b === 0 ? 1.4 : 30), 0, 600))) : 600;
  const w = V.deltaAfter(k); const [x, t] = V.DELTA_DATA[k % 3]; const y = w[0] * x[0] + w[1] * x[1];
  const traj = range(Math.min(k, 60) + 1).map((j) => V.deltaAfter(j));
  const WX = (v) => 0.15 + 0.6 * v; const WY = (v) => 0.15 + 1.1 * v;
  return [
    floor('dl-floor'), ...errBalance('dl', y, t),
    ...plotBoard('dl'), baseLine('dl-base'),
    curve('dl-path', traj.map(([a, c]) => [WX(a), WY(c)]), { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.01 }),
    gold('dl-end', [bP(WX(1), WY(1), 1, 0.05)], { r: 0.035 }),
    gold('dl-now', [bP(WX(w[0]), WY(w[1]), 1, 0.06)], { r: 0.05 }),
    say('dl-r0', `w (${fmt(w[0], 3)}, ${fmt(w[1], 3)}): y ${fmt(y, 2)}, t ${t}`, 0),
    say('dl-r1', b >= 3 ? 'hidden layers share every weight' : 'gold pan: the teacher\'s target', 1),
    ...slate('dl-pf', l, T5, [[0, 'y = w·x;  Δwᵢ = η (t − y) xᵢ'], [1, `3 passes ${V.DELTA.e3}`], [1, `200 passes ${V.DELTA.e200}`], [2, 'E = Σ (t − y)²/2,  ∂E/∂wᵢ = −(t − y)xᵢ'], [3, 'local rules need no t'], [4, `A ${V.FORGET.bpA} → ${V.FORGET.bpA2};  B ${V.FORGET.bpB}`]], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('w', 'gold: the weights (w₁, w₂) moving to (1, 1)', l, 1.0, 17.0),
  lab('teach', 'the target comes from outside the cell', [BL.X + 0.9, BL.Y + 0.55, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

// ================================================ candle: the hold ==========================================================================
export const START = Object.freeze({ rule: 3, M: 0.2 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'rule', label: 'candle one: 0 never · 1 first · 2 second · 3 both', min: 0, max: 3, step: 1 }),
  Object.freeze({ id: 'M', label: 'learning rate M', min: 0.2, max: 2, step: 0.2 }),
]);
const RULES = ['never', 'under stamp one', 'under stamp two', 'under both stamps'];
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round(v / d.step) * d.step));
/** The dialled teaching run (pure): tablet one's distance from stamp one and how far tablet two moved. */
export const readings = (state) => { const rule = snap(state.rule ?? START.rule, DIALS[0]); const M = snap(state.M ?? START.M, DIALS[1]); return { rule, M, ...F.teach({ rule, M }) }; };
export function judge(state) {
  const m = readings(state);
  if (m.d1 <= 0.05 && m.moved < 0.01) return { won: true, say: `Tablet one is ${fmt(m.d1, 4)} from stamp one; tablet two moved ${fmt(m.moved, 4)}. Lit only under its own stamp.` };
  if (m.moved >= 0.01) return { won: false, say: `Tablet two moved ${fmt(m.moved, 4)}: its candle burned under the wrong stamp.` };
  return { won: false, say: `Tablet one is still ${fmt(m.d1, 4)} from stamp one: ${m.rule === 1 ? 'a faster rate' : 'light candle one under stamp one only'}.` };
}
export const readout = (state) => { const m = readings(state); return `candle one ${RULES[m.rule]}, M ${fmt(m.M, 2)}: tablet one ${V.vec(m.one, 3)}, ${fmt(m.d1, 4)} off; tablet two moved ${fmt(m.moved, 4)}.`; };
export function createHold(host, opts) { return createDialHold(host, { ...opts, hold: { ...opts.hold, judge, readout } }); }
const XA = -4.85; const XB = -3.3;
/** Both tablets at the dialled rule, the teaching run replayed in a 12 s loop. */
export function holdLayout(state, prev, mix = 1, time = 0) {
  void prev; void mix;
  const m = readings(state); const t = ((time % 13) + 13) % 13; const s = F.teachAt({ rule: m.rule, M: m.M }, Math.min(12, t));
  const stamp = s.stamp ? F.STAMP_B : F.STAMP_A;
  return [
    floor('cn-floor'),
    ...tablet('cn-a', XA, 0.15, s.one, stamp, s.lit1 ? 1 : 0, { w: 1.1 }).pieces,
    ...tablet('cn-b', XB, 0.15, s.two, stamp, s.lit1 ? 0 : 1, { w: 1.1, waxTint: '#a8793a' }).pieces,
    ...plotBoard('cn'), baseLine('cn-base'),
    bars('cn-d', [Math.min(1.6, 3 * m.d1), 0, Math.min(1.6, 3 * m.moved)], { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' }),
    txt('cn-l1', 'one: off', [PB.x0 + PB.w / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'gold', align: 'center' }),
    txt('cn-l2', 'two: moved', [PB.x0 + (5 * PB.w) / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'chalk', align: 'center' }),
  ];
}
const candleSet = set('cn', (l) => holdLayout(START, null, 1, l));

// ================================================ coda =======================================================================================
const codaSet = set('cd', (l) => {
  const s = F.teachAt({ rule: 1, M: 1 }, Math.min(12, l * 0.8));
  return [floor('cd-floor'), ...tablet('cd-a', XA, 0.15, s.one, s.stamp ? F.STAMP_B : F.STAMP_A, s.lit1 ? 1 : 0, { w: 1.1 }).pieces, ...tablet('cd-b', XB, 0.15, s.two, s.stamp ? F.STAMP_B : F.STAMP_A, s.lit1 ? 0 : 1, { w: 1.1, waxTint: '#a8793a' }).pieces, say('cd-r0', 'a weight moves only while its gate opens', 0)];
});

export const SETS2 = { flicker: flickerSet, fade: fadeSet, tally: tallySet, bowl: bowlSet, balance: balanceSet, candle: candleSet, coda: codaSet };
void T4; void WT; void LN; void TL; void tlX;
