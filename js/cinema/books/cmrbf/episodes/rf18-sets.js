/**
 * Film rf18 (book cmrbf): its first seven scenes as sets for the shared dive kit (cistern, film, charging, tray, ions,
 * compromise, drain). A cistern's height is the computed voltage (or charging fraction), a tray's tilt the computed Nernst
 * potential, a valve wheel's size the conductance the caption names; the board's curves and bars are the same computed values.
 * Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, cistern, surfY, tap, branch, leakSpout, sheet, marbleTray, CS, MT } from './rf18-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf18-play.js';
import { above, beatOf, go } from './rf14-sets.js';
import * as V from './rf18-values.js';

const M = V.M;
/** Words above the objects (rows 0 and 1). */
export const say = (id, s, k, o = {}) => above(id, s, k, { x: -5.4, y: TOP + 2.62, z: -0.25, ...o });
/** The world depth of water standing at voltage v (mV) in the branch scenes: −95 at the floor, 0 near the brim. */
export const LV = (v) => ((v + 100) / 100) * 1.85;
export const AH = 2.0; // the apparatus cistern's height
export const vY = (v) => surfY(LV(v), { H: AH });
const REST = vY(-70);
const gold = (id, pts, o = {}) => ({ id, float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: o.r ?? 0.04, g: 12 * pts.length + 12 });

