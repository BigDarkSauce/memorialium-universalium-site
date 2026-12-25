// Passage (critic round 4, change 2): while a reaction runs inside a cut organelle, protons are seen to
// go through it one at a time: a short row of them waits on the far side of the membrane, the one whose
// turn it is threads the organelle's own `passage` path (lumen or intermembrane space, through the
// membrane at a synthase head, out into the stroma or matrix) and on through the synthase that stands
// there, and those of the present event that have passed stand in a short row beside it. Every position is a function of the
// kernel's `done` and `acc`, so seeking shows the same frame; the counters are the kernel's (`through`).
//
//   planPassage(done, acc, possible, ended) -> { waiting, moving: { j, u } | null, passed }   pure
//   pathPoint(points, u) -> [x, y, z]                                                        pure
//   createPassage({ scene, world, libs, mats, solidOf, own }) -> { root, update(run), dispose() } | null

import * as THREE from 'three';

/** Protons drawn through the membrane for one event of the reaction. */
export const PER_EVENT = 6;
/** At most this many stand waiting, and this many in the row of those that have passed. */
export const ROW_MOST = 12;
/** Share of an event before the first proton of it moves (the molecules gather first, troupe.js). */
export const PASS_FROM = 0.3;
const GATES = /turbine|enzyme|pump|channel/i;
const GATE_NAMES = /synthase|pump|channel|gate/i;
/** Is this actor the gate the passage goes through (a synthase, a pump)? Pure. @param {object} spec an Actor */
export const isGate = (spec) => GATES.test(spec?.prop ?? '') || GATE_NAMES.test(`${spec?.id ?? ''} ${spec?.name ?? ''}`);
/** Where in its host's room a gate stands: at the matrix end of the passage, on the floor (host-local). Pure. */
export function gateSpot(room, passage) {
  if (!Array.isArray(passage) || passage.length < 4 || !room?.spots?.length) return null;
  const p = passage[passage.length - 1];
  return [p[0], p[1], Math.min(...room.spots.map((q) => q[2]))];
}
const ease = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };

/**
 * How many protons wait, which one is on its way and how far (u 0..1 along the path), and how many have passed. Pure.
 * @param {number} done events so far @param {number} acc share of the next event (0..1)
 * @param {number} possible events the starting amounts allow @param {boolean} ended
 */
export function planPassage(done, acc, possible, ended) {
  const total = Math.max(0, possible) * PER_EVENT;
  const going = !ended && acc > PASS_FROM && done < possible;
  const share = going ? (acc - PASS_FROM) / (1 - PASS_FROM) : 0;
  const j = going ? Math.min(PER_EVENT - 1, Math.floor(share * PER_EVENT)) : -1;
  const u = going ? share * PER_EVENT - j : 0;
  const passed = Math.min(total, done * PER_EVENT + Math.max(0, j));
  const moving = going ? { j, u } : null;
  const waiting = Math.max(0, total - passed - (moving ? 1 : 0));
  return { waiting, moving, passed };
}

/** Turns of a gate's rotor for each proton that passes it. */
export const TURN_PER_PROTON = 1 / PER_EVENT;
/** The rotor is drawn again at most this many times a turn (each new angle redraws its strokes). */
const ANGLE_STEPS = 48;

/**
 * The angle of a gate's rotor: a share of a turn for every proton that has passed, and for the one going through now.
 * Quantised so a held frame and a seek show the same angle and a still step asks for no new strokes. Pure.
 * @param {{ passed: number, moving: { u: number } | null }} plan planPassage's answer @returns {number} radians in [0, 2pi)
 */
export function rotorAngle(plan) {
  const k = (plan.passed + (plan.moving ? ease(plan.moving.u) : 0)) * TURN_PER_PROTON;
  const frac = k - Math.floor(k);
  return (Math.round(frac * ANGLE_STEPS) % ANGLE_STEPS) * ((Math.PI * 2) / ANGLE_STEPS);
}

/** A point at share u (0..1) of a polyline, by length. Pure. @param {number[][]} points */
export function pathPoint(points, u) {
  if (points.length === 1) return points[0].slice();
  const lens = [];
  let sum = 0;
  for (let i = 1; i < points.length; i += 1) { const l = Math.hypot(...[0, 1, 2].map((k) => points[i][k] - points[i - 1][k])); lens.push(l); sum += l; }
  let left = Math.min(1, Math.max(0, u)) * sum;
  for (let i = 0; i < lens.length; i += 1) {
    if (left <= lens[i] || i === lens.length - 1) {
      const t = lens[i] > 0 ? Math.min(1, left / lens[i]) : 0;
      return [0, 1, 2].map((k) => points[i][k] + (points[i + 1][k] - points[i][k]) * t);
    }
    left -= lens[i];
  }
  return points[points.length - 1].slice();
}

