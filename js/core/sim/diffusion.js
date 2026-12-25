// Kernel `diffusion`: one or two species spreading along a row of cells, with an optional barrier
// in the middle that lets only a share through. Each cell exchanges with its two neighbours in
// proportion to the difference between them (Fick), so nothing is made or lost: what leaves one
// cell arrives in the next.
//
// rule.params (global): "cells" (how many, even), "D" (cell widths squared per second), "perm"
//   (0..1: the share of the free exchange that the middle barrier lets through; 1 = no barrier).
// rule.params (per species): "<id>.n" (amount at the start), "<id>.side" (0 everywhere, 1 left
//   half, 2 right half), "<id>.D" (its own coefficient as a multiple of D).
// out: "<id>.left", "<id>.right" (amount in each half), "<id>.total", "<id>.gap" (left minus right,
//   as a share of the total), "flux" (net amount crossing the middle per second, rightwards),
//   "mix" (1 = both halves alike for every species), "c" (the first species cell by cell).
// events: half (who: a species whose gap fell to half of its start), equal (who: its halves are
//   within 2 %), mixed (every species is equal), steady (the flux has all but stopped).

import { begin, checkParams, ev, fault, pa, pv, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const EQUAL = 0.02;
const G = (p, name) => pv(p, name, diffusion.params[name]);
const cellsOf = (p) => Math.max(2, Math.round(G(p, 'cells') / 2) * 2);

function halves(c) {
  const n = c.length;
  let left = 0;
  let right = 0;
  for (let i = 0; i < n; i += 1) { if (i < n / 2) left += c[i]; else right += c[i]; }
  return { left, right, total: left + right };
}

const gapOf = (c) => { const h = halves(c); return h.total > 0 ? (h.left - h.right) / h.total : 0; };

export const diffusion = {
  name: 'diffusion',
  slots: { medium: 'one', species: 'many', barrier: 'one?' },
  accepts: { medium: ['store', 'path', 'setting', 'subject'], species: ['subject', 'agent', 'store'], barrier: ['path', 'setting', 'subject'] },
  params: {
    cells: { min: 2, max: 64, unit: '', default: 24 },
    D: { min: 0, max: 200, unit: 'cells2/s', default: 12 },
    perm: { min: 0, max: 1, unit: '', default: 1 },
  },
  per: {
    n: { min: 0, max: 1e6, unit: '', default: 100 },
    side: { min: 0, max: 2, unit: '', default: 1 },
    D: { min: 0, max: 10, unit: '', default: 1 },
  },
  events: ['half', 'equal', 'mixed', 'steady'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const n = slotsOf(diffusion, wiring).species.length;
    const faults = n > 2 ? [fault('rule.wire.species', 'net-shape', `At most two species diffuse, got ${n}`)] : [];
    return [...faults, ...checkParams(diffusion, params, wiring)];
  },

  init(params, wiring) {
    const p = params ?? {};
    const ids = slotsOf(diffusion, wiring).species.slice(0, 2);
    const n = cellsOf(p);
    const c = ids.map((id) => {
      const side = Math.round(pa(diffusion, p, id, 'side'));
      const amount = pa(diffusion, p, id, 'n');
      const from = side === 2 ? n / 2 : 0;
      const to = side === 1 ? n / 2 : n;
      return Float64Array.from({ length: n }, (_, i) => (i >= from && i < to ? amount / (to - from) : 0));
    });
    const gap0 = c.map(gapOf);
    return { t: 0, fired: [], p, ids, n, c, total0: c.map((x) => halves(x).total), gap0, flux: 0, crossed: ids.map(() => 0), halved: gap0.map((g) => Math.abs(g) < EQUAL), equal: gap0.map((g) => Math.abs(g) < EQUAL), mixed: gap0.every((g) => Math.abs(g) < EQUAL), steady: true };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    if (dt <= 0) return s;
    const D = G(s.p, 'D');
    const perm = G(s.p, 'perm');
    // explicit exchange is stable while D h <= 1/4: take more substeps for a fast species
    const fastest = Math.max(1e-9, ...s.ids.map((id) => D * pa(diffusion, s.p, id, 'D')));
    const steps = Math.max(substeps(dt, H), Math.ceil(dt * fastest * 4.5));
    const h = dt / steps;
    const mid = s.n / 2 - 1; // the barrier stands between cell mid and mid + 1
    const crossed = s.crossed.slice();
    let through = 0;
    const c = s.c.map((row, k) => {
      const d = D * pa(diffusion, s.p, s.ids[k], 'D');
      let a = Float64Array.from(row);
      for (let j = 0; j < steps; j += 1) {
        const b = Float64Array.from(a);
        for (let i = 0; i < s.n - 1; i += 1) {
          const q = d * h * (i === mid ? perm : 1) * (a[i] - a[i + 1]); // amount passing from i to i + 1
          b[i] -= q; b[i + 1] += q;
          if (i === mid) { crossed[k] += q; through += q; }
        }
        a = b;
      }
      return a;
    });
    const t = s.t + dt;
    const fired = [];
    const gaps = c.map(gapOf);
    const halved = s.halved.slice();
    const equal = s.equal.slice();
    gaps.forEach((g, k) => {
      if (!halved[k] && Math.abs(g) <= Math.abs(s.gap0[k]) / 2) { halved[k] = true; fired.push(ev('half', t, s.ids[k])); }
      const eq = Math.abs(g) < EQUAL;
      if (eq && !equal[k]) fired.push(ev('equal', t, s.ids[k]));
      equal[k] = eq;
    });
    const mixed = equal.every(Boolean);
    if (mixed && !s.mixed) fired.push(ev('mixed', t));
    const flux = through / dt;
    const scale = Math.max(1e-9, ...s.total0);
    const steady = Math.abs(flux) <= 1e-3 * scale;
    if (steady && !s.steady) fired.push(ev('steady', t));
    return { ...s, t, c, crossed, flux, halved, equal, mixed, steady, fired };
  },

  out(state) {
    const o = { flux: state.flux, cells: state.n };
    let worst = 0;
    state.ids.forEach((id, k) => {
      const h = halves(state.c[k]);
      const gap = h.total > 0 ? (h.left - h.right) / h.total : 0;
      o[`${id}.left`] = h.left; o[`${id}.right`] = h.right; o[`${id}.total`] = h.total; o[`${id}.gap`] = gap;
      worst = Math.max(worst, Math.abs(gap));
    });
    return { ...o, mix: 1 - Math.min(1, worst), c: state.c[0] ?? new Float64Array(0) };
  },

  invariants(state0, state) {
    const kept = state.ids.every((_, k) => Math.abs(halves(state.c[k]).total - state0.total0[k]) <= 1e-9 * Math.max(1, state0.total0[k]));
    const none = state.c.every((row) => row.every((x) => x >= -1e-9));
    // what the right half gained is exactly what crossed the middle
    const ledger = state.ids.every((_, k) => Math.abs((halves(state.c[k]).right - halves(state0.c[k]).right) - state.crossed[k]) <= 1e-9 * Math.max(1, state0.total0[k]));
    return [
      verdict('amount-conserved', kept, state.ids.map((id, k) => `${id} ${halves(state.c[k]).total.toPrecision(6)} of ${state0.total0[k].toPrecision(6)}`).join(', ') || 'no species'),
      verdict('no-negative', none, 'No cell holds less than nothing'),
      verdict('crossing-ledger', ledger, 'The right half gained exactly what crossed the middle'),
    ];
  },
};
