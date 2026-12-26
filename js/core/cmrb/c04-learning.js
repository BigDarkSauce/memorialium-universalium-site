/**
 * Station c04 of Conscious Mind, Resonant Brain (book `cmrb`): the small computations its film and deep dive need beyond
 * js/core/cmrb/gate.js, dipole.js and gauss.js. Every model here is OURS (labelled so on screen); the book states these
 * results in words (phase3/ch01.md, clusters ch01.H, I, L, N) and prints no equations for them:
 *
 *   surprise(trials, opts)   a minimal adaptive predictor: each present cue's weight moves by rate·(outcome - prediction),
 *                            the prediction being the sum of the present cues' weights (learning only from surprise; the
 *                            book's own mechanism, CogEM attention and an arousal reset, is richer). It reproduces the
 *                            stated facts: the wallpaper, present between meals too, ends with no weight; a cue added to a
 *                            fully predicted outcome learns nothing (blocking); it learns fear when the outcome grows and a
 *                            negative (relief) weight when it shrinks (unblocking).
 *   dining(meals, empties)   the bell-and-wallpaper schedule; blocking(...) the two-phase blocking experiment.
 *   choose(channels, opts)   which motivated behaviour is released, drives competing first (hierarchy) or drive and cue
 *                            combined first (heterarchy), by addition or by multiplication (the simplification shown).
 *   shuttle(n, opts)         the shuttle-box toy: each escape earns the relief rebound, but each shock in the half fled to
 *                            teaches fear of it, growing toward the shock's own fear; net motivation per crossing.
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { steady as dipoleSteady } from './dipole.js';

function finite(name, v, { min = -Infinity, max = Infinity } = {}) {
  if (!Number.isFinite(v) || v < min || v > max) throw new RangeError(`${name} must be a number in [${min}, ${max}] (got ${v})`);
}

/**
 * Learning only from surprise over a list of trials, in order.
 * @param {Array<{cues: string[], outcome: number}>} trials
 * @param {{rate: number, start?: Record<string, number>}} opts rate in (0, 1]
 * @returns {{weights: Record<string, number>, history: Array<Record<string, number>>, errors: number[]}}
 */
export function surprise(trials, { rate, start = {} }) {
  finite('rate', rate, { min: 1e-9, max: 1 });
  if (!Array.isArray(trials)) throw new RangeError('trials is a list of { cues, outcome }');
  const w = { ...start }; const history = []; const errors = [];
  for (const tr of trials) {
    finite('outcome', tr.outcome);
    const pred = tr.cues.reduce((s, c) => s + (w[c] ?? 0), 0);
    const err = tr.outcome - pred;
    for (const c of tr.cues) w[c] = (w[c] ?? 0) + rate * err;
    errors.push(err); history.push({ ...w });
  }
  return { weights: w, history, errors };
}

/**
 * The dining room: each meal is announced by the bell, with the wallpaper present; between meals the wallpapered room
 * stays empty `empties` times.
 * @param {number} meals @param {number} empties empty visits after each meal
 * @returns {Array<{cues: string[], outcome: number}>}
 */
export function dining(meals, empties = 1) {
  finite('meals', meals, { min: 0 }); finite('empties', empties, { min: 0 });
  const out = [];
  for (let k = 0; k < meals; k += 1) {
    out.push({ cues: ['bell', 'wallpaper'], outcome: 1 });
    for (let e = 0; e < empties; e += 1) out.push({ cues: ['wallpaper'], outcome: 0 });
  }
  return out;
}

/**
 * Blocking and unblocking: phase one pairs the buzzer with a shock of size `first`; phase two adds the light and gives a
 * shock of size `second`.
 * @param {{first: number, second: number, rate: number, n1: number, n2: number}} p
 * @returns {{buzzer: number, light: number, afterPhaseOne: number}} weights at the end (light < 0: relief)
 */
export function blocking({ first, second, rate, n1, n2 }) {
  const one = surprise(Array.from({ length: n1 }, () => ({ cues: ['buzzer'], outcome: first })), { rate });
  const two = surprise(Array.from({ length: n2 }, () => ({ cues: ['buzzer', 'light'], outcome: second })), { rate, start: one.weights });
  return { buzzer: two.weights.buzzer, light: two.weights.light ?? 0, afterPhaseOne: one.weights.buzzer };
}

/**
 * Which motivated behaviour is released.
 * @param {Array<{name: string, drive: number, cue: number}>} channels drive (internal) and cue (external) per behaviour
 * @param {{order: 'hierarchy'|'heterarchy', combine?: 'add'|'multiply'}} opts
 * @returns {{winner: string, scores: number[], released: string|null}} released is null when the winning channel has no
 *   cue to act on (a drive alone acts on nothing)
 */
export function choose(channels, { order, combine = 'add' }) {
  if (!Array.isArray(channels) || channels.length < 1) throw new RangeError('channels is a non-empty list');
  for (const c of channels) { finite('drive', c.drive, { min: 0 }); finite('cue', c.cue, { min: 0 }); }
  const join = combine === 'multiply' ? (d, c) => d * c : (d, c) => d + c;
  let scores;
  if (order === 'hierarchy') {
    const top = Math.max(...channels.map((c) => c.drive));
    const first = channels.findIndex((c) => c.drive === top);
    scores = channels.map((c, i) => (i === first ? join(c.drive, c.cue) : 0));
  } else if (order === 'heterarchy') scores = channels.map((c) => join(c.drive, c.cue));
  else throw new RangeError(`order is hierarchy or heterarchy (got ${order})`);
  const best = Math.max(...scores); const wi = scores.indexOf(best);
  const w = channels[wi];
  return { winner: w.name, scores, released: best > 0 && w.cue > 0 ? w.name : null };
}

/**
 * The shuttle box (ch01.L.2), our toy on the gated dipole's own numbers: escaping a shock earns the relief rebound of the
 * dipole, ABf(I)J/((A + I)(A + I + J)); each shock suffered in the half the animal flees to teaches fear of it, growing
 * toward the shock's own ON response A²BJ/((A + I)(A + I + J)) by a fixed fraction `rate` per crossing.
 * @param {number} n crossings
 * @param {{I: number, J: number, A: number, B: number, rate: number}} p
 * @returns {{relief: number, fearMax: number, fear: number[], net: number[], stopsAt: number}} net[k] = relief - fear[k];
 *   stopsAt is the first crossing whose net motivation is no longer positive (-1 if none within n)
 */
export function shuttle(n, { I, J, A, B, rate }) {
  finite('n', n, { min: 1 }); finite('rate', rate, { min: 1e-9, max: 1 });
  const d = dipoleSteady({ I, J, A, B });
  const fear = []; const net = [];
  for (let k = 0; k < n; k += 1) { const f = d.on * (1 - (1 - rate) ** (k + 1)); fear.push(f); net.push(d.rebound - f); }
  return { relief: d.rebound, fearMax: d.on, fear, net, stopsAt: net.findIndex((x) => x <= 0) };
}