// ================================================ cistern: Ohm's law ================================================================
const FULL = 1.2; // the settled height IR, in world units
const csLev = (l) => 0.15 + FULL * (1 - Math.exp(-Math.max(0, l - 3.8) / 2.5));
const cisternSet = set('cs', (l) => {
  const b = beatOf(l, T6); const lev = csLev(l); const head = lev - 0.15;
  return [
    floor('cs-floor'),
    ...cistern('cs-cis', CS.X, lev, { ticks: [{ lev: 0.15, say: 'rest' }, { lev: 0.15 + FULL, say: b >= 5 ? `${V.SPHERE.dV10} mV` : 'IR', ink: b >= 5 ? 'gold' : 'chalk' }] }),
    ...tap('cs-tap', CS.X - 1.3, CS.X - 0.15, CS.Z, CS.H + 0.1, l >= 3.8 ? 0.7 : 0, surfY(lev), l),
    ...leakSpout('cs-leak', CS.X, surfY(0.15), head / FULL, l),
    ...plotBoard('cs'), baseLine('cs-base'),
    curve('cs-ohm', [[0.05, 0.1], [0.95, 1.5]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 4 ? [gold('cs-pt', [bP(0.05 + 0.9 * 0.4, 0.1 + 1.4 * 0.4, 1, 0.05)])] : []),
    say('cs-r0', b >= 4 ? `R = ${V.SPHERE.Rin} MΩ for radius 10 μm` : b >= 1 ? 'the tap: current, charge each second' : 'a cistern: tap in, leak out', 0),
    say('cs-r1', b >= 5 ? `10 pA × ${V.SPHERE.Rin} MΩ = ${V.SPHERE.dV10} mV` : 'board: V against I, slope R', 1),
    ...slate('cs-pf', l, T6, [[0, 'charge: coulombs, C'], [1, 'current I: coulombs a second, A'], [2, 'voltage V: joules a coulomb'], [3, 'Ohm: V = I R;  g = 1/R'], [4, `area 4πr² = ${V.SPHERE.area} cm²`], [4, `R = Rm/area = ${V.SPHERE.Rin} MΩ`], [5, `10 pA × R = ${V.SPHERE.dV10} mV`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('cis', 'height: voltage; tap: current; leak: resistance', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 9.8, 10.1) }),
]);

// ================================================ film: capacitance ===================================================================
const filmSet = set('fm', (l) => {
  const b = beatOf(l, T5); const film = b >= 3 ? go(l, T5[3] + 0.2, 1.4) : b >= 1 ? 0.25 : 0;
  return [
    floor('fm-floor'), ...sheet('fm-sh', -3.9, 0.25, film),
    ...plotBoard('fm'), baseLine('fm-base'),
    curve('fm-qv', [[0.05, 0.05], [0.95, 1.55]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    ...(b >= 3 ? [gold('fm-pt', [bP(0.05 + 0.9 * 0.7, 0.05 + 1.5 * 0.7, 1, 0.05)])] : []),
    say('fm-r0', b >= 4 ? `${V.SPHERE.frac} of the potassium` : b >= 2 ? `C = ${V.SPHERE.C} pF` : 'salt water, glass, salt water', 0),
    say('fm-r1', b >= 3 ? `100 mV: ${V.SPHERE.ions} ions` : 'board: charge Q against V', 1),
    ...slate('fm-pf', l, T5, [[0, 'Q = C V'], [1, 'C per area: 1 μF/cm²'], [2, `C = 1 μF/cm² × area = ${V.SPHERE.C} pF`], [3, `Q = C × 0.1 V = ${V.SPHERE.Q} C`], [3, `Q/e = ${V.SPHERE.ions} ions`], [4, `K⁺ inside: ${V.SPHERE.Kions}`], [4, `ratio ${V.SPHERE.frac}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('sheet', 'the charge sits on the sheet\'s two faces, not in the heaps', [-3.9, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 17.0, 17.3) }),
]);

// ================================================ charging: the time constant ===========================================================
const NAR = -4.55; const WID = -3.35; const RN = 0.3; const RW = 0.3 * Math.SQRT2;
const runT = (l) => Math.max(0, l - 0.6) / 0.25; // ms of the model per second of film: 1 ms in 0.25 s
const chLev = (l, tau) => 0.15 + FULL * M.rc(runT(l), { tau });
const chargingSet = set('ch', (l) => {
  const b = beatOf(l, T6); const a = chLev(l, V.TAU); const w = chLev(l, 2 * V.TAU); const py = TOP + CS.H + 0.3;
  const pts = range(61).map((i) => { const tt = (50 * i) / 60; return [i / 60, 0.1 + 1.4 * M.rc(tt, { tau: V.TAU })]; });
  const wpts = range(61).map((i) => { const tt = (50 * i) / 60; return [i / 60, 0.1 + 1.4 * M.rc(tt, { tau: 2 * V.TAU })]; });
  return [
    floor('ch-floor'),
    ...cistern('ch-a', NAR, a, { R: RN, ticks: [{ lev: 0.15 + FULL, say: 'RI' }], gx: -(RN + 0.16), gz: 0.22, gleft: true }),
    ...cistern('ch-b', WID, w, { R: RW }),
    ...tap('ch-tap', -5.4, NAR, CS.Z, CS.H + 0.1, 0.6, surfY(a), l),
    { id: 'ch-pipe2', kind: 'bar', material: 'brass', channel: 1, a: [NAR + 0.06, py, CS.Z], b: [WID, py, CS.Z], thick: 0.035, g: 20 },
    { id: 'ch-spout2', kind: 'bar', material: 'brass', channel: 1, a: [WID, py, CS.Z], b: [WID, py - 0.2, CS.Z], thick: 0.035, g: 10 },
    ...leakSpout('ch-la', NAR, surfY(0.15), (a - 0.15) / FULL, l, { R: RN }), ...leakSpout('ch-lb', WID, surfY(0.15), (w - 0.15) / FULL, l, { R: RW }),
    ...plotBoard('ch'), baseLine('ch-base'), curve('ch-top', [[0, 1.5], [1, 1.5]], { straight: true, thick: 0.005 }),
    curve('ch-curve', pts, { material: 'thread', tint: '#e0b04a', thick: 0.012 }), curve('ch-wide', wpts, { material: 'brass', thick: 0.008 }),
    ...(b >= 3 ? [gold('ch-knee', [bP(10 / 50, 0.1 + 1.4 * M.rc(10), 1, 0.05), bP(30 / 50, 0.1 + 1.4 * M.rc(30), 1, 0.05)])] : []),
    say('ch-r0', b >= 5 ? `RK4: ${V.CHARGE.rk4};  Euler: ${V.CHARGE.euler}` : b >= 3 ? `${V.CHARGE.at1} at τ, ${V.CHARGE.at3} at 3τ` : `τ = RC = ${V.CHARGE.tau} ms`, 0),
    say('ch-r1', 'wide: twice τ, the same height', 1),
    ...slate('ch-pf', l, T6, [[0, 'tap = filling + leak'], [1, 'I = C dV/dt + V/R'], [1, 'C dV/dt = −V/R + I'], [2, 'τ dV/dt = −V + R I,  τ = R C'], [3, 'V = R I (1 − exp(−t/τ))'], [4, `half at τ ln 2 = ${V.CHARGE.half} ms`], [5, `RK4, 0.1 ms: ${V.CHARGE.rk4}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('wide', 'the wider cistern: twice the capacitance', [WID, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 13.4, 13.7) }),
  lab('curves', 'gold: τ = 10 ms;  brass: twice the floor', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 16.8, 17.1) }),
]);

// ================================================ tray: Nernst ==============================================================================
/** The tray's tilt for a voltage v (mV): 0.33 rad per 140 mV, the outer (right) end up for a negative inside. */
export const tilt = (v) => (-0.33 * v) / 140;
const TICKS = [-90, 90].map((v) => ({ a: tilt(v), say: v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0' }));
const crossK = (l) => go(l, 0.8, 9.0); // how far the potassium has run toward balance (0..1)
const traySet = set('ty', (l) => {
  const b = beatOf(l, T6); const k = crossK(l); const n = Math.round(6 * k); const v = V.NERNST.EV.K * k;
  return [
    floor('ty-floor'), ...marbleTray('ty-tr', tilt(v), 30 - n, 2 + n, { ticks: TICKS }),
    ...plotBoard('ty'), baseLine('ty-base'),
    curve('ty-log', range(61).map((i) => { const ratio = 10 ** (-1 + (3 * i) / 60); return [i / 60, 0.85 + (0.6 * M.rtf() * Math.log(ratio)) / 100]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('ty-zero', [[0, 0.85], [1, 0.85]], { straight: true, thick: 0.005 }),
    ...(b >= 5 ? [gold('ty-dec', [bP(1 / 3, 0.85, 1, 0.05), bP(2 / 3, 0.85 + (0.6 * M.rtf() * Math.log(10)) / 100, 1, 0.05)])] : []),
    say('ty-r0', b >= 5 ? `RT/F = ${V.NERNST.rtf} mV;  ${V.NERNST.decade} per tenfold` : `the tilt reads ${V.fmt(v, 1)} mV`, 0),
    say('ty-r1', b >= 2 ? `${n} crossed: the tilt holds the rest` : 'inside (left) 140 mM, outside 5', 1),
    ...slate('ty-pf', l, T6, [[0, 'diffusion: down the crowding'], [1, 'drift: back up the tilt'], [3, 'cᵢₙ/cₒᵤₜ = exp(−zFE/RT)'], [4, 'ln(cᵢₙ/cₒᵤₜ) = −zFE/RT'], [4, 'E = (RT/zF) ln(cₒᵤₜ/cᵢₙ)'], [5, `RT/F = ${V.NERNST.rtf} mV at 37 °C`], [5, `× ln 10 = ${V.NERNST.decade} mV`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('tray', 'glass marbles: potassium ions; the gate: open channels', [-3.9, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('curve', 'gold: E against the ratio outside/inside, 0.1 to 100', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 20.4, 20.7) }),
]);

// ================================================ ions: four reversal potentials ============================================================
const IONS = [['K', 'potassium'], ['Na', 'sodium'], ['Cl', 'chloride'], ['Ca', 'calcium']];
const ionOf = (l) => { const b = beatOf(l, T5); if (b === 0) return l < T5[0] + 1.8 ? 'K' : 'Na'; if (b === 1) return 'Cl'; if (b === 2) return 'Ca'; return 'K'; };
const ionsSet = set('io', (l) => {
  const b = beatOf(l, T5); const ion = ionOf(l); const v = b === 3 ? (l < T5[3] + 1.2 ? V.NERNST.EV.K : V.NERNST.K20V) : V.NERNST.EV[ion];
  const shown = b >= 3 ? 4 : b === 2 ? 4 : b === 1 ? 3 : (l < T5[0] + 1.8 ? 1 : 2);
  const into = v > 0; // sodium and calcium run inward
  return [
    floor('io-floor'), ...marbleTray('io-tr', tilt(v), into ? 8 : 26, into ? 22 : 4, { ticks: TICKS, heavy: ion === 'Ca' && b === 2 }),
    ...plotBoard('io'), baseLine('io-base', { base: TOP + 1.05 }),
    bars('io-e', IONS.map(([k], i) => (i < shown ? 0.0042 * V.NERNST.EV[k] : 0)), { thick: 0.12, g: 120, base: TOP + 1.05 }),
    ...(b === 3 ? [bars('io-k20', [0.0042 * V.NERNST.K20V, 0, 0, 0], { thick: 0.06, g: 30, base: TOP + 1.05, material: 'thread', tint: '#e0b04a' })] : []),
    say('io-r0', b === 3 ? `outside potassium 20 mM: ${V.NERNST.K20} mV` : `${IONS.find(([k]) => k === ion)[1]}: ${V.NERNST[ion]} mV`, 0),
    say('io-r1', b >= 4 ? 'below E: inward; above: outward' : 'bars: K, Na, Cl, Ca', 1),
    ...slate('io-pf', l, T5, [[0, `Eₖ = 26.73 ln(5/140) = ${V.NERNST.K}`], [0, `Eₙₐ = 26.73 ln(145/12) = ${V.NERNST.Na}`], [1, `z = −1:  E = ${V.NERNST.Cl}`], [2, `z = 2:  E = ${V.NERNST.Ca}`], [3, `26.73 ln(20/140) = ${V.NERNST.K20}`], [4, 'I = g (V − E):  0 at V = E']], { h: 0.15 }),
  ];
}, (l) => [
  lab('heavy', 'heavy marbles: calcium, two charges each', [-3.9, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('few', `in truth only ${V.SPHERE.frac} of the ions cross`, [-3.9, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

// ================================================ compromise: the weighted average ===========================================================
const XC = CS.X;
/** The cistern with its branches: leak to −70 (right), excitation from 0 (left), and an optional inhibitory drain at Ei. */
export function apparatus(id, l, { gE = 1, gI = 0, EI = -70, Vnow, gmax = 4, showI = true }) {
  const Vy = vY(Vnow); const tk = [{ lev: LV(-70), say: '' }, { lev: LV(0), say: '' }, { lev: LV(Vnow), say: V.fmt(Vnow, 2), ink: 'gold' }];
  return [
    ...cistern(`${id}-cis`, XC, LV(Vnow), { ticks: tk, gx: CS.R + 0.14, gz: 0.38, th: 0.15, H: AH }),
    ...branch(`${id}-exc`, XC, -1, vY(0), gE, Vy, l, { feed: true, gmax }),
    ...branch(`${id}-leak`, XC, 1, REST, 1, Vy, l, { dx: 0.6, gmax }),
    ...(gI > 0 || EI !== -70 || showI ? branch(`${id}-inh`, XC, 1, vY(EI), gI, Vy, l, { dx: EI > Vnow + 1e-9 ? 1.4 : 1.02, gmax, z: CS.Z - 0.22, feed: EI > Vnow + 1e-9 }) : []),
  ];
}
const AVG_G = (l) => { const b = beatOf(l, T6); if (b === 3) return [1, 2, 100][Math.min(2, Math.floor((l - T6[3]) / 1.1))]; return b >= 4 ? 1 : 1; };
const compromiseSet = set('cm', (l) => {
  const b = beatOf(l, T6); const g = AVG_G(l); const v = b >= 4 ? V.GHK.restV : M.steadyV([[1, -70], [g, 0]]);
  const cur = range(61).map((i) => { const gg = 10 ** (-1 + (3 * i) / 60); return [i / 60, (1.6 * (M.steadyV([[1, -70], [gg, 0]]) + 95)) / 100]; });
  return [
    floor('cm-floor'), ...(b >= 4 ? cistern('cm-cis', XC, LV(v), { ticks: [{ lev: LV(v), say: V.GHK.rest, ink: 'gold' }], gx: CS.R + 0.14, gz: 0.38, th: 0.15, H: AH }) : apparatus('cm', l, { gE: g, Vnow: v, gmax: 100, showI: false })),
    ...plotBoard('cm'), baseLine('cm-base'),
    ...(b >= 4 ? [bars('cm-e', [V.NERNST.EV.K, V.NERNST.EV.Na, V.NERNST.EV.Cl, V.GHK.restV].map((e) => 0.009 * e), { thick: 0.14, g: 120, base: TOP + 1.4 }), baseLine('cm-zero', { base: TOP + 1.4 })] : [curve('cm-avg', cur, { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('cm-lines', [[[0, (1.6 * 25) / 100], [1, (1.6 * 25) / 100]], [[0, (1.6 * 95) / 100], [1, (1.6 * 95) / 100]]], { straight: true, thick: 0.005 })]),
    ...(b >= 3 && b < 4 ? [gold('cm-pts', V.AVERAGE.gE.slice(0, b === 3 ? 1 + V.AVERAGE.gE.indexOf(g) : 3).map((gg, i) => bP((Math.log10(gg) + 1) / 3, (1.6 * (V.AVERAGE.VV[i] + 95)) / 100, 1, 0.05)))] : []),
    say('cm-r0', b >= 4 ? `rest: ${V.GHK.rest} mV, between Eₖ and Eₙₐ` : `excitation g = ${g}: V* = ${V.fmt(v, 2)} mV`, 0),
    say('cm-r1', b >= 4 ? 'potassium leads; Na and Cl pull' : 'leak g = 1 at −70;  basin at 0', 1),
    ...slate('cm-pf', l, T6, [[0, 'g = 1/R;  side by side: g₁ + g₂'], [1, 'Iₖ = gₖ (V − Eₖ)'], [2, 'Σ gₖ (V* − Eₖ) = 0'], [2, 'V* = Σ gₖ Eₖ / Σ gₖ'], [3, `−70/(1 + g): ${V.AVERAGE.V.join(', ')}`], [4, `1 : 0.05 : 0.45 → ${V.GHK.rest} mV`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('basin', 'a raised basin held at 0 mV feeds the cistern', [-4.6, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 9.8, 10.1) }),
  lab('curve', 'gold: V* as excitation grows; it never passes 0', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.2, 11.8, 13.6, 13.9) }),
]);

// ================================================ drain: the membrane equation ===============================================================
const drainSet = set('dr', (l) => {
  const b = beatOf(l, T5); const gI = b >= 1 ? 1 : 0; const v = M.steadyV([[1, -70], [1, 0], [gI, -70]]);
  const taus = [0, 1, 4, 10];
  const tc = (g) => range(41).map((i) => { const tt = (12 * i) / 40; return [i / 40, 0.1 + 1.4 * (1 - Math.exp(-(tt * (1 + 2 * g)) / V.TAU))]; });
  return [
    floor('dr-floor'), ...apparatus('dr', l, { gE: 1, gI, Vnow: v }),
    ...plotBoard('dr'), baseLine('dr-base'),
    ...(b >= 4 ? taus.map((g, i) => curve(`dr-t${i}`, tc(g), { material: i === 0 ? 'thread' : 'chalk', tint: i === 0 ? '#e0b04a' : undefined, thick: i === 0 ? 0.012 : 0.007 })) : []),
    say('dr-r0', b >= 4 ? `τ: ${V.DRAIN.tauEff.join(', ')} ms` : b >= 1 ? 'left excitation; right leak, inhibition' : 'three branches on one cistern', 0),
    say('dr-r1', b >= 2 ? 'each drain takes g times the rise' : `level ${V.fmt(v, 2)} mV`, 1),
    ...slate('dr-pf', l, T5, [[0, 'Iₖ = gₖ (V − Eₖ), k = L, E, I'], [1, 'C dV/dt = −Σ gₖ (V − Eₖ)'], [2, '= −(gₗ + gₑ + gᵢ) V'], [2, '  + gₗEₗ + gₑEₑ + gᵢEᵢ'], [3, 'g V: an input times V'], [4, 'τ = C / (gₗ + gₑ + gᵢ)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('curves', 'gold: no input; chalk: gₑ = gᵢ = 1, 4, 10', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.4, 15.0, 17.0, 17.3) }),
]);

export const SETS1 = { cistern: cisternSet, film: filmSet, charging: chargingSet, tray: traySet, ions: ionsSet, compromise: compromiseSet, drain: drainSet };
void clamp01; void MT; void bars;
