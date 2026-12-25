// Kernel `statics`: lever or balance, incline, and a pulley with two hanging loads. It works out
// forces and torques, says whether they cancel, and lets the body move when they do not.
//
// rule.net   = { mode?: "lever" | "incline" | "pulley" }          (default lever)
// rule.params (global): "g"; "stop" (largest tilt of a lever, rad); "damp" (1/s); "sag" (m, how
//   far the beam's centre of mass hangs under the pivot: what brings a balance back to level);
//   incline: "angle" (rad), "mu" (static friction), "muk" (sliding friction).
// rule.params (per actor): "<load>.m" kg; lever: "<load>.x" signed arm in metres from the pivot
//   (negative = left); "<beam>.m", "<beam>.x" (offset of the beam's centre), "<beam>.len".
// out (lever):   "left", "right" (N m, each side's torque), "net" (right minus left), "tilt" (rad,
//                positive = right side down), "reaction" (N at the pivot), "<load>.torque", "balanced".
// out (incline): "along", "normal", "friction" (N), "net", "s" (m slid), "v", "balanced".
// out (pulley):  "tension" (N), "a" (m/s2, positive = second load falls), "net", "s", "v", "balanced".
// events: balanced, tips (who: "left" | "right" for a lever; the load for an incline or pulley).

