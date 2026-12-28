/**
 * Film rf09 (book cmrbf): its first six scenes as sets for the shared dive kit (bowls, honey, rings, silent, lasalle, siphons).
 * The marble stands where the computed swing or creep puts it, on a surface turned or raked to the function it descends; the
 * wax rings are level circles of E; the mercury columns stand at the computed values; the jars hold the computed activities of
 * the shunting network and the gauge its computed V. The slates carry the derivations one line per caption.
 */
import { set, lab, win, floor, txt, TOP, head, tray, onSand, marble, raked, glassBowl, range, sandBowl, gauge, waxRings, bench, jars, siphons, JARS, levelY } from './rf09-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import * as V from './rf09-values.js';

const F = V.fmt;
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));
const HY = TOP + 0.7; const HZ = -1.95; // a row of words standing behind floor things
export const row = (id, s, k = 0, o = {}) => head(id, s, o.x ?? -4.75, HY + 0.28 * (1 - k), { z: HZ, ink: k ? 'chalk' : 'gold', h: o.h ?? 0.19 });
/** A row of words above standing things. */
export const above = (id, s, k = 0, o = {}) => head(id, s, o.x ?? -4.6, (o.y ?? TOP + 2.25) - 0.26 * k, { z: o.z ?? 0.3, ink: k ? 'chalk' : 'gold', h: o.h ?? 0.17 });

