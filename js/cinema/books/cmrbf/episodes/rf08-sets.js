/**
 * Film rf08 (book cmrbf): its first seven scenes as sets for the shared dive kit (stream, unique, rk4, wheels, choose, rest,
 * trays). Every leaf stands where the computed RK4 trajectory puts it at the scene's model time, every ripple arrow is the
 * field's direction, the wheels turn by the integral of the computed speeds, the sluices open by the computed inhibition,
 * the beads stand at the computed rest points and the marble rides the computed solution on sand raked to its surface.
 * The slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, TOP, go, board, BZ, P, FL, head, FP, POOL, pool, leaf, trail, current, mill, MILL, axes, field, pathOn, beads, nullclines, tray, onSand, marble, raked, along, range } from './rf08-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import * as V from './rf08-values.js';

const { R, L } = V;
const HY = TOP + 0.7; const HZ = -1.95; // a row of words standing behind floor things
const row = (id, s, k = 0, o = {}) => head(id, s, o.x ?? -4.75, HY + 0.28 * (1 - k), { z: HZ, ink: k ? 'chalk' : 'gold', h: o.h ?? 0.19 });
const dirOf = (f, p) => { const v = f(p); return Math.hypot(...v) > 1e-9 ? v : [1, 0]; };
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));

// ================================================ stream: leaves on a still pool ===========================================
const PF = { cx: POOL.cx, cz: POOL.cz, u: 1.35, y: POOL.y };
const leafAt = (id, pf, r, t, f, o) => leaf(id, pf, R.pointAt(r, t), dirOf(f, R.pointAt(r, t)), o);
const S11 = R.run(V.SINKF, [1, 1], { dt: 0.01, T: 5 });
const streamSet = set('st', (l) => {
  const tm = l < 12.6 ? 0 : clampT((l - 12.9) * 0.62, 0, 5);
  const t11 = l < 16.8 ? tm : clampT(Math.min(tm, (l - 16.8) * 0.6 + 0.0), 0, 0.7);
  const drift = l >= 12.6;
  return [
    floor('st-floor'), ...pool('st-pool'),
    ...(l >= 8.4 ? [current('st-cur', PF, V.SINKF)] : []),
    leafAt('st-leaf-s', PF, S11, l < 16.8 ? tm : t11, V.SINKF, { tint: '#c9a43a' }),
    ...(drift ? V.LEAVES.flatMap((r, i) => [leafAt(`st-leaf-${i}`, PF, r, tm, V.SINKF), trail(`st-trail-${i}`, PF, R.upTo(r, tm, 40))]) : []),
    ...(l >= 16.8 ? [trail('st-trail-s', PF, R.upTo(S11, t11, 40), { material: 'thread', tint: '#e0b04a', channel: 3 })] : []),
    row('st-r0', l < 4.4 ? 'one state: (x, y) = (1, 1)' : l < 8.4 ? 'the plane of all states' : l < 12.6 ? 'arrows (f, g) = (−x, −2y)' : l < 16.8 ? 'eight leaves, eight paths' : `t = 0.7: ${V.STREAM.at07}`, 0),
    ...(l >= 12.6 ? [row('st-r1', 'paths: parabolas to the still point', 1)] : []),
    ...slate('st-pf', l, T5, [[0, 'state (x, y)'], [1, 'x′ = f(x, y),  y′ = g(x, y)'], [1, 'x″ = −x  is  x′ = y, y′ = −x'], [2, `here (1, 1) → ${V.STREAM.a11}`], [2, `     (1, −1) → ${V.STREAM.a1m}`], [3, 'x = x₀e⁻ᵗ,  y = y₀e⁻²ᵗ'], [3, 'y/y₀ = (x/x₀)²: parabolas'], [4, `RK4, t = 0.7: ${V.STREAM.at07}`], [4, `0.4966² = ${V.STREAM.sq}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('still', 'the still point: an equilibrium', [POOL.cx, TOP + 0.2, POOL.cz + 2.0], { tone: 'light', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

// ================================================ unique: one path through each point ======================================
const uniqueSet = set('un', (l) => {
  const tn = l < 4.4 ? 0 : clampT((l - 4.7) * 1.2, 0, 4.5);
  const gust = l >= 12.6; const tg = clampT((l - 12.9) * 0.9, 0, 3);
  return [
    floor('un-floor'), ...pool('un-pool'),
    current('un-cur', PF, V.SINKF, { alpha: gust ? 0.35 : 1 }),
    ...(!gust ? V.LEAVES.flatMap((r, i) => [trail(`un-trail-${i}`, PF, R.upTo(r, 5, 40), { alpha: i === 0 ? 1 : 0.6 }), leafAt(`un-leaf-${i}`, PF, r, 5, V.SINKF)]) : []),
    ...(l >= 4.4 && !gust ? [leafAt('un-leaf-n', PF, V.NINTH, tn, V.SINKF, { tint: '#c9a43a' }), trail('un-trail-n', PF, R.upTo(V.NINTH, tn, 40), { material: 'thread', tint: '#e0b04a', channel: 3, thick: 0.011 })] : []),
    ...(gust ? V.GUSTS.flatMap((r, i) => [trail(`un-gt-${i}`, PF, R.upTo(r, tg, 60), { material: 'thread', tint: i ? '#d98a3a' : '#e0b04a', channel: 3, thick: 0.011 }), leaf(`un-gl-${i}`, PF, R.pointAt(r, tg), V.GUST(i ? 2.1 + tg : tg, R.pointAt(r, tg)), { tint: i ? '#d98a3a' : '#c9a43a' })]) : []),
    row('un-r0', l < 4.4 ? 'one path through each point' : l < 8.4 ? 'the ninth leaf joins a path' : l < 12.6 ? 'x′ = 3∛(x²): two answers' : 'a gust: the field changes in time', 0),
    ...(gust ? [row('un-r1', 'two leaves from one point, two ways', 1)] : []),
    ...slate('un-pf', l, T4, [[0, 'f, g with continuous slopes ⇒'], [0, 'one solution through each point'], [1, 'two paths meeting at p: two'], [1, 'solutions through p: impossible'], [1, 'so no crossings, no chaos in 2D'], [2, 'x′ = 3∛(x²),  x(0) = 0'], [2, `x = 0  and  x = t³: (t³)′ = 3t²`], [2, 'slope 2/∛x: infinite at 0'], [3, 'x′ = f(x, t): arrows move']], { h: 0.15 }),
  ];
}, (l) => [
  lab('gust', 'a field that moves with time', [POOL.cx, TOP + 0.2, POOL.cz + 2.0], { tone: 'gold', size: 'xs', alpha: win(l, 14.0, 14.6, 15.8, 16.2) }),
]);

// ================================================ rk4: following the arrows by steps =======================================
const PK = { cx: POOL.cx, cz: POOL.cz, u: 1.2, y: POOL.y };
const MF = R.linear(V.MSYM);
/** The four RK4 slopes of one big step (h = 0.5, our example) from (1, 0) under M, each drawn at the point it is sampled. */
const K = (() => { const h = 0.5; const x = [1, 0]; const k1 = MF(x); const p2 = L.add(x, L.scale(h / 2, k1)); const k2 = MF(p2); const p3 = L.add(x, L.scale(h / 2, k2)); const k3 = MF(p3); const p4 = L.add(x, L.scale(h, k3)); const k4 = MF(p4); return [[x, k1], [p2, k2], [p3, k3], [p4, k4]]; })();
const rk4Set = set('rk', (l) => {
  const circling = l >= 8.4; const tM = clampT((l - 4.8) / 2.6, 0, 1);
  const te = clampT((l - 8.8) * 1.8, 0, 6.3); const tr = clampT((l - 12.9) * 1.8, 0, 6.3);
  return [
    floor('rk-floor'), ...pool('rk-pool'),
    current('rk-cur', PK, circling ? V.CIRCLE : MF),
    ...(!circling && l < 4.4 ? K.map(([p, k], i) => trail(`rk-k${i}`, PK, [p, L.add(p, L.scale(0.18, k))], { material: 'thread', tint: ['#e0b04a', '#d98a3a', '#d98a3a', '#e0b04a'][i], channel: 3, thick: 0.013 })) : []),
    ...(!circling && l >= 4.4 ? [leafAt('rk-leaf', PK, V.MRUN, tM, MF, { tint: '#c9a43a' }), trail('rk-tr', PK, R.upTo(V.MRUN, tM, 40), { material: 'thread', tint: '#e0b04a', channel: 3 }),
      { id: 'rk-pin', float: 'a brass ring floating at the exact point', kind: 'ring', material: 'brass', channel: 1, pos: FP(PK, V.EXACT_AT(1), 0.01), rot: [Math.PI / 2, 0, 0], radius: 0.06, thick: 0.012, g: 20 }] : []),
    ...(circling ? [trail('rk-eu', PK, R.upTo(V.EULER_RUN, te, 64), { material: 'thread', tint: '#d98a3a', channel: 3, thick: 0.011 }), leaf('rk-leaf-e', PK, R.pointAt(V.EULER_RUN, te), V.CIRCLE(R.pointAt(V.EULER_RUN, te)), { tint: '#d98a3a' })] : []),
    ...(l >= 12.6 ? [trail('rk-r4', PK, R.upTo(V.RK4_RUN, tr, 64), { material: 'leaf', thick: 0.011 }), leaf('rk-leaf-r', PK, R.pointAt(V.RK4_RUN, tr), V.CIRCLE(R.pointAt(V.RK4_RUN, tr)))] : []),
    row('rk-r0', l < 4.4 ? 'one RK4 step: four arrows' : l < 8.4 ? `t = 1: ${V.RK.at1}` : l < 12.6 ? `Euler, 63 steps: r = ${V.TURN_S.euler}` : `RK4, 63 steps: r = ${V.TURN_S.rk4}`, 0),
    ...(l >= 4.4 && l < 8.4 ? [row('rk-r1', 'the brass ring: the exact value', 1)] : []),
    ...(l >= 12.6 ? [row('rk-r1b', `Euler: r = ${V.TURN_S.euler}`, 1)] : []),
    ...slate('rk-pf', l, T4, [[0, 'k₁ = f(x),  k₂ = f(x + h k₁/2)'], [0, 'k₃ = f(x + h k₂/2),  k₄ = f(x + h k₃)'], [0, 'x + h (k₁ + 2k₂ + 2k₃ + k₄)/6'], [1, `M, h = 0.01, t = 1: ${V.RK.at1}`], [1, `exact: ${V.RK.exact}`], [2, 'x′ = −y, y′ = x: circles'], [2, `Euler: r × √(1 + h²) = ×${V.TURN_S.grow}`], [2, `63 steps: r = ${V.TURN_S.euler}`], [3, `RK4: r = ${V.TURN_S.rk4}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('k', 'h = 0.5 here, so the four arrows show', [POOL.cx, TOP + 0.2, POOL.cz + 2.0], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
]);

// ================================================ the board and the mill ===================================================
export const PLB = { ox: -2.27, oy: -1.55, u: 1.9 }; const HI = [1.1, 1.1];
export const millBoard = (id) => [...board(`${id}-bd`, -1.2, 2.6), ...axes(`${id}-ax`, PLB, [0, 0], HI, ['x', 'y'])];
const K_TURN = 1.6;
/** The mill driven by the state p, with wheel angles from speeds integrated so far. */
export function millAt(id, a, p, angL, angR, t) {
  return mill(id, { turnL: -angL, turnR: angR, liftL: Math.max(0, 1 - a * p[1]), liftR: Math.max(0, 1 - a * p[0]), flowL: Math.min(1, p[0]), flowR: Math.min(1, p[1]), t });
}
/** Wheel angles along run r up to model time tm (speeds x and y), after `pre` seconds of turning at the start's speeds. */
const angles = (r, tm, pre) => [K_TURN * (r.pts[0][0] * pre + R.integral(r, (p) => p[0], tm)), K_TURN * (r.pts[0][1] * pre + R.integral(r, (p) => p[1], tm))];
const top = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -2.45, 0.98 + 0.24 * (1 - k), BZ + 0.15], { h: o.h ?? 0.15, ink: k ? 'chalk' : 'gold', align: 'left' });

// ================================================ wheels: two mill wheels on one river ======================================
const wheelsSet = set('wh', (l) => {
  const a = V.A_SHARE; const runs = V.SHARE_RUNS; const tm = l < 12.6 ? 0 : clampT((l - 12.9) * 3.2, 0, 40);
  const p = R.pointAt(runs[0], tm); const [aL, aR] = angles(runs[0], tm, Math.min(l, 12.9));
  return [
    floor('wh-floor'), ...millAt('wh-mill', a, p, aL, aR, l), ...millBoard('wh'),
    ...(l >= 4.4 ? [field('wh-fd', PLB, V.Ph.competition(a), [0, 0], HI), ...nullclines('wh-nc', PLB, a)] : []),
    ...(l >= 8.4 ? [beads('wh-eq', PLB, V.EQ.share.map((e) => e.x))] : []),
    ...(l >= 12.6 ? runs.map((r, i) => pathOn(`wh-p${i}`, PLB, R.upTo(r, tm, 50), { tint: ['#e0b04a', '#d98a3a', '#c8423a'][i] })) : []),
    beads('wh-now', PLB, [p], { material: 'gold', r: 0.05, channel: 3 }),
    top('wh-t0', l < 4.4 ? 'x: left wheel,  y: right wheel' : l < 8.4 ? 'red: x′ = 0,  amber: y′ = 0' : l < 12.6 ? 'brass beads: the rest points' : `a = 0.5: all to ${V.COMP.co}`, 0),
    ...(l >= 12.6 ? [top('wh-t1', `now (${V.fmt(p[0], 2)}, ${V.fmt(p[1], 2)})`, 1)] : []),
    ...slate('wh-pf', l, T5, [[0, 'x′ = x(1 − x − a y)'], [0, 'y′ = y(1 − y − a x)'], [1, 'x′ = 0:  x = 0  or  x + a y = 1'], [1, 'y′ = 0:  y = 0  or  y + a x = 1'], [2, '(x − y)(1 − a) = 0 ⇒ x = y'], [2, 'x = y = 1/(1 + a)'], [3, `a = 0.5: ends ${V.COMP.co}`], [4, 'self 1  >  other 0.5']], { h: 0.15 }),
  ];
}, (l) => [
  lab('sl', 'each sluice: water left for its wheel', [MILL.PX, TOP + 0.85, MILL.PZ], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 4.0, 4.4) }),
]);

// ================================================ choose: greedy sluices ===================================================
const runIn = (l) => (l < 6.4 ? [0, 4.6] : l < 8.4 ? [1, 6.4] : l < 12.6 ? [2, 8.6] : [0, 12.8]);
const chooseSet = set('ch', (l) => {
  const a = V.A_CHOOSE; const runs = V.CHOOSE_RUNS; const [k, t0] = runIn(l); const tm = l < 4.4 ? 0 : clampT((l - t0) * 22, 0, 40);
  const shown = l < 4.4 ? 0 : l < 6.4 ? 1 : l < 8.4 ? 2 : 3;
  const p = R.pointAt(runs[k], tm); const [aL, aR] = angles(runs[k], tm, 1.5);
  return [
    floor('ch-floor'), ...millAt('ch-mill', a, p, aL, aR, l), ...millBoard('ch'),
    field('ch-fd', PLB, V.Ph.competition(a), [0, 0], HI), ...nullclines('ch-nc', PLB, a), beads('ch-eq', PLB, V.EQ.choose.map((e) => e.x)),
    ...range(shown).map((i) => pathOn(`ch-p${i}`, PLB, R.upTo(runs[i], i === k && l < 12.6 ? tm : 40, 50), { tint: ['#e0b04a', '#d98a3a', '#c8423a'][i] })),
    ...(l >= 12.6 ? [{ id: 'ch-diag', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(PLB, [0, 0], 0.012), P(PLB, [1.08, 1.08], 0.012)]], thick: 0.012, g: 40 },
      txt('ch-bx', 'x wins', [PLB.ox + PLB.u * 0.62, PLB.oy + PLB.u * 0.18, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' }), txt('ch-by', 'y wins', [PLB.ox + PLB.u * 0.08, PLB.oy + PLB.u * 0.8, BZ + 0.15], { h: 0.13, ink: 'gold', align: 'left' })] : []),
    beads('ch-now', PLB, [p], { material: 'gold', r: 0.05, channel: 3 }),
    top('ch-t0', l < 4.4 ? 'a = 2: the lines swap order' : l < 8.4 ? '(0.3, 0.2) → (1, 0)' : l < 12.6 ? `(0.25, 0.25) → ${V.COMP.coC}` : 'diagonal: edge of two basins', 0),
    ...(l >= 4.4 && l < 8.4 ? [top('ch-t1', '(0.2, 0.3) → (0, 1)', 1)] : []),
    ...slate('ch-pf', l, T5, [[0, 'a = 2:  x + 2y = 1  meets x = 0 at 0.5'], [0, '        y + 2x = 1  meets x = 0 at 1'], [1, `(0.3, 0.2) → ${V.COMP.chooseEnds[0]}`], [1, `(0.2, 0.3) → ${V.COMP.chooseEnds[1]}`], [2, `(0.25, 0.25) → ${V.COMP.chooseEnds[2]}`], [3, 'swap x and y: the same law'], [3, 'so x = y stays x = y']], { h: 0.15 }),
  ];
}, (l) => [
  lab('stock', 'water is shared; inhibition is not', [-1.2, -1.82, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.6, 21) }),
]);

// ================================================ rest: at rest is not stable ===============================================
const restSet = set('rs', (l) => {
  const a = V.A_CHOOSE; const r = V.REST_RUN; const tm = l < 4.4 ? 0 : clampT((l - 4.6) * 12, 0, 60); const p = R.pointAt(r, tm); const [aL, aR] = angles(r, tm, Math.min(l, 4.6));
  return [
    floor('rs-floor'), ...millAt('rs-mill', a, p, aL, aR, l), ...millBoard('rs'),
    field('rs-fd', PLB, V.Ph.competition(a), [0, 0], HI), ...nullclines('rs-nc', PLB, a), beads('rs-eq', PLB, V.EQ.choose.map((e) => e.x)),
    ...(l >= 4.4 ? [pathOn('rs-p', PLB, R.upTo(r, tm, 60))] : []),
    beads('rs-now', PLB, [p], { material: 'gold', r: 0.05, channel: 3 }),
    top('rs-t0', l < 4.4 ? 'at (1/3, 1/3) both rates are 0' : `gap 0.5 at t = ${V.REST.t}`, 0),
    ...(l >= 4.4 ? [top('rs-t1', `x − y = ${V.fmt(p[0] - p[1], 3)}`, 1)] : []),
    ...slate('rs-pf', l, [0.4, 4.4, 8.6], [[0, 'start (1/3 + 10⁻⁶, 1/3)'], [1, `x − y > 0.5 at t = ${V.REST.t}`], [1, `growth exp(t/3): 3 ln 10⁶ ≈ ${V.REST.guess}`], [2, 'stable: ∀ε ∃δ: |x₀ − x*| < δ'], [2, '  ⇒ |x(t) − x*| < ε for all t']], { h: 0.15 }),
  ];
});

// ================================================ trays: a marble on raked sand ============================================
export const TRB = Object.freeze({ cx: -3.0, cz: 0.35, u: 0.95, half: 1.15, k: 0.06, h: (p) => p[0] * p[0] - p[0] * p[1] + p[1] * p[1] });
const traysSet = set('tr', (l) => {
  const t = l < 12.6 ? 0 : l < 16.8 ? clampT((l - 12.9) / 2.4, 0, 1) : 1 + clampT((l - 17.0) * 1.0, 0, 3);
  const x = R.pointAt(V.TRAY_RUN, t); const slow = L.scale(0.5 * Math.exp(-t), [1, 1]); const fast = L.scale(0.5 * Math.exp(-3 * t), [1, -1]);
  return [
    floor('tr-floor'), ...tray('tr-tray', TRB, { g: 900 }),
    ...(l >= 4.4 ? [raked('tr-e1', TRB, along([-1.1, -1.1], [1.1, 1.1])), raked('tr-e2', TRB, along([-1.1, 1.1], [1.1, -1.1]))] : []),
    ...(l >= 8.4 && l < 16.8 ? [raked('tr-c1', TRB, along([0, 0], slow, 8), { material: 'thread', tint: '#e0b04a', channel: 3, thick: 0.012 }), raked('tr-c2', TRB, along(slow, L.add(slow, fast), 8), { material: 'thread', tint: '#d98a3a', channel: 3, thick: 0.012 })] : []),
    ...(l >= 12.6 ? [raked('tr-path', TRB, R.upTo(V.TRAY_RUN, t, 50), { material: 'thread', tint: '#c8423a', channel: 3, thick: 0.01 })] : []),
    marble('tr-marble', onSand(TRB, x)),
    row('tr-r0', l < 4.4 ? 'start (1, 0) on sand raked to M' : l < 8.4 ? 'lines (1, 1) and (1, −1)' : l < 12.6 ? 'gold 0.5(1, 1), amber 0.5(1, −1)' : l < 16.8 ? `t = ${V.fmt(t, 2)}: (${V.fmt(x[0], 4)}, ${V.fmt(x[1], 4)})` : 'in along the diagonal', 0),
    ...slate('tr-pf', l, T5, [[0, 'x = v·exp(λt):  x′ = λ x'], [0, 'λ v·exp(λt) = M v·exp(λt)'], [0, '  ⇔  M v = λ v'], [1, `λ² + 4λ + 3 = 0:  λ = ${V.EIGM.l1}, ${V.EIGM.l2}`], [1, 'v = (1, 1),  (1, −1)'], [2, 'x = c₁e⁻ᵗ(1, 1) + c₂e⁻³ᵗ(1, −1)'], [2, 'c₁ + c₂ = 1,  c₁ − c₂ = 0'], [3, `t = 1: ${V.FIT.slow} ± ${V.FIT.fast}`], [3, `x(1) = ${V.FIT.at1}`], [4, 'e⁻³ᵗ dies first']], { h: 0.15 }),
  ];
}, (l) => [
  lab('first', 'a marble has inertia; this state does not', [TRB.cx, TOP + 0.3, TRB.cz + 1.3], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 20.6, 21) }),
]);

void BZ; void go;
export { row };
export const SETS1 = { stream: streamSet, unique: uniqueSet, rk4: rk4Set, wheels: wheelsSet, choose: chooseSet, rest: restSet, trays: traysSet };
