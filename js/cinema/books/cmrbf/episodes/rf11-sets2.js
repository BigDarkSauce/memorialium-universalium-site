/**
 * Film rf11 (book cmrbf): its last six scenes as sets for the shared dive kit (dulac, kettle, brusselator, table, birth, coda),
 * and the hold "Birth of a rhythm". The marble rides a computed RK4 run in its bowl; the kettle's fire stands for the dial and
 * its steam is as long as the computed cycle radius; the board's branches are √μ and the subcritical radii, its beads the
 * simulated radii; the Brusselator's wires are computed runs, and in the hold the late orbit at the dialled b.
 */
import { set, lab, win, floor, txt, TOP, range, tank, pendulum, metronome, kettle, whistleAt, glassBowl, marble, plane, wire, beads, circle, PL, BZ, FL, board as bd } from './rf11-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { clampT, beatOf, above, upTo } from './rf11-sets.js';
import * as V from './rf11-values.js';

const F = V.fmt;
const T6 = [...T5, 20.8];

// ================================================ dulac: a marble that never loops ========================================
const BX = -3.4; const BZW = 0.35; const DU = { ...PL, u: 0.7 };
const lin = (x0, y0) => range(41).map((k) => { const t = k * 0.15; return [x0 * Math.exp(-t), (y0 + x0 * t) * Math.exp(-t)]; });
const dulacSet = set('du', (l) => {
  const tm = clampT((l - 1.2) * 1.2, 0, 29.9); const bowl = glassBowl('du-bowl', [BX, BZW], 0.8, 0.36, 0.72);
  const p = [V.at(V.ROLL, tm, V.ROLL_DT, 0), V.at(V.ROLL, tm, V.ROLL_DT, 1)];
  const starts = [[1.3, 0], [-1.3, 0.4], [0.6, 1.2], [-0.6, -1.2], [1.0, -1.1], [-1.0, 1.1]];
  return [
    floor('du-floor'), ...bowl.pieces, marble('du-marble', bowl.surf(p)),
    { id: 'du-trail', float: 'a chalk line traced on the glass', kind: 'tubes', material: 'chalk', channel: 1, paths: [upTo(V.ROLL, V.ROLL_DT, tm, 1, 4).map((q) => bowl.surf(q, 0.012))], thick: 0.008, g: 50 },
    ...plane('du-pl', DU, { ext: 1.55 }),
    wire('du-flow', DU, starts.map(([a, c]) => lin(a, c))),
    beads('du-rest', DU, [[0, 0]]),
    above('du-r0', `energy ${F(0.5 * (p[0] ** 2 + p[1] ** 2 + V.at(V.ROLL, tm, V.ROLL_DT, 2) ** 2 + V.at(V.ROLL, tm, V.ROLL_DT, 3) ** 2), 3)}`, 0, { x: -4.8 }),
    above('du-r1', `per turn: ${V.ROLLE.e0}, ${V.ROLLE.e1}, ${V.ROLLE.e2}`, 1, { x: -4.8 }),
    ...slate('du-pf', l, T5, [[0, 'div(g f) one sign on D  ⇒  no cycle'], [1, '∬ div(g f) dA = ∮ g(f₁ dy − f₂ dx)'], [1, 'f tangent to C: right side = 0'], [2, `x′ = −x, y′ = −y + x:  div = ${V.DULAC.div}`], [3, 'V falls:  V(x(T)) < V(x(0))'], [3, 'a loop would need equality'], [4, 'cᵢⱼ = cⱼᵢ:  Cohen-Grossberg V'], [4, 'rotation [[0, −1], [1, 0]] is not']], { h: 0.14 }),
  ];
}, (l) => [
  lab('marble', 'energy only falls: the marble can never close a loop', [BX, TOP + 0.85, BZW + 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 13.2, 13.8, 16.0, 16.4) }),
]);

