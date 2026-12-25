// Kernel `particles`: hard discs in a box, up to 600, one or two species, with an optional piston
// (the wall at x = L) under a load, and optional thermal contact: with a hot source through the
// base (the wall at x = 0, facing the piston) and with a cold sink through one side wall
// (y = height). Every collision is exactly elastic; heat enters and leaves only through a wall in
// contact, and is counted, so the energy ledger closes to rounding. A scene draws the bore upright:
// the base is the bottom of the cylinder, where the flame stands, and the piston is its lid.
//
// Box: x from 0 to L (the piston face), y from 0 to `height`. Units are free: with m = 1 and
// kT = 1 a particle moves about 1.4 lengths per second.
// rule.params (global): "width" (L at the start), "height", "Lmin", "Lmax" (piston stops),
//   "load" (force pressing the piston inwards), "M" (piston mass), "damp" (piston friction, 1/s),
//   "Th", "Tc" (kT of the hot base and the cold side wall), "hot", "cold" (0|1: contact made).
// rule.params (per species): "<id>.n", ".m", ".r", ".T" (kT at the start), ".side" (0 anywhere,
//   1 left half, 2 right half).
// out: "N", "T" (kT = mean kinetic energy per particle), "P" (kinetic pressure on the piston),
//   "L", "V", "u" (piston speed), "Qin", "Qout", "W" (work done on the load), "eta" (W / Qin),
//   "carnot" (1 - Tc / Th), "E" (gas energy), "<id>.T", "<id>.left" (share in the left half),
//   "mix" (0 apart .. 1 mixed), and for drawing "x", "y", "kind" (typed arrays, one entry per particle).
// events: hit (a particle strikes the piston after a quiet spell), stroke (who: "out" | "in": the
//   piston reaches a stop; also fired as extended or returned), equal (the gas has reached the temperature of the wall in contact),
//   mixed (two species that started apart are evenly spread).

import { begin, checkParams, cosTurn, ev, expo, fault, ln, pa, pv, rand, seedOf, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const MAX_N = 600;
const QUIET = 0.25; // seconds without a strike before `hit` may fire again
const SMOOTH = 0.4; // seconds over which the gas's push on the piston is averaged
const SETTLE = 0.5; // seconds a condition must hold before `equal` or `mixed` fires
const G = (p, name) => pv(p, name, particles.params[name]);

function gauss(rs) {
  const [a, s1] = rand(rs);
  const [b, s2] = rand(s1);
  return [Math.sqrt(-2 * ln(1 - a)) * cosTurn(b), s2];
}

function place(p, ids, seed) {
  const counts = ids.map((id) => Math.round(pa(particles, p, id, 'n')));
  const N = Math.min(MAX_N, counts.reduce((a, b) => a + b, 0));
  const x = new Float64Array(N);
  const y = new Float64Array(N);
  const vx = new Float64Array(N);
  const vy = new Float64Array(N);
  const kind = new Uint8Array(N);
  const L = G(p, 'width');
  const height = G(p, 'height');
  let rs = seedOf(seed);
  let at = 0;
  ids.forEach((id, k) => {
    const n = Math.min(counts[k], N - at);
    const side = Math.round(pa(particles, p, id, 'side'));
    const r = pa(particles, p, id, 'r');
    const x0 = side === 2 ? L / 2 : 0;
    const w = side === 0 ? L : L / 2;
    const cols = Math.max(1, Math.ceil(Math.sqrt((n * w) / height)));
    const rows = Math.max(1, Math.ceil(n / cols));
    const sd = Math.sqrt(pa(particles, p, id, 'T') / pa(particles, p, id, 'm'));
    let ke = 0;
    for (let i = 0; i < n; i += 1) {
      const j = at + i;
      // two species that share a region sit on interleaved lattices
      const shift = side === 0 && k % 2 === 1 ? 0.5 : 0;
      x[j] = x0 + r + ((i % cols) + 0.5 + shift * 0.5) * ((w - 2 * r) / (cols + shift));
      y[j] = r + (Math.floor(i / cols) + 0.5 + shift * 0.5) * ((height - 2 * r) / (rows + shift));
      let g;
      [g, rs] = gauss(rs); vx[j] = g * sd;
      [g, rs] = gauss(rs); vy[j] = g * sd;
      kind[j] = k;
      ke += vx[j] * vx[j] + vy[j] * vy[j];
    }
    // scale so the species starts at exactly its stated temperature
    const want = (2 * n * pa(particles, p, id, 'T')) / pa(particles, p, id, 'm');
    const f = ke > 0 ? Math.sqrt(want / ke) : 0;
    for (let i = 0; i < n; i += 1) { vx[at + i] *= f; vy[at + i] *= f; }
    at += n;
  });
  return { x, y, vx, vy, kind, rs };
}

function gasEnergy(s, mass) {
  let e = 0;
  for (let i = 0; i < s.x.length; i += 1) e += 0.5 * mass[s.kind[i]] * (s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i]);
  return e;
}

