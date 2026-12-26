/**
 * Tracking, heading and steering in Conscious Mind, Resonant Brain (book `cmrb`), Chapter 9 (pp. 337-352). Equations and
 * worked numbers follow docs/rebuild/cmrb-study/phase3/ch09.md; the book prints most of these laws in words and figures,
 * so the standard forms are marked [ext] and our toy settings [ours].
 *
 *   ch09.B  (Figs 9.2-9.4) pinhole flow u = (x Tz - Tx)/Z, v = (y Tz - Ty)/Z [ext: Longuet-Higgins and Prazdny 1980]; it
 *           vanishes at the focus of expansion x0 = Tx/Tz, y0 = Ty/Tz for every depth; (u, v) = (Tz/Z)(x - x0, y - y0).
 *           Rotation adds depth-free flow u_R = wx x y - wy (1 + x^2) + wz y, v_R = wx (1 + y^2) - wy x y - wz x.
 *   ch09.C  eye rotation: along the horizontal meridian u = (x - x0) Tz/Z - omega, so the zero moves to the false focus
 *           x* = x0 + omega Z/Tz (a shift growing with depth); an efference copy of gain g leaves (1 - g) omega (Fig 9.6).
 *   ch09.D  (Fig 9.7) log-polar map w = log z = ln r + i theta [ext: Schwartz 1977]; dw/dt = (1/z) dz/dt, so a centred
 *           flow dz/dt = (k + i Omega) z becomes the uniform cortical flow (k, Omega) at direction atan2(Omega, k); an
 *           off-centre expansion becomes k(1 - z0/z); a laminar flow c becomes c/z.
 *   ch09.E-F (Figs 9.9-9.14) MT+ Gaussian direction tuning, sigma = 38 deg (Albright 1984); MSTd spiral tuning about 61 deg
 *           (Graziano et al. 1994); MSTd sums MT+ over a large log-polar region; heading is read from the population.
 *   ch09.H  (Fig 9.15) double-opponent directional cell R = [C(pref) - C(anti)] - [S(pref) - S(anti)], rectified [ours, linear].
 *   ch09.I-J smooth pursuit de/dt = g(T - e) - l e [ext: textbook loop]; extraretinal gain (Aubert-Fleischl, Filehne).
 *   ch09.K  (Figs 9.20-9.22) Fajen-Warren steering [ext: Fajen and Warren 2003, reported values]; STARS steering as the peak
 *           of S(phi) = G(phi; heading, 20) + G(phi; goal, 20) - 0.6 G(phi; obstacle, 10) (reusing gauss.js).
 *   ch09.L  (Figs 9.23-9.26) transient cells by the habituative gate dz/dt = eps(1 - z) - lambda I z (reusing gate.js);
 *           ART matching of MSTd templates on MT+.
 *
 * [ours]: the ground-plane toy (FoE at e on a unit scale, lower half annulus 0.5-1.5, uniform retinal polar sampling,
 * circular mean of the cortical directions arg(1 - z0/z)); 12 MT cells every 30 deg; the pooling toy sqrt(sigma^2 + s^2);
 * pursuit g = 10/s, leak 1/s; extraretinal gain 0.9; STARS widths and the 0.6 obstacle; transient eps = 0.1, lambda = 1;
 * the four-cell ART toy. Fajen-Warren parameters are the commonly reported ones (uncertain to us, said on screen).
 *
 * Pure: no DOM, no clock, no randomness. RK4 takes its step from the caller; finished runs are cached.
 */
import { gaussian, sumAt, peaksOf } from './gauss.js';
import { outputAt as gateOutputAt } from './gate.js';

const DEG = Math.PI / 180;
const CACHE_LIMIT = 64;

function cached(map, key, make) {
  const hit = map.get(key);
  if (hit) return hit;
  const v = make();
  if (map.size >= CACHE_LIMIT) map.delete(map.keys().next().value);
  map.set(key, v);
  return v;
}
function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}
/** Signed difference a - b wrapped to (-180, 180]. */
const wrapDiff = (a, b) => { const d = (((a - b) % 360) + 540) % 360 - 180; return d === -180 ? 180 : d; };

