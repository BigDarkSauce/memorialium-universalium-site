/**
 * Film rf05 (book cmrbf): its first six scenes as sets for the shared dive kit (stones, curve, halving, compasses, sixteen,
 * cost). The slope's crest is the exact solution e^(−t); every stone stands at the height Euler's or RK4's computed step put
 * it (ode.js), every compass needle reads the law's slope where it stands, and the chains at the right hang the computed
 * errors, magnified forty times (said on screen). The slates carry the derivation one line per caption.
 */
import { set, lab, win, floor, txt, TOP, range, slopeMap, slope, stoneRow, stoneAt, compass, ghost, angleOf, errorChain } from './rf05-kit.js';
import { rope, straightEdge } from './rf02-kit.js';
import { slate } from './rf02-sets.js';
import { chain } from '../../../../core/cinema/props.js';
import * as V from './rf05-values.js';

const F = V.fmt;
export const T4 = [0.4, 4.4, 8.4, 12.6]; export const T5 = [...T4, 16.8];
const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const samples = (traj) => traj.map((s) => ({ t: s.t, x: s.x[0] }));
const slopeAt = (t, x) => V.DECAY(t, [x])[0];
/** The walk on dx/dt = −x over [0, 1]: crest 1 → 0.368. */
export const M = slopeMap({ t0: 0, t1: 1, X0: -5.2, X1: -1.75, x0: 0.3, sy: 2.1, base: 0.12 });
const EU10 = samples(V.eulerRun(0.1)); const EU20 = samples(V.eulerRun(0.05)); const EU40 = samples(V.eulerRun(0.025));
const RK10 = samples(V.rk4Run(0.1)); const RK20 = samples(V.rk4Run(0.05));
const reading = (id, s, o = {}) => txt(id, s, [M.X0 + 0.1, TOP + 2.25, 0.6], { h: 0.17, ink: 'gold', align: 'left', ...o });
const base = (id, o = {}) => [floor(`${id}-floor`), ...slope(`${id}-sl`, V.EXACT, M, o)];
/** Magnified error chains standing at the right of the slope: [{ err, say }] hung from one brass rail, err × 40 long. */
const MAG = 40; const RAIL = [-1.1, TOP + 1.75, 0.3];
function gauges(id, list, o = {}) {
  const xs = list.map((_, i) => RAIL[0] + 0.28 * i); const x1 = xs.at(-1) + 0.2;
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [RAIL[0] - 0.25, TOP, RAIL[2]], b: [RAIL[0] - 0.25, RAIL[1], RAIL[2]], thick: 0.035, g: 14, ...o },
    { id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [RAIL[0] - 0.27, RAIL[1], RAIL[2]], b: [x1, RAIL[1], RAIL[2]], thick: 0.025, g: 14, ...o },
    ...list.flatMap((g, i) => (g.err * MAG > 0.03 ? [chain(`${id}-c${i}`, [xs[i], RAIL[1] - 0.01, RAIL[2]], [xs[i], RAIL[1] - g.err * MAG, RAIL[2]], { link: 0.05, thick: 0.009, material: 'brass', channel: 1, g: 16, float: 'a chain hung from the rail, forty times the error', ...o })] : [])),
    txt(`${id}-t`, 'error × 40', [RAIL[0] - 0.3, RAIL[1] + 0.22, RAIL[2] + 0.1], { h: 0.15, align: 'left', ...o }),
    ...list.map((g, i) => txt(`${id}-s${i}`, g.say, [RAIL[0] - 0.3, RAIL[1] - Math.max(...list.map((q) => Math.max(0.12, q.err * MAG))) - 0.25 - 0.22 * i, RAIL[2] + 0.1], { h: 0.15, ink: 'gold', align: 'left', ...o })),
  ];
}