/** Kinetic force of the gas on the piston: sum of m vx^2 over the free length. */
function push(a, mass, L) {
  let f = 0;
  for (let i = 0; i < a.x.length; i += 1) f += mass[a.kind[i]] * a.vx[i] * a.vx[i];
  return L > 0 ? f / L : 0;
}

/** Elastic collisions between discs, found through a uniform grid. Mutates the arrays it is given. */
function collide(a, mass, radius, L, height) {
  const n = a.x.length;
  let rmax = 0;
  for (const r of radius) rmax = Math.max(rmax, r);
  const cell = Math.max(2 * rmax, 0.04);
  const cols = Math.max(1, Math.ceil(L / cell));
  const rows = Math.max(1, Math.ceil(height / cell));
  const head = new Int32Array(cols * rows).fill(-1);
  const next = new Int32Array(n);
  const cellOf = (i) => Math.min(cols - 1, Math.max(0, Math.floor(a.x[i] / cell))) + cols * Math.min(rows - 1, Math.max(0, Math.floor(a.y[i] / cell)));
  for (let i = 0; i < n; i += 1) { const c = cellOf(i); next[i] = head[c]; head[c] = i; }
  for (let i = 0; i < n; i += 1) {
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(a.x[i] / cell)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(a.y[i] / cell)));
    for (let gy = Math.max(0, cy - 1); gy <= Math.min(rows - 1, cy + 1); gy += 1) {
      for (let gx = Math.max(0, cx - 1); gx <= Math.min(cols - 1, cx + 1); gx += 1) {
        for (let j = head[gx + cols * gy]; j >= 0; j = next[j]) {
          if (j <= i) continue;
          const dx = a.x[j] - a.x[i];
          const dy = a.y[j] - a.y[i];
          const reach = radius[a.kind[i]] + radius[a.kind[j]];
          const d2 = dx * dx + dy * dy;
          if (d2 >= reach * reach || d2 === 0) continue;
          const dvx = a.vx[j] - a.vx[i];
          const dvy = a.vy[j] - a.vy[i];
          const closing = dx * dvx + dy * dvy;
          if (closing >= 0) continue;
          const mi = mass[a.kind[i]];
          const mj = mass[a.kind[j]];
          const k = (2 * closing) / (d2 * (1 / mi + 1 / mj));
          a.vx[i] += (k / mi) * dx; a.vy[i] += (k / mi) * dy;
          a.vx[j] -= (k / mj) * dx; a.vy[j] -= (k / mj) * dy;
        }
      }
    }
  }
}

/**
 * Re-emit a particle from a wall at temperature kT: the wall's own velocity distribution.
 * `out` is the velocity array across the wall (the particle leaves along it with `sign`), `along` the one beside it.
 */