// ================================================ bowls: a marble in a sand bowl ============================================
const BOWL = sandBowl('bw-bowl', -3.25, 0.3, 1.15, 0.5);
const XW = 1.0; // world units per unit of x
/** The swing at model time t: position x, speed v, energy E. */
export const swingAt = (t) => { const p = V.at(V.SWING, t, V.SWING_DT); return { x: p[0], v: p[1], E: (p[0] ** 2 + p[1] ** 2) / 2 }; };
const eGauge = (id, E, o = {}) => gauge(id, -1.5, 0.3, E / 0.5, [{ v: 1, say: 'E 0.5' }, { v: 0, say: '0' }], { H: 1.5, ...o });
const bowlsSet = set('bw', (l) => {
  const tm = clampT((l - 0.6) * 0.53, 0, 10); const s = swingAt(tm);
  return [
    floor('bw-floor'), ...BOWL.pieces,
    marble('bw-marble', BOWL.surf(XW * s.x), { r: 0.09 }),
    ...(l >= 4.4 ? eGauge('bw-gauge', s.E) : []),
    above('bw-r0', l < 4.4 ? 'position x, speed v' : `E = ${F(s.E, 4)}`, 0, { y: TOP + 1.55 }),
    above('bw-r1', `t = ${F(tm, 1)}`, 1, { y: TOP + 1.55 }),
    ...slate('bw-pf', l, T5, [[0, 'x′ = v,  v′ = −x − c v'], [1, 'E = (v² + x²)/2'], [2, 'dE/dt = v v′ + x x′'], [2, '      = v(−x − c v) + x v'], [2, '      = −c v²  ≤ 0'], [3, 'c = 0.5,  (x, v) = (1, 0)'], [3, `E(5) = ${V.ENERGY.e5},  E(10) = ${V.ENERGY.e10}`], [4, `RK4, ${V.ENERGY.steps} steps: ${V.ENERGY.rises} rises`], [4, 'dE/dt = 0 only where v = 0']], { h: 0.15 }),
  ];
}, (l) => [
  lab('trade', 'height up, speed down: only the total never rises', [-3.25, TOP + 0.95, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ================================================ honey: a gradient system ==================================================
const TRH = Object.freeze({ cx: -3.1, cz: 0.35, u: 0.85, half: 1.15, k: 0.075, h: V.VG });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const honeyCloud = (id, o = {}) => ({ id, kind: 'cloud', material: 'honey', body: false, g: 900, k: 1.0, points: (j) => onSand(TRH, [(hash(j, 11) * 2 - 1) * TRH.half, (hash(j, 13) * 2 - 1) * TRH.half], 0.004), ...o });
/** Points of the ellipse V = c (clipped to the tray). */
const ellipse = (c) => { const rx = Math.sqrt(2 * c); return range(49).map((k) => { const a = (k / 48) * Math.PI * 2; return [rx * Math.cos(a), (rx / 2) * Math.sin(a)]; }); };
const honeySet = set('hn', (l) => {
  const tm = clampT((l - 8.7) * 0.5, 0, 3); const p = V.at(V.CREEP, tm, V.CREEP_DT);
  return [
    floor('hn-floor'), ...tray('hn-tray', TRH, { sand: false }), honeyCloud('hn-honey'),
    ...[0.08, 0.32, 0.6].map((c, i) => raked(`hn-lv${i}`, TRH, ellipse(c), { material: 'thread', tint: '#e0b04a', channel: 1, thick: 0.007 })),
    ...(l >= 8.4 ? [raked('hn-path', TRH, V.pathTo(V.CREEP, tm, V.CREEP_DT, 50), { material: 'thread', tint: '#c8423a', channel: 3, thick: 0.01 })] : []),
    marble('hn-marble', onSand(TRH, p), { r: 0.07 }),
    row('hn-r0', l < 8.4 ? 'gold threads: level lines of V' : `V = ${F(V.VG(p), 4)}`, 0),
    row('hn-r1', l < 8.4 ? 'the marble creeps across them' : `(${F(p[0], 4)}, ${F(p[1], 4)}), t = ${F(tm, 2)}`, 1),
    ...slate('hn-pf', l, T5, [[0, 'thick honey: no speed to keep'], [1, 'x′ = −∇V'], [1, 'dV/dt = Σ ∂V/∂xᵢ · xᵢ′ = −|∇V|²'], [2, 'V = (x² + 4y²)/2:  x′ = −x, y′ = −4y'], [2, `t = 1: ${V.GRAD.end}, V ${V.GRAD.v1}`], [3, 'J = −(∂²V/∂xᵢ∂xⱼ): symmetric'], [3, 'real eigenvalues: no spiral'], [4, 'sand bowl: J = [[0, 1], [−1, −0.5]]'], [4, `λ = ${V.OSC_EIG}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('cal', 'no calories here: V is a bookkeeping height', [-3.1, TOP + 1.0, -0.5], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 18.9, 19.3) }),
]);

// ================================================ rings: wax rings in a glass bowl ==========================================
export const GB = glassBowl('rg-glass', [-3.2, 0.3], 1.05, 0.42, 0.8);
export const RHOS = [0.5, 0.3, 0.15, 0.05].map((E) => Math.sqrt(2 * E));
/** The bowl, its wax rings (ring k lit gold) and the marble at state (x, v) with its path so far. */
export function ringBowl(id, tm, lit = -1, o = {}) {
  const s = V.at(V.SWING, tm, V.SWING_DT);
  return [
    ...glassBowl(`${id}-glass`, [-3.2, 0.3], 1.05, 0.42, 0.8).pieces,
    ...waxRings(`${id}-wax`, GB.surf, RHOS, { tints: RHOS.map((_, k) => (k === lit ? '#e0b04a' : undefined)) }),
    ...(tm > 0.05 ? [{ id: `${id}-path`, float: 'a path drawn on the glass', kind: 'tubes', material: 'thread', channel: 3, tint: '#c8423a', paths: [V.pathTo(V.SWING, tm, V.SWING_DT, 60).map((q) => GB.surf(q, 0.014))], thick: 0.008, g: 50 }] : []),
    marble(`${id}-marble`, GB.surf(s), { r: 0.065, ...o }),
  ];
}
const ringsSet = set('rg', (l) => {
  const tm = clampT((l - 8.7) * 0.9, 0, 10); const s = swingAt(tm);
  return [
    floor('rg-floor'), ...ringBowl('rg-b', tm, l >= 4.4 && l < 8.4 ? 1 : -1),
    row('rg-r0', l < 4.4 ? 'across: position x; up the page: speed v' : l < 8.4 ? 'a ring: one value of V = E' : `V = ${F(s.E, 4)}`, 0),
    ...(l >= 8.4 ? [row('rg-r1', `t = ${F(tm, 1)}`, 1)] : []),
    ...slate('rg-pf', l, T5, [[0, 'V(x*) = 0,  V(x) > 0 for x ≠ x*'], [0, 'dV/dt = ∇V · F ≤ 0 near x*'], [1, 'level set: all x with V(x) = m'], [2, 'ε given; m = least V on |x − x*| = ε'], [2, 'δ small: V < m inside |x − x*| < δ'], [2, 'V never rises ⇒ never reaches m'], [3, 'dV/dt < 0 ⇒ V → 0 ⇒ x → x*'], [4, 'x′ = −x,  V = x²:'], [4, 'dV/dt = 2x x′ = −2x² < 0']], { h: 0.15 }),
  ];
}, (l) => [
  lab('inward', 'the marble crosses the rings only inward', [-3.2, TOP + 1.0, -0.5], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.2, 12.6) }),
]);

// ================================================ silent: where the lens is silent =========================================
const COL = { lin: -4.0, cube: -2.3 };
const valueSay = (x) => (x < 1e-3 ? V.sci(x, 3) : F(x, 4));
const silentSet = set('sl', (l) => {
  const tm = l < 8.4 ? 0 : clampT((l - 8.6) * 1.4, 0, 10); const a = V.linAt(tm); const b = V.cubeAt(tm);
  return [
    floor('sl-floor'),
    ...gauge('sl-lin', COL.lin, 0.4, a, [{ v: 1, say: '1' }, { v: 0, say: '0' }], { H: 1.8 }),
    ...gauge('sl-cube', COL.cube, 0.4, b, [{ v: 1, say: '1' }, { v: 0, say: '0' }], { H: 1.8 }),
    txt('sl-n0', 'x′ = −x', [COL.lin - 0.45, TOP + 2.1, 0.4], { h: 0.17, ink: 'chalk', align: 'left' }),
    txt('sl-n1', 'x′ = −x³', [COL.cube - 0.45, TOP + 2.1, 0.4], { h: 0.17, ink: 'gold', align: 'left' }),
    txt('sl-v0', valueSay(a), [COL.lin + 0.2, TOP + 0.3, 0.5], { h: 0.15, ink: 'chalk', align: 'left' }),
    txt('sl-v1', valueSay(b), [COL.cube + 0.2, TOP + 0.3, 0.5], { h: 0.15, ink: 'gold', align: 'left' }),
    above('sl-r0', `t = ${F(tm, 1)}`, 0, { x: -3.6, y: TOP + 2.55 }),
    ...slate('sl-pf', l, T5, [[0, 'f(x) = −x³,  f′(0) = 0'], [0, 'x′ = +x³ has f′(0) = 0 too'], [1, 'V = x²:  dV/dt = 2x(−x³) = −2x⁴'], [2, 'dx/x³ = −dt  ⇒  x = 1/√(1 + 2t)'], [2, `x(10) = 1/√21 = ${V.CUBEV.x10}`], [2, `e⁻¹⁰ = ${V.CUBEV.lin}`], [3, 'like 1/√(2t): no exponential rate'], [4, 'x′ = −y + μxr²,  y′ = x + μyr²'], [4, 'V = r²:  dV/dt = 2μr⁴']], { h: 0.15 }),
  ];
}, (l) => [
  lab('slow', 'stable, yet still far from 0', [COL.cube, TOP + 1.2, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.4, 16.8) }),
]);

// ================================================ lasalle: resting on a ring line ==========================================
const lasalleSet = set('ls', (l) => {
  const tm = clampT((l - 0.6) * 0.62, 0, 10); const s = swingAt(tm);
  return [
    floor('ls-floor'), ...ringBowl('ls-b', tm),
    { id: 'ls-line', float: 'a thread laid across the glass', kind: 'tubes', material: 'thread', channel: 1, tint: '#e0b04a', paths: [range(21).map((k) => GB.surf([-1.2 + (2.4 * k) / 20, 0], 0.016))], thick: 0.009, g: 40 },
    row('ls-r0', 'gold thread: the line v = 0', 0),
    row('ls-r1', `v = ${F(s.v, 3)},  dE/dt = ${F(-V.C_DAMP * s.v * s.v, 4)}`, 1),
    ...slate('ls-pf', l, T4, [[0, 'dE/dt = −c v² = 0 on v = 0'], [1, 'Lyapunov: stable; arrival unproved'], [2, 'bounded path, dV/dt ≤ 0 ⇒ it nears'], [2, 'the largest invariant set in dV/dt = 0'], [3, 'stay on v = 0 ⇒ v′ = −x = 0 ⇒ x = 0'], [3, 'only the origin: every path arrives']], { h: 0.15 }),
  ];
}, (l) => {
  const s = swingAt(clampT((l - 0.6) * 0.62, 0, 10));
  return [lab('pause', 'on a ring line for a moment: dE/dt = 0', [-3.2, TOP + 1.0, -0.5], { tone: 'gold', size: 'xs', alpha: clampT(1 - Math.abs(s.v) / 0.12, 0, 1) * (l > 1 && l < 15.2 ? 1 : 0) })];
});

// ================================================ siphons: jars of mercury =================================================
export const VMIN = -0.6; export const VMAX = -0.44;
export const vFrac = (v) => clampT((v - VMIN) / (VMAX - VMIN), 0, 1);
/** The network's state and V at model time t. */
export function netAt(t) {
  const k = Math.min(V.NETRUN.length - 1, Math.max(0, t / V.NET_DT)); const i = Math.min(V.NETRUN.length - 2, Math.floor(k)); const u = k - i;
  const a = V.NETRUN[i]; const b = V.NETRUN[i + 1];
  return { x: a.x.map((v, d) => v + (b.x[d] - v) * u), V: a.V + (b.V - a.V) * u };
}
export const vGauge = (id, v) => gauge(id, -0.75, 0.35, vFrac(v), [{ v: vFrac(V.V_HI), say: V.NETS.v0 }, { v: vFrac(V.V_LO), say: V.NETS.v1 }], { H: 1.6, side: 'right' });
export const jarSet = (id, s, c = V.F.C3) => [...bench(`${id}-bench`), ...jars(`${id}-jar`, s.x), ...siphons(`${id}-siphon`, c), ...vGauge(`${id}-gauge`, s.V)];
const siphonsSet = set('sp', (l) => {
  const tm = l < 16.8 ? 0 : 200 * clampT((l - 17) / 3.6, 0, 1) ** 2; const s = netAt(tm);
  return [
    floor('sp-floor'), ...jarSet('sp', s),
    above('sp-r0', `x = (${s.x.map((v) => F(v, 2)).join(', ')})`, 0, { y: TOP + 2.45 }),
    above('sp-r1', `V = ${F(s.V, 4)}`, 1, { y: TOP + 2.45 }),
    ...slate('sp-pf', l, T5, [[0, 'xᵢ′ = aᵢ(xᵢ)[bᵢ(xᵢ) − Σₖ cᵢₖ dₖ(xₖ)]'], [1, 'aᵢ ≥ 0  speed,  bᵢ  own drive'], [1, 'dₖ  signal,  cᵢₖ  interaction'], [2, 'additive: aᵢ = 1, bᵢ = −A xᵢ + Iᵢ'], [2, 'shunting, divided by xᵢ: aᵢ = xᵢ'], [3, 'cᵢₖ = cₖᵢ ≥ 0,  aᵢ ≥ 0,  dₖ′ ≥ 0'], [4, 'here aᵢ = xᵢ,  bᵢ = 1 − xᵢ + Iᵢ'], [4, 'd = x²/(0.25 + x²)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('tube', 'one siphon a pair: the same tube both ways', [JARS.xs[1], levelY(0) + JARS.H + 0.35, JARS.z], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('valve', 'one-way valves would let the gauge rise', [-0.75, TOP + 1.95, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

export const SETS1 = { bowls: bowlsSet, honey: honeySet, rings: ringsSet, silent: silentSet, lasalle: lasalleSet, siphons: siphonsSet };
