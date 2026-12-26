/**
 * The membrane (CMRB foundations, Board 5, station rf18 `membrane`; also rf19, rf20, rf23). Pure: no DOM, no random source,
 * no clock. Voltages in mV, concentrations in mM, conductances in any common unit. The shunting single cell, network and
 * time course are reused from js/core/cmrb/shunting.js, which stays read-only.
 *
 *   rtf(T)                                RT/F in mV (26.73 at 310.15 K)
 *   nernst(out, inn, z, T)                (RT/zF) ln(out/in): E_K -89.1, E_Na +66.6, E_Cl -88.6, E_Ca +132.3 mV
 *   ghk(conc, perm, T, { invertAnions })  the closed-form GHK voltage equation for monovalent ions (chloride with inside and
 *                                         outside swapped): 1 : 0.05 : 0.45 gives -69.6 mV, pNa = 20 gives +51.1, K alone -89.1
 *   ghkCurrent(V, conc, perm, T, { z })   the summed GHK flux currents (outward positive, common factor F dropped): no logarithm
 *                                         of a ratio, so its zero is an independent route to Nernst and GHK
 *   ghkZero(conc, perm, T, { z })         that zero by bisection (any valences, calcium included)
 *   steadyV(branches)                     sum g E / sum g, the weighted average of the reversal potentials
 *   depolarisation(gE, gI, o)             steadyV - E_L for leak + excitation + inhibition: 35.00, 23.33, 14.00, 28.00, 31.11
 *   sphere(r, o)                          area, C, R_in, tau, charge and ions for a voltage step of a spherical cell
 *   rc(t, { tau, Vinf, V0 })              the charging curve Vinf + (V0 - Vinf) e^(-t/tau): 0.6321 at tau, 0.9502 at 3 tau
 *   toShunting({ EL, EE, EI, gL, C })     x = V - E_L: A = gL/C, B = EE - EL, C = EL - EI (70 and 0 or 20 mV)
 *   lambda(d, { Rm, Ri })                 the cable's length constant sqrt(Rm d/(4 Ri)) in um: 500 (d = 1 um), 1000 (4 um)
 *
 * External values (labelled in the films): CODATA 2018 constants; typical mammalian concentrations K 5/140, Na 145/12,
 * Cl 110/4, Ca 2/0.0001 mM (Wikipedia "Resting potential", "Reversal potential"); Rm 10 kOhm cm^2, Cm 1 uF/cm^2, Ri 100 Ohm cm
 * (Wikipedia "Cable theory").
 */

/** Gas constant (J/(mol K)), Faraday constant (C/mol), elementary charge (C), Avogadro's number (1/mol): CODATA 2018 exact. */
export const R_GAS = 8.314462618;
export const FARADAY = 96485.33212;
export const E_CHARGE = 1.602176634e-19;
export const AVOGADRO = 6.02214076e23;
/** Body temperature, 37 °C in kelvin. */
export const T37 = 310.15;

/** Typical mammalian concentrations [outside, inside] in mM (external). */
export const IONS = Object.freeze({
  K: Object.freeze([5, 140]),
  Na: Object.freeze([145, 12]),
  Cl: Object.freeze([110, 4]),
  Ca: Object.freeze([2, 1e-4]),
});
/** Valence of each ion. */
export const VALENCE = Object.freeze({ K: 1, Na: 1, Cl: -1, Ca: 2 });

const BISECTION_STEPS = 200;
const ZERO_RANGE = 400; // mV searched on each side of 0 for the zero of the summed current

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}
function nonNegative(name, v) {
  if (!(Number.isFinite(v) && v >= 0)) throw new RangeError(`${name} must be a number >= 0, got ${v}`);
}

/** RT/F in mV. @param {number} [T] kelvin (default 310.15) @returns {number} */
export function rtf(T = T37) {
  positive('T', T);
  return ((R_GAS * T) / FARADAY) * 1000;
}

/**
 * Nernst potential (mV): the voltage at which drift balances diffusion for one ion.
 * @param {number} out concentration outside @param {number} inn inside @param {number} [z] valence (default 1) @param {number} [T]
 * @returns {number}
 */
export function nernst(out, inn, z = 1, T = T37) {
  positive('outside concentration', out);
  positive('inside concentration', inn);
  if (!(Number.isInteger(z) && z !== 0)) throw new RangeError(`z must be a non-zero integer, got ${z}`);
  return (rtf(T) / z) * Math.log(out / inn);
}