function thermal(a, i, m, kT, sign, out, along) {
  const before = 0.5 * m * (a.vx[i] * a.vx[i] + a.vy[i] * a.vy[i]);
  let u;
  let g;
  [u, a.rs] = rand(a.rs);
  [g, a.rs] = gauss(a.rs);
  out[i] = sign * Math.sqrt((-2 * kT * ln(1 - u)) / m);
  along[i] = g * Math.sqrt(kT / m);
  return 0.5 * m * (a.vx[i] * a.vx[i] + a.vy[i] * a.vy[i]) - before;
}

function sub(a, c, h) {
  const n = a.x.length;
  const { mass, radius, height, hasPiston } = c;
  // piston: exact free flight under the load, then friction, then the stops
  if (hasPiston && a.held === null) {
    const acc = -c.load / c.M;
    const L1 = a.L + a.u * h + 0.5 * acc * h * h;
    a.u += acc * h;
    const slow = a.u * expo(-c.damp * h);
    a.fric += 0.5 * c.M * (a.u * a.u - slow * slow);
    a.u = slow;
    let L2 = L1;
    const at = L1 >= c.Lmax && a.u >= 0 ? 'out' : L1 <= c.Lmin && a.u <= 0 ? 'in' : null;
    if (at !== null) {
      L2 = at === 'out' ? c.Lmax : c.Lmin;
      a.stop += 0.5 * c.M * a.u * a.u + c.load * (L1 - L2);
      a.u = 0;
      // it stays on the stop only while the balance of gas and load presses it there; otherwise
      // it is free to be knocked off again by the next strike
      if (at === 'out' ? a.force >= c.load * 0.97 : a.force <= c.load * 1.03) {
        a.held = at;
        // a stroke is an arrival that stays, after real travel: not a bounce, not chatter on the stop
        if (a.far > 0.05 * (c.Lmax - c.Lmin)) a.stroke = at;
      }
      a.far = 0;
    }
    a.W += c.load * (L2 - a.L);
    a.far += Math.abs(L2 - a.L);
    a.L = L2;
  }
  let hits = 0;
  for (let i = 0; i < n; i += 1) {
    const m = mass[a.kind[i]];
    const r = radius[a.kind[i]];
    a.x[i] += a.vx[i] * h;
    a.y[i] += a.vy[i] * h;
    if (a.x[i] < r && a.vx[i] < 0) {
      a.x[i] = 2 * r - a.x[i];
      if (c.hot) a.Qin += thermal(a, i, m, c.Th, 1, a.vx, a.vy); else a.vx[i] = -a.vx[i];
    }
    if (a.y[i] < r && a.vy[i] < 0) { a.y[i] = 2 * r - a.y[i]; a.vy[i] = -a.vy[i]; }
    if (a.y[i] > height - r && a.vy[i] > 0) {
      a.y[i] = 2 * (height - r) - a.y[i];
      if (c.cold) a.Qout -= thermal(a, i, m, c.Tc, -1, a.vy, a.vx); else a.vy[i] = -a.vy[i];
    }
    if (a.x[i] > a.L - r && a.vx[i] > a.u) {
      hits += 1;
      if (hasPiston && a.held === null) {
        const v = a.vx[i];
        a.vx[i] = ((m - c.M) * v + 2 * c.M * a.u) / (m + c.M);
        a.u = ((c.M - m) * a.u + 2 * m * v) / (m + c.M);
      } else a.vx[i] = -a.vx[i];
      a.x[i] = Math.min(a.L - r, 2 * (a.L - r) - a.x[i]);
    }
  }
  collide(a, mass, radius, a.L, height);
  // a piston resting on a stop is a fixed wall until the gas and the load change places
  a.force += (push(a, mass, a.L) - a.force) * Math.min(1, h / SMOOTH);
  if (hasPiston && a.held !== null && ((a.held === 'in' && a.force > c.load * 1.03) || (a.held === 'out' && a.force < c.load * 0.97))) a.held = null;
  return hits;
}