import { begin, checkParams, clamp, ev, fault, pa, pv, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const MODES = ['lever', 'incline', 'pulley'];
const gOf = (p) => pv(p, 'g', statics.params.g);

function lever(s) {
  const { p } = s;
  const g = gOf(p);
  const beam = s.beam;
  let left = 0;
  let right = 0;
  let weight = 0;
  let inertia = 1e-9;
  const torque = {};
  const put = (id, m, x) => {
    const tq = m * g * x;
    if (id) torque[id] = tq;
    if (x < 0) left -= tq; else right += tq;
    weight += m * g;
    inertia += m * x * x;
  };
  for (const id of s.loads) put(id, pa(statics, p, id, 'm'), pa(statics, p, id, 'x'));
  if (beam) {
    const m = pv(p, `${beam}.m`, 0);
    const len = pa(statics, p, beam, 'len');
    put(null, m, pa(statics, p, beam, 'x'));
    inertia += (m * len * len) / 12;
  }
  return { left, right, net: right - left, weight, inertia, torque, scale: Math.max(left, right, 1e-9) };
}

function incline(s) {
  const { p } = s;
  const id = s.loads[0];
  const m = id ? pa(statics, p, id, 'm') : 0;
  const angle = pv(p, 'angle', statics.params.angle);
  const along = m * gOf(p) * Math.sin(angle);
  const normal = m * gOf(p) * Math.cos(angle);
  const grip = pv(p, 'mu', statics.params.mu) * normal;
  const sliding = Math.abs(s.v) > 1e-9 || Math.abs(along) > grip * (1 + 1e-12);
  const friction = sliding ? Math.sign(Math.abs(s.v) > 1e-9 ? s.v : along) * pv(p, 'muk', statics.params.muk) * normal : along;
  return { m, along, normal, grip, friction, net: along - friction, sliding, scale: Math.max(Math.abs(along), 1e-9) };
}

function pulley(s) {
  const { p } = s;
  const m1 = s.loads[0] ? pa(statics, p, s.loads[0], 'm') : 0;
  const m2 = s.loads[1] ? pa(statics, p, s.loads[1], 'm') : 0;
  const g = gOf(p);
  const a = m1 + m2 > 0 ? ((m2 - m1) * g) / (m1 + m2) : 0;
  return { m1, m2, a, tension: m1 + m2 > 0 ? (2 * m1 * m2 * g) / (m1 + m2) : 0, net: (m2 - m1) * g, scale: Math.max(m1 * g, m2 * g, 1e-9) };
}

const solveOf = (s) => (s.mode === 'incline' ? incline(s) : s.mode === 'pulley' ? pulley(s) : lever(s));
const balancedOf = (s, f) => (s.mode === 'incline' ? !f.sliding : Math.abs(f.net) <= 1e-6 * f.scale);

export const statics = {
  name: 'statics',
  slots: { beam: 'one', loads: 'many', pivot: 'one?' },
  accepts: { beam: ['subject', 'path', 'gauge', 'setting'], loads: ['subject', 'store', 'agent'], pivot: ['setting', 'subject', 'gauge'] },
  params: {
    g: { min: 0, max: 1000, unit: 'm/s2', default: 9.81 },
    stop: { min: 0.01, max: 1.5, unit: 'rad', default: 0.35 },
    damp: { min: 0, max: 100, unit: '1/s', default: 3 },
    sag: { min: 0, max: 10, unit: 'm', default: 0.1 },
    angle: { min: 0, max: 1.55, unit: 'rad', default: 0.3 },
    mu: { min: 0, max: 10, unit: '', default: 0.4 },
    muk: { min: 0, max: 10, unit: '', default: 0.3 },
  },
  per: {
    m: { min: 0, max: 1e9, unit: 'kg', default: 1 },
    x: { min: -1e3, max: 1e3, unit: 'm', default: 0 },
    len: { min: 1e-3, max: 1e3, unit: 'm', default: 2 },
  },
  events: ['balanced', 'tips'],
  verbs: [],
  dt: 1 / 60,

  check(params, wiring) {
    const faults = [];
    const mode = wiring?.net?.mode ?? 'lever';
    if (!MODES.includes(mode)) faults.push(fault('rule.net.mode', 'net-shape', `Statics mode ${JSON.stringify(mode)} is not one of ${MODES.join(', ')}`));
    const n = slotsOf(statics, wiring).loads.length;
    if (mode === 'pulley' && n !== 2) faults.push(fault('rule.wire.loads', 'net-shape', `A pulley hangs exactly two loads, got ${n}`));
    if (mode === 'incline' && n !== 1) faults.push(fault('rule.wire.loads', 'net-shape', `An incline carries exactly one load, got ${n}`));
    return [...faults, ...checkParams(statics, params, wiring)];
  },

  init(params, wiring) {
    const slots = slotsOf(statics, wiring);
    const mode = MODES.includes(wiring?.net?.mode) ? wiring.net.mode : 'lever';
    const base = { t: 0, fired: [], p: params ?? {}, mode, loads: slots.loads, beam: slots.beam[0] ?? null, q: 0, v: 0, tipped: null };
    return { ...base, balanced: balancedOf(base, solveOf(base)) };
  },

  step(state, dt, inputs) {
    const s = begin(state, inputs);
    let { q, v, tipped } = s;
    const fired = [];
    const n = substeps(dt, H);
    const h = n > 0 ? dt / n : 0;
    const stop = pv(s.p, 'stop', statics.params.stop);
    const damp = pv(s.p, 'damp', statics.params.damp);
    let t = s.t;
    for (let i = 0; i < n; i += 1) {
      t += h;
      if (s.mode === 'lever') {
        const f = lever(s);
        // the centre of mass hangs `sag` below the pivot, so a balanced beam returns to level
        v += h * ((f.net * Math.cos(q) - f.weight * pv(s.p, 'sag', statics.params.sag) * Math.sin(q)) / f.inertia - damp * v);
        q += h * v;
        if (Math.abs(q) >= stop) {
          const side = q > 0 ? 'right' : 'left';
          q = clamp(q, -stop, stop);
          v = 0;
          if (tipped !== side) { tipped = side; fired.push(ev('tips', t, side)); }
        } else if (Math.abs(q) < stop * 0.98) tipped = null;
      } else if (s.mode === 'incline') {
        const f = incline({ ...s, v });
        const was = v;
        v += h * (f.m > 0 ? f.net / f.m : 0);
        if (was !== 0 && Math.sign(v) !== Math.sign(was) && Math.abs(f.along) <= f.grip) v = 0; // friction stops it; it does not push back
        q += h * v;
        if (v !== 0 && tipped === null) { tipped = s.loads[0]; fired.push(ev('tips', t, s.loads[0])); }
        if (v === 0) tipped = null;
      } else {
        const f = pulley(s);
        v += h * f.a;
        q += h * v;
        const heavy = f.net > 0 ? s.loads[1] : s.loads[0];
        if (Math.abs(f.net) > 1e-6 * f.scale && tipped !== heavy) { tipped = heavy; fired.push(ev('tips', t, heavy)); }
        if (Math.abs(f.net) <= 1e-6 * f.scale) { tipped = null; v = 0; }
      }
    }
    const now = { ...s, t: s.t + Math.max(dt, 0), q, v, tipped };
    const balanced = balancedOf(now, solveOf(now));
    if (balanced && !s.balanced) fired.push(ev('balanced', now.t));
    return { ...now, balanced, fired };
  },

  out(state) {
    const f = solveOf(state);
    const bal = state.balanced ? 1 : 0;
    if (state.mode === 'incline') return { along: f.along, normal: f.normal, friction: f.friction, net: f.net, s: state.q, v: state.v, balanced: bal };
    if (state.mode === 'pulley') return { tension: f.tension, a: f.a, net: f.net, s: state.q, v: state.v, balanced: bal };
    const o = { left: f.left, right: f.right, net: f.net, tilt: state.q, reaction: f.weight, balanced: bal };
    for (const [id, tq] of Object.entries(f.torque)) o[`${id}.torque`] = tq;
    return o;
  },

  invariants(_state0, state) {
    const f = solveOf(state);
    if (state.mode === 'incline') {
      const held = !state.balanced || (Math.abs(f.along - f.friction) <= 1e-9 * f.scale && Math.abs(f.friction) <= f.grip * (1 + 1e-9));
      return [verdict('forces-cancel', held, state.balanced ? `Friction ${f.friction.toPrecision(4)} N holds the pull ${f.along.toPrecision(4)} N along the slope` : 'The load slides: the pull along the slope exceeds the grip')];
    }
    if (state.mode === 'pulley') {
      const gap = Math.abs(f.tension - f.m1 * gOf(state.p) - f.m1 * f.a) + Math.abs(f.m2 * gOf(state.p) - f.tension - f.m2 * f.a);
      return [verdict('forces-cancel', gap <= 1e-9 * f.scale, `One tension ${f.tension.toPrecision(4)} N satisfies both loads (residual ${gap.toExponential(2)} N)`)];
    }
    const sum = Object.values(f.torque).reduce((a, b) => a + b, 0) + (state.beam ? pv(state.p, `${state.beam}.m`, 0) * gOf(state.p) * pa(statics, state.p, state.beam, 'x') : 0);
    return [
      verdict('torques-cancel', !state.balanced || Math.abs(sum) <= 1e-6 * f.scale, state.balanced ? `At balance the torques sum to ${sum.toExponential(2)} N m` : `Not balanced: net torque ${f.net.toPrecision(4)} N m`),
      verdict('torque-sum', Math.abs(sum - f.net) <= 1e-9 * f.scale, 'The net torque equals the sum over every load'),
    ];
  },
};
