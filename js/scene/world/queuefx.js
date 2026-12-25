// A queue at work, drawn (research note 18, B.6 `queue`; critic round 2, item 7): what waits stands
// in the lane (world.js lays the crowd wired as `items` on the lane's places), and each event of
// the kernel is something seen:
//
//   arrive    one more comes in from the sender and takes the place at the tail
//   (service) the one at the head goes to the gate and is drawn into the server while it is served;
//             the line closes up behind it
//   serve     one leaves the server on the far side and is gone
//   overflow  one finds no place, falls beside the lane and is gone
//
// All of it is a function of the kernel's state (js/core/sim/queue.js keeps when each thing last
// happened), so a held frame shows that instant and seeking shows it again.
//
//   queueMoments(state) -> { serving, leaving, joining, dropping, shift, hold }   pure
//   createQueueFx({ scene, world }) -> { root, update(run, clock), dispose() }

import * as THREE from 'three';

export const QUEUE_TIMES = Object.freeze({ step: 0.35, leave: 0.7, join: 0.4, drop: 0.8 });
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (u) => { const x = clamp01(u); return x * x * (3 - 2 * x); };

/**
 * What is in motion at this instant, each as a share 0..1 of its own move (null when it is not happening). Pure.
 * @param {object} state a state of the queue kernel
 * @returns {{ serving: { walk: number, feed: number, from: string } | null, leaving: number | null, joining: number | null,
 *   dropping: number | null, shift: number, hold: number }}
 *   shift: how far (in places) the line still has to move up; hold: members of the line not yet in their place
 */
export function queueMoments(state) {
  const T = QUEUE_TIMES;
  const t = state?.t ?? 0;
  const since = (at) => (Number.isFinite(at) && at > -1e8 ? t - at : Infinity);
  const sv = (state?.servers ?? []).find(Boolean) ?? null;
  const serving = sv ? { walk: ease((t - sv.since) / T.step), feed: clamp01((t - sv.since - T.step) / Math.max(1e-6, sv.until - sv.since - T.step)), from: sv.from ?? 'line' } : null;
  const leaving = since(state?.lastServe) < T.leave ? since(state.lastServe) / T.leave : null;
  const waiting = state?.waiting?.length ?? 0;
  const joining = waiting > 0 && since(state?.joined) < T.join ? since(state.joined) / T.join : null;
  const dropping = since(state?.dropped) < T.drop ? since(state.dropped) / T.drop : null;
  const shift = since(state?.moved) < T.step ? 1 - ease(since(state.moved) / T.step) : 0;
  return { serving, leaving, joining, dropping, shift, hold: joining === null ? 0 : 1 };
}

