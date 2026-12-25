/**
 * The object layer's world: bodies built from the part registry and placed by the join solver.
 * No body is placed by a coordinate (law 4). A body that is not shown is not in the scene at all, so it
 * can be neither seen nor picked (law 2).
 */
import * as THREE from '../../vendor/three/three.module.js';
import { partOf } from '../parts/index.js';
import { solveJoins } from '../core/join/index.js';
import { qRotate, qConj, sub, add } from '../core/join/vec.js';
import { buildBeads } from '../parts/wire/beads.js';
import { buildSymbol } from '../parts/_prim/symbol.js';
import { buildStream, buildCrowd, GLYPHS } from '../parts/tokens/build.js';
import { routeOf, sideOf } from '../parts/tokens/route.js';
import { bendPoint, bendToken } from './lifts/close.js';
import { samplePoints } from './sample.js';

/** `current` and `bead` name the same thing: charge flow drawn as beads along wires. The rest are glyph tokens. */
const WIRE_KINDS = Object.freeze(['current', 'bead']);
const isKind = (kind) => typeof kind === 'string' && (WIRE_KINDS.includes(kind) || Object.hasOwn(GLYPHS, kind));
const CUT_SLACK = 0.2;          // nm a sample point may stand outside a cut and still count as kept
const MIN_FRAME_POINTS = 8;     // fewer kept points than this cannot frame a cut body: the whole body is used
const MIN_SECTION_FACES = 6;    // from this many cut faces on, a section is framed on its faces
const FRAME_SQUEEZE = 1;        // how far the outer crowd's reach is drawn in when a closed strip is framed
/** 'body' or 'body.name': a body, or a named path or space of that body. */
const refOf = (ref) => { const [body, name = null] = String(ref).split('.'); return { body, name }; };

/** Ids are plain names: a dot separates a port in a join, and the ids are used as keys. */
const isId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id) && id !== '__proto__';

function checkSpec(spec) {
  if (!spec || !Array.isArray(spec.parts) || !spec.parts.length) throw new TypeError('a stage spec needs parts');
  const ids = new Set();
  for (const p of spec.parts) {
    if (!isId(p?.id)) throw new TypeError(`bad body id ${JSON.stringify(p?.id)}: letters, digits, _ and - only`);
    if (ids.has(p.id)) throw new Error(`duplicate body id "${p.id}"`);
    ids.add(p.id);
  }
  for (const t of spec.tokens ?? []) {
    if (!isId(t?.id)) throw new TypeError(`bad token id ${JSON.stringify(t?.id)}: letters, digits, _ and - only`);
    if (ids.has(t.id)) throw new Error(`token id "${t.id}" is already a body`);
    if (!isKind(t.kind)) throw new RangeError(`unknown token kind "${t.kind}"`);
    if (ids.has(`token:${t.id}`)) throw new Error(`duplicate token id "${t.id}"`);
    ids.add(`token:${t.id}`);
    const refs = t.in !== undefined ? [t.in] : t.along ?? [];
    if (!refs.length) throw new Error(`token "${t.id}" needs "along" (paths to run on) or "in" (a space to stand in)`);
    const missing = refs.filter((ref) => typeof ref !== 'string' || !ids.has(refOf(ref).body));
    if (missing.length) throw new Error(`token "${t.id}" runs along unknown bodies: ${missing.join(', ')}`);
  }
  for (const f of spec.features ?? []) {
    if (!isId(f?.id)) throw new TypeError(`bad feature id ${JSON.stringify(f?.id)}: letters, digits, _ and - only`);
    if (ids.has(f.id) || ids.has(`token:${f.id}`)) throw new Error(`feature id "${f.id}" is already in use`);
    if (!ids.has(f.of)) throw new Error(`feature "${f.id}" belongs to unknown body "${f.of}"`);
    if (typeof f.site !== 'string' || !f.site) throw new TypeError(`feature "${f.id}" needs a site name`);
    ids.add(f.id);
  }
}