/** @typedef {Record<string, readonly number[]>} Concentrations ion -> [outside, inside] in mM */
/** @typedef {Record<string, number>} Permeabilities ion -> relative permeability (>= 0) */

function permeantIons(conc, perm) {
  const ions = Object.keys(perm).filter((ion) => {
    nonNegative(`permeability of ${ion}`, perm[ion]);
    return perm[ion] > 0;
  });
  if (ions.length === 0) throw new RangeError('at least one ion must be permeant');
  for (const ion of ions) {
    const c = conc[ion];
    if (!c || c.length !== 2) throw new RangeError(`no [outside, inside] concentrations for ${ion}`);
    positive(`outside ${ion}`, c[0]);
    positive(`inside ${ion}`, c[1]);
  }
  return ions;
}

function valenceOf(ion, override) {
  const z = override?.[ion] ?? VALENCE[ion];
  if (!(Number.isInteger(z) && z !== 0)) throw new RangeError(`unknown valence for ${ion}`);
  return z;
}

/**
 * Goldman-Hodgkin-Katz voltage equation (closed form; monovalent ions only). Cations contribute P·out above and P·in below;
 * anions the other way round (invertAnions: false is the classic slip, kept so a test can show it fails).
 * @param {Concentrations} conc @param {Permeabilities} perm @param {number} [T]
 * @param {{ invertAnions?: boolean, z?: Record<string, number> }} [o]
 * @returns {number} mV
 */
export function ghk(conc, perm, T = T37, { invertAnions = true, z } = {}) {
  const ions = permeantIons(conc, perm);
  let num = 0; let den = 0;
  for (const ion of ions) {
    const zi = valenceOf(ion, z);
    if (Math.abs(zi) !== 1) throw new RangeError(`the GHK voltage equation covers monovalent ions only (${ion} has z = ${zi}); use ghkZero`);
    const [out, inn] = conc[ion];
    const swap = zi < 0 && invertAnions;
    num += perm[ion] * (swap ? inn : out);
    den += perm[ion] * (swap ? out : inn);
  }
  return rtf(T) * Math.log(num / den);
}

/**
 * Summed GHK flux currents at voltage V (outward positive; the common factor F and the units of P dropped):
 * sum_k P_k z_k w_k (in_k - out_k e^(-w_k)) / (1 - e^(-w_k)), w_k = z_k V/(RT/F). Each term rises with V and vanishes at the
 * ion's own Nernst potential.
 * @param {number} V mV @param {Concentrations} conc @param {Permeabilities} perm @param {number} [T]
 * @param {{ z?: Record<string, number> }} [o] valence overrides (a test's slip)
 * @returns {number}
 */
export function ghkCurrent(V, conc, perm, T = T37, { z } = {}) {
  const ions = permeantIons(conc, perm);
  const u = V / rtf(T);
  let I = 0;
  for (const ion of ions) {
    const zi = valenceOf(ion, z);
    const [out, inn] = conc[ion];
    const w = zi * u;
    // w/(1 - e^-w) -> 1 + w/2 near 0 (removable singularity)
    const factor = Math.abs(w) < 1e-8 ? 1 + w / 2 : w / -Math.expm1(-w);
    I += perm[ion] * zi * factor * (inn - out * Math.exp(-w));
  }
  return I;
}

/**
 * The voltage where the summed GHK currents vanish, by bisection on [-400, 400] mV.
 * @param {Concentrations} conc @param {Permeabilities} perm @param {number} [T] @param {{ z?: Record<string, number> }} [o]
 * @returns {number} mV
 */
export function ghkZero(conc, perm, T = T37, o = {}) {
  let lo = -ZERO_RANGE; let hi = ZERO_RANGE;
  let flo = ghkCurrent(lo, conc, perm, T, o);
  if (flo * ghkCurrent(hi, conc, perm, T, o) > 0) throw new RangeError('the summed current has no zero within ±400 mV');
  for (let k = 0; k < BISECTION_STEPS && hi - lo > 1e-12; k++) {
    const m = (lo + hi) / 2;
    const fm = ghkCurrent(m, conc, perm, T, o);
    if (flo * fm <= 0) hi = m; else { lo = m; flo = fm; }
  }
  return (lo + hi) / 2;
}

/** @typedef {[number, number] | { g: number, E: number }} Branch conductance and reversal potential */

function branchPairs(branches) {
  if (!Array.isArray(branches) || branches.length === 0) throw new RangeError('need at least one branch');
  return branches.map((b) => {
    const [g, E] = Array.isArray(b) ? b : [b.g, b.E];
    nonNegative('conductance', g);
    if (!Number.isFinite(E)) throw new RangeError(`reversal potential must be a number, got ${E}`);
    return [g, E];
  });
}

