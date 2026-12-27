/**
 * Film rf12 (book cmrbf): its first six scenes as sets for the shared dive kit (salt, spread, update, ink, cups, step). Every
 * salt grain falls along its own seeded walk and lands in the bin its walk ends in; the board's bars are the exact counts,
 * the enumerated mean squares and the crowd's computed rows; the ink's grains spread to the computed width √(2Dt); every
 * cup holds the level of a computed run (RK4 of the discrete equation, or Euler's steps), read by time.
 */
import { set, lab, win, floor, txt, TOP, range, clamp01, plotBoard, bars, curve, baseLine, PB, bP, pegboard, salt, marked, binTop, QB,
  paper, dropper, inkSpot, paperRing, PP, cupRow, cupX, tap, CR } from './rf12-kit.js';
import { slate, T5 } from './rf07-sets.js';
import * as V from './rf12-values.js';

const F = V.fmt;
export const T6 = [...T5, 20.8];
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));
export const beatOf = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), 0);
/** A row of words above the objects (left), row k. */
export const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -4.9, (o.y ?? TOP + 2.25) - 0.26 * k, o.z ?? 0.45], { h: o.h ?? 0.16, ink: k ? 'chalk' : 'gold', align: 'left' });
const HI = { y: TOP + 3.4 }; // above the pegboard

