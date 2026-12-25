/**
 * Join solver. Bodies meet at ports; nothing is placed by free coordinates (primer law 4).
 *
 *   solveJoins({ bodies, joins, root?, tolerance? }) -> { ok, poses, connectors, errors }
 *
 * body       { id, ports: { name: { p:[x,y,z], d:[x,y,z], u?:[x,y,z] } }, connector?: true }
 *            `p` is the port's position in the body's own frame, `d` the direction it faces (out of the
 *            body), `u` an optional second axis that fixes the twist about `d`.
 * join       { a: 'bodyId.port', b: 'bodyId.port' }: the two ports coincide and face each other.
 * connector  a flexible body (a wire, a pipe). It is not posed: each of its ports takes the world
 *            position and direction of the rigid port it is joined to.
 * poses      { id: { p:[x,y,z], q:[x,y,z,w] } } for rigid bodies, in the root's frame.
 * connectors { id: { portName: { p, d } } } for connectors.
 *
 * Rejections (errors[].code): unknown-body, unknown-port, port-occupied, self-join, unjoined-body,
 * loop-open (a second join onto an already placed body disagrees beyond tolerance), connector-open,
 * connector-to-connector, no-root.
 */
import {
  add, sub, scale, normalize, orthogonalTo, distance,
  qBetweenFrames, qRotate, qAngle, IDENTITY_Q,
} from './vec.js';

export const DEFAULT_TOLERANCE = Object.freeze({ distance: 1e-3, angle: 1e-3 });

const err = (code, detail) => ({ code, ...detail });

/** Body ids are plain names: they are used as keys, and a dot is what separates a port in a ref. */
const BODY_ID = /^[A-Za-z0-9_-]+$/;
const isBodyId = (id) => typeof id === 'string' && BODY_ID.test(id);
const isVector = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const ownPort = (body, name) => (body.ports && Object.hasOwn(body.ports, name) ? body.ports[name] : undefined);

function parseRef(ref) {
  if (typeof ref !== 'string') throw new TypeError(`a join end must be a string "body.port", got ${typeof ref}: ${JSON.stringify(ref)}`);
  const dotAt = ref.indexOf('.');
  if (dotAt <= 0) return null;
  return { body: ref.slice(0, dotAt), port: ref.slice(dotAt + 1) };
}

/** A port's full frame: unit d and unit u at right angles to it. */
function frameOf(port) {
  const d = normalize(port.d);
  return { p: port.p, d, u: orthogonalTo(port.u ?? [0, 0, 0], d) };
}

function toWorld(pose, port) {
  const f = frameOf(port);
  return { p: add(pose.p, qRotate(pose.q, f.p)), d: qRotate(pose.q, f.d), u: qRotate(pose.q, f.u) };
}

/** Pose that seats `port` (own frame) against the world frame `target`: same point, opposite facing, same twist. */
function poseAgainst(target, port) {
  const f = frameOf(port);
  const q = qBetweenFrames(f.d, f.u, scale(target.d, -1), target.u);
  return { p: sub(target.p, qRotate(q, f.p)), q };
}

function resolveJoins(byId, joins) {
  const errors = [];
  const used = new Map();
  const resolved = [];
  for (const join of joins) {
    const ends = [parseRef(join.a), parseRef(join.b)];
    if (ends.some((e) => e === null)) { errors.push(err('unknown-port', { join })); continue; }
    const missingBody = ends.find((e) => !byId.has(e.body));
    if (missingBody) { errors.push(err('unknown-body', { join, body: missingBody.body })); continue; }
    const missingPort = ends.find((e) => !ownPort(byId.get(e.body), e.port));
    if (missingPort) { errors.push(err('unknown-port', { join, body: missingPort.body, port: missingPort.port })); continue; }
    if (ends[0].body === ends[1].body) { errors.push(err('self-join', { join })); continue; }
    if (ends.every((e) => byId.get(e.body).connector)) { errors.push(err('connector-to-connector', { join })); continue; }
    const taken = ends.find((e) => used.has(`${e.body}.${e.port}`));
    if (taken) { errors.push(err('port-occupied', { join, body: taken.body, port: taken.port })); continue; }
    for (const e of ends) used.set(`${e.body}.${e.port}`, join);
    resolved.push({ join, ends });
  }
  return { resolved, errors };
}

