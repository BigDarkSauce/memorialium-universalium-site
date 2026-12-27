/**
 * Film rf11 (book cmrbf): its first six scenes as sets for the shared dive kit (pendulums, spiral, centre, forcing, metronome,
 * annulus). Every pendulum and metronome rod stands at the angle of a computed RK4 run (rf11-values.js), read by time; the
 * board's wires are the same runs drawn in the phase plane up to the present moment, and its beads are the present states.
 */
import { set, lab, win, floor, txt, TOP, range, tank, pendulum, bobAt, metronome, rodTip, plane, pP, wire, beads, circle, PL, BZ, FL } from './rf11-kit.js';
import { slate, T5 } from './rf07-sets.js';
import * as V from './rf11-values.js';

const F = V.fmt;
export const clampT = (x, a, b) => Math.min(b, Math.max(a, x));
export const beatOf = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), 0);
/** A row of words above the objects (left), row k. */
export const above = (id, s, k = 0, o = {}) => txt(id, s, [o.x ?? -5.3, (o.y ?? TOP + 2.25) - 0.26 * k, o.z ?? 0.35], { h: o.h ?? 0.16, ink: k ? 'chalk' : 'gold', align: 'left' });
/** A run's states up to time t as plane points (every `every` samples), scaled by s. */
export const upTo = (run, dt, t, s = 1, every = 2, i = 0, j = 1) => { const n = Math.min(run.length - 1, Math.max(1, Math.round(t / dt))); const out = []; for (let k = 0; k <= n; k += every) out.push([run[k].x[i] * s, run[k].x[j] * s]); out.push([run[n].x[i] * s, run[n].x[j] * s]); return out; };
const TH = 0.18; // radians of swing per unit of x
const TX = [-5.1, -3.75, -2.4];
const PEN = { ...PL, u: 0.9 };

