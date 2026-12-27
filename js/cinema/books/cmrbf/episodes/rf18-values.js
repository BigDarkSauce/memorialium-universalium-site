/**
 * Station rf18 (book cmrbf): every number its films show, computed from js/core/cmrbf/membrane.js, cmrb's shunting.js and the
 * station's own rf18-film.js, then rounded half up for the screen (true minus signs). Nothing is typed by hand but the examples
 * (the plan's, section 4 rf18, or ours, labelled on screen) and the external values membrane.js names: typical mammalian
 * concentrations, Rm 10 kΩ·cm², Cm 1 μF/cm², Ri 100 Ω·cm, body temperature 37 °C. Each value is computed from the same
 * conductances, levels or concentrations its scene draws.
 */
import * as M from '../../../../core/cmrbf/membrane.js';
import * as R from '../../../../core/cmrbf/rf18-film.js';
import { singleCell, equilibrium, uncoupled } from '../../../../core/cmrb/shunting.js';
import { fmt } from './rf07-values.js';

export { M, R, fmt };
const f2 = (x) => fmt(x, 2); const f1 = (x) => fmt(x, 1); const f4 = (x) => fmt(x, 4);
/** a × 10ⁿ with real superscripts, d decimals in the mantissa. */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sci = (x, d = 3) => { const e = Math.floor(Math.log10(Math.abs(x))); const m = x / 10 ** e; return `${fmt(m, d)} × 10${String(e).split('').map((c) => SUP[c]).join('')}`; };

// ---- cistern: the 10 μm sphere ---------------------------------------------------------------------------------------------
const S10 = M.sphere(10); const S20 = M.sphere(20);
export const SPHERE = Object.freeze({
  areaV: S10.area, area: sci(S10.area, 4), CV: S10.C, C: f2(S10.C * 1e12), RinV: S10.Rin, Rin: f1(S10.Rin / 1e6), Rin20: f1(S20.Rin / 1e6),
  dV10: f2(S10.dV(10e-12)), dV10V: S10.dV(10e-12), Q: sci(S10.Q, 3), ions: sci(S10.ions, 3), ionsV: S10.ions, Kions: sci(S10.Kions, 3), KionsV: S10.Kions,
  frac: sci(S10.fraction, 2), fracV: S10.fraction,
}); // 1.2566 × 10⁻⁵ | 12.57 pF | 795.8 MΩ | 198.9 | 7.96 mV | 1.257 × 10⁻¹² C | 7.843 × 10⁶ | 3.532 × 10¹¹ | 2.22 × 10⁻⁵
// ---- charging: RC ------------------------------------------------------------------------------------------------------------
export const TAU = 10; // ms, Rm Cm
export const CHARGE = Object.freeze({
  tau: f1(S10.tau * 1000), at1: f4(M.rc(TAU)), at3: f4(M.rc(3 * TAU)), half: f2(TAU * Math.log(2)), rk4: fmt(R.chargeRK4(TAU, { tau: TAU, dt: 0.1 }), 6),
  exact: fmt(M.rc(TAU), 6), euler: fmt(R.chargeEuler(TAU, { tau: TAU, dt: 0.1 }), 6),
}); // 10.0 ms | 0.6321 | 0.9502 | 6.93 ms | 0.632121 | 0.632121 | 0.633968
// ---- tray: Nernst --------------------------------------------------------------------------------------------------------------
const E = (ion) => M.nernst(M.IONS[ion][0], M.IONS[ion][1], M.VALENCE[ion]);
export const NERNST = Object.freeze({
  rtf: f2(M.rtf()), decade: f1(M.rtf() * Math.log(10)), decadeCa: f1((M.rtf() * Math.log(10)) / 2),
  EV: { K: E('K'), Na: E('Na'), Cl: E('Cl'), Ca: E('Ca') },
  K: f1(E('K')), Na: `+${f1(E('Na'))}`, Cl: f1(E('Cl')), Ca: `+${f1(E('Ca'))}`, K20: f1(M.nernst(20, 140, 1)), K20V: M.nernst(20, 140, 1),
  boltz: fmt(Math.exp(-E('K') / M.rtf()), 3),
}); // 26.73 | 61.5 | 30.8 | −89.1 +66.6 −88.6 +132.3 | −52.0 | 28.000
// the driving force V − E at −65 mV, for each ion (sign = direction of the current)
export const DRIVE = Object.freeze(Object.fromEntries(['K', 'Na', 'Cl', 'Ca'].map((k) => [k, fmt(-65 - E(k), 1)])));
// ---- compromise: leak at −70 and excitation at 0 ------------------------------------------------------------------------------
export const AVERAGE = Object.freeze({ gE: [1, 2, 100], VV: [1, 2, 100].map((g) => M.steadyV([[1, -70], [g, 0]])), V: [1, 2, 100].map((g) => f2(M.steadyV([[1, -70], [g, 0]]))) }); // −35.00 −23.33 −0.69
export const PERM = Object.freeze({ K: 1, Na: 0.05, Cl: 0.45 });
export const GHK = Object.freeze({ restV: M.ghk(M.IONS, PERM), rest: f1(M.ghk(M.IONS, PERM)), peak: `+${f1(M.ghk(M.IONS, { ...PERM, Na: 20 }))}`, peakV: M.ghk(M.IONS, { ...PERM, Na: 20 }), konly: f1(M.ghk(M.IONS, { K: 1 })),
  linear: f1(M.steadyV([[PERM.K, E('K')], [PERM.Na, E('Na')], [PERM.Cl, E('Cl')]])), linearV: M.steadyV([[PERM.K, E('K')], [PERM.Na, E('Na')], [PERM.Cl, E('Cl')]]),
  spikes: fmt((0.1 * S10.Kions) / S10.ions, 0),
  // said on screen to two figures: an upper estimate, since each spike is counted at the least charge that moves 100 mV
  spikesAbout: fmt(Math.round((0.1 * S10.Kions) / S10.ions / 100) * 100, 0) }); // −69.6 | +51.1 | −89.1 | −83.7 | 4503 4500