function placeRigid(byId, rigidJoins, rootId, tolerance) {
  const poses = { [rootId]: { p: [0, 0, 0], q: [...IDENTITY_Q] } };
  const errors = [];
  const pending = [...rigidJoins];
  let progressed = true;
  while (pending.length && progressed) {
    progressed = false;
    for (let i = pending.length - 1; i >= 0; i -= 1) {
      const [x, y] = pending[i].ends;
      const placedX = Object.hasOwn(poses, x.body);
      const placedY = Object.hasOwn(poses, y.body);
      if (!placedX && !placedY) continue;
      const [fixed, moving] = placedX ? [x, y] : [y, x];
      const target = toWorld(poses[fixed.body], byId.get(fixed.body).ports[fixed.port]);
      const wanted = poseAgainst(target, byId.get(moving.body).ports[moving.port]);
      if (!Object.hasOwn(poses, moving.body)) {
        poses[moving.body] = wanted;
      } else {
        const have = poses[moving.body];
        const gap = distance(have.p, wanted.p);
        const turn = qAngle(have.q, wanted.q);
        if (gap > tolerance.distance || turn > tolerance.angle) {
          errors.push(err('loop-open', { join: pending[i].join, gap, turn }));
        }
      }
      pending.splice(i, 1);
      progressed = true;
    }
  }
  return { poses, errors };
}

function placeConnectors(byId, connectorJoins, poses) {
  const connectors = {};
  for (const { ends } of connectorJoins) {
    const [flex, rigid] = byId.get(ends[0].body).connector ? ends : [ends[1], ends[0]];
    if (!Object.hasOwn(poses, rigid.body)) continue;
    const world = toWorld(poses[rigid.body], byId.get(rigid.body).ports[rigid.port]);
    connectors[flex.body] = { ...(Object.hasOwn(connectors, flex.body) ? connectors[flex.body] : {}), [flex.port]: { p: world.p, d: world.d } };
  }
  return connectors;
}

/** Ids that cannot be keys, and ports that point nowhere or sit nowhere. */
function checkBodies(bodies) {
  const errors = [];
  for (const body of bodies) {
    if (!isBodyId(body.id) || body.id === '__proto__') { errors.push(err('bad-id', { body: body.id })); continue; }
    for (const [name, port] of Object.entries(body.ports ?? {})) {
      if (!isVector(port?.p) || !isVector(port?.d) || !(Math.hypot(...port.d) > 1e-9)) errors.push(err('bad-port', { body: body.id, port: name }));
    }
  }
  return errors;
}

export function solveJoins({ bodies = [], joins = [], root = null, tolerance = DEFAULT_TOLERANCE } = {}) {
  const bad = checkBodies(bodies);
  if (bad.length) return { ok: false, poses: {}, connectors: {}, errors: bad };
  const byId = new Map(bodies.map((b) => [b.id, b]));
  const rigid = bodies.filter((b) => !b.connector);
  const rootId = root ?? rigid[0]?.id ?? null;
  if (!rootId || !byId.has(rootId) || byId.get(rootId).connector) {
    return { ok: false, poses: {}, connectors: {}, errors: [err('no-root', { root: rootId })] };
  }
  const { resolved, errors } = resolveJoins(byId, joins);
  const isFlex = (e) => Boolean(byId.get(e.body).connector);
  const rigidJoins = resolved.filter((r) => !r.ends.some(isFlex));
  const connectorJoins = resolved.filter((r) => r.ends.some(isFlex));

  const placed = placeRigid(byId, rigidJoins, rootId, tolerance);
  errors.push(...placed.errors);
  for (const body of rigid) {
    if (!Object.hasOwn(placed.poses, body.id)) errors.push(err('unjoined-body', { body: body.id }));
  }
  const connectors = placeConnectors(byId, connectorJoins, placed.poses);
  for (const body of bodies.filter((b) => b.connector)) {
    const open = Object.keys(body.ports).filter((name) => !(Object.hasOwn(connectors, body.id) && Object.hasOwn(connectors[body.id], name)));
    if (open.length) errors.push(err('connector-open', { body: body.id, ports: open }));
  }
  return { ok: errors.length === 0, poses: placed.poses, connectors, errors };
}