export function createPassage({ scene, world, libs, mats, solidOf, own }) {
  const cat0 = scene.rule?.wire?.catalyst;
  const catId = Array.isArray(cat0) ? cat0[0] : cat0;
  const host = world.actors.get(catId);
  if (!host?.model.room || !Array.isArray(host.model.paths?.passage)) return null;
  const inside = (a) => typeof a.spec.at === 'string' && a.spec.at === `in:${catId}`;
  // only through a gate the scene stands in the room (a synthase): without one the scene is about protons
  // gathering (energy c2.u1, "protons pile up inside"), and a stream draining them would say the opposite
  const gate = [...world.actors.values()].find((a) => inside(a) && isGate(a.spec)) ?? null;
  if (!gate) return null;
  const root = new THREE.Group();
  root.name = 'mu-scene-passage';
  const model = solidOf('passage/proton', [{ id: 'ball', material: 'ember', tone: null, solid: libs.kit.sphere(1, { seg: 10, rows: 7 }) }]);
  const most = ROW_MOST * 2 + 1;
  const mesh = new THREE.InstancedMesh(model.geometry, mats.toon, most);
  const hull = new THREE.InstancedMesh(model.geometry, mats.hull, most);
  hull.instanceMatrix = mesh.instanceMatrix;
  for (const o of [mesh, hull]) { o.count = 0; o.frustumCulled = false; o.raycast = () => {}; }
  root.add(mesh, hull);
  own({ dispose: () => mesh.dispose() });
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const r = world.span * 0.0075;

  /** The whole way in the world: the organelle's own passage, then through the gate that stands in it, then out. */
  function way() {
    const pts = world.toWorld(catId, host.model.paths.passage);
    if (gate.state && gate.state.lift >= 0.75) {
      const g = gate.model.anchors ?? {};
      const at = g.rotor ?? g.hub ?? g.site ?? null;
      const mid = at ? world.toWorld(gate.id, [at])[0] : world.centreOf(gate.id);
      const end = pts[pts.length - 1];
      const out = [mid[0] + (mid[0] - end[0]) * 0.5, mid[1] + (mid[1] - end[1]) * 0.5, Math.max(end[2] * 0.6, mid[2] * 0.5)];
      pts.push(mid, out);
    }
    return pts;
  }

  /** A row of n beads from `from`, going along `dir` (two rows back once one is full). */
  const row = (n, from, dir, back, put) => {
    const per = ROW_MOST / 2;
    for (let i = 0; i < n; i += 1) {
      const [c, k] = [i % per, Math.floor(i / per)];
      put([from[0] + dir[0] * c * r * 2.6 + back[0] * k * r * 2.6, from[1] + dir[1] * c * r * 2.6 + back[1] * k * r * 2.6, from[2] + dir[2] * c * r * 2.6 + back[2] * k * r * 2.6]);
    }
  };

  // the gate's rotor turns by the protons that pass it, a sixth of a turn each, so it turns while they go through and
  // stands when they stop (a function of the kernel's state: seeking shows the same angle); its `speed` spin gives way
  const turns = typeof gate.model.channels?.angle === 'function' && Array.isArray(gate.model.ranges?.angle);
  if (turns) gate.drivenBy = 'passage';
  let angleShown = null;

  return {
    root,
    update(run) {
      const st = run?.state;
      const on = Boolean(st && st.eq && host.state && host.state.lift >= 0.75 && host.state.alpha > 0.3 && st.possible > 0);
      mesh.visible = on; hull.visible = on;
      if (!on) { mesh.count = 0; hull.count = 0; return; }
      const plan = planPassage(st.done, st.acc ?? 0, st.possible, Boolean(st.ended));
      if (turns && gate.state && gate.state.lift >= 1) {
        const a = rotorAngle(plan);
        if (a !== angleShown) { angleShown = a; gate.model.set('angle', a); }
      }
      const pts = way();
      let n = 0;
      const put = (p, k = 1) => { if (n >= most) return; mesh.setMatrixAt(n, m4.compose(v.set(p[0], p[1], p[2]), q, s.setScalar(r * k))); n += 1; };
      // those waiting their turn: in single file inside the membrane fold (the passage's first leg), the next to go at
      // the front end where the passage leaves the fold, a second file on top of the first when one is full
      const [m0, m1] = [pts[0], pts[1]];
      const leg = [m0[0] - m1[0], m0[1] - m1[1], m0[2] - m1[2]];
      const l = Math.hypot(...leg) || 1;
      const pitch = Math.min(r * 2.6, l / (ROW_MOST / 2));
      row(Math.min(ROW_MOST, plan.waiting), m1, leg.map((c) => (c / l) * (pitch / (r * 2.6))), [0, 0, 1], (p) => put(p));
      // the one on its way: along the passage and through the gate, a little larger than those standing
      if (plan.moving) put(pathPoint(pts, ease(plan.moving.u)), 1.5);
      // those of this event that have passed: a short row on the floor beside the way out; they go on into the
      // matrix after, so a finished frame holds no heap of them (the counter keeps the tally)
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const out = [last[0] - prev[0], last[1] - prev[1]];
      const lo = Math.hypot(out[0], out[1]) || 1;
      // to the side of the way out, clear of the gate's face (half the gate's width across)
      const aside = gate.footprint ? gate.footprint.w * 0.5 : r * 4;
      const foot = [last[0] + (-out[1] / lo) * aside, last[1] + (out[0] / lo) * aside, r];
      row(plan.moving ? plan.moving.j : 0, foot, [out[0] / lo, out[1] / lo, 0], [-out[1] / lo, out[0] / lo, 0], (p) => put(p));
      mesh.count = n; hull.count = n;
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { root.clear(); },
  };
}