/** Build one token on the things its refs name: wires, named paths of bodies, or a named space of a body. */
function tokenFor(t, ctx, bodies, poses) {
  if (WIRE_KINDS.includes(t.kind)) {
    const token = buildBeads(ctx, t.along.map((id) => bodies.get(id).path));
    return { ...token, kind: t.kind, needs: [...t.along], points: () => [] };
  }
  const toWorld = (id) => (p) => add(poses[id].p, qRotate(poses[id].q, p));
  if (t.in !== undefined) {
    const { body, name } = refOf(t.in);
    const region = bodies.get(body).regions?.[name];
    if (!region) throw new Error(`token "${t.id}": body "${body}" has no space "${name}"`);
    const corners = [region.min, region.max].map(toWorld(body));
    const box = { min: [0, 1, 2].map((k) => Math.min(corners[0][k], corners[1][k])), max: [0, 1, 2].map((k) => Math.max(corners[0][k], corners[1][k])) };
    // The edges of the space, sampled along the strip: bent, its long edges bulge beyond its corners.
    const reach = Array.from({ length: 17 }, (_, i) => box.min[0] + ((box.max[0] - box.min[0]) * i) / 16)
      .flatMap((x) => [[x, box.min[1], box.min[2]], [x, box.max[1], box.min[2]], [x, box.min[1], box.max[2]], [x, box.max[1], box.max[2]]]);
    return { ...buildCrowd(ctx, t.kind, box, { max: t.max ?? 60, seed: t.seed ?? 7, bounded: t.bounded === true }), needs: [body], reach };
  }
  const lines = t.along.map((ref) => {
    const { body, name } = refOf(ref);
    const path = name === null ? null : bodies.get(body).paths?.[name];
    if (!path) throw new Error(`token "${t.id}": body "${body}" has no path "${name}"`);
    return path.points.map(toWorld(body));
  });
  const route = routeOf(lines);
  // Where the token can ever be: the camera frames this too, so a stream never runs out of the picture.
  const reach = Array.from({ length: 13 }, (_, i) => route.pointAt((route.length * i) / 12));
  return { ...buildStream(ctx, t.kind, route), needs: [...new Set(t.along.map((ref) => refOf(ref).body))], reach };
}

function solve(spec, entries) {
  const bodies = spec.parts.map((p) => ({ id: p.id, ports: entries.get(p.id).ports(p.params ?? {}), connector: Boolean(entries.get(p.id).connector) }));
  const solved = solveJoins({ bodies, joins: spec.joins ?? [], root: spec.root ?? null });
  if (!solved.ok) {
    const what = solved.errors.map((e) => `${e.code}${e.body ? ` (${e.body}${e.port ? `.${e.port}` : ''})` : ''}`).join('; ');
    throw new Error(`the spec's joins do not hold: ${what}`);
  }
  return solved;
}

function place(group, pose) {
  group.position.set(...pose.p);
  group.quaternion.set(...pose.q);
}

/** Footprints of built bodies, expressed in the frame of the late body that must make room for them. */
function neighboursFor(latePose, built, poses) {
  const inverse = qConj(latePose.q);
  return [...built].filter(([, b]) => b.footprint).map(([id, b]) => ({
    id,
    points: b.footprint.map(([x, z]) => {
      const world = add(poses[id].p, qRotate(poses[id].q, [x, 0, z]));
      const local = qRotate(inverse, sub(world, latePose.p));
      return [local[0], local[2]];
    }),
  }));
}

/**
 * Give a body its second picture: the schematic symbol, in the same frame, under the same id.
 * setLift({ rise, ink }) shows the symbol as ink in the diagram and lets the solid body rise out of the
 * paper as the lift proceeds. A pose never adds or removes a body: both pictures belong to this one.
 */
function withSymbol(body, data) {
  const symbol = buildSymbol(data);
  const solid = body.group;
  const group = new THREE.Group();
  group.add(solid, symbol.group);
  const sync = () => { if (body.pose) symbol.setState(body.pose()); };
  sync();
  return {
    ...body,
    group,
    set: body.set ? (params) => { body.set(params); sync(); } : undefined,
    update: body.update ? (dt) => { const moving = body.update(dt); sync(); return moving; } : undefined,
    setLift({ rise, ink }) {
      solid.visible = rise > 0.01;
      solid.scale.y = Math.max(1e-3, rise);
      symbol.setInk(ink);
    },
    setPixelScale(pxPerUnit) { symbol.setPixelScale(pxPerUnit); body.setPixelScale?.(pxPerUnit); },
    dispose() { symbol.dispose(); body.dispose?.(); },
  };
}