// ================================================ stones: Euler's stride by stride ===========================================
const stonesSet = set('es', (l) => {
  const up = 1 + 10 * run(l, 4.6, 12.4); const k = Math.min(10, Math.floor(up) - 1); const p = EU10[k];
  return [
    ...base('es'),
    ...stoneRow('es-r', EU10, M, up, slopeAt, { from: 1 }),
    reading('es-rd', `t = ${F(p.t, 1)}   x = ${F(p.x, 6)}`, { from: 1 }),
    ...(l >= 12.6 ? [errorChain('es-ch', M, 1, Math.exp(-1), p.x), txt('es-tr', `chalk at t = 1: e⁻¹ = ${V.TRUE1}`, [M.X(0.45), TOP + 1.8, 0.6], { h: 0.16, ink: 'gold', align: 'left' })] : []),
    ...slate('es-pf', l, T5, [[0, 'x(t + dt) ≈ x(t) + dt x′(t)'], [0, 'xₙ₊₁ = xₙ + dt f(tₙ, xₙ)'], [1, 'compass: f(tₙ, xₙ), here −xₙ'], [2, 'xₙ₊₁ = xₙ − 0.1 xₙ = 0.9 xₙ'], [3, `x₁₀ = 0.9¹⁰ = ${V.EU01}`], [3, `e⁻¹ = ${V.TRUE1}`], [4, 'slope read only at the stone']], { h: 0.16 }),
  ];
}, (l) => [
  lab('needle', 'the compass: the slope at this stone', [M.X(0.2), 0.7, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('crest', 'chalk: the true path', [M.X(0.55), 0.05, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
  lab('look', 'no look ahead', [M.X(0.85), -1.4, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ================================================ curve: (1 − 1/n)ⁿ, the convex path, the local slip ============================
const curveSet = set('cv', (l) => {
  const tt = 0.1 + 0.8 * run(l, 4.6, 12.0); const xt = Math.exp(-tt); const k = -xt; const vis = (k * M.sy) / M.sx;
  return [
    ...base('cv'),
    ...stoneRow('cv-r', EU10, M, 11, slopeAt, { compass: false }),
    ...(l >= 4.4 ? [straightEdge('cv-se', M.X(tt), M.Y(xt), vis, 0.75, { z: M.ZC + 0.04, thick: 0.022, why: 'a straight-edge held as the tangent to the chalk crest' })] : []),
    ...(l >= 12.6 ? [txt('cv-ls', `first stride: ${V.AFTER1} vs ${V.EXP01}`, [M.X(0) - 0.1, M.Y(1) + 0.45, 0.6], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('cv-pf', l, T5, [[0, 'dt = 1/n:  x(1) ≈ (1 − 1/n)ⁿ'], [0, `n = 10: ${V.EU01};  1000: ${V.N1000}`], [1, 'x″ = e⁻ᵗ > 0: the path bends up'], [2, 'tangent below ⇒ every stone low'], [3, `e⁻⁰·¹ − ${V.AFTER1} = ${V.LOCAL}`], [3, `≈ (dt²/2) x″ = ${V.HALF_SQ}`], [4, '(T/dt) × dt² = T dt: order 1']], { h: 0.16 }),
  ];
}, (l) => [
  lab('tan', 'a tangent: it lies below the bending crest', [M.X(0.5), 0.55, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
]);

// ================================================ halving: three walks, three chains ==========================================
const HALVES = [EU10, EU20, EU40];
const halvingSet = set('hv', (l) => {
  const w = l < 3.0 ? 0 : l < 5.6 ? 1 : 2; const row = HALVES[w];
  const shown = V.EU_ERR.map((s, i) => ({ err: Number(s), say: s })).filter((_, i) => i <= w);
  return [
    ...base('hv'),
    ...stoneRow(`hv-r${w}`, row, M, row.length, null, { compass: false, s: [0.32, 0.24, 0.18][w] }),
    reading('hv-rd', `dt = ${[0.1, 0.05, 0.025][w]}: ${row.length - 1} strides`),
    ...gauges('hv-g', shown),
    ...slate('hv-pf', l, T5, [[0, `dt 0.1:   ${V.EU_ERR[0]}`], [0, `dt 0.05:  ${V.EU_ERR[1]}`], [0, `dt 0.025: ${V.EU_ERR[2]}`], [1, `ratios ${V.EU_RAT[0]}, ${V.EU_RAT[1]}  → 2`], [2, 'error ≈ C dtᵖ  ⇒  ratio 2ᵖ'], [2, 'p = 1: first order'], [3, 'large dt: the dt² term counts'], [4, 'tiny dt: rounding takes over']], { h: 0.16 }),
  ];
}, (l) => [
  lab('half', 'half the stride, half the chain', [-0.6, -0.15, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 6.0, 6.6, 8.0, 8.4) }),
]);

// ================================================ compasses: RK4's four looks on one stride ====================================
const H = 0.5; // our enlarged stride
const CM = slopeMap({ t0: 0, t1: 0.6, X0: -5.2, X1: -1.5, x0: 0.5, sy: 2.9, base: 0.15 });
const f1 = (t, x) => V.DECAY(t, [x])[0];
const k1 = f1(0, 1); const k2 = f1(H / 2, 1 + (H / 2) * k1); const k3 = f1(H / 2, 1 + (H / 2) * k2); const k4 = f1(H, 1 + H * k3);
export const STRIDE = Object.freeze({ k: [k1, k2, k3, k4], x: 1 + (H / 6) * (k1 + 2 * k2 + 2 * k3 + k4), truth: Math.exp(-H) });
const G = [{ t: H / 2, x: 1 + (H / 2) * k1, k: k2 }, { t: H / 2, x: 1 + (H / 2) * k2, k: k3 }, { t: H, x: 1 + H * k3, k: k4 }];
const compassesSet = set('ck', (l) => {
  const z = CM.ZS; const P = (t, x) => [CM.X(t), CM.Y(x), z];
  const gz = [z, z + 0.32, z];
  return [
    floor('ck-floor'), ...slope('ck-sl', V.EXACT, CM),
    ...stoneAt('ck-s0', CM.X(0), CM.Y(1), z),
    ...compass('ck-k1', P(0, 1), angleOf(CM, k1)),
    ...(l >= 4.4 ? [rope('ck-a', [CM.X(0), CM.Y(1) + 0.04, z], [CM.X(G[0].t), CM.Y(G[0].x), gz[0]], { thick: 0.007 }), ...ghost('ck-g0', CM.X(G[0].t), CM.Y(G[0].x), gz[0] + 0.12, angleOf(CM, G[0].k))] : []),
    ...(l >= 8.4 ? [rope('ck-b', [CM.X(0), CM.Y(1) + 0.04, z], [CM.X(G[1].t), CM.Y(G[1].x), gz[1]], { thick: 0.007 }), ...ghost('ck-g1', CM.X(G[1].t), CM.Y(G[1].x), gz[1] + 0.12, angleOf(CM, G[1].k)),
      rope('ck-c', [CM.X(0), CM.Y(1) + 0.04, z], [CM.X(G[2].t), CM.Y(G[2].x), gz[2]], { thick: 0.007 }), ...ghost('ck-g2', CM.X(G[2].t), CM.Y(G[2].x), gz[2] + 0.12, angleOf(CM, G[2].k))] : []),
    ...(l >= 12.6 ? [...stoneAt('ck-s1', CM.X(H), CM.Y(STRIDE.x), z + 0.3), rope('ck-d', [CM.X(0), CM.Y(1) + 0.04, z + 0.3], [CM.X(H), CM.Y(STRIDE.x) + 0.04, z + 0.3], { thick: 0.01, inset: 0.12 }),
      txt('ck-v', `stone ${F(STRIDE.x, 4)}; crest ${F(STRIDE.truth, 4)}`, [CM.X(0.18), TOP + 0.12, 0.95], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('ck-pf', l, T5, [[0, 'one stride dt from (t, x):'], [1, `k₁ = f(t, x) = ${F(k1, 4)}`], [1, `k₂ = f(t + dt/2, x + dt k₁/2) = ${F(k2, 4)}`], [2, `k₃ = f(t + dt/2, x + dt k₂/2) = ${F(k3, 4)}`], [2, `k₄ = f(t + dt, x + dt k₃) = ${F(k4, 4)}`], [3, 'x + dt (k₁ + 2k₂ + 2k₃ + k₄)/6'], [3, `= ${F(STRIDE.x, 6)};  e⁻⁰·⁵ = ${F(STRIDE.truth, 6)}`], [4, 'f(t) only: Simpson (1, 4, 1)/6']], { h: 0.15 }),
  ];
}, (l) => [
  lab('k1', 'k₁', [CM.X(0) - 0.15, 0.05, 0.7], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.2, 12.6) }),
  lab('k2', 'k₂ at a ghost stone', [CM.X(H / 2) - 0.2, -1.35, 0.7], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
  lab('k34', 'k₃ and k₄: two more ghosts', [CM.X(0.38), -1.4, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
  lab('ghost', 'dotted: never stood on', [CM.X(0.4), -1.4, 0.8], { tone: 'ember', size: 'xs', alpha: win(l, 17.2, 17.8, 20.4, 20.8) }),
]);

// ================================================ sixteen: RK4 stones on the crest ============================================
const sixteenSet = set('sx', (l) => {
  const two = l >= 4.4; const row = two ? RK20 : RK10;
  return [
    ...base('sx'),
    ...stoneRow(two ? 'sx-r2' : 'sx-r1', row, M, row.length, null, { compass: false, s: two ? 0.24 : 0.32 }),
    reading('sx-rd', two ? `RK4, dt = 0.05: ${F(row.at(-1).x, 9)}` : `RK4, dt = 0.1: ${V.RK_X}`),
    txt('sx-gap', 'gap thinner than the chalk', [M.X(0.6), TOP + 0.12, 0.95], { h: 0.15, ink: 'gold', align: 'left' }),
    ...slate('sx-pf', l, T5, [[0, `RK4 dt 0.1:  ${V.RK_X}`], [0, `e⁻¹:         ${V.TRUE9}`], [1, `errors ${V.RK_ERR[0]}`], [1, `   and ${V.RK_ERR[1]}`], [2, `ratio ${V.RK_RAT} ≈ 2⁴: order 4`], [3, 'x′ = −A x,  z = −A dt:'], [3, 'factor 1 + z + z²/2 + z³/6 + z⁴/24'], [4, `z = −0.1: ${V.AMP01}`], [4, `e⁻⁰·¹ =   ${V.EXP01_7}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('on', 'every stone on the crest', [M.X(0.5), 0.15, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

// ================================================ cost: equal work, unequal error =============================================
const costSet = set('co', (l) => [
  ...base('co'),
  ...(l >= 4.4 ? stoneRow('co-e', EU40, M, EU40.length, null, { compass: false, s: 0.18, tint: '#8c8478' }) : []),
  ...(l >= 4.4 ? stoneRow('co-k', RK10, M, RK10.length, null, { compass: false, s: 0.3, z: M.ZS + 0.32 }) : []),
  ...(l >= 4.4 ? gauges('co-g', [{ err: V.EQ.euler, say: `Euler ${V.EQ_SHOW.euler}` }, { err: V.EQ.rk4, say: `RK4 ${V.EQ_SHOW.rk4}` }]) : []),
  ...(l >= 4.4 ? [reading('co-rd', '40 small strides; 10 large ones')] : []),
  ...slate('co-pf', l, T5, [[0, 'per 0.1: four readings of f'], [1, `Euler dt 0.025:  ${V.EQ_SHOW.euler}`], [1, `RK4   dt 0.1:    ${V.EQ_SHOW.rk4}`], [2, `ratio ${V.EQ_SHOW.gain}`], [3, `error ÷ 10: Euler × 10, RK4 × ${V.TENTH}`], [4, 'needs four smooth derivatives']], { h: 0.16 }),
], (l) => [
  lab('short', 'RK4\'s chain: too short to draw', [-0.3, -0.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);
void range;

export const SETS1 = { stones: stonesSet, curve: curveSet, halving: halvingSet, compasses: compassesSet, sixteen: sixteenSet, cost: costSet };
