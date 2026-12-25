// Kernel `waves`: a stretched string of points, shaken at its left end. Each point is pulled
// towards the mean of its neighbours (the wave equation), so a shake travels, reflects at the far
// end and meets itself: travelling waves, standing waves, nodes and antinodes all come out of the
// one rule. The far end is fixed or free.
//
// rule.params: "n" (points), "length", "c" (wave speed, lengths per second), "f" (shakes per
//   second), "A" (amplitude of the shake), "damp" (1/s), "end" (0 fixed, 1 free), "pulse" (1 = one
//   shake only, then the end is held still), "at" (0..1: where the probe sits along the string).
// out: "y" (displacement of every point), "amp" (largest displacement now), "probe" (displacement
//   at the probe), "peak" (largest at the probe over the last period), "crest" (largest anywhere over it), "E" (energy on the string),
//   "Ein" (work the shaker has done), "lost" (taken by damping), "wavelength" (c / f), "turns"
//   (shakes so far), "reached" (1 once the front has passed the probe).
// events: period (one more shake done), antinode (over the last shake the probe swung nearly as far
//   as any point of the string, and further than the shaker), node (it swung less than a quarter
//   as far as the widest point, although the wave has reached it).

import { begin, checkParams, cosTurn, ev, pv, substeps, verdict } from './kernel.js';

const H = 0.001;
const G = (p, name) => pv(p, name, waves.params[name]);
const sinTurn = (x) => cosTurn(x - 0.25);
const pointsOf = (p) => Math.max(8, Math.round(G(p, 'n')));

function energy(y, v, dx, c) {
  let e = 0;
  for (let i = 0; i < y.length; i += 1) e += 0.5 * dx * v[i] * v[i];
  for (let i = 0; i < y.length - 1; i += 1) e += (0.5 * c * c * (y[i + 1] - y[i]) ** 2) / dx;
  return e;
}