function constants(s) {
  const { p, ids } = s;
  return {
    mass: ids.map((id) => pa(particles, p, id, 'm')), radius: ids.map((id) => pa(particles, p, id, 'r')),
    height: G(p, 'height'), hasPiston: s.hasPiston, load: G(p, 'load'), M: G(p, 'M'), damp: G(p, 'damp'),
    Lmin: Math.min(G(p, 'Lmin'), G(p, 'Lmax')), Lmax: G(p, 'Lmax'), Th: G(p, 'Th'), Tc: G(p, 'Tc'), hot: G(p, 'hot') >= 0.5, cold: G(p, 'cold') >= 0.5,
  };
}

function measure(s) {
  const c = constants(s);
  const n = s.x.length;
  const per = s.ids.map(() => ({ n: 0, ke: 0, left: 0 }));
  for (let i = 0; i < n; i += 1) {
    const q = per[s.kind[i]];
    q.n += 1;
    q.ke += 0.5 * c.mass[s.kind[i]] * (s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i]);
    if (s.x[i] < s.L / 2) q.left += 1;
  }
  const E = per.reduce((a, q) => a + q.ke, 0);
  const share = per.map((q) => (q.n > 0 ? q.left / q.n : 0.5));
  const mix = per.length >= 2 ? 1 - Math.min(1, Math.abs(share[0] - share[1])) : 1;
  return { c, per, E, T: n > 0 ? E / n : 0, share, mix };
}