// ================================================ kettle: the Hopf onset ==================================================
const KX = -3.6; const KZ = 0.35; const KB = { ox: -1.15, oy: TOP + 0.55, sx: 1.35, sy: 1.6 };
const kP = (mu, r, h = 0.02) => [KB.ox + KB.sx * mu, KB.oy + KB.sy * r, BZ + h];
const outerR = (mu) => { const s = V.F.subRadii(mu); return s ? s.outer : 0; };
const innerR = (mu) => { const s = V.F.subRadii(mu); return s && s.inner ? s.inner : null; };
const kettleBoard = (id, sub) => [
  ...bd(`${id}-bd`, PL.cx, PL.w, PL.h),
  { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[kP(-0.32, 0), kP(1.25, 0)], [kP(0, 0), kP(0, 1.12)]], thick: 0.006, g: 30 },
  txt(`${id}-am`, 'μ', [kP(1.2, 0)[0], KB.oy - 0.2, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
  txt(`${id}-ar`, 'r', [kP(0, 0)[0] + 0.06, kP(0, 1.1)[1] - 0.06, BZ + 0.15], { h: 0.14, ink: 'chalk', align: 'left' }),
  ...(sub
    ? [{ id: `${id}-outer`, float: FL, kind: 'tubes', material: 'brass', channel: 2, paths: [range(41).map((k) => { const mu = -0.25 + (0.25 * k) / 40; return kP(mu, outerR(mu)); })], thick: 0.014, g: 60 },
      { id: `${id}-inner`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: range(10).map((k) => [0, 1, 2].map((j) => { const mu = -0.25 + 0.25 * ((3 * k + j) / 30); return kP(mu, innerR(mu) ?? 0); })), thick: 0.01, g: 40 },
      { id: `${id}-rest`, float: FL, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: [[kP(-0.32, 0, 0.022), kP(0, 0, 0.022)]], thick: 0.014, g: 20 }]
    : [{ id: `${id}-root`, float: FL, kind: 'tubes', material: 'brass', channel: 2, paths: [range(41).map((k) => { const mu = (1.2 * k) / 40; return kP(mu, Math.sqrt(mu)); })], thick: 0.014, g: 60 },
      { id: `${id}-rest`, float: FL, kind: 'tubes', material: 'brass', channel: 2, straight: true, paths: [[kP(-0.32, 0, 0.022), kP(0, 0, 0.022)]], thick: 0.014, g: 20 },
      { id: `${id}-dash`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: range(8).map((k) => [kP(0.04 + 0.15 * k, 0, 0.022), kP(0.12 + 0.15 * k, 0, 0.022)]), thick: 0.01, g: 30 }]),
];
const flameOf = (mu) => 0.12 + 0.32 * (mu + 0.3);
const kettleSet = set('kt', (l) => {
  const b = beatOf(l, T6); let mu; let r; let sub = false;
  if (b === 0) { mu = -0.2; r = 0; }
  else if (b === 1) { mu = 0.04; r = V.HOPFR[0]; }
  else if (b === 2) { const k = clampT(Math.floor((l - 8.6) / 1.3), 0, 2); mu = V.MUS[k]; r = V.HOPFR[k]; }
  else if (b === 3) { mu = 1; r = V.HOPFR[2]; }
  else if (b === 4) { sub = true; mu = -0.1; r = outerR(-0.1); }
  else { sub = true; mu = -0.1 - 0.2 * clampT((l - 21.2) / 3, 0, 1); r = mu >= -0.25 ? outerR(mu) : 0; }
  const shown = b === 2 ? V.HOPFR.slice(0, clampT(Math.floor((l - 8.6) / 1.3), 0, 2) + 1).map((v, i) => [V.MUS[i], v]) : b === 3 ? V.MUS.map((m, i) => [m, V.HOPFR[i]]) : [];
  return [
    floor('kt-floor'), ...kettle('kt-k', KX, KZ, flameOf(mu), 1.4 * r),
    ...kettleBoard('kt-b', sub),
    ...(shown.length ? [{ id: 'kt-dots', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: shown.map(([m, v]) => kP(m, v, 0.04)), radius: 0.04, g: 20 }] : []),
    { id: 'kt-now', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [kP(mu, r, 0.05)], radius: 0.035, g: 14 },
    above('kt-r0', `fire μ = ${F(mu, 2)}`, 0, { x: -4.8 }),
    above('kt-r1', `cycle radius ${F(r, 3)}`, 1, { x: -4.8 }),
    ...slate('kt-pf', l, T6, [[0, 'τ = 0,  Δ > 0:  λ = ±i√Δ'], [1, 'r′ = μr − r³,  θ′ = ω'], [1, 'μr = r³  ⇒  r = √μ'], [2, `radii ${V.KETTLE.r.join(', ')}`], [3, 'birth: r → 0,  period → 2π/ω'], [4, 'r′ = μr + r³ − r⁵'], [4, 'r² = (1 ± √(1 + 4μ))/2'], [4, `μ = −0.1:  ${V.KETTLE.sub.join(',  ')}`], [5, 'jump at 0;  falls back at −¼']], { h: 0.14 }),
  ];
}, (l) => [
  lab('burst', 'subcritical: loud at once, loud as the fire drops', [-3.35, TOP + 0.1, KZ + 0.85], { tone: 'gold', size: 'xs', alpha: win(l, 17.4, 18.0, 20.4, 20.8) }),
]);

// ================================================ brusselator: a chemical clock ===========================================
const bP = (x, y, h = 0.02) => [PL.cx + 0.55 * (x - 2.0), PL.oy + 0.55 * (y - 2.8), BZ + h];
const bWire = (id, pts, o = {}) => ({ id, float: FL, kind: 'tubes', material: o.material ?? 'brass', channel: 2, tint: o.tint, paths: [pts.map(([x, y]) => bP(x, y))], thick: o.thick ?? 0.012, g: 80 });
const brusBoard = (id) => [
  ...bd(`${id}-bd`, PL.cx, PL.w, PL.h),
  { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[bP(0, 0.7), bP(3.9, 0.7)], [bP(0.15, 0.6), bP(0.15, 4.9)]], thick: 0.006, g: 30 },
  txt(`${id}-ax`, 'x', [bP(3.9, 0.7)[0] + 0.03, bP(3.9, 0.7)[1] - 0.03, BZ + 0.15], { h: 0.17, ink: 'chalk', align: 'left' }),
  txt(`${id}-ay`, 'y', [bP(0.15, 4.8)[0] + 0.06, bP(0.15, 4.8)[1] - 0.06, BZ + 0.15], { h: 0.17, ink: 'chalk', align: 'left' }),
];
const brusselatorSet = set('br', (l) => {
  const b = beatOf(l, T6); const bb = b <= 2 ? 1.8 : b === 3 ? (l < 14.6 ? 1.8 : 2.1) : 3;
  const tm = clampT((l - T6[Math.min(b, 5)] - 0.4) * 9, 0, 39.9);
  const runs = b <= 3 ? [V.BRUS_LO] : b === 4 ? [V.BRUS_A] : [V.BRUS_A, V.BRUS_B];
  const o21 = V.orbitAt(2.1).tail;
  return [
    floor('br-floor'), ...kettle('br-k', KX, KZ, flameOf(bb - 2.1), b >= 3 && bb > 2 ? 1.4 * V.orbitAt(bb).amp * 0.6 : 0),
    ...brusBoard('br-b'),
    ...(b === 3 && bb > 2 ? [bWire('br-c21', [...o21, o21[0]], { material: 'thread', tint: '#e0b04a' })] : []),
    ...runs.map((R, i) => bWire(`br-w${i}`, upTo(R, V.BRUS_DT, b <= 2 ? 39.9 : tm, 1, 3), i ? { material: 'thread', tint: '#e0b04a', thick: 0.01 } : {})),
    { id: 'br-rest', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [bP(1, bb, 0.04)], radius: 0.04, g: 14 },
    above('br-r0', `b = ${F(bb, 1)},  a = 1`, 0, { x: -4.8 }),
    above('br-r1', `trace b − 2 = ${F(bb - 2, 1)}`, 1, { x: -4.8 }),
    ...slate('br-pf', l, T6, [[0, 'x′ = a − (b + 1)x + x²y'], [0, 'y′ = bx − x²y'], [1, 'y′ = 0: xy = b;  x′ = a − x = 0'], [1, '∂x′/∂x = −(b + 1) + 2xy = b − 1'], [2, 'τ = b − 1 − a²,  Δ = a²'], [3, `b = 1.8: λ = ${V.BRUS.eigLo}`], [3, `b = 2.1: λ = ${V.BRUS.eigHi}`], [4, `b = 3: ${V.BRUS.grew}× the size, not √10 = ${V.BRUS.root}`], [5, 'late loop: the same from any start']], { h: 0.14 }),
  ];
}, (l) => [
  lab('pitch', 'this period is chemistry, not the whistle', [-3.35, TOP + 0.1, KZ + 0.85], { tone: 'gold', size: 'xs', alpha: win(l, 21.4, 22.0, 24.2, 24.6) }),
]);