export const waves = {
  name: 'waves',
  slots: { medium: 'one', source: 'one?', probe: 'one?' },
  accepts: { medium: ['subject', 'path', 'store'], source: ['agent', 'setting', 'subject'], probe: ['gauge', 'subject'] },
  params: {
    n: { min: 8, max: 200, unit: '', default: 64 },
    length: { min: 0.1, max: 100, unit: 'm', default: 1 },
    c: { min: 0.01, max: 20, unit: 'm/s', default: 1 },
    f: { min: 0.05, max: 20, unit: 'Hz', default: 1 },
    A: { min: 0, max: 1, unit: 'm', default: 0.05 },
    damp: { min: 0, max: 20, unit: '1/s', default: 0 },
    end: { min: 0, max: 1, unit: '', default: 0 },
    pulse: { min: 0, max: 1, unit: '', default: 0 },
    at: { min: 0, max: 1, unit: '', default: 0.5 },
  },
  per: {},
  events: ['period', 'antinode', 'node'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) { return checkParams(waves, params, wiring); },

  init(params) {
    const p = params ?? {};
    const n = pointsOf(p);
    return { t: 0, fired: [], p, n, y: new Float64Array(n), v: new Float64Array(n), Ein: 0, lost: 0, turns: 0, peakNow: 0, peak: 0, crestNow: 0, crest: 0, state: 0 };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    if (dt <= 0) return s;
    const { p, n } = s;
    const c = G(p, 'c');
    const f = G(p, 'f');
    const A = G(p, 'A');
    const damp = G(p, 'damp');
    const free = G(p, 'end') >= 0.5;
    const once = G(p, 'pulse') >= 0.5;
    const dx = G(p, 'length') / (n - 1);
    const steps = Math.max(substeps(dt, H), Math.ceil((dt * c * 4) / dx)); // Courant number at most 1/4
    const h = dt / steps;
    const y = Float64Array.from(s.y);
    const v = Float64Array.from(s.v);
    const k = (c * c) / (dx * dx);
    const probe = Math.min(n - 1, Math.max(1, Math.round(G(p, 'at') * (n - 1))));
    let { Ein, lost, turns, peakNow, peak, crestNow, crest } = s;
    let mark = s.state;
    const fired = [];
    let t = s.t;
    const kick = (g) => {
      for (let i = 1; i < n - 1; i += 1) v[i] += g * k * (y[i - 1] - 2 * y[i] + y[i + 1]);
      if (free) v[n - 1] += g * k * (y[n - 2] - y[n - 1]); else v[n - 1] = 0;
    };
    for (let j = 0; j < steps; j += 1) {
      const t1 = t + h;
      const driving = !once || turns + f * h <= 1 + 1e-12;
      const y0 = driving ? A * sinTurn(f * t1) : 0;
      // kick, drift, kick (velocity Verlet): time-symmetric, so the energy does not creep
      kick(0.5 * h);
      const y1 = y[1];
      for (let i = 1; i < n; i += 1) y[i] += h * v[i];
      // the shaker moves the first point; the work it does is its pull on the string times its travel
      Ein += ((-c * c * ((y1 + y[1]) / 2 - (y[0] + y0) / 2)) / dx) * (y0 - y[0]);
      v[0] = (y0 - y[0]) / h;
      y[0] = y0;
      kick(0.5 * h);
      if (damp > 0) {
        const keep = 1 / (1 + damp * h);
        for (let i = 1; i < n; i += 1) { const was = v[i]; v[i] *= keep; lost += 0.5 * dx * (was * was - v[i] * v[i]); }
      }
      t = t1;
      peakNow = Math.max(peakNow, Math.abs(y[probe]));
      for (let i = 1; i < n; i += 1) { const m = y[i] < 0 ? -y[i] : y[i]; if (m > crestNow) crestNow = m; }
      const before = Math.floor(turns + 1e-9);
      turns += f * h;
      if (Math.floor(turns + 1e-9) > before) {
        fired.push(ev('period', t));
        peak = peakNow;
        crest = crestNow;
        peakNow = 0;
        crestNow = 0;
        const arrived = t > (probe * dx) / c + 1 / f;
        const now = !arrived || A <= 0 ? 0 : peak >= 0.85 * crest && crest > 1.2 * A ? 1 : peak <= 0.25 * crest ? -1 : 0;
        if (now === 1 && mark !== 1) fired.push(ev('antinode', t));
        if (now === -1 && mark !== -1) fired.push(ev('node', t));
        mark = now;
      }
    }
    return { ...s, t: s.t + dt, y, v, Ein, lost, turns, peakNow, peak, crestNow, crest, state: mark, fired };
  },

  out(state) {
    const { p, n } = state;
    const dx = G(p, 'length') / (n - 1);
    const probe = Math.min(n - 1, Math.max(1, Math.round(G(p, 'at') * (n - 1))));
    let amp = 0;
    for (let i = 0; i < n; i += 1) amp = Math.max(amp, Math.abs(state.y[i]));
    return {
      y: state.y, amp, probe: state.y[probe], peak: Math.max(state.peak, state.peakNow), crest: Math.max(state.crest, state.crestNow), E: energy(state.y, state.v, dx, G(p, 'c')), Ein: state.Ein, lost: state.lost,
      wavelength: G(p, 'c') / G(p, 'f'), turns: state.turns, reached: state.t > (probe * dx) / G(p, 'c') ? 1 : 0,
    };
  },

  invariants(_state0, state) {
    const { p, n } = state;
    const dx = G(p, 'length') / (n - 1);
    const E = energy(state.y, state.v, dx, G(p, 'c'));
    // the first point is carried by the shaker: its own motion is not energy the string holds
    const own = 0.5 * dx * state.v[0] * state.v[0];
    const gap = E - own + state.lost - state.Ein;
    const scale = Math.max(1e-12, Math.abs(state.Ein), E);
    let bound = true;
    const most = Math.max(1e-9, G(p, 'A')) * (4 + 2 * G(p, 'f') * state.t);
    for (let i = 0; i < n; i += 1) if (!(Math.abs(state.y[i]) <= most)) bound = false;
    return [
      verdict('energy-ledger', Math.abs(gap) <= 0.05 * scale, `Energy on the string + damping losses - work put in = ${gap.toExponential(2)} (scale ${scale.toExponential(2)})`),
      verdict('bounded', bound, 'No point has run away: the displacement stays within what the shaker can have built up'),
    ];
  },
};