// ================================================ salt: grains through the pegs =============================================
const countBars = (id, shown = 1) => bars(id, V.WALK.counts.map((c) => (1.75 * c * shown) / 252), { thick: 0.05 });
const saltSet = set('sa', (l) => {
  const b = beatOf(l, T5); const all = clampT((l - 1.0 - 0.035 * 240 - 1.2) / 1.0, 0, 1);
  return [
    floor('sa-floor'), ...pegboard('sa-pb'), salt('sa-salt', V.GRAINS, l, { go: 1.0 }),
    ...(b >= 4 ? marked('sa-dye', V.MARKED, (l - 17.2) * 3.2) : []),
    ...plotBoard('sa'), baseLine('sa-base'),
    ...(b >= 2 ? [countBars('sa-bars', clampT((l - 8.6) / 1.2, 0.02, 1))] : []),
    ...(b >= 2 ? [txt('sa-c0', V.WALK.c0, [PB.x0 + PB.w * (5.5 / 11) - 0.14, PB.base + 1.83, -0.06], { h: 0.13, ink: 'gold', align: 'left' })] : []),
    ...(b >= 3 ? [txt('sa-c2', V.WALK.c2, [PB.x0 + PB.w * (6.5 / 11) - 0.02, PB.base + 1.54, -0.06], { h: 0.13, ink: 'gold', align: 'left' })] : []),
    above('sa-r0', `paths ${V.WALK.total}`, 0, HI),
    above('sa-r1', all < 1 ? 'grains falling' : '240 grains landed', 1, HI),
    ...slate('sa-pf', l, T5, [[0, 'Sₙ = s₁ + … + sₙ,  sₖ = ±1'], [1, `2¹⁰ = ${V.WALK.total} paths`], [2, 'end at 0: 5 up, 5 down'], [2, `C(10, 5) = ${V.WALK.c0},  P = ${V.WALK.p0}`], [3, `C(10, 6) = ${V.WALK.c2},  P = ${V.WALK.p2}`], [3, `+10: one path,  P = ${V.WALK.p10}`], [4, 'odd ends impossible: parity']], { h: 0.15 }),
  ];
}, (l) => [
  lab('dye', 'the dyed grain: one walk is any zigzag', [QB.cx, TOP + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
  lab('bars', 'the exact counts out of 1024', [PB.x0 + 1.0, TOP + 0.36, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
]);

// ================================================ spread: E[S²] = n =========================================================
const msBars = (id) => bars(id, V.EXH.means.map((m) => 0.17 * m), { thick: 0.05 });
const spreadSet = set('sd', (l) => {
  const b = beatOf(l, T5);
  const biased = V.BIAS.probs; const fair = V.WALK.counts.map((c) => c / 1024);
  return [
    floor('sd-floor'), ...pegboard('sd-pb'), salt('sd-salt', V.GRAINS, 100),
    ...plotBoard('sd'), baseLine('sd-base'),
    ...(b >= 1 && b < 4 ? [msBars('sd-ms')] : []),
    ...(b >= 2 && b < 4 ? [curve('sd-n', [[0.05, 0.17 * 1], [0.95, 0.17 * 10]], { straight: true, thick: 0.007 })] : []),
    ...(b === 3 ? [curve('sd-root', range(41).map((k) => { const n = 1 + (9 * k) / 40; return [(n - 0.5) / 10, 0.54 * Math.sqrt(n)]; }), { material: 'brass', thick: 0.01 })] : []),
    ...(b >= 4 ? [bars('sd-fair', fair.map((p) => 4.2 * p), { thick: 0.04 }), bars('sd-bias', biased.map((p) => 4.2 * p), { material: 'thread', tint: '#e0b04a', thick: 0.02, g: 50 })] : []),
    above('sd-r0', b >= 4 ? 'p = 0.6: a drift right' : b === 3 ? `RMS √10 = ${V.WALK.rms}` : 'mean of Sₙ² over all paths', 0, HI),
    above('sd-r1', b >= 4 ? `mean ${V.BIAS.mean}, variance ${V.BIAS.varr}` : b >= 1 ? 'n = 1 … 10: 1, 2, … 10' : 'the crowd from the last scene', 1, HI),
    ...slate('sd-pf', l, T5, [[0, 'Sₙ² = Σ sₖ² + Σⱼ≠ₖ sⱼsₖ'], [1, 'sₖ² = 1  ⇒  Σ sₖ² = n'], [1, 'E[sⱼsₖ] = E[sⱼ]E[sₖ] = 0'], [1, 'E[Sₙ²] = n'], [2, `all ${V.EXH.paths} paths: 1, 2, …, 10`], [3, `RMS √10 = ${V.WALK.rms}`], [4, `mean n(2p − 1) = ${V.BIAS.mean}`], [4, `variance 4np(1 − p) = ${V.BIAS.varr}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('stair', 'bars: enumerated; chalk line: n', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
]);

// ================================================ update: the crowd's rows ===================================================
/** The rows of the crowd on the board's 21 sites (−10 … 10), scaled so the first spread reads. */
const rowBars = (id, row, o = {}) => bars(id, row.map((v) => 2.2 * v), { thick: 0.04, ...o });
const updateSet = set('up', (l) => {
  const b = beatOf(l, T5);
  const n = b === 0 ? 0 : b === 1 ? clampT(Math.floor((l - 4.6) / 0.9), 0, 4) : b <= 3 ? 4 : 10;
  const bell = range(41).map((k) => { const s = -10 + k / 2; return [(s + 10.5) / 21, 2.2 * 2 * Math.exp(-(s * s) / 20) / Math.sqrt(2 * Math.PI * 10)]; });
  return [
    floor('up-floor'), ...pegboard('up-pb'), salt('up-salt', V.GRAINS, 100),
    ...plotBoard('up'), baseLine('up-base'),
    rowBars('up-row', V.ROWS[n]),
    ...(b === 3 ? [rowBars('up-next', V.ROWS[5], { material: 'thread', tint: '#e0b04a', thick: 0.018, g: 60 })] : []),
    ...(b >= 4 ? [curve('up-bell', bell, { thick: 0.008 })] : []),
    above('up-r0', `after ${n} step${n === 1 ? '' : 's'}`, 0, HI),
    above('up-r1', b >= 4 ? 'chalk: the bell, proved later' : n === 4 ? `${V.ROW4}  (sixteenths)` : 'half left, half right', 1, HI),
    ...slate('up-pf', l, T5, [[0, 'uᵢ = fraction at site i'], [1, 'uᵢ(n+1) = ½uᵢ₋₁(n) + ½uᵢ₊₁(n)'], [2, `4 steps: ${V.ROW4}  (/16)`], [3, 'Δuᵢ = ½(uᵢ₋₁ − 2uᵢ + uᵢ₊₁)'], [3, '= ½[(uᵢ₊₁ − uᵢ) − (uᵢ − uᵢ₋₁)]'], [4, 'variance nΔx² = 2Dt'], [4, 'D = Δx²/(2Δt)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('gold', 'gold: one step later; peaks fall, hollows fill', [PB.x0 + 1.0, TOP + 2.45, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
]);

// ================================================ ink: a drop on blotting paper ==============================================
const S = 0.12; // world units per unit of width on the paper
const inkT = (l) => (l < 12.6 ? 0.02 + 0.98 * clampT((l - 1.6) / 10.5, 0, 1) ** 2 : l < 16.8 ? 1 + 3 * clampT((l - 12.8) / 3.5, 0, 1) : 4 + 12 * clampT((l - 17.0) / 3.2, 0, 1));
const gaussPts = (t) => range(61).map((k) => { const x = -12 + (24 * k) / 60; return [k / 60, 3.0 * Math.exp(-(x * x) / (4 * t)) / Math.sqrt(4 * Math.PI * t)]; });
const inkSet = set('ik', (l) => {
  const b = beatOf(l, T5); const t = inkT(l); const w = Math.sqrt(2 * t);
  return [
    floor('ik-floor'), ...paper('ik-p'), ...dropper('ik-d', PP.cx, PP.cz),
    ...inkSpot('ik-ink', PP.cx, PP.cz, S * w),
    ...(b >= 4 ? V.WIDTH.map((s, i) => paperRing(`ik-ring${i}`, PP.cx, PP.cz, S * Number(s), { tint: i === 2 ? '#e0b04a' : '#c8b07a' })) : []),
    ...plotBoard('ik'), baseLine('ik-base'),
    ...(b >= 3 ? [curve('ik-u1', gaussPts(1), { thick: 0.006 }), ...(t > 3.9 ? [curve('ik-u4', gaussPts(4), { thick: 0.006 })] : [])] : []),
    curve('ik-u', gaussPts(Math.max(0.25, t)), { material: 'brass', thick: 0.012 }),
    above('ik-r0', `t = ${F(t, 2)}`, 0, { y: TOP + 2.2 }),
    above('ik-r1', `width √(2t) = ${F(w, 3)}`, 1, { y: TOP + 2.2 }),
    ...slate('ik-pf', l, T5, [[0, '∂(u dx)/∂t = J(x) − J(x + dx)'], [0, '∂u/∂t = −∂J/∂x'], [1, 'J = −D ∂u/∂x'], [2, '∂u/∂t = D ∂²u/∂x²'], [3, 'u = exp(−x²/4Dt)/√(4πDt)'], [3, 'width √(2Dt)'], [4, `t = 1, 4, 16: ${V.WIDTH.join(', ')}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('wick', 'real ink wicks along fibres and dries; the equation never dries', [PP.cx, TOP + 0.1, PP.cz + 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
  lab('same', 'the same 900 grains throughout: the total is kept', [PP.cx, TOP + 0.1, PP.cz + 0.95], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
]);

// ================================================ cups: the discrete equation ===============================================
const sampleAt = (run, t) => { const dt = run[1].t - run[0].t; const s = clampT(t / dt, 0, run.length - 1); const k = Math.min(run.length - 2, Math.floor(s)); const u = s - k; return { u: run[k].u.map((v, i) => v + (run[k + 1].u[i] - v) * u), total: run[k].total + (run[k + 1].total - run[k].total) * u }; };
const cupLevels = (l) => {
  const b = beatOf(l, T6);
  if (b <= 0) return { src: false, ...sampleAt(V.CUPS, 0), t: 0 };
  if (b <= 3) { const t = 40 * clampT((l - 4.6) / 11.5, 0, 1) ** 2; return { src: false, ...sampleAt(V.CUPS, t), t }; }
  const t = 120 * clampT((l - 17.0) / 7.0, 0, 1) ** 1.6; return { src: true, ...sampleAt(V.SRC, t), t };
};
const cupsSet = set('cu', (l) => {
  const b = beatOf(l, T6); const m = cupLevels(l);
  return [
    floor('cu-floor'), ...cupRow('cu-c', m.u), ...(m.src ? tap('cu-tap', 0, true, l) : []),
    ...plotBoard('cu'), baseLine('cu-base'),
    bars('cu-bars', m.u.map((v) => 0.8 * v), { thick: 0.06 }),
    ...(b === 3 ? [curve('cu-mean', [[0, 0.8 * 0.3], [1, 0.8 * 0.3]], { straight: true, thick: 0.007 })] : []),
    above('cu-r0', m.src ? 'source 0.3, leak 0.1' : 'one full cup, six empty', 0, { y: TOP + 2.3 }),
    above('cu-r1', `total ${F(m.total, 3)}`, 1, { y: TOP + 2.3 }),
    ...slate('cu-pf', l, T6, [[0, 'uᵢ′ = D(uᵢ₋₁ − 2uᵢ + uᵢ₊₁)'], [1, 'u₀′ = D(u₁ − u₀)'], [2, 'link i: +D(uᵢ₊₁ − uᵢ) to cup i'], [2, '−D(uᵢ₊₁ − uᵢ) to cup i + 1'], [3, '(Σuᵢ)′ = 0'], [3, `total ${V.CUPV.total}, level ${V.CUPV.mean}`], [4, '(Σu)′ = ΣX − AΣu  →  ΣX/A'], [5, 'uᵢ′ = 0: a tridiagonal system']], { h: 0.15 }),
  ];
}, (l) => [
  lab('tube', 'water in a tube can slosh; the equation\'s cups only even out', [cupX(3), TOP + 0.1, CR.z + 0.85], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
]);

// ================================================ step: Euler's limit =======================================================
const RS = [0.25, 0.5, 0.6];
const sloshAt = (l) => {
  const b = beatOf(l, T6);
  if (b <= 2) return { r: null, k: 0, u: V.SLOSH[0][0] };
  if (b === 3) { const q = clampT(Math.floor((l - 12.8) / 1.35), 0, 2); const k = clampT(Math.floor(((l - 12.8) - 1.35 * q) / 0.33), 0, 4); return { r: RS[q], k, u: V.SLOSH[q][k] }; }
  const k = clampT(Math.floor((l - 17.0) / 0.5), 0, 6); return { r: 0.6, k, u: V.SLOSH[2][k] };
};
const logPts = (sizes, n) => sizes.slice(0, n + 1).map((s, k) => [k / 20, 0.35 * (Math.log10(s) + 3.2)]);
const stepSet = set('st', (l) => {
  const b = beatOf(l, T6); const m = sloshAt(l); const lv = m.u.map((v) => Math.max(0, 1.2 + v));
  const shown = b >= 4 ? clampT(Math.floor((l - 17.0) * 6), 1, 20) : 20;
  return [
    floor('st-floor'), ...cupRow('st-c', lv.map((v) => Math.min(2.35, v))),
    ...plotBoard('st'), baseLine('st-base'),
    ...(b >= 4 ? [curve('st-lo', logPts(V.RIP_LO, shown), { material: 'brass', thick: 0.012 }), curve('st-hi', logPts(V.RIP_HI, shown), { material: 'thread', tint: '#e0b04a', thick: 0.01 }),
      curve('st-start', [[0, 0.35 * (Math.log10(0.01) + 3.2)], [1, 0.35 * (Math.log10(0.01) + 3.2)]], { straight: true, thick: 0.005 })] : []),
    above('st-r0', m.r === null ? 'levels high, low, high, …' : `r = ${F(m.r, 2)}, step ${m.k}`, 0, { y: TOP + 2.55 }),
    above('st-r1', m.r === null ? 'the alternating pattern (−1)ⁱ' : `factor ${F(1 - 4 * m.r, 2)} each step`, 1, { y: TOP + 2.55 }),
    ...slate('st-pf', l, T6, [[0, 'uᵢ ← uᵢ + r(uᵢ₋₁ − 2uᵢ + uᵢ₊₁)'], [1, '= r uᵢ₋₁ + (1 − 2r)uᵢ + r uᵢ₊₁'], [1, `r = 0.6: middle weight ${V.RIPPLE.weight}`], [2, 'uᵢ = (−1)ⁱ: bracket −4uᵢ'], [2, 'factor 1 − 4r;  |1 − 4r| ≤ 1'], [3, `0.25: ${V.AMP[0]}  0.5: ${V.AMP[1]}  0.6: ${V.AMP[2]}`], [5, `closed ends: r ≤ ${V.RIPPLE.limit}`], [5, `backward Euler: 1/(1 + 4r) = ${V.RIPPLE.implicit}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('method', 'the method, not the water, is unstable', [cupX(3), TOP + 0.1, CR.z + 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
  lab('logs', 'ripple size, log scale: brass r = 0.4, gold r = 0.6', [PB.x0 + 1.0, TOP + 2.5, 0.1], { tone: 'light', size: 'xs', alpha: win(l, 17.6, 18.2, 20.4, 20.8) }),
]);

export const SETS1 = { salt: saltSet, spread: spreadSet, update: updateSet, ink: inkSet, cups: cupsSet, step: stepSet };
export { sampleAt };
