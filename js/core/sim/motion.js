// Kernel `motion`: point masses under gravity, a spring, drag and a central force, in the plane
// (x to the right, y up). RK4 in substeps of 1 ms; events are located inside a substep by
// bisection, so an impact happens at the floor and not one substep below it.
//
// rule.params (global): "g", "GM" (central attraction towards the anchor), "floor" 0|1 (ground at
//   y = 0), "ax", "ay" (the anchor: spring end, pendulum pivot, centre of attraction).
// rule.params (per body): "<id>.m", ".x", ".y", ".vx", ".vy", ".k" (spring to the anchor),
//   ".L" (rest length, or rod length of a pendulum), ".c" (linear drag), ".c2" (quadratic drag),
//   ".e" (restitution at the floor), ".pendulum" 0|1 with ".theta" and ".omega".
// out: "<id>.x", ".y", ".vx", ".vy", ".speed", ".angle", ".KE", ".PE"; "KE", "PE", "lost", "E".
// events (who = body): impact, apex, turning (the radial, angular or horizontal velocity changes
//   sign), period (every second turning; one revolution about the anchor when GM > 0).

import { begin, checkParams, ev, pa, pv, slotsOf, substeps, verdict } from './kernel.js';

const H = 0.001;
const TAU = Math.PI * 2;
const BISECT = 40;
const REST_SPEED = 1e-4;

const G = (p) => ({ g: pv(p, 'g', motion.params.g), GM: pv(p, 'GM', 0), floor: pv(p, 'floor', 0) >= 0.5, ax: pv(p, 'ax', 0), ay: pv(p, 'ay', 0) });
const B = (p, id) => ({
  id, m: pa(motion, p, id, 'm'), k: pa(motion, p, id, 'k'), L: pa(motion, p, id, 'L'), c: pa(motion, p, id, 'c'), c2: pa(motion, p, id, 'c2'),
  e: pa(motion, p, id, 'e'), pend: pa(motion, p, id, 'pendulum') >= 0.5,
});

// A body is [q0, q1, q2, q3, lost]: free = [x, y, vx, vy, lost]; pendulum = [theta, omega, 0, 0, lost].
function deriv(w, b, y, rest) {
  if (b.pend) {
    const L = Math.max(b.L, 1e-9);
    return [y[1], -(w.g / L) * Math.sin(y[0]) - (b.c / b.m) * y[1], 0, 0, b.c * L * L * y[1] * y[1]];
  }
  const [x, yy, vx, vy] = y;
  const speed = Math.hypot(vx, vy);
  const drag = b.c + b.c2 * speed;
  let fx = -drag * vx;
  let fy = -b.m * w.g - drag * vy;
  const rx = x - w.ax;
  const ry = yy - w.ay;
  const r = Math.hypot(rx, ry);
  if (r > 1e-12) {
    const pull = -b.k * (r - b.L) - (w.GM * b.m) / (r * r);
    fx += (pull * rx) / r;
    fy += (pull * ry) / r;
  }
  if (rest && fy <= 0) return [vx, 0, fx / b.m, 0, drag * speed * speed];
  return [vx, vy, fx / b.m, fy / b.m, drag * speed * speed];
}