export function createQueueFx({ scene, world }) {
  const root = new THREE.Group();
  root.name = 'mu-scene-queuefx';
  const wire = scene.rule?.wire ?? {};
  const one = (v) => (Array.isArray(v) ? v[0] : v) ?? null;
  const [laneId, serverId, itemsId] = [one(wire.lane), one(wire.servers), one(wire.items)];
  const lane = world.actors.get(laneId);
  const items = world.actors.get(itemsId);
  const info = lane?.model.lane ?? null;
  const SLOTS = 4;
  let mesh = null;
  let hull = null;
  if (items?.crowd?.lane && info) {
    mesh = new THREE.InstancedMesh(items.model.geometry, items.solidMat, SLOTS);
    hull = new THREE.InstancedMesh(items.model.geometry, items.hullMat, SLOTS);
    hull.instanceMatrix = mesh.instanceMatrix;
    for (const o of [mesh, hull]) { o.count = 0; o.frustumCulled = false; o.raycast = () => {}; }
    root.add(mesh, hull);
  }
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 0, 1);
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  let n = 0;
  const put = (p, yaw, k) => {
    if (n >= SLOTS || !(k > 1e-4)) return;
    mesh.setMatrixAt(n, m4.compose(v.set(p[0], p[1], p[2]), q.setFromAxisAngle(up, yaw), s.setScalar(k)));
    n += 1;
  };

  function update(run, clock) {
    if (!mesh) return;
    n = 0;
    const state = run?.state;
    const shown = lane.state?.lift >= 0.75 && items.state?.lift >= 0.75;
    if (!state?.servers || !shown) { mesh.count = 0; hull.count = 0; world.crowdShift(itemsId, 0); world.crowdHold(itemsId, 0); return; }
    const mo = queueMoments(state);
    world.crowdShift(itemsId, mo.shift);
    world.crowdHold(itemsId, mo.hold);
    const k = items.crowd.k * (items.state?.scale ?? 1);
    const yaw0 = (lane.state?.rot ?? 0) + Math.PI / 2;
    const place = (i) => world.toWorld(laneId, [[info.head[0] + info.step[0] * i, info.head[1] + info.step[1] * i, info.head[2] + info.step[2] * i]])[0];
    const [head, gate] = [place(0), world.toWorld(laneId, [info.gate])[0]];
    const waiting = state.waiting.length;
    const tail = place(Math.min(info.n - 1, Math.max(0, waiting - 1)));
    const beyond = place(Math.min(info.n - 1, waiting) + 2.5);
    // where arrivals come from: the actor that sends to the lane, else from beyond the tail
    const link = (clock?.step?.links ?? []).find((l) => l.to === laneId && world.actors.has(l.from));
    const sender = link && world.actors.get(link.from).state?.lift >= 0.75 ? world.boxOf(link.from) : null;
    const from = sender ? [(sender.min[0] + sender.max[0]) / 2, (sender.min[1] + sender.max[1]) / 2, sender.min[2] + (sender.max[2] - sender.min[2]) * 0.45] : [beyond[0], beyond[1], beyond[2] + world.unit * 4];
    const arc = world.span * 0.03;
    // the server: in at the side that faces the gate, out at the far side
    const box = world.actors.get(serverId)?.state?.lift >= 0.75 ? world.boxOf(serverId) : null;
    let [doorIn, doorOut, away] = [gate, gate, gate];
    if (box) {
      const c = [(box.min[0] + box.max[0]) / 2, (box.min[1] + box.max[1]) / 2, gate[2]];
      const d = [c[0] - gate[0], c[1] - gate[1]];
      const l = Math.hypot(d[0], d[1]) || 1;
      const half = Math.min(box.max[0] - box.min[0], box.max[1] - box.min[1]) / 2;
      const dir = [d[0] / l, d[1] / l];
      doorIn = [c[0] - dir[0] * half * 0.7, c[1] - dir[1] * half * 0.7, c[2]];
      doorOut = [c[0] + dir[0] * half, c[1] + dir[1] * half, c[2]];
      away = [doorOut[0] + dir[0] * world.span * 0.2, doorOut[1] + dir[1] * world.span * 0.2, c[2]];
    }
    if (mo.serving) {
      const start = mo.serving.from === 'line' ? head : from;
      const p = mo.serving.walk < 1 ? mix(start, gate, mo.serving.walk) : mix(gate, doorIn, mo.serving.feed);
      if (mo.serving.walk < 1 && mo.serving.from !== 'line') p[2] += Math.sin(Math.PI * mo.serving.walk) * arc;
      put(p, yaw0, k * (mo.serving.walk < 1 ? 1 : 1 - 0.55 * mo.serving.feed));
    }
    if (mo.leaving !== null && box) {
      const u = ease(mo.leaving);
      const p = mix(doorOut, away, u);
      p[2] += Math.sin(Math.PI * u) * arc * 0.6;
      put(p, yaw0, k * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, mo.leaving * 1.2) * 0.5)) * (mo.leaving > 0.8 ? (1 - mo.leaving) / 0.2 : 1));
    }
    if (mo.joining !== null) {
      const u = ease(mo.joining);
      const p = mix(from, tail, u);
      p[2] += Math.sin(Math.PI * u) * arc;
      put(p, yaw0, k);
    }
    if (mo.dropping !== null) {
      // it reaches the tail, finds no place, tips off the side of the lane and is gone
      const u = mo.dropping;
      const side = world.toWorld(laneId, [[info.head[0] + info.step[0] * (info.n - 0.5), info.head[1] - info.wide * 1.3, 0]])[0];
      const over = place(info.n - 0.4);
      over[2] += world.unit * 5;
      const p = u < 0.45 ? mix(from, over, ease(u / 0.45)) : mix(over, [side[0], side[1], world.unit], ease((u - 0.45) / 0.4));
      if (u < 0.45) p[2] += Math.sin(Math.PI * (u / 0.45)) * arc;
      put(p, yaw0 + (u > 0.45 ? (u - 0.45) * 5 : 0), k * (u > 0.85 ? (1 - u) / 0.15 : 1));
    }
    mesh.count = n; hull.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { root, update, dispose() { mesh?.dispose(); root.clear(); } };
}
