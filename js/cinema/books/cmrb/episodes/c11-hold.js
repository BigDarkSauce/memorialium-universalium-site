/**
 * Film c11 (book cmrb): the stopwatch apparatus and the station's hold (plan section 4, c11 "Hold"). The crosswise millraces
 * (STUDY gate, ms) drain while a flash is on; at offset the vertical race rebounds, blades rise under a rope bridge (the
 * boundary), the gold surface filled in under it drains when the ropes part, and a brass stopwatch stops at the reset time,
 * which is the persistence (js/core/cmrb/c11-reset.js contour, on persistence.js). The learner sets the flash duration, its
 * luminance J, the contour kind and a pre-adapter; the computed goal is the inducer duration at which an illusory contour
 * persists longest. Pure: every piece is a function of (state, phase).
 */
import { contour, gatesAt, boundaryAt } from '../../../../core/cmrb/c11-reset.js';
import { STUDY } from '../../../../core/cmrb/persistence.js';
import { millraces, bridgeOn, stopwatch, txt, floor, clamp01, FT } from './c11-kit.js';
import { f2, f3, f0, PEAK, GRID } from './c11-values.js';

export const START = Object.freeze({ D: 50, J: 1, kind: 0, adapter: 0 });
const ADAPTERS = [null, 'same', 'perpendicular'];
export const paramsOf = (s) => ({ duration: s.D, J: s.J, kind: s.kind >= 0.5 ? 'illusory' : 'real', adapter: ADAPTERS[Math.round(s.adapter)] ?? null });
const cache = new Map();
export function contourOf(s) {
  const key = `${s.D}|${s.J}|${s.kind}|${s.adapter}`; if (cache.has(key)) return cache.get(key);
  const c = contour(paramsOf(s)); if (cache.size > 128) cache.delete(cache.keys().next().value); cache.set(key, c); return c;
}

// behind the tonic pipe (z -0.5): the posts rise from the floor clear of it
const BR = { x0: -2.6, x1: 2.6, y: 2.45, z: -1.0 }; const BLADES = [-1.6, -0.55, 0.55, 1.6];
const WATCH = [-4.6, 2.6, 0.2];
const RISE = 0.1; // rebound that raises a blade fully (picture scale)

/**
 * The apparatus in a phase: { rest: true } before the flash, { flash: ms since onset } while it is on, { after: ms since
 * offset } after it. `ys` may override the gate levels (a move in progress).
 */
export function apparatus(prefix, s, phase, { ys, spin = 0 } = {}) {
  const c = contourOf(s); const ill = c.kind === 'illusory';
  let g; let jOn = 0; let strength = 1; let built = 1; let cut = 0; let turn = 0;
  if (phase.rest) { g = { yOn: c.yOn0, yOff: c.yOff0, rebound: 0 }; built = 0; }
  else if (phase.flash !== undefined) { g = gatesAt(c, phase.flash); jOn = 1; built = ill ? 1 - Math.exp(-phase.flash / 10) : 1; }
  else { g = gatesAt(c, c.duration + phase.after); built = c.strength; strength = clamp01((boundaryAt(c, phase.after) - 0.5) / 0.5); cut = clamp01((phase.after - c.T) / 25); turn = Math.min(phase.after, c.T) / 400; }
  const yOn = ys ? ys[0] : g.yOn; const yOff = ys ? ys[1] : g.yOff;
  const S1 = STUDY.I + (jOn ? c.J : 0); const net = S1 * yOn - STUDY.I * yOff;
  const raise = phase.after !== undefined ? clamp01(phase.after / 8) * clamp01(c.rebound / RISE) : 0;
  return [
    floor(`${prefix}-floor`),
    ...millraces(prefix, { yH: yOn, yV: yOff, net: 3 * net, aH: -spin * S1 * yOn, aV: spin * STUDY.I * yOff, jOn }),
    ...bridgeOn(`${prefix}-br`, { ...BR, strength, cut, raise, blades: ill ? [BLADES[0], BLADES.at(-1)] : BLADES, load: jOn, alpha: built > 0.02 || cut > 0 ? Math.max(0.15, built) : 0.15 }),
    // the filled-in colour: a gold sheet hung just behind the posts, across the span
    { id: `${prefix}-fill-sheet`, kind: 'slab', material: 'gold', channel: 2, pos: [0, BR.y + 0.22, BR.z - 0.25], size: [5.6, 0.36, 0.04], g: 60, alpha: Math.max(0, built * (1 - cut)) },
    ...stopwatch(`${prefix}-sw`, WATCH, turn, { stand: FT }),
    { id: `${prefix}-tT`, ...txt(`persistence ${f2(c.T)} ms`, [WATCH[0] - 0.75, WATCH[1] - 0.8, WATCH[2] + 0.1], { h: 0.2, ink: 'gold', align: 'left' }) },
    { id: `${prefix}-tS`, ...txt(`${c.kind} · ${f0(c.duration)} ms · J ${f2(c.J)}`, [WATCH[0] - 0.75, WATCH[1] + 0.85, WATCH[2] + 0.1], { h: 0.19, ink: 'chalk', align: 'left' }) },
    { id: `${prefix}-tA`, ...txt(c.adapter ? `adapter: ${c.adapter}` : 'no adapter', [WATCH[0] - 0.75, WATCH[1] - 1.15, WATCH[2] + 0.1], { h: 0.19, ink: 'chalk', align: 'left' }) },
  ];
}