function rk4(w, b, y, h, rest) {
  const add = (k, a) => y.map((v, i) => v + a * k[i]);
  const k1 = deriv(w, b, y, rest);
  const k2 = deriv(w, b, add(k1, h / 2), rest);
  const k3 = deriv(w, b, add(k2, h / 2), rest);
  const k4 = deriv(w, b, add(k3, h), rest);
  return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** The velocity whose change of sign is a turning point. */
function turnOf(w, b, y) {
  if (b.pend) return y[1];
  if (b.k > 0 || w.GM > 0) {
    const rx = y[0] - w.ax;
    const ry = y[1] - w.ay;
    const r = Math.hypot(rx, ry);
    return r > 1e-12 ? (rx * y[2] + ry * y[3]) / r : 0;
  }
  return y[2];
}

function energy(w, b, y) {
  if (b.pend) return { KE: 0.5 * b.m * b.L * b.L * y[1] * y[1], PE: b.m * w.g * (w.ay - b.L * Math.cos(y[0])) };
  const r = Math.hypot(y[0] - w.ax, y[1] - w.ay);
  const well = w.GM > 0 && r > 1e-12 ? -(w.GM * b.m) / r : 0;
  return { KE: 0.5 * b.m * (y[2] * y[2] + y[3] * y[3]), PE: b.m * w.g * y[1] + 0.5 * b.k * (r - b.L) ** 2 + well };
}

/** Event functions that are armed for this body; each fires when it goes from positive to not positive (or changes sign). */
function probes(w, b, rest) {
  const list = [{ name: 'turning', f: (y) => turnOf(w, b, y), both: true }];
  if (!b.pend && !rest) list.push({ name: 'apex', f: (y) => y[3], both: false });
  if (!b.pend && !rest && w.floor) list.push({ name: 'impact', f: (y) => y[1], both: false, moving: (y) => y[3] < 0 });
  return list;
}

const crossed = (pr, g0, g1, y1) => {
  if (pr.both) return (g0 > 0 && g1 <= 0) || (g0 < 0 && g1 >= 0);
  if (pr.moving) return g0 >= 0 && g1 < 0 && pr.moving(y1); // the floor: starting exactly on it counts
  return g0 > 0 && g1 <= 0;
};

/** Advance one body by h, stopping at each event inside the substep. */
function advance(w, b, body, h, t, fired) {
  let { y, rest, turns, ang } = body;
  let left = h;
  let now = t;
  if (rest && deriv(w, b, y, false)[3] > 0) rest = false; // something now pulls it off the floor
  for (let guard = 0; guard < 8 && left > 0; guard += 1) {
    const y1 = rk4(w, b, y, left, rest);
    let first = null;
    for (const pr of probes(w, b, rest)) {
      const g0 = pr.f(y);
      if (!crossed(pr, g0, pr.f(y1), y1)) continue;
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < BISECT; i += 1) {
        const mid = (lo + hi) / 2;
        const gm = pr.f(rk4(w, b, y, left * mid, rest));
        if ((g0 > 0 && gm > 0) || (g0 < 0 && gm < 0)) lo = mid; else hi = mid;
      }
      if (first === null || hi < first.a) first = { a: hi, name: pr.name };
    }
    const span = first ? left * first.a : left;
    let y2 = first ? rk4(w, b, y, span, rest) : y1;
    if (!b.pend && w.GM > 0) {
      let d = Math.atan2(y2[1] - w.ay, y2[0] - w.ax) - Math.atan2(y[1] - w.ay, y[0] - w.ax);
      if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
      const before = Math.floor(Math.abs(ang) / TAU);
      ang += d;
      if (Math.floor(Math.abs(ang) / TAU) > before) fired.push(ev('period', now + span, b.id));
    }
    now += span;
    left -= span;
    if (first) {
      fired.push(ev(first.name, now, b.id));
      if (first.name === 'impact') {
        const vy = y2[3];
        const bounce = -b.e * vy;
        // the located state lies a hair under the floor: lifting it to y = 0 is booked in the ledger too
        const loss = 0.5 * b.m * vy * vy * (1 - b.e * b.e) + b.m * w.g * y2[1];
        rest = bounce < Math.max(REST_SPEED, 2 * w.g * H); // a hop shorter than a substep is a body at rest
        y2 = [y2[0], 0, y2[2], rest ? 0 : bounce, y2[4] + loss + (rest ? 0.5 * b.m * bounce * bounce : 0)];
      }
      if (first.name === 'turning') {
        turns += 1;
        if (turns % 2 === 0 && !(w.GM > 0)) fired.push(ev('period', now, b.id));
      }
    }
    y = y2;
  }
  return { y, rest, turns, ang };
}