export const particles = {
  name: 'particles',
  slots: { box: 'one', species: 'many', piston: 'one?', hot: 'one?', cold: 'one?' },
  accepts: { box: ['store', 'subject'], species: ['subject', 'agent'], piston: ['subject', 'setting', 'agent', 'gauge'], hot: ['agent', 'store'], cold: ['agent', 'store', 'setting'] },
  params: {
    width: { min: 0.1, max: 20, unit: '', default: 1 },
    height: { min: 0.1, max: 20, unit: '', default: 1 },
    Lmin: { min: 0.05, max: 20, unit: '', default: 0.3 },
    Lmax: { min: 0.05, max: 20, unit: '', default: 2 },
    load: { min: 0, max: 1e5, unit: '', default: 100 },
    M: { min: 0.1, max: 1e4, unit: '', default: 20 },
    damp: { min: 0, max: 100, unit: '1/s', default: 2 },
    Th: { min: 0.01, max: 100, unit: 'kT', default: 2 },
    Tc: { min: 0.01, max: 100, unit: 'kT', default: 1 },
    hot: { min: 0, max: 1, unit: '', default: 0 },
    cold: { min: 0, max: 1, unit: '', default: 0 },
  },
  per: {
    n: { min: 1, max: MAX_N, unit: '', default: 100 },
    m: { min: 0.01, max: 1000, unit: '', default: 1 },
    r: { min: 0.001, max: 0.2, unit: '', default: 0.008 },
    T: { min: 0, max: 100, unit: 'kT', default: 1 },
    side: { min: 0, max: 2, unit: '', default: 0 },
  },
  events: ['hit', 'stroke', 'extended', 'returned', 'equal', 'mixed'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const ids = slotsOf(particles, wiring).species;
    const total = ids.reduce((a, id) => a + Math.round(pa(particles, params, id, 'n')), 0);
    if (total > MAX_N) faults.push(fault('rule.params', 'param-range', `${total} particles asked for; the kernel carries at most ${MAX_N}`));
    if (ids.length > 2) faults.push(fault('rule.wire.species', 'net-shape', `At most two species, got ${ids.length}`));
    const w = G(params, 'width');
    if (slotsOf(particles, wiring).piston.length > 0 && (w < G(params, 'Lmin') || w > G(params, 'Lmax'))) faults.push(fault('rule.params.width', 'param-range', `The piston starts at ${w}, outside its stops ${G(params, 'Lmin')}..${G(params, 'Lmax')}`));
    return [...faults, ...checkParams(particles, params, wiring)];
  },

  init(params, wiring, seed) {
    const p = params ?? {};
    const slots = slotsOf(particles, wiring);
    const ids = slots.species.slice(0, 2);
    const hasPiston = slots.piston.length > 0;
    const gas = place(p, ids, seed);
    const L = G(p, 'width');
    const base = {
      t: 0, fired: [], p, ids, hasPiston, ...gas, L, u: 0,
      held: hasPiston && L <= Math.min(G(p, 'Lmin'), G(p, 'Lmax')) ? 'in' : hasPiston && L >= G(p, 'Lmax') ? 'out' : null,
      W: 0, Qin: 0, Qout: 0, stop: 0, fric: 0, far: 0, force: 0, quiet: QUIET, warm: 0, blend: 0, wasEqual: false, wasMixed: ids.length < 2,
    };
    const m = measure(base);
    return { ...base, wasMixed: ids.length < 2 || m.mix > 0.9, E0: m.E, force: push(base, m.c.mass, L) };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    const c = constants(s);
    const a = { ...s, x: Float64Array.from(s.x), y: Float64Array.from(s.y), vx: Float64Array.from(s.vx), vy: Float64Array.from(s.vy), stroke: null };
    if (dt <= 0) { delete a.stroke; return a; }
    const fired = [];
    const n = substeps(dt, H);
    const h = dt / n;
    for (let i = 0; i < n; i += 1) {
      a.t += h;
      const hits = sub(a, c, h);
      if (a.stroke !== null) { fired.push(ev('stroke', a.t, a.stroke), ev(a.stroke === 'out' ? 'extended' : 'returned', a.t)); a.stroke = null; }
      if (hits > 0) { if (a.quiet >= QUIET) fired.push(ev('hit', a.t)); a.quiet = 0; } else a.quiet += h;
    }
    a.t = s.t + dt;
    const m = measure(a);
    const wall = c.hot && !c.cold ? c.Th : c.cold && !c.hot ? c.Tc : null;
    a.warm = wall !== null && Math.abs(m.T - wall) <= 0.06 * wall ? a.warm + dt : 0;
    const equal = a.warm >= SETTLE;
    if (equal && !s.wasEqual) fired.push(ev('equal', a.t));
    a.wasEqual = wall === null ? false : equal;
    a.blend = m.mix > 0.9 ? a.blend + dt : 0;
    const mixed = a.blend >= SETTLE;
    if (mixed && !s.wasMixed) fired.push(ev('mixed', a.t));
    a.wasMixed = s.wasMixed || mixed;
    a.fired = fired;
    delete a.stroke;
    return a;
  },

  out(state) {
    const m = measure(state);
    const { c } = m;
    const o = {
      N: state.x.length, T: m.T, P: state.force / c.height, L: state.L, V: state.L * c.height, u: state.u,
      Qin: state.Qin, Qout: state.Qout, W: state.W, eta: state.Qin > 1e-9 ? state.W / state.Qin : 0, carnot: 1 - c.Tc / c.Th,
      E: m.E, mix: m.mix, held: state.held === null ? 0 : 1, x: state.x, y: state.y, kind: state.kind,
    };
    state.ids.forEach((id, k) => { o[`${id}.T`] = m.per[k].n > 0 ? m.per[k].ke / m.per[k].n : 0; o[`${id}.left`] = m.share[k]; o[`${id}.n`] = m.per[k].n; });
    return o;
  },

  invariants(state0, state) {
    const c = constants(state);
    const E = gasEnergy(state, c.mass);
    const piston = 0.5 * c.M * state.u * state.u;
    const gap = E + piston + state.W + state.stop + state.fric - state.Qin + state.Qout - state0.E0;
    const scale = Math.max(1e-9, state0.E0, state.Qin, state.Qout, Math.abs(state.W));
    let inside = true;
    for (let i = 0; i < state.x.length; i += 1) if (!(state.x[i] > -0.05 && state.x[i] < state.L + 0.05 && state.y[i] > -0.05 && state.y[i] < c.height + 0.05)) inside = false;
    return [
      verdict('energy-ledger', Math.abs(gap) <= 1e-7 * scale, `Gas + piston + work + losses - heat in + heat out differs from the start by ${gap.toExponential(2)}`),
      verdict('particles-inside', inside, 'Every particle is inside the box'),
    ];
  },
};