// --- Optic flow and the focus of expansion (ch09.B, C) -----------------------------------------------------------------

/**
 * Image velocity of a world point at image position (x, y) and depth Z for an eye of unit focal length translating by T.
 * @param {number} x @param {number} y @param {number} Z depth (> 0)
 * @param {[number, number, number]} T translation (Tx, Ty, Tz)
 * @returns {{ u: number, v: number }} u = (x Tz - Tx)/Z, v = (y Tz - Ty)/Z
 */
export function flow(x, y, Z, T) {
  positive('Z (depth)', Z);
  return { u: (x * T[2] - T[0]) / Z, v: (y * T[2] - T[1]) / Z };
}

/**
 * Focus of expansion, where the translational flow vanishes for every depth.
 * @param {[number, number, number]} T @returns {{ x0: number, y0: number, xDeg: number, yDeg: number }}
 */
export function focusOfExpansion(T) {
  if (!Number.isFinite(T[2]) || T[2] === 0) throw new RangeError('Tz must be non-zero for a focus of expansion');
  const x0 = T[0] / T[2]; const y0 = T[1] / T[2];
  return { x0, y0, xDeg: Math.atan(x0) / DEG, yDeg: Math.atan(y0) / DEG };
}

/**
 * Rotational flow (no depth in it) for rotation rates (wx, wy, wz) about the three axes [ext, one sign convention].
 * @param {number} x @param {number} y @param {[number, number, number]} w
 * @returns {{ u: number, v: number }}
 */
export function rotationalFlow(x, y, w) {
  const [wx, wy, wz] = w;
  return { u: wx * x * y - wy * (1 + x * x) + wz * y, v: wx * (1 + y * y) - wy * x * y - wz * x };
}

/**
 * Horizontal flow along the meridian with a small yaw: u = (x - x0) Tz/Z - omega (small-angle form used in ch09.C).
 * @param {number} x @param {{ x0: number, Tz: number, Z: number, omega: number }} p @returns {number}
 */
export function yawFlow(x, { x0, Tz, Z, omega }) {
  positive('Z (depth)', Z);
  return ((x - x0) * Tz) / Z - omega;
}

/**
 * The false focus: the zero of yawFlow, x* = x0 + omega Z/Tz.
 * @param {{ x0: number, omega: number, Z: number, Tz: number }} p omega in rad/s
 * @returns {{ x: number, shift: number, shiftDeg: number }} shift = omega Z/Tz (rad), in degrees too
 */
export function falseFocus({ x0, omega, Z, Tz }) {
  positive('Z (depth)', Z);
  if (!Number.isFinite(Tz) || Tz === 0) throw new RangeError('Tz must be non-zero');
  const shift = (omega * Z) / Tz;
  return { x: x0 + shift, shift, shiftDeg: shift / DEG };
}

/**
 * Efference copy of gain g subtracts g omega; the residual rotation (1 - g) omega shifts the apparent FoE by (1 - g) omega Z/Tz.
 * @param {{ g: number, omega: number, Z: number, Tz: number }} p
 * @returns {{ residual: number, shift: number, shiftDeg: number }}
 */
export function efferenceResidual({ g, omega, Z, Tz }) {
  const residual = (1 - g) * omega;
  const { shift, shiftDeg } = falseFocus({ x0: 0, omega: residual, Z, Tz });
  return { residual, shift, shiftDeg };
}

// --- The log-polar map (ch09.D, E.3) ------------------------------------------------------------------------------------

const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };

/** Cortical coordinates of a retinal point: rho = ln r (horizontal), theta = arg z (vertical). @param {number} x @param {number} y */
export function logPolar(x, y) {
  const r = Math.hypot(x, y);
  if (r === 0) throw new RangeError('the fovea itself has no log-polar image (ln 0)');
  return { rho: Math.log(r), theta: Math.atan2(y, x) };
}

/**
 * Cortical velocity of a retinal velocity dz at z: dw/dt = dz / z (complex division), because d(log z)/dz = 1/z.
 * @param {[number, number]} z retinal point (x, y) @param {[number, number]} dz retinal velocity
 * @returns {[number, number]} (d rho/dt, d theta/dt)
 */