// ================================================ table: the oscillators from above ========================================
const tableSet = set('tb', (l) => {
  const tm = 10 + l * 1.0; const th = 0.18 * V.at(V.SWINGS[0], clampT(l * 0.9, 0, 29), V.SWING_DT); const m = 0.16 * V.at(V.VDP_IN, clampT(20 + l, 0, 39.9), V.VDP_DT);
  void tm;
  return [
    floor('tb-floor'), ...tank('tb-t', -5.0, 0.35, 'water'), ...pendulum('tb-p', -5.0, 0.35, th),
    ...metronome('tb-m', -3.3, 0.35, m), ...kettle('tb-k', -1.7, 0.35, 0.35, 0.6),
    txt('tb-a', 'damped', [-5.35, TOP + 2.05, 0.35], { h: 0.16, ink: 'gold', align: 'left' }),
    txt('tb-b', 'kept', [-3.55, TOP + 1.65, 0.35], { h: 0.16, ink: 'gold', align: 'left' }),
    txt('tb-c', 'born', [-1.95, TOP + 1.65, 0.35], { h: 0.16, ink: 'gold', align: 'left' }),
    ...slate('tb-pf', l, T6, [[0, 'linear: damped, or a fragile centre'], [0, 'nonlinear: a limit cycle'], [1, 'dive one: rivals in a ring'], [2, 'θ′ = ω on the cycle'], [3, 'dive two: φ′ = Δω − 2K sin φ'], [4, 'r = |mean of eⁱᶿ|'], [5, 'fast switch, slow tiring']], { h: 0.15 }),
  ];
});