/**
 * Steady voltage of parallel branches: sum g E / sum g (the zero of the total current sum g (V - E)).
 * @param {Branch[]} branches @returns {number}
 */
export function steadyV(branches) {
  const pairs = branchPairs(branches);
  const G = pairs.reduce((s, [g]) => s + g, 0);
  if (!(G > 0)) throw new RangeError('at least one conductance must be positive');
  return pairs.reduce((s, [g, E]) => s + g * E, 0) / G;
}

/**
 * Depolarisation from rest of a cell with leak, excitation and inhibition: steadyV - E_L. With E_I = E_L (shunting) it is
 * gE (EE - EL)/(gL + gE + gI); scaling gE and gI together approaches (EE - EL) gE/(gE + gI).
 * @param {number} gE @param {number} gI @param {{ gL?: number, EE?: number, EL?: number, EI?: number }} [o]
 * @returns {number} mV
 */
export function depolarisation(gE, gI, { gL = 1, EE = 0, EL = -70, EI = EL } = {}) {
  return steadyV([[gL, EL], [gE, EE], [gI, EI]]) - EL;
}

/**
 * A spherical cell of radius r (um): its area (cm^2), capacitance C (F), input resistance Rin (ohm), time constant tau (s),
 * the charge Q (C) and number of monovalent ions that move its voltage by dV, against the K+ ions inside.
 * @param {number} r radius in um
 * @param {{ Rm?: number, Cm?: number, dV?: number, Kin?: number }} [o] ohm cm^2, F/cm^2, volts, mol/L
 * @returns {{ area: number, C: number, Rin: number, tau: number, Q: number, ions: number, Kions: number, fraction: number,
 *   dV: (I: number) => number }} dV(I) is the steady voltage (mV) a current I (A) produces
 */
export function sphere(r, { Rm = 10e3, Cm = 1e-6, dV = 0.1, Kin = 0.140 } = {}) {
  positive('r', r); positive('Rm', Rm); positive('Cm', Cm); positive('dV', dV); positive('Kin', Kin);
  const rc = r * 1e-4; // cm
  const area = 4 * Math.PI * rc * rc;
  const C = Cm * area;
  const Rin = Rm / area;
  const Q = C * dV;
  const ions = Q / E_CHARGE;
  const litres = ((4 / 3) * Math.PI * rc ** 3) / 1000;
  const Kions = Kin * litres * AVOGADRO;
  return Object.freeze({
    area, C, Rin, tau: Rm * Cm, Q, ions, Kions, fraction: ions / Kions,
    dV: (I) => I * Rin * 1000,
  });
}

/**
 * The charging (or relaxing) curve of an RC membrane.
 * @param {number} t time (same unit as tau) @param {{ tau?: number, Vinf?: number, V0?: number }} [o] defaults 10, 1, 0
 * @returns {number}
 */
export function rc(t, { tau = 10, Vinf = 1, V0 = 0 } = {}) {
  positive('tau', tau);
  return Vinf + (V0 - Vinf) * Math.exp(-t / tau);
}

/**
 * The membrane equation rewritten in x = V - E_L: C dV/dt = -gL(V - EL) - gE(V - EE) - gI(V - EI) becomes
 * dx/dt = -A x + (B - x) E - (x + C) J with E = gE/C, J = gI/C.
 * @param {{ EL?: number, EE?: number, EI?: number, gL?: number, C?: number }} [p] C here is the capacitance
 * @returns {{ A: number, B: number, C: number }} C here is the floor EL - EI (0 for shunting inhibition)
 */
export function toShunting({ EL = -70, EE = 0, EI = -70, gL = 1, C = 1 } = {}) {
  positive('gL', gL); positive('C (capacitance)', C);
  return { A: gL / C, B: EE - EL, C: EL - EI };
}

/**
 * Length constant of a cylindrical cable of diameter d (um): sqrt(rm/ri) with rm = Rm/(pi d), ri = 4 Ri/(pi d^2).
 * @param {number} d diameter in um @param {{ Rm?: number, Ri?: number }} [o] ohm cm^2, ohm cm @returns {number} um
 */
export function lambda(d, { Rm = 10e3, Ri = 100 } = {}) {
  positive('d', d); positive('Rm', Rm); positive('Ri', Ri);
  return Math.sqrt((Rm * d * 1e-4) / (4 * Ri)) * 1e4;
}