export function toCortex(z, dz) {
  if (z[0] === 0 && z[1] === 0) throw new RangeError('the fovea itself has no log-polar image');
  return cdiv(dz, z);
}

/**
 * A flow centred on the fovea, dz/dt = (k + i Omega) z, maps to the same cortical vector everywhere.
 * @param {{ k: number, Omega: number }} p @returns {{ drho: number, dtheta: number, dirDeg: number }}
 */
export function centredCorticalFlow({ k, Omega }) {
  return { drho: k, dtheta: Omega, dirDeg: Math.atan2(Omega, k) / DEG };
}

/**
 * An expansion about z0 (dz/dt = k(z - z0)) seen in cortex: dw/dt = k(1 - z0/z), which depends on z.
 * @param {[number, number]} z @param {[number, number]} z0 @param {number} k
 * @returns {{ w: [number, number], speed: number, dirDeg: number }}
 */
export function offCentreCorticalFlow(z, z0, k) {
  const w = toCortex(z, [k * (z[0] - z0[0]), k * (z[1] - z0[1])]);
  return { w, speed: Math.hypot(w[0], w[1]), dirDeg: Math.atan2(w[1], w[0]) / DEG };
}

const groundCache = new Map();

/**
 * Ground-plane toy (ch09.E.3) [ours]: FoE at z0 = (e, 0); the ground occupies the lower half of the annulus 0.5 <= r <= 1.5;
 * the circular mean of the cortical directions arg(1 - z0/z) over a uniform (r, theta) grid of n x n cell centres.
 * @param {number} e heading eccentricity on the unit scale @param {{ n?: number }} [opts]
 * @returns {number} mean cortical direction in degrees (negative: the spiral pitch signed by the lower half-field)
 */
export function groundPlaneDirection(e, { n = 200 } = {}) {
  return cached(groundCache, `${e}|${n}`, () => {
    let sx = 0; let sy = 0;
    for (let i = 0; i < n; i++) {
      const r = 0.5 + (i + 0.5) / n;
      for (let j = 0; j < n; j++) {
        const th = -Math.PI + ((j + 0.5) / n) * Math.PI;
        const zx = r * Math.cos(th); const zy = r * Math.sin(th);
        const qx = 1 - (e * zx) / (r * r); const qy = (e * zy) / (r * r); // 1 - e/z
        const s = Math.hypot(qx, qy);
        if (s > 0) { sx += qx / s; sy += qy / s; }
      }
    }
    return Math.atan2(sy, sx) / DEG;
  });
}

// --- MT+ tuning, MSTd pooling and the population read-out (ch09.E, F) ---------------------------------------------------

/** Albright (1984): mean MT direction-tuning standard deviation, degrees (book value). */
export const MT_SIGMA = 38;
/** Graziano, Andersen and Snowden (1994): MSTd spiral-tuning standard deviation, about 61 degrees (book value). */
export const MSTD_SIGMA = 61;

/**
 * Gaussian direction tuning on the circle: exp(-(phi - pref)^2 / (2 sigma^2)), the difference wrapped to (-180, 180].
 * @param {number} phiDeg @param {number} prefDeg @param {number} [sigma] degrees
 */
export function mtTuning(phiDeg, prefDeg, sigma = MT_SIGMA) {
  positive('sigma', sigma);
  return gaussian(wrapDiff(phiDeg, prefDeg), 0, sigma);
}

/**
 * Population of n cells with preferences every 360/n degrees reading a stimulus direction.
 * @param {number} stimDeg @param {{ n?: number, sigma?: number }} [opts]
 * @returns {{ prefs: number[], rates: number[], top: number, vectorDeg: number }} top = preference of the most active cell;
 *   vectorDeg = direction of the response-weighted vector sum
 */
export function populationReadout(stimDeg, { n = 12, sigma = MT_SIGMA } = {}) {
  const prefs = []; const rates = [];
  let sx = 0; let sy = 0; let best = 0;
  for (let i = 0; i < n; i++) {
    const p = (360 * i) / n; const rate = mtTuning(stimDeg, p, sigma);
    prefs.push(p); rates.push(rate);
    sx += rate * Math.cos(p * DEG); sy += rate * Math.sin(p * DEG);
    if (rate > rates[best]) best = i;
  }
  return { prefs, rates, top: prefs[best], vectorDeg: Math.atan2(sy, sx) / DEG };
}