/** Real seconds per model ms in the hold, and where a cycle stands at real time `time`. */
const K = 0.03; const REST = 0.8; const TAIL = 1.8;
function phaseAt(s, time) {
  const c = contourOf(s); const cycle = REST + c.duration * K + c.T * K + TAIL; const ph = time - Math.floor(time / cycle) * cycle;
  if (ph < REST) return { rest: true };
  if (ph < REST + c.duration * K) return { flash: (ph - REST) / K };
  return { after: (ph - REST - c.duration * K) / K };
}
const levels = (s, phase) => { const c = contourOf(s); if (phase.rest) return [c.yOn0, c.yOff0]; const g = phase.flash !== undefined ? gatesAt(c, phase.flash) : gatesAt(c, c.duration + phase.after); return [g.yOn, g.yOff]; };

export function judge(s) {
  const c = contourOf(s);
  if (c.kind !== 'illusory') return { won: false, say: `A real contour: ${f2(c.T)} ms, shorter for longer or brighter flashes. Switch to an illusory contour.` };
  if (c.adapter) return { won: false, say: `With an adapter: ${f2(c.T)} ms. Take the adapter away to find the illusory peak.` };
  if (c.J !== 1) return { won: false, say: `Set the luminance J back to 1: the goal is the peak at J = 1.` };
  if (c.duration !== PEAK.duration) return { won: false, say: `${f2(c.T)} ms at ${f0(c.duration)} ms inducers. Find the duration where an illusory contour persists longest.` };
  return { won: true, say: `${f2(c.T)} ms at ${f0(c.duration)} ms: the peak. Shorter inducers build too weak a contour; longer ones drain the gate and cut it sooner.` };
}
export const readout = (s) => { const c = contourOf(s); return `persistence ${f2(c.T)} ms · rebound ${f3(c.rebound)} · ON gate ${f3(c.yOn)} · reset sites ${f2(c.sites)} (our model)`; };

export const HOLD = Object.freeze({
  id: 'reset', start: START, title: 'Time the reset',
  goal: 'Set the flash and watch the stopwatch: the persistence is the time the bridge takes to fall. Find the inducer duration at which an illusory contour (J = 1, no adapter) persists longest.',
  dials: Object.freeze([
    Object.freeze({ id: 'D', label: 'flash duration', min: GRID[0], max: GRID.at(-1), step: GRID[1] - GRID[0], unit: 'ms' }),
    Object.freeze({ id: 'J', label: 'luminance J', min: 0.25, max: 4, step: 0.25 }),
    Object.freeze({ id: 'kind', label: 'contour (0 real, 1 illusory)', min: 0, max: 1, step: 1 }),
    Object.freeze({ id: 'adapter', label: 'adapter (0 none, 1 same, 2 perpendicular)', min: 0, max: 2, step: 1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix, time) => {
    const ph = phaseAt(s, time); const a = levels(prev, ph); const b = levels(s, ph); const u = clamp01(mix);
    return apparatus('hd', s, ph, { ys: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], spin: time });
  },
  labels: (s, prev, mix, time) => {
    const ph = phaseAt(s, time);
    const say = ph.rest ? 'waiting for the flash' : ph.flash !== undefined ? 'flash on: the horizontal reservoir drains' : ph.after < contourOf(s).T ? 'flash off: the vertical race rebounds, blades rise' : 'the bridge has fallen: persistence is over';
    return [{ id: 'hd-ph', text: say, at: [0, 3.35, -0.7], tone: ph.flash !== undefined ? 'ember' : 'light', size: 'xs' }];
  },
  camera: Object.freeze({ pos: [1.3, 1.5, 15.4], look: [1.3, 0.7, 0], span: 14, phone: Object.freeze({ look: [-3.6, 2.75, 0], span: 5.0 }) }),
});