// ---- drain: the membrane equation ---------------------------------------------------------------------------------------------
const dep = (gE, gI, EI = -70) => M.depolarisation(gE, gI, { EI });
export const DRAIN = Object.freeze({
  pairs: [[1, 0], [1, 1], [1, 3]], depV: [[1, 0], [1, 1], [1, 3]].map(([a, b]) => dep(a, b)), dep: [[1, 0], [1, 1], [1, 3]].map(([a, b]) => f2(dep(a, b))),
  scaled: [2, 4].map((k) => f2(dep(k, k))), scaledV: [1, 2, 4].map((k) => dep(k, k)), limit: f2(70 / 2), alone: f2(dep(0, 1)), aloneV: M.steadyV([[1, -70], [1, -70]]),
  tauEff: [0, 1, 4, 10].map((g) => f2(R.tauEff([1, g, g], { C: TAU }))),
}); // 35.00 23.33 14.00 | 28.00 31.11 | 35.00 | 0.00 | 10.00 3.33 1.11 0.48
export const HYPER = Object.freeze({
  V: f2(M.steadyV([[1, -70], [1, 0], [1, -90]])), Vshunt: f2(M.steadyV([[1, -70], [1, 0], [1, -70]])), alone: f2(M.steadyV([[1, -70], [1, -90]])),
  gE: [0, 1, 2, 4], shunt: [0, 1, 2, 4].map((g) => f2(dep(g, 1))), hyper: [0, 1, 2, 4].map((g) => f2(dep(g, 1, -90))),
  shuntV: [0, 1, 2, 4].map((g) => dep(g, 1)), hyperV: [0, 1, 2, 4].map((g) => dep(g, 1, -90)),
}); // −53.33 | −46.67 | −80.00 | 0.00 23.33 35.00 46.67 | −10.00 16.67 30.00 43.33
// ---- columns: the translation and one shunting cell ----------------------------------------------------------------------------
const TS0 = M.toShunting({ EI: -70 }); const TS1 = M.toShunting({ EI: -90 });
export const JS = [0, 1, 2, 4];
export const CELL = Object.freeze({
  B: fmt(TS0.B, 0), C0: fmt(TS0.C, 0), C1: fmt(TS1.C, 0),
  x0V: JS.map((J) => singleCell({ A: 1, B: 1, C: 0, E: 1, J })), x0: JS.map((J) => f4(singleCell({ A: 1, B: 1, C: 0, E: 1, J }))),
  x1V: JS.map((J) => singleCell({ A: 1, B: 1, C: 0.5, E: 1, J })), x1: JS.map((J) => f4(singleCell({ A: 1, B: 1, C: 0.5, E: 1, J }))),
  rates: JS.map((J) => fmt(1 + 1 + J, 0)),
  wallB: fmt(-1 * 70 - (70 + 20) * 5, 0), wallC: fmt(1 * 20 + (70 + 20) * 5, 0),
}); // 70, 0, 20 | 0.5000 0.3333 0.2500 0.1667 | 0.5000 0.1667 0.0000 −0.1667 | 2 3 4 6 | −520 470
const N1 = equilibrium([1, 2, 1], { A: 1, B: 1 }); const N10 = equilibrium([10, 20, 10], { A: 1, B: 1 }); const N100 = equilibrium([100, 200, 100], { A: 1, B: 1 });
export const NET = Object.freeze({
  x1V: N1.x, x1: N1.x.map(f4), t1: f4(N1.total), x10V: N10.x, x10: N10.x.map(f4), t10: f4(N10.total), t100: f4(N100.total), x100V: N100.x,
  uncV: uncoupled([1, 10, 100], { A: 1, B: 1 }), unc: uncoupled([1, 10, 100], { A: 1, B: 1 }).map(f4),
}); // 0.2000 0.4000 0.2000 0.8000 | 0.2439 0.4878 0.2439 0.9756 | 0.9975 | 0.5000 0.9091 0.9901
// ---- cable: the space constant ---------------------------------------------------------------------------------------------------
export const CABLE = Object.freeze({ thin: fmt(M.lambda(1), 0), thick: fmt(M.lambda(4), 0), at500: fmt(Math.exp(-500 / M.lambda(1)), 3), at500thick: fmt(Math.exp(-500 / M.lambda(4)), 3), at1000: fmt(Math.exp(-1000 / M.lambda(1)), 3),
  thinV: M.lambda(1), thickV: M.lambda(4) }); // 500 | 1000 | 0.368 | 0.607 | 0.135