/**
 * Pooling toy [ours]: convolving a Gaussian of width sigma with a spread s of local directions gives width sqrt(sigma^2 + s^2).
 * The book's Figure 9.14 curve saturates instead (about 52 at 10 and 77 at 160); the toy fits only the 38 -> 61 crossing.
 * @param {number} sigma @param {number} s
 */
export function pooledWidth(sigma, s) { return Math.hypot(sigma, s); }

/** Spread s the pooling toy needs to turn sigma into target: sqrt(target^2 - sigma^2). @param {number} sigma @param {number} target */
export function spreadFor(sigma, target) {
  if (target < sigma) throw new RangeError('pooling cannot narrow tuning');
  return Math.sqrt(target * target - sigma * sigma);
}

// --- Tracking: double-opponent cells (ch09.H) ---------------------------------------------------------------------------

/**
 * Double-opponent directional cell [ours, linear]: R = [C(pref) - C(anti)] - [S(pref) - S(anti)], output [R]+; with the
 * single-opponent C(pref) - S(pref) and an additive navigation cell C(pref) + S(pref) for comparison.
 * @param {{ Cpref: number, Canti: number, Spref: number, Santi: number }} m motion energies in centre C and surround S
 * @returns {{ linear: number, R: number, single: number, navigation: number }}
 */
export function tracking({ Cpref, Canti, Spref, Santi }) {
  const linear = (Cpref - Canti) - (Spref - Santi);
  return { linear, R: Math.max(linear, 0), single: Cpref - Spref, navigation: Cpref + Spref };
}

// --- Smooth pursuit (ch09.I, J) ------------------------------------------------------------------------------------------

/**
 * Exact solution of the pursuit loop de/dt = g(T - e) - l e from e(0) = e0:
 * e(t) = e* + (e0 - e*) exp(-(g + l) t), e* = gT/(g + l); slip s = T - e.
 * @param {number} t @param {{ g: number, T: number, l?: number, e0?: number }} p
 * @returns {{ e: number, slip: number, steady: number }}
 */
export function pursuit(t, { g, T, l = 0, e0 = 0 }) {
  positive('g (loop gain)', g);
  const steady = (g * T) / (g + l);
  const e = steady + (e0 - steady) * Math.exp(-(g + l) * t);
  return { e, slip: T - e, steady };
}

const pursuitCache = new Map();

/**
 * The same loop integrated by fixed-step RK4 (for films that change T on the fly, pass a constant here).
 * @param {{ g: number, T: number, l?: number, e0?: number, dt: number, Tend: number }} p
 * @returns {{ t: Float64Array, e: Float64Array, dt: number }}
 */