export const motion = {
  name: 'motion',
  slots: { bodies: 'many', track: 'one?', centre: 'one?' },
  accepts: { bodies: ['subject', 'agent', 'store'], track: ['path', 'setting', 'subject'], centre: ['subject', 'agent', 'store', 'setting'] },
  params: {
    g: { min: 0, max: 1000, unit: 'm/s2', default: 9.81 },
    GM: { min: 0, max: 1e9, unit: 'm3/s2', default: 0 },
    floor: { min: 0, max: 1, unit: '', default: 0 },
    ax: { min: -1e6, max: 1e6, unit: 'm', default: 0 },
    ay: { min: -1e6, max: 1e6, unit: 'm', default: 0 },
  },
  per: {
    m: { min: 1e-9, max: 1e9, unit: 'kg', default: 1 },
    x: { min: -1e6, max: 1e6, unit: 'm', default: 0 },
    y: { min: -1e6, max: 1e6, unit: 'm', default: 0 },
    vx: { min: -1e6, max: 1e6, unit: 'm/s', default: 0 },
    vy: { min: -1e6, max: 1e6, unit: 'm/s', default: 0 },
    k: { min: 0, max: 1e9, unit: 'N/m', default: 0 },
    L: { min: 0, max: 1e6, unit: 'm', default: 0 },
    c: { min: 0, max: 1e6, unit: 'N s/m', default: 0 },
    c2: { min: 0, max: 1e6, unit: 'N s2/m2', default: 0 },
    e: { min: 0, max: 1, unit: '', default: 1 },
    pendulum: { min: 0, max: 1, unit: '', default: 0 },
    theta: { min: -Math.PI, max: Math.PI, unit: 'rad', default: 0 },
    omega: { min: -1e3, max: 1e3, unit: 'rad/s', default: 0 },
  },
  events: ['turning', 'impact', 'period', 'apex'],
  verbs: [],
  dt: 1 / 60,

  check: (params, wiring) => checkParams(motion, params, wiring),

  init(params, wiring) {
    const p = params ?? {};
    const ids = slotsOf(motion, wiring).bodies;
    const bodies = ids.map((id) => {
      const b = B(p, id);
      const y = b.pend ? [pa(motion, p, id, 'theta'), pa(motion, p, id, 'omega'), 0, 0, 0]
        : [pa(motion, p, id, 'x'), pa(motion, p, id, 'y'), pa(motion, p, id, 'vx'), pa(motion, p, id, 'vy'), 0];
      return { y, rest: false, turns: 0, ang: 0 };
    });
    return { t: 0, fired: [], p, ids, bodies };
  },

  step(state, dt, inputs) {
    const s0 = begin(state, inputs);
    // a parameter the learner moved changes the stored energy at once; book it so the ledger stays exact
    const jump = s0.p === state.p ? 0 : motion.out(s0).E - motion.out(state).E;
    const s = jump === 0 ? s0 : { ...s0, shift: (state.shift ?? 0) + jump };
    const w = G(s.p);
    const fired = [];
    let { bodies, t } = s;
    const n = substeps(dt, H);
    const h = n > 0 ? dt / n : 0;
    const specs = s.ids.map((id) => B(s.p, id));
    for (let i = 0; i < n; i += 1) {
      bodies = bodies.map((body, k) => advance(w, specs[k], body, h, t, fired));
      t += h;
    }
    return { ...s, t, bodies, fired };
  },

  out(state) {
    const w = G(state.p);
    const o = {};
    let KE = 0;
    let PE = 0;
    let lost = 0;
    state.ids.forEach((id, i) => {
      const b = B(state.p, id);
      const { y } = state.bodies[i];
      const e = energy(w, b, y);
      const pos = b.pend ? [w.ax + b.L * Math.sin(y[0]), w.ay - b.L * Math.cos(y[0]), b.L * y[1] * Math.cos(y[0]), b.L * y[1] * Math.sin(y[0])] : y;
      o[`${id}.x`] = pos[0];
      o[`${id}.y`] = pos[1];
      o[`${id}.vx`] = pos[2];
      o[`${id}.vy`] = pos[3];
      o[`${id}.speed`] = Math.hypot(pos[2], pos[3]);
      o[`${id}.angle`] = b.pend ? y[0] : Math.atan2(pos[1] - w.ay, pos[0] - w.ax);
      o[`${id}.KE`] = e.KE;
      o[`${id}.PE`] = e.PE;
      KE += e.KE; PE += e.PE; lost += y[4];
    });
    return { ...o, KE, PE, lost, E: KE + PE };
  },

  invariants(state0, state) {
    const a = motion.out(state0);
    const b = motion.out(state);
    const scale = Math.max(1e-9, Math.abs(a.KE) + Math.abs(a.PE), b.lost);
    const gap = b.E + b.lost - (state.shift ?? 0) - (a.E + a.lost);
    return [verdict('energy-ledger', Math.abs(gap) <= 1e-6 * scale + 1e-9, `Kinetic + potential + lost differs from the start by ${gap.toExponential(2)} J`)];
  },
};