// ---- hold: divide, don't subtract ---------------------------------------------------------------------------------------------------
export const HOLDV = Object.freeze({ target: f2(dep(1, 1)), targetV: dep(1, 1) }); // 23.33

// ================================================ dive 2: the dendrite =========================================================
export const DEND = Object.freeze({ n: 12, gL: 1, ga: 6, exc: Object.freeze({ at: 7, g: 1, E: 0 }), inh: Object.freeze({ g: 2, E: -70 }) });
export const DENDL = R.chainLambda(DEND);
const share = (at) => R.shuntShare(DEND.n, at, { gL: DEND.gL, ga: DEND.ga, exc: DEND.exc, inh: DEND.inh });
export const PLACES = Object.freeze([0, 3, 7, 11]); // soma, on the path, at the input, beyond it
export const SHUNT = Object.freeze({ L: f2(DENDL.L), sharesV: PLACES.map(share), shares: PLACES.map((a) => f2(share(a))), lost: PLACES.map((a) => fmt(100 * (1 - share(a)), 0)) });
export const chainV = (syn) => R.chain(DEND.n, { gL: DEND.gL, ga: DEND.ga, syn });
export const LOAD = Object.freeze({ EI: [-70, -60, -50], depV: [-70, -60, -50].map((EI) => dep(1, 1, EI)), dep: [-70, -60, -50].map((EI) => f2(dep(1, 1, EI))),
  alone: [-70, -60, -50].map((EI) => f2(dep(0, 1, EI))), none: f2(dep(1, 0)) }); // 23.33 26.67 30.00 | 0.00 5.00 10.00 | 35.00