export function pursuitRun({ g, T, l = 0, e0 = 0, dt, Tend }) {
  positive('dt', dt); positive('Tend', Tend);
  return cached(pursuitCache, JSON.stringify([g, T, l, e0, dt, Tend]), () => {
    const n = Math.round(Tend / dt) + 1;
    const out = { t: new Float64Array(n), e: new Float64Array(n), dt };
    const d = (e) => g * (T - e) - l * e;
    let e = e0;
    for (let k = 0; k < n; k++) {
      out.t[k] = k * dt; out.e[k] = e;
      const k1 = d(e); const k2 = d(e + 0.5 * dt * k1); const k3 = d(e + 0.5 * dt * k2); const k4 = d(e + dt * k3);
      e += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    return Object.freeze(out);
  });
}

/**
 * Extraretinal (efference-copy) estimate of eye speed with gain < 1 during pursuit with the target foveated [ours toy]:
 * perceived target speed = gain x speed (Aubert-Fleischl); a still background drifts at (1 - gain) x speed (Filehne).
 * @param {{ gain: number, speed: number }} p
 */
export function extraretinal({ gain, speed }) {
  return { perceivedTarget: gain * speed, backgroundDrift: (1 - gain) * speed };
}

/**
 * Predictive pursuit (ch09.J) [ours arithmetic]: MSTv drive = retinal target slip (MT-) + background slip (MT+ to MSTd),
 * which stays equal to the target speed whatever the eye does.
 * @param {{ target: number, eye: number }} p
 */
export function predictiveDrive({ target, eye }) {
  const targetSlip = target - eye; const backgroundSlip = eye;
  return { targetSlip, backgroundSlip, drive: targetSlip + backgroundSlip };
}

// --- Steering: Fajen-Warren and STARS (ch09.K) ---------------------------------------------------------------------------

/** Fajen and Warren (2003) parameters as commonly reported [ext, uncertain to us]. */
export const FAJEN_WARREN = Object.freeze({ b: 3.25, kg: 7.5, c1: 0.4, c2: 0.4, ko: 198, c3: 6.5, c4: 0.8 });

/**
 * The goal spring: stiffness k_g (e^{-c1 d} + c2), natural rate sqrt(stiffness), damping ratio b / (2 rate).
 * @param {number} dGoal goal distance (m) @param {typeof FAJEN_WARREN} [P]
 */
export function fajenWarrenStiffness(dGoal, P = FAJEN_WARREN) {
  const stiffness = P.kg * (Math.exp(-P.c1 * dGoal) + P.c2);
  const rate = Math.sqrt(stiffness);
  return { stiffness, rate, damping: P.b / (2 * rate) };
}

/**
 * Obstacle repulsion k_o (phi - psi_o) e^{-c3 |phi - psi_o|} e^{-c4 d_o}, angles in radians inside, returned in deg/s^2.
 * @param {number} angleDeg heading minus obstacle direction @param {number} dObstacle (m) @param {typeof FAJEN_WARREN} [P]
 */
export function fajenWarrenRepulsion(angleDeg, dObstacle, P = FAJEN_WARREN) {
  const a = angleDeg * DEG;
  return (P.ko * a * Math.exp(-P.c3 * Math.abs(a)) * Math.exp(-P.c4 * dObstacle)) / DEG;
}

const fwCache = new Map();

/**
 * Fajen-Warren heading dynamics phi'' = -b phi' - k_g (phi - goal)(e^{-c1 dg} + c2) [+ obstacle term], by RK4, distances held.
 * @param {{ phi0: number, goal: number, dGoal: number, obstacle?: number, dObstacle?: number, dt: number, Tend: number }} p
 *   angles in degrees
 * @returns {{ t: Float64Array, phi: Float64Array, dt: number, overshootDeg: number, within1Deg: number }} overshoot past the
 *   goal, and the last time the error was 1 degree or more
 */
export function fajenWarrenRun({ phi0, goal, dGoal, obstacle = null, dObstacle = Infinity, dt, Tend, P = FAJEN_WARREN }) {
  positive('dt', dt); positive('Tend', Tend);
  return cached(fwCache, JSON.stringify([phi0, goal, dGoal, obstacle, dObstacle, dt, Tend, P]), () => {
    const { stiffness } = fajenWarrenStiffness(dGoal, P);
    const acc = (phi, w) => {
      let a = -P.b * w - stiffness * (phi - goal);
      if (obstacle !== null) a += fajenWarrenRepulsion(phi - obstacle, dObstacle, P);
      return a;
    };
    const n = Math.round(Tend / dt) + 1;
    const out = { t: new Float64Array(n), phi: new Float64Array(n), dt, overshootDeg: 0, within1Deg: 0 };
    let phi = phi0; let w = 0;
    const side = Math.sign(goal - phi0);
    for (let k = 0; k < n; k++) {
      out.t[k] = k * dt; out.phi[k] = phi;
      out.overshootDeg = Math.max(out.overshootDeg, side * (phi - goal));
      if (Math.abs(phi - goal) >= 1) out.within1Deg = k * dt;
      const k1p = w; const k1w = acc(phi, w);
      const k2p = w + 0.5 * dt * k1w; const k2w = acc(phi + 0.5 * dt * k1p, w + 0.5 * dt * k1w);
      const k3p = w + 0.5 * dt * k2w; const k3w = acc(phi + 0.5 * dt * k2p, w + 0.5 * dt * k2w);
      const k4p = w + dt * k3w; const k4w = acc(phi + dt * k3p, w + dt * k3w);
      phi += (dt / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
      w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
    }
    return Object.freeze(out);
  });
}

/**
 * @typedef {{ heading: number, goal: number, obstacle?: number|null, sigma?: number, sigmaO?: number, goalAmp?: number,
 *   headingAmp?: number, obstacleAmp?: number }} SteerInput  degrees; widths 20 and 10, obstacle amplitude 0.6 [ours]
 */

function steerComps({ heading, goal, obstacle = null, sigma = 20, sigmaO = 10, goalAmp = 1, headingAmp = 1, obstacleAmp = 0.6 }) {
  const comps = [{ mu: heading, sigma, amp: headingAmp }, { mu: goal, sigma, amp: goalAmp }];
  if (obstacle !== null && obstacle !== undefined) comps.push({ mu: obstacle, sigma: sigmaO, amp: -obstacleAmp });
  return comps;
}

/** STARS profile S(phi) sampled at phis. @param {SteerInput} input @param {ArrayLike<number>} phis @returns {number[]} */
export function steeringProfile(input, phis) {
  const comps = steerComps(input);
  return Array.from(phis, (p) => sumAt(comps, p));
}

const steerCache = new Map();

/**
 * STARS steering: the local peaks of S(phi) and the global winner (the steering direction).
 * @param {SteerInput} input
 * @returns {{ peaks: { x: number, y: number }[], direction: number, tie: boolean }} tie when the two highest peaks are equal
 *   to 1e-9 (any noise breaks it; direction is then the first)
 */
export function steer(input) {
  return cached(steerCache, JSON.stringify(input), () => {
    const comps = steerComps(input);
    const mus = comps.map((c) => c.mu);
    const lo = Math.min(...mus) - 4 * (input.sigma ?? 20); const hi = Math.max(...mus) + 4 * (input.sigma ?? 20);
    const peaks = peaksOf(comps, { lo, hi, step: 0.05 });
    const sorted = [...peaks].sort((a, b) => b.y - a.y);
    const tie = sorted.length > 1 && Math.abs(sorted[0].y - sorted[1].y) < 1e-9;
    return Object.freeze({ peaks, direction: sorted[0].x, tie });
  });
}

/**
 * Steering repeated: steer to the peak, make it the new heading, recompute (ch09.K.2: h_{n+1} = (h_n + goal)/2 for equal widths).
 * @param {{ heading: number, goal: number, steps: number } & Partial<SteerInput>} p @returns {number[]} successive headings
 */
export function steerSequence({ heading, goal, steps, ...rest }) {
  const out = []; let h = heading;
  for (let i = 0; i < steps; i++) { h = steer({ ...rest, heading: h, goal }).direction; out.push(h); }
  return out;
}

// --- Heading's aperture problem: transient cells and ART matching (ch09.L) -------------------------------------------------

/**
 * Transient-cell output under the habituative gate dz/dt = eps(1 - z) - lambda I z after a step of I from rest (z = 1):
 * output I z(t) (gate.js with A = eps, B = 1, signal lambda I; output scaled back by 1/lambda).
 * @param {number} t @param {{ I: number, eps?: number, lambda?: number, z0?: number }} p
 */
export function transientGate(t, { I, eps = 0.1, lambda = 1, z0 = 1 }) {
  positive('lambda', lambda);
  return gateOutputAt(t, lambda * I, z0, { A: eps, B: 1 }) / lambda;
}

/**
 * ART Matching Rule toy (standard simplified form) [ours]: x_i = [b_i (1 + t_i) - c max(t)]+.
 * @param {number[]} b bottom-up inputs @param {number[]} t top-down template @param {{ c?: number }} [opts]
 * @returns {number[]}
 */
export function artTemplate(b, t, { c = 1 } = {}) {
  if (b.length !== t.length) throw new RangeError('input and template must have the same length');
  const m = Math.max(...t);
  return b.map((bi, i) => Math.max(bi * (1 + t[i]) - c * m, 0) + 0);
}