// ================================================ pendulums: three tanks ===================================================
const LIQS = ['water', 'honey', 'thick'];
const pendulumsSet = set('pd', (l) => {
  const tm = clampT((l - 1.4) * 1.0, 0, 19); const b = beatOf(l, T5);
  const xs = V.SWINGS.map((R) => V.at(R, tm, V.SWING_DT));
  return [
    floor('pd-floor'),
    ...TX.flatMap((x, i) => [...tank(`pd-t${i}`, x, 0.35, LIQS[i]), ...pendulum(`pd-p${i}`, x, 0.35, TH * xs[i])]),
    ...plane('pd-pl', PEN, { ext: 1.15 }),
    ...V.SWINGS.map((R, i) => wire(`pd-w${i}`, PEN, upTo(R, V.SWING_DT, tm), { material: i === 0 ? 'brass' : 'thread', tint: i === 0 ? undefined : ['#e0b04a', '#e0b04a', '#c47a2c'][i], thick: 0.012 })),
    beads('pd-now', PEN, V.SWINGS.map((R) => [V.at(R, tm, V.SWING_DT), V.at(R, tm, V.SWING_DT, 1)])),
    ...TX.map((x, i) => txt(`pd-z${i}`, `ζ = ${['0.1', '1', '1.5'][i]}`, [x - 0.2, TOP + 1.98, 0.35], { h: 0.14, ink: b >= 3 ? 'gold' : 'chalk', align: 'left' })),
    ...slate('pd-pf', l, T5, [[0, 'x″ + 2ζωx′ + ω²x = 0'], [1, 'y = x′:  x′ = y'], [1, 'y′ = −ω²x − 2ζωy'], [1, 'J = [[0, 1], [−ω², −2ζω]]'], [2, 'τ = −2ζω,  Δ = ω²'], [2, 'λ² − τλ + Δ = 0'], [3, 'λ = −ζω ± ω√(ζ² − 1)'], [4, `ζ = 1.5:  ${V.OSC.over[0]},  ${V.OSC.over[1]}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('thick', 'thick honey: creeps to rest, never swings', [TX[2], TOP + 0.25, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);

// ================================================ spiral: one pendulum in water ============================================
const SPX = -3.35; const SPI = { ...PL, u: 0.9 };
const envelope = (sign) => range(61).map((k) => { const t = (k / 60) * 20; return [Math.exp(-0.1 * t) * sign, 0]; });
void envelope;
const spiralSet = set('sp', (l) => {
  const b = beatOf(l, T5); const k = b === 4 ? 1 : 0; const R = V.SWINGS[k];
  const tm = clampT((l - (b === 4 ? 17.0 : 1.4)) * (b === 4 ? 1.5 : 1.0), 0, 19); const x = V.at(R, tm, V.SWING_DT);
  return [
    floor('sp-floor'), ...tank('sp-t', SPX, 0.35, k ? 'honey' : 'water'), ...pendulum('sp-p', SPX, 0.35, TH * x),
    ...plane('sp-pl', SPI, { ext: 1.15 }),
    wire('sp-w', SPI, upTo(R, V.SWING_DT, tm)),
    ...(b >= 1 && b < 4 ? [wire('sp-env', SPI, [circle(Math.exp(-0.1 * tm), 48)], { material: 'chalk', channel: 1, thick: 0.006 })] : []),
    beads('sp-now', SPI, [[x, V.at(R, tm, V.SWING_DT, 1)]]),
    above('sp-r0', b === 4 ? 'ζ = 1: light honey' : `t = ${F(tm, 1)}`, 0, { x: -4.8 }),
    above('sp-r1', `x = ${F(x, 3)}`, 1, { x: -4.8 }),
    ...slate('sp-pf', l, T5, [[0, 'λ = a ± ib'], [0, 'eᵃᵗ(c₁ cos bt + c₂ sin bt)'], [1, 'period 2π/b,  envelope eᵃᵗ'], [2, `λ = ${V.OSC.eig}`], [2, `period ${V.OSC.period},  half-life ${V.OSC.half}`], [3, `undamped 2π = ${V.OSC.twoPi}`], [4, `ζ = 1:  λ = ${V.OSC.crit},  ${V.OSC.crit}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('env', 'chalk circle: the shrinking envelope', [-0.6, PL.oy + 1.05, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

// ================================================ centre: no friction =====================================================
const CX = -5.0; const WX = -3.0; const WZ = -0.45; const CEN = { ...PL, u: 0.75 };
const centreSet = set('ce', (l) => {
  const tm = clampT((l - 1.4) * 1.0, 0, 19); const b = beatOf(l, T5);
  const th = V.at(V.FREE, tm, V.SWING_DT); const wd = V.at(V.WIDE_RUN, tm, V.SWING_DT);
  const n = clampT(Math.floor((l - 12.8) * 12), 1, 63);
  return [
    floor('ce-floor'), ...tank('ce-t', CX, 0.35, null), ...pendulum('ce-p', CX, 0.35, th),
    ...(b >= 4 ? pendulum('ce-wide', WX, WZ, wd, { back: true }) : []),
    ...plane('ce-pl', CEN, { ext: 1.45 }),
    wire('ce-rings', CEN, [0.4, 0.7, 1.0, 1.3].map((r) => circle(r, 56)), { material: 'chalk', channel: 1, thick: 0.006 }),
    ...(b >= 3 ? [wire('ce-euler', CEN, V.EULER_PATH.slice(0, n + 1), { material: 'thread', tint: '#e0b04a', thick: 0.01 }), wire('ce-rk4', CEN, V.RK4_PATH.slice(0, n + 1), { thick: 0.014 }),
      beads('ce-ends', CEN, [V.EULER_PATH[n], V.RK4_PATH[n]], { r: 0.035 })]
      : [beads('ce-now', CEN, [[th / 0.18, V.at(V.FREE, tm, V.SWING_DT, 1) / 0.18]])]),
    ...slate('ce-pf', l, T5, [[0, 'E = (y² + ω²x²)/2'], [1, 'dE/dt = yy′ + ω²xx′'], [1, '= y(−ω²x) + ω²xy = 0'], [2, 'ζ > 0:  dE/dt = −2ζωy² ≤ 0'], [3, 'Euler: |1 ± ih| = √(1 + h²)'], [3, `63 steps: ${V.CENTRE.euler};  RK4 ${V.CENTRE.rk4}`], [4, `θ″ = −sin θ:  1.5 rad → ${V.WIDE.period}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('wide', 'beyond the linear model: 1.5 rad keeps slower time', [WX, TOP + 2.0, WZ], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
  lab('euler', 'gold: Euler spirals out; brass: RK4 stays on the circle', [-0.6, PL.oy - 1.15, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.0, 16.4) }),
]);

// ================================================ forcing: a driven pendulum ===============================================
const FX = -3.35; const RB = { ox: -1.65, oy: TOP + 0.45, sx: 0.95, sy: 0.19 };
const rP = (Om, R, h = 0.02) => [RB.ox + RB.sx * Om, RB.oy + RB.sy * R, BZ + h];
const curve = (z) => range(121).map((k) => { const Om = 0.02 + (2.18 * k) / 120; return rP(Om, Math.min(10.6, V.RESP(z, Om))); });
const forcingSet = set('fo', (l) => {
  const b = beatOf(l, T5); const k = b <= 1 ? 0 : b === 2 ? 1 : b === 3 ? 1 : 2; const Om = V.DRIVES[k];
  const tm = clampT(20 + (l - T5[b]) * 1.6, 0, 59); const x = V.at(V.DRIVEN[k], tm, V.DRIVE_DT);
  return [
    floor('fo-floor'), ...tank('fo-t', FX, 0.35, 'water'), ...pendulum('fo-p', FX, 0.35, 0.034 * x, { rail: true, dx: 0.12 * Math.cos(Om * tm) }),
    ...board('fo'),
    { id: 'fo-axes', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[rP(0, 0), rP(2.3, 0)], [rP(0, 0), rP(0, 10.8)]], thick: 0.006, g: 30 },
    { id: 'fo-c1', float: FL, kind: 'tubes', material: 'brass', channel: 2, paths: [curve(0.1)], thick: 0.014, g: 80 },
    ...(b >= 3 ? [{ id: 'fo-c05', float: FL, kind: 'tubes', material: 'thread', channel: 2, tint: '#e0b04a', paths: [curve(0.05)], thick: 0.01, g: 80 }, { id: 'fo-c3', float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: [curve(0.3)], thick: 0.01, g: 60 }] : []),
    { id: 'fo-now', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [rP(Om, V.RESP(0.1, Om), 0.04)], radius: 0.04, g: 20 },
    txt('fo-ao', 'Ω', [rP(2.3, 0)[0] - 0.05, RB.oy - 0.2, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
    txt('fo-ar', 'R', [RB.ox + 0.06, rP(0, 10.6)[1] - 0.08, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
    above('fo-r0', `drive Ω = ${F(Om, 1)}`, 0, { x: -4.8 }),
    above('fo-r1', `steady swing R = ${F(V.RESP(0.1, Om), 2)}`, 1, { x: -4.8 }),
    ...slate('fo-pf', l, T5, [[0, 'x = R cos(Ωt − φ)'], [1, 'cos: R(1 − Ω²) = cos φ'], [1, 'sin: 2ζΩR = sin φ'], [1, 'R = 1/√((1 − Ω²)² + (2ζΩ)²)'], [2, `peak Ω = √(1 − 2ζ²) = ${V.FORCE.at}`], [2, `R = ${V.FORCE.peak};  RK4 at Ω = 1: ${V.FORCE.sim}`], [3, `ζ = 0.05: ${V.FORCE.p05};  0.3: ${V.FORCE.p3}`], [3, `Ω = 2: ${V.FORCE.far.join(', ')}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('carriage', 'the carriage on the rail is the drive', [FX, TOP + 2.05, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
  lab('passive', 'it fades when the drive stops: nothing is matched or learned', [FX, TOP + 0.2, 1.0], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.2, 20.6) }),
]);
function board(id) { return plane(`${id}-pl`, { ...PL, u: 1 }, { names: false, ext: 0.001 }).filter((p) => !/axes/.test(p.id)); }

// ================================================ metronome: one swing from any start ======================================
const MX = [-4.55, -2.95]; const MTH = 0.16; const VP = { ...PL, u: 0.3 };
const metronomeSet = set('mt', (l) => {
  const b = beatOf(l, T5); const tm = clampT((l - 1.2) * 1.4, 0, 39); const relax = b === 4 && l > 17.2;
  const R0 = relax ? V.VDP_RELAX : V.VDP_IN; const R1 = V.VDP_OUT; const tr = relax ? clampT((l - 17.2) * 2.2, 0, 39) : tm;
  const a = V.at(R0, tr, V.VDP_DT); const c = V.at(R1, tm, V.VDP_DT);
  return [
    floor('mt-floor'), ...metronome('mt-m0', MX[0], 0.35, MTH * a), ...metronome('mt-m1', MX[1], 0.35, MTH * (relax ? V.at(V.VDP_RELAX, tr + 3, V.VDP_DT) : c), { tint: '#4a2e1c' }),
    ...plane('mt-pl', VP, { ext: 3.8 }),
    wire('mt-w0', VP, upTo(R0, V.VDP_DT, tr, 1, 3)), ...(relax ? [] : [wire('mt-w1', VP, upTo(R1, V.VDP_DT, tm, 1, 3), { material: 'thread', tint: '#e0b04a', thick: 0.01 })]),
    beads('mt-now', VP, relax ? [[a, V.at(R0, tr, V.VDP_DT, 1)]] : [[a, V.at(R0, tm, V.VDP_DT, 1)], [c, V.at(R1, tm, V.VDP_DT, 1)]]),
    above('mt-r0', relax ? 'μ = 5: creep, then a jump' : `left from 0.5, right from 3.5`, 0, { x: -5.2 }),
    above('mt-r1', relax ? `period ${V.VDPV.per[2]}` : `x = ${F(a, 2)} and ${F(c, 2)}`, 1, { x: -5.2 }),
    ...slate('mt-pf', l, T5, [[0, 'x′ = Jx:  c·x(t) solves it too'], [0, 'c near 1: orbits next to orbits'], [1, 'limit cycle: isolated closed orbit'], [2, 'x″ − μ(1 − x²)x′ + x = 0'], [3, '|x| < 1: damping < 0, a pump'], [3, '|x| > 1: damping > 0, a brake'], [4, `amplitude ${V.VDPV.amp.join(', ')}`], [4, `period ${V.VDPV.per.join(', ')}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('kick', 'a kick each swing; friction brakes wide ones', [-3.75, TOP + 1.85, 0.35], { tone: 'gold', size: 'xs', alpha: win(l, 9.2, 9.8, 12.0, 12.4) }),
  lab('spring', 'a real spring runs down; the equation never does', [-3.75, TOP + 1.65, 0.35], { tone: 'light', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);
void rodTip; void bobAt;

// ================================================ annulus: a trapping ring ================================================
const AN = { ...PL, u: 0.48 };
const annulusSet = set('an', (l) => {
  const b = beatOf(l, T5); const tm = clampT((l - 1.2) * 1.0, 0, 15.9);
  const arrows = (r, out) => range(8).map((k) => { const a = (k / 8) * 2 * Math.PI + 0.2; const d = out ? 0.28 : -0.28; return [[r * Math.cos(a), r * Math.sin(a)], [(r + d) * Math.cos(a), (r + d) * Math.sin(a)]]; });
  return [
    floor('an-floor'), ...metronome('an-m', -3.4, 0.35, 0.3 * V.at(V.ANN_IN, tm, V.HOPF_DT)),
    ...plane('an-pl', AN, { ext: 2.45 }),
    wire('an-rims', AN, [circle(0.5, 48), circle(2, 96)], { material: 'chalk', channel: 1, thick: 0.008 }),
    ...(b >= 1 ? [wire('an-arrows', AN, [...arrows(0.5, true), ...arrows(2, false)], { material: 'chalk', channel: 1, thick: 0.01 })] : []),
    ...(b >= 2 ? [wire('an-in', AN, upTo(V.ANN_IN, V.HOPF_DT, tm, 1, 2)), wire('an-out', AN, upTo(V.ANN_OUT, V.HOPF_DT, tm, 1, 2), { material: 'thread', tint: '#e0b04a', thick: 0.01 })] : []),
    ...(b >= 3 ? [wire('an-cycle', AN, [circle(1, 72)], { thick: 0.02, material: 'brass' })] : []),
    above('an-r0', `r′ = r(1 − r²)`, 0, { x: -4.8 }),
    above('an-r1', b >= 2 ? `r = ${F(Math.hypot(V.at(V.ANN_IN, tm, V.HOPF_DT), V.at(V.ANN_IN, tm, V.HOPF_DT, 1)), 3)}` : 'θ′ = 1', 1, { x: -4.8 }),
    ...slate('an-pf', l, T5, [[0, 'R closed, bounded, no rest point'], [0, 'a path stays in R  ⇒  a cycle'], [1, `r = 0.5:  r′ = 0.5 · 0.75 = ${V.ANN.inner}`], [1, `r = 2:  r′ = 2 · (1 − 4) = ${V.ANN.outer}`], [2, 'R = annulus 0.5 ≤ r ≤ 2'], [3, 'r = 1:  r′ = 0,  θ′ = 1'], [4, '3D: a closed curve does not'], [4, 'separate space (Lorenz)']], { h: 0.14 }),
  ];
}, (l) => [
  lab('rims', 'chalk circles: in on the outer, out on the inner', [-0.6, PL.oy + 1.2, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
]);

export const SETS1 = { pendulums: pendulumsSet, spiral: spiralSet, centre: centreSet, forcing: forcingSet, metronome: metronomeSet, annulus: annulusSet };