export async function buildWorld(spec, ctx) {
  checkSpec(spec);
  const entries = new Map(spec.parts.map((p) => [p.id, partOf(p.part)]));
  const { poses, connectors } = solve(spec, entries);
  const data = new Map(await Promise.all(spec.parts.map(async (p) => [p.id, entries.get(p.id).load ? await entries.get(p.id).load(p.params ?? {}) : null])));

  const root = new THREE.Group();
  const bodies = new Map();
  const tokens = new Map();
  // The middle of the fixed bodies, in plan: a schematic's wires run round the outside of it.
  const seated = spec.parts.filter((p) => !entries.get(p.id).connector && entries.get(p.id).symbol && Object.keys(entries.get(p.id).symbol.terminals).length);
  const centre = seated.length
    ? [seated.reduce((s, p) => s + poses[p.id].p[0], 0) / seated.length, seated.reduce((s, p) => s + poses[p.id].p[2], 0) / seated.length]
    : [0, 0];
  const add1 = (p, extraCtx = {}) => {
    const entry = entries.get(p.id);
    const built = entry.build({ ...ctx, centre, bodyId: p.id, ...extraCtx }, p.params ?? {}, connectors[p.id] ?? null, data.get(p.id));
    const body = entry.symbol ? withSymbol(built, entry.symbol) : built;
    if (!entry.connector) place(body.group, poses[p.id]);
    body.group.userData.bodyId = p.id;
    bodies.set(p.id, body);
  };
  /** Free one body: its line state, what it owns besides geometry, then the geometry. */
  const free = (b) => {
    ctx.line.forget(b.group);
    b.dispose?.();
    b.group.traverse((o) => { if (!o.isSprite) o.geometry?.dispose?.(); });
    b.group.removeFromParent();
  };

  let boxes;
  let box;
  let points;
  /** Each body's middle in its own frame, and its reach: what a lift needs to cut or move it. */
  const shapes = new Map();
  /** The sample points of each body in its own frame: where they are now follows from where the body stands. */
  const localPoints = new Map();
  /** Where tokens can ever be, in the flat frame (before any bend). */
  const tokenReach = [];
  try {
    for (const p of spec.parts.filter((q) => !entries.get(q.id).late)) add1(p);
    for (const p of spec.parts.filter((q) => entries.get(q.id).late)) add1(p, { neighbours: neighboursFor(poses[p.id], bodies, poses) });

    for (const t of spec.tokens ?? []) {
      const token = tokenFor(t, ctx, bodies, poses);
      token.group.userData.bodyId = t.id;
      tokens.set(t.id, token);
    }
    for (const f of spec.features ?? []) {
      if (!bodies.get(f.of).features?.includes(f.site)) throw new Error(`feature "${f.id}": body "${f.of}" has no site "${f.site}"`);
    }

    // The box of everything the spec can ever draw: the camera is fitted to this once and holds.
    for (const b of bodies.values()) root.add(b.group);
    root.updateMatrixWorld(true);
    boxes = [...bodies.values()].map((b) => new THREE.Box3().setFromObject(b.group));
    box = boxes.reduce((all, one) => all.union(one), new THREE.Box3());
    points = [...bodies.values()].flatMap((b) => samplePoints(b.group));
    for (const [id, b] of bodies) localPoints.set(id, samplePoints(b.group).map((p) => b.group.worldToLocal(p)));
    [...bodies].forEach(([id, b], i) => shapes.set(id, { centre: b.group.worldToLocal(boxes[i].getCenter(new THREE.Vector3())), radius: boxes[i].getSize(new THREE.Vector3()).length() / 2 }));
    for (const b of bodies.values()) root.remove(b.group);
    for (const t of tokens.values()) for (const q of t.reach ?? []) { const v = new THREE.Vector3(...q); points.push(v); box.expandByPoint(v); tokenReach.push(q); }
  } catch (error) {
    // A body that fails to build must not strand the ones built before it (their cut faces are in the scene).
    for (const b of [...bodies.values(), ...tokens.values()]) free(b);
    throw error;
  }

  let shown = new Set();
  /** Named sites of bodies that a spec makes showable on their own: id -> { of, site }. */
  const features = new Map((spec.features ?? []).map((f) => [f.id, f]));
  const featured = new Set([...features.values()].map((f) => f.of));
  const strip = [...bodies].find(([, b]) => b.strip);
  const membrane = strip ? { ...strip[1].strip, id: strip[0], y0: poses[strip[0]].p[1] + strip[1].strip.y0 } : null;

  function show(ids) {
    const wanted = new Set(ids);
    const unknown = [...wanted].filter((id) => !bodies.has(id) && !tokens.has(id) && !features.has(id));
    if (unknown.length) throw new Error(`cannot show unknown ids: ${unknown.join(', ')}`);
    // A token exists only while every body it runs on exists: nothing flows where there is no wire.
    for (const [id, t] of tokens) if (wanted.has(id) && !t.needs.every((a) => wanted.has(a))) wanted.delete(id);
    // A site exists only while its body does: a part of a thing cannot come before the thing (law 5).
    for (const [id, f] of features) if (wanted.has(id) && !wanted.has(f.of)) wanted.delete(id);
    for (const [id, b] of [...bodies, ...tokens]) {
      if (wanted.has(id) && !b.group.parent) root.add(b.group);
      if (!wanted.has(id) && b.group.parent) root.remove(b.group);
    }
    shown = wanted;
    for (const [id, b] of bodies) {
      b.onShow?.(shown);
      // A body whose sites the spec names shows only the named ones; otherwise it shows them all, as built.
      if (b.setFeatures) b.setFeatures(featured.has(id) ? new Set([...features].filter(([fid, f]) => f.of === id && shown.has(fid)).map(([, f]) => f.site)) : null);
    }
  }

  const lastSet = new Map();

  /** Set one body's realism (0 diagram .. 1 real). Returns true when the body has two looks. */
  function setLook(id, r) {
    const target = bodies.get(id);
    if (!target?.look) return false;
    target.look.set(r);
    return true;
  }

  /** Set one body's diagram mode ('textbook' or 'fold'). Returns true when the body has modes. */
  function setLookMode(id, mode) {
    const target = bodies.get(id);
    if (typeof target?.look?.mode !== 'function') return false;
    target.look.mode(mode);
    return true;
  }

  /** The bodies that have two looks: id, what the learner set, what is drawn, and what the real layer stands on. */
  function looksNow() {
    return [...bodies].filter(([, b]) => b.look).map(([id, b]) => ({ id, shown: shown.has(id), ...b.look.info() }));
  }

  /**
   * Set a body's or token's state. Callers may repeat the same values every update: an identical set
   * is dropped. A body with nothing to set, and keys a body does not know, are ignored.
   * Returns true when something changed.
   */
  function set(id, params = {}) {
    const target = bodies.get(id) ?? tokens.get(id);
    if (!target) throw new Error(`cannot set unknown id "${id}"`);
    if (!target.set) return false;
    const key = JSON.stringify(params);
    if (lastSet.get(id) === key) return false;
    lastSet.set(id, key);
    target.set(params);
    return true;
  }

  /**
   * Advance everything that moves. Returns true while anything is still moving.
   * `changing()` says whether a transition is under way: a body moving between two states, or a token
   * switching on or off. A token that simply keeps running is motion, not a transition.
   */
  let transition = false;
  function update(dt) {
    let moving = false;
    transition = false;
    for (const [id, b] of bodies) {
      if (b.update && shown.has(id) && b.update(dt)) { moving = true; if (!b.changing || b.changing()) transition = true; }
    }
    for (const [id, t] of tokens) {
      if (!t.update || !shown.has(id)) continue;
      if (t.update(dt)) moving = true;
      if (t.changing?.()) transition = true;
    }
    return moving;
  }

  /** Stand every body that has two pictures at this point of the lift (poses.js phasesAt). */
  let phases = null;
  function setLift(next) {
    if (phases && phases.morph === next.morph && phases.rise === next.rise && phases.ink === next.ink) return;
    phases = next;
    for (const b of bodies.values()) b.setLift?.(next);
    for (const t of tokens.values()) t.setLift?.(next);
  }

  /**
   * Apply what the lifts returned (lifts/index.js): where bodies stand, how the strip bends, which bodies
   * are cut. `merged` = { bend, offsets, clip }. A lift moves and cuts what is drawn; it adds nothing.
   */
  let bend = null;
  let activeCuts = new Map();
  /** Is this point of a body still there under the body's cut (and its slab, if it has one)? */
  function keptByCut(id, p) {
    const cut = activeCuts.get(id);
    if (!cut || !cut.cutting) return true;
    const side = (plane) => plane.normal[0] * p.x + plane.normal[1] * p.y + plane.normal[2] * p.z + plane.constant;
    return side(cut) >= -CUT_SLACK && (!cut.slab || side(cut.slab) >= -CUT_SLACK);
  }
  function applyLift(merged) {
    bend = merged.bend && merged.bend.u > 1e-4 ? merged.bend : null;
    const bender = bend ? (p) => bendToken(p, bend) : null;
    const cuts = new Map((merged.clip ?? []).map((c) => [c.id, c]));
    activeCuts = cuts;
    for (const [id, b] of bodies) {
      if (b.setBend) b.setBend(bend);
      else if (!entries.get(id).connector) place(b.group, merged.offsets?.[id] ?? poses[id]);
      b.setClip?.(cuts.get(id) ?? null);
    }
    for (const t of tokens.values()) t.setBend?.(bender, bend);
  }

  /** The drawn state a lift is evaluated on: ids, and where each rigid body stands now. */
  function liftState() {
    root.updateMatrixWorld(true);
    const rigid = [...bodies].filter(([id]) => !entries.get(id).connector).map(([id, b]) => ({
      id, p: poses[id].p, q: poses[id].q, centre: b.group.localToWorld(shapes.get(id).centre.clone()).toArray(), radius: shapes.get(id).radius,
    }));
    return { ids: [...shown].sort(), bodies: rigid };
  }

  /** Where every drawn token is, with the side of the membrane it is on (counted before any bend). */
  function tokensNow() {
    return [...tokens].filter(([id]) => shown.has(id)).map(([id, t]) => {
      const points = t.points().map((p) => ({ world: bend ? bendToken(p, bend) : p, side: sideOf(p[1], membrane) }));
      const sides = {};
      for (const q of points) if (q.side) sides[q.side] = (sides[q.side] ?? 0) + 1;
      return { id, kind: t.kind, count: points.length, sides, points };
    });
  }

  /** Strokes and glyphs keep a least width on screen: tell them how many px a world unit is. */
  let pixelScale = 0;
  function setPixelScale(pxPerUnit) {
    if (Math.abs(pxPerUnit - pixelScale) <= pixelScale * 0.04) return;
    pixelScale = pxPerUnit;
    for (const b of bodies.values()) b.setPixelScale?.(pxPerUnit);
    for (const t of tokens.values()) t.setPixelScale?.(pxPerUnit);
  }

  function anchorOf(id) {
    // A named site of a body (a spec feature): where its marker stands, while it is shown.
    const f = features.get(id);
    if (f) {
      const host = bodies.get(f.of);
      const p = shown.has(id) ? host?.siteAt?.(f.site) : null;
      return p ? host.group.localToWorld(new THREE.Vector3(...p)) : null;
    }
    const b = bodies.get(id);
    if (!b || !shown.has(id) || !b.anchor) return null;
    return b.group.localToWorld(new THREE.Vector3(...b.anchor));
  }

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const b of [...bodies.values(), ...tokens.values()]) free(b);
  }

  return {
    root, box, boxes, points, show, set, setLook, setLookMode, looks: looksNow, update, setLift, anchorOf, dispose, applyLift, liftState, tokensNow, setPixelScale, membrane,
    /** Sample points of the drawing as it stands under the current bend: what the camera is fitted to. */
    framePoints() {
      if (!bend) return points;
      // A closed strip is framed on what is drawn: a body not yet shown would stand out of the ring and
      // leave the ring small in its frame.
      const out = [];
      for (const [id, b] of bodies) {
        if (!shown.has(id)) continue;
        b.group.updateMatrix();
        for (const local of localPoints.get(id)) {
          const p = local.clone().applyMatrix4(b.group.matrix);
          // A rigid body has been moved whole; the strip itself is bent point by point.
          out.push(b.setBend ? new THREE.Vector3(...bendPoint([p.x, p.y, p.z], bend)) : p);
        }
      }
      // The closed sac is the subject; the space outside it has no far edge. The camera is therefore fitted
      // as if the outer crowd's reach drew in onto the membrane as the strip closes (squeeze 1): the sac
      // fills the frame and the outer crowd runs off it, as an open space does.
      if ([...tokens.keys()].some((id) => shown.has(id))) for (const q of tokenReach) out.push(new THREE.Vector3(...bendToken(q, bend, FRAME_SQUEEZE)));
      return out.length ? out : points;
    },
    /**
     * Sample points of some bodies only, as they stand now: what a thumbnail of those bodies is framed on.
     * A strip is left out when another body is asked for, so a protein fills its thumbnail and the membrane
     * runs off both edges.
     */
    pointsOf(ids) {
      const asked = [...ids].filter((id) => localPoints.has(id));
      const solid = asked.filter((id) => !bodies.get(id).strip);
      const out = [];
      for (const id of solid.length ? solid : asked) {
        const b = bodies.get(id);
        b.group.updateMatrix();
        const own = [];
        for (const local of localPoints.get(id)) {
          const p = local.clone().applyMatrix4(b.group.matrix);
          own.push(bend && b.setBend ? new THREE.Vector3(...bendPoint([p.x, p.y, p.z], bend)) : p);
        }
        // A cut body is framed on what the cut leaves: a thin section then fills its frame.
        const left = own.filter((p) => keptByCut(id, p));
        out.push(...(left.length >= MIN_FRAME_POINTS ? left : own));
      }
      return out;
    },
    /**
     * The middles of the cut faces of these bodies, as they stand now ([] when fewer than a section's
     * worth): where a cut shows faces of its own (a ring of cut helices), the section is those faces.
     */
    sectionPointsOf(ids) {
      const out = [];
      for (const id of ids) {
        const b = bodies.get(id);
        if (!b?.sectionPoints || !activeCuts.get(id)?.cutting) continue;
        b.group.updateMatrix();
        for (const q of b.sectionPoints()) out.push(new THREE.Vector3(...q).applyMatrix4(b.group.matrix));
      }
      return out.length >= MIN_SECTION_FACES ? out : [];
    },
    /** The strips a `close` lift may bend, in world space. */
    strips: () => Object.fromEntries([...bodies].filter(([, b]) => b.strip).map(([id, b]) => [id, { id, x0: poses[id].p[0] + b.strip.x0, x1: poses[id].p[0] + b.strip.x1, y0: poses[id].p[1] + b.strip.y0 }])),
    bodyIds: () => [...bodies.keys()],
    /** Drawn rigid bodies that are things in their own right: no strip (it runs off both edges), no connector. */
    solidIds: () => [...bodies].filter(([id, b]) => shown.has(id) && !b.strip && !entries.get(id).connector && localPoints.has(id)).map(([id]) => id),
    changing: () => transition,
    /** True when bodies have a schematic picture: then a body is drawn lit from the moment it rises. */
    twoPictures: [...bodies.values()].some((b) => b.setLift),
    ids: () => [...shown].sort(),
    has: (id) => bodies.has(id) || tokens.has(id) || features.has(id),
    sheets: () => Object.fromEntries([...bodies].filter(([, b]) => b.sheet).map(([id, b]) => [id, b.sheet])),
    unclipped: () => [...bodies.values()].filter((b) => b.unclipped).map((b) => b.group),
  };
}
