/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c11 "Seeing a changing world": the reset of one boundary followed in
 * time, for the films to draw (js/cinema/books/cmrb/episodes/c11*.js). Everything rests on js/core/cmrb/persistence.js
 * (the STUDY gate in milliseconds and its reset model) and gate.js; this module only exposes the time courses that
 * persistence.js computes internally, so a film can move a reservoir, a blade and a rope by the same numbers the
 * persistence value comes from.
 *
 *   contour({ duration, J, kind?, adapter? }) -> the gates at offset, the rebound, the boundary's strength, its reset sites
 *     and its persistence T (ms, persistence.js persistence, our parameters)
 *   gatesAt(c, t) -> { yOn, yOff, rebound }   t ms from flash onset (flash phase, then the offset phase)
 *   boundaryAt(c, s) -> boundary strength s ms after offset: e^{-λs}[b0 - κφR0(1 - e^{-(ρ-λ)s})/(ρ - λ)], floored at 0
 *   passiveDecay({ duration, J }) -> the persistence a fading trace would give [ours, the account the data refute]
 *   peakIllusory(J, durations) -> the inducer duration of the grid at which an illusory contour persists longest
 *
 * The reset constants (λ = 0.002 /ms, κ = 0.1, θ = 0.5) and the illusory formation time (10 ms) are persistence.js's own
 * (its header, [ours]); tests/cinema-c11.test.mjs checks that boundaryAt crosses θ exactly at persistence.js's T, so the two
 * cannot drift apart. Pure: no DOM, no clock, no randomness.
 */
import { STUDY, persistence, flashRebound, adaptation, resetSites } from './persistence.js';
import { yAt } from './gate.js';

export const RESET = Object.freeze({ lam: 0.002, kap: 0.1, theta: 0.5 });
/** Illusory contours (persistence.js ILLUSORY): rebound at 2 sites at each end of 20, completion time constant 10 ms. */
export const ILLUSORY = Object.freeze({ sites: resetSites(20, { inducerSites: 2 }).ratio, formation: 10 });
const ADAPT = Object.freeze({ adapt: 500, blank: 30 });

/**
 * One contour's flash and reset (STUDY gate, ms).
 * @param {{ duration: number, J: number, kind?: 'real'|'illusory', adapter?: 'same'|'perpendicular'|null }} p
 */
export function contour({ duration, J, kind = 'real', adapter = null }) {
  const ill = kind === 'illusory';
  const g = adapter ? adaptation({ ...STUDY, J, ...ADAPT, test: duration, relation: adapter }) : flashRebound({ ...STUDY, J, duration });
  const rest = (STUDY.A * STUDY.B) / (STUDY.A + STUDY.I);
  const yOn0 = adapter === 'same' ? g.adaptedAfterBlank : rest;
  const yOff0 = adapter === 'perpendicular' ? g.adaptedAfterBlank : rest;
  const strength = ill ? 1 - Math.exp(-duration / ILLUSORY.formation) : 1;
  const sites = ill ? ILLUSORY.sites : 1;
  const T = persistence({ duration, J, ...(adapter ? { adapter } : {}), ...(ill ? ILLUSORY : {}) });
  return Object.freeze({ duration, J, kind, adapter, yOn0, yOff0, yOn: g.yOn, yOff: g.yOff, rebound: g.rebound, decay: g.decay, strength, sites, T });
}

const relax = (y0, S, t) => yAt(STUDY.rate * t, S, y0, STUDY);

/** The two gates and the OFF rebound t ms after flash onset (t < duration: the flash is on; after it, offset). */
export function gatesAt(c, t) {
  const { I, J } = { I: STUDY.I, J: c.J };
  if (t <= c.duration) return { yOn: relax(c.yOn0, I + J, Math.max(0, t)), yOff: relax(c.yOff0, I, Math.max(0, t)), rebound: 0 };
  const s = t - c.duration;
  const yOn = relax(c.yOn, I, s); const yOff = relax(c.yOff, I, s);
  return { yOn, yOff, rebound: Math.max(0, I * (yOff - yOn)) };
}

/** Boundary strength s ms after offset (the reset model of persistence.js). */
export function boundaryAt(c, s) {
  const { lam, kap } = RESET;
  if (s <= 0) return c.strength;
  const k = c.decay - lam; const cut = kap * c.sites * c.rebound;
  return Math.max(0, Math.exp(-lam * s) * (c.strength - (cut * (1 - Math.exp(-k * s))) / k));
}

/**
 * The passive-decay account [ours]: a trace built during the flash, J (1 - e^{-D/rise}), fading as e^{-t/fall}; persistence is
 * the time it takes to fall to `theta`. It grows with duration and luminance, the opposite of the data.
 */
export function passiveDecay({ duration, J, rise = 40, fall = 100, theta = 0.2 }) {
  const trace = J * (1 - Math.exp(-duration / rise));
  return trace > theta ? fall * Math.log(trace / theta) : 0;
}

/** The duration of the grid at which an illusory contour (no adapter) persists longest at luminance J. */
export function peakIllusory(J, durations) {
  let best = durations[0]; let top = -Infinity;
  for (const D of durations) { const T = contour({ duration: D, J, kind: 'illusory' }).T; if (T > top) { top = T; best = D; } }
  return { duration: best, T: top };
}