// ================================================ birth: the hold ==========================================================
export const START = Object.freeze({ b: 1.5 });
export const DIALS = Object.freeze([Object.freeze({ id: 'b', label: 'Brusselator b (a = 1)', min: 1, max: 3, step: 0.05 })]);
const readB = (s) => { const d = DIALS[0]; const v = Math.round(((s.b ?? START.b) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 100) / 100)); };
/** The rest point, trace and late half-amplitude at the dialled b. */
export const readings = (state) => { const b = readB(state); const o = V.orbitAt(b); return { b, trace: b - 2, amp: o.amp, tail: o.tail, alive: o.amp > 0.01 }; };
/** What the viewer has done so far (pure: the next record from the last and the new state). */
export function advance(seen, state) {
  const m = readings(state); const s = { below: false, onset: false, band: false, died: false, ...seen };
  if (m.trace < 0) s.below = true;
  if (s.below && m.trace > 0) s.onset = true;
  if (s.onset && m.amp >= 0.2 && m.amp <= 0.5) s.band = true;
  if (s.band && m.trace < 0) s.died = true;
  return s;
}
/** The goal: cross the onset b = 2, set the half-amplitude between 0.2 and 0.5, then go back below 2. */
export function judge(state, seen = {}) {
  const m = readings(state); const s = advance(seen, state);
  if (!s.onset) return { won: false, say: `b = ${F(m.b, 2)}: trace ${F(m.trace, 2)}; the rest is stable. Raise b until the trace crosses zero.` };
  if (!s.band) return { won: false, say: `Past onset: half-amplitude ${F(m.amp, 3)}. Bring it between 0.2 and 0.5.` };
  if (!s.died) return { won: false, say: `Half-amplitude ${F(m.amp, 3)}: a rhythm. Now turn b below 2.` };
  return { won: true, say: `Done: born past b = 2, sized at will, and gone again below it (now ${F(m.amp, 3)}).` };
}
export const readout = (state) => { const m = readings(state); return `b = ${F(m.b, 2)}: trace ${F(m.trace, 2)}, half-amplitude ${F(m.amp, 3)} after 300 time units.`; };
/** The dial panel; it carries what the viewer has done. */
export function createHold(host, opts) {
  let seen = {};
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { seen = advance(seen, s); return judge(s, seen); }, readout } });
  const open = panel.open; return { ...panel, open() { seen = {}; open(); } };
}
/** The parts the dial moves: the fire, the steam, the orbit on the board and the rest bead. */
export function holdLayout(state) {
  const m = readings(state); const pts = m.alive ? [...m.tail, m.tail[0]] : null;
  return [
    floor('bt-floor'), ...kettle('bt-k', KX, KZ, flameOf(m.b - 2.1), m.alive ? 1.4 * m.amp * 0.6 : 0), ...brusBoard('bt-b'),
    ...(pts ? [bWire('bt-orbit', pts)] : []),
    { id: 'bt-rest', float: FL, kind: 'spheres', material: 'gold', channel: 3, points: [bP(1, m.b, 0.04)], radius: 0.04, g: 14 },
    above('bt-t0', `b = ${F(m.b, 2)},  trace ${F(m.trace, 2)}`, 0, { x: -4.8 }),
    above('bt-t1', `half-amplitude ${F(m.amp, 3)}`, 1, { x: -4.8 }),
  ];
}
const birthSet = set('bt', () => holdLayout(START));

// ================================================ coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...metronome('cd-m', -3.35, 0.35, 0.16 * V.at(V.VDP_IN, clampT(25 + l, 0, 39.9), V.VDP_DT)),
  above('cd-r0', 'a pump, a brake: one swing', 0, { x: -4.8 }),
]);
void whistleAt; void circle; void T4;

export const SETS2 = { dulac: dulacSet, kettle: kettleSet, brusselator: brusselatorSet, table: tableSet, birth: birthSet, coda: codaSet };
