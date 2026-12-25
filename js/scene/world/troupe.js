// A reaction, drawn (research note 18, B.6 `reaction`): the molecules the equation uses up leave
// their crowds, travel to the catalyst, come apart into their atoms, and the same atoms go on as
// the products. Each atom keeps its element's look from start to end, so "regrouped, none lost"
// is something seen. The whole thing is a function of the kernel's state: `acc` (how far the
// present event has got, 0..1), `counts`, and the equation.
//
//   createTroupe({ scene, libs, mats, paint, world, own, solidOf }) -> { root, update(run, clock), dispose(), plan }
//
// The atoms of a molecule are read from the prop's own parts (ids like "C1", "O2": their centre
// and size), so the travelling atoms are the molecule the learner was just looking at. Where a
// prop leaves atoms out (the glucose prop draws no hydrogen), the missing ones are set round the
// skeleton from the formula, and the troupe keeps drawing those molecules after they land: an
// atom that went in is never dropped from the picture.
//
// planTransit(eq, formulas) is pure: which atom of which reactant becomes which atom of which product.

import * as THREE from 'three';
import { atomsOf } from '../../core/sim/reaction.js';

const CAP = 360;
const PHASE = Object.freeze({ gather: 0.42, regroup: 0.62 });
/** Where in a round the held picture stands: the atoms have just regrouped and the products have not left yet. */
export const TABLEAU_AT = 0.63;
const FALLBACK = Object.freeze({ H: ['paper', null, 0.1], C: ['iron', null, 0.16], O: ['cloth', 'a', 0.15], N: ['cloth', 'd', 0.15] });
const ease = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };

/**
 * Pair the atoms that go in with the atoms that come out, element by element, in order. Pure.
 * @param {{ in: Record<string, number>, out: Record<string, number> }} eq
 * @param {Record<string, Record<string, number>>} formulas element counts per species
 * @returns {{ ins: { species: string, k: number }[], outs: { species: string, k: number }[],
 *   atoms: { el: string, from: [number, number], to: [number, number] }[] } | null}
 *   ins/outs: one entry per molecule (k counts within its species); an atom is [molecule index, index of that element within the molecule].
 *   null when the equation does not balance.
 */
export function planTransit(eq, formulas) {
  const side = (table) => Object.entries(table).flatMap(([species, n]) => Array.from({ length: n }, (_, k) => ({ species, k })));
  const ins = side(eq.in ?? {});
  const outs = side(eq.out ?? {});
  const seats = (mols) => {
    const by = {};
    mols.forEach((m, mi) => { for (const [el, n] of Object.entries(formulas[m.species] ?? {})) for (let i = 0; i < n; i += 1) (by[el] ??= []).push([mi, i]); });
    return by;
  };
  const [a, b] = [seats(ins), seats(outs)];
  const atoms = [];
  for (const el of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if ((a[el]?.length ?? 0) !== (b[el]?.length ?? 0)) return null;
    a[el].forEach((from, i) => atoms.push({ el, from, to: b[el][i] }));
  }
  return { ins, outs, atoms };
}

export function createTroupe({ scene, libs, mats, paint, world, own, solidOf }) {
  const root = new THREE.Group();
  root.name = 'mu-scene-troupe';
  const net = scene.rule?.net ?? {};
  const eq = { in: net.equation?.in ?? {}, out: net.equation?.out ?? {} };
  const formulas = Object.fromEntries(Object.entries(net.species ?? {}).map(([id, f]) => [id, atomsOf(f) ?? {}]));
  const plan = planTransit(eq, formulas);
  const looks = {};
  const shapes = {}; // species -> { atoms: { el: [{ p, r }] }, centre, complete }

  for (const [id, need] of Object.entries(formulas)) {
    const a = world.actors.get(id);
    if (!a) continue;
    const pos = a.model.geometry.getAttribute('position').array;
    const found = [];
    for (const pid of a.model.order ?? []) {
      const m = /^([A-Z][a-z]?)\d+$/.exec(pid);
      if (!m) continue;
      const part = a.model.parts[pid];
      let [x0, x1, cx, cy, cz] = [Infinity, -Infinity, 0, 0, 0];
      for (let i = part.v0; i < part.v0 + part.vn; i += 1) { x0 = Math.min(x0, pos[i * 3]); x1 = Math.max(x1, pos[i * 3]); cx += pos[i * 3]; cy += pos[i * 3 + 1]; cz += pos[i * 3 + 2]; }
      if (part.vn === 0) continue;
      found.push({ el: m[1], p: [cx / part.vn, cy / part.vn, cz / part.vn], r: (x1 - x0) / 2 });
      looks[m[1]] ??= { material: part.material, tone: part.tone };
    }
    const centre = found.length > 0 ? [0, 1, 2].map((k) => found.reduce((s, f) => s + f.p[k], 0) / found.length) : [0, 0, (a.box.max[2] + a.box.min[2]) / 2];
    const atoms = {};
    let complete = found.length > 0;
    const heavy = found.filter((f) => f.el !== 'H');
    let extra = 0;
    for (const [el, n] of Object.entries(need)) {
      atoms[el] = found.filter((f) => f.el === el).slice(0, n).map((f) => ({ p: f.p, r: f.r }));
      const size = (a.model.size ?? 1) * (FALLBACK[el]?.[2] ?? 0.13);
      while (atoms[el].length < n) {
        // an atom the prop does not draw: set it on the outside of the skeleton, turned a little each time
        complete = false;
        const host = heavy.length > 0 ? heavy[extra % heavy.length] : { p: centre, r: 0 };
        const turn = extra * 2.399963;
        let d = [host.p[0] - centre[0], host.p[1] - centre[1], host.p[2] - centre[2]];
        const l = Math.hypot(d[0], d[1], d[2]);
        d = l > 1e-6 ? d.map((c) => c / l) : [Math.cos(turn), Math.sin(turn), 0];
        const lift = Math.floor(extra / Math.max(1, heavy.length)) % 2 === 0 ? 0.75 : -0.75;
        const reach = host.r + size * 0.75;
        atoms[el].push({ p: [host.p[0] + d[0] * reach * 0.7 + Math.cos(turn) * size * 0.3, host.p[1] + d[1] * reach * 0.7 + Math.sin(turn) * size * 0.3, host.p[2] + lift * reach], r: size });
        extra += 1;
      }
      looks[el] ??= { material: FALLBACK[el]?.[0] ?? 'cloth', tone: FALLBACK[el]?.[1] ?? 'e' };
    }
    shapes[id] = { atoms, centre, complete };
  }

  const pools = {};
  for (const [el, look] of Object.entries(looks)) {
    const model = solidOf(`atom/${el}`, [{ id: 'ball', material: look.material, tone: look.tone, solid: libs.kit.sphere(1, { seg: 12, rows: 8 }) }]);
    const mesh = new THREE.InstancedMesh(model.geometry, mats.toon, CAP);
    const hull = new THREE.InstancedMesh(model.geometry, mats.hull, CAP);
    hull.instanceMatrix = mesh.instanceMatrix;
    for (const o of [mesh, hull]) { o.count = 0; o.frustumCulled = false; o.raycast = () => {}; }
    root.add(mesh, hull);
    pools[el] = { mesh, hull, n: 0 };
    own({ dispose: () => { mesh.dispose(); } });
  }
  const m4 = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const s = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const put = (el, p, r) => {
    const pool = pools[el];
    if (!pool || pool.n >= CAP) return;
    pool.mesh.setMatrixAt(pool.n, m4.compose(v.set(p[0], p[1], p[2]), q, s.setScalar(Math.max(r, 1e-5))));
    pool.n += 1;
  };

  /** A molecule standing in slot i of its crowd: its centre, and where each of its atoms is round that centre. */
  const seat = (species, i) => {
    const shape = shapes[species];
    const at = world.slotOf(species, i);
    if (!shape || !at) return null;
    const [c, sn] = [Math.cos(at.yaw), Math.sin(at.yaw)];
    const turn = (p) => [(p[0] * c - p[1] * sn) * at.k, (p[0] * sn + p[1] * c) * at.k, p[2] * at.k];
    const mid = turn(shape.centre);
    const offs = {};
    for (const [el, list] of Object.entries(shape.atoms)) offs[el] = list.map((a) => { const t = turn(a.p); return { o: [t[0] - mid[0], t[1] - mid[1], t[2] - mid[2]], r: a.r * at.k }; });
    return { centre: [at.pos[0] + mid[0], at.pos[1] + mid[1], at.pos[2] + mid[2]], offs };
  };
  /** Where reactants meet inside a host with a room: at its way in (else its interior), a ring a few rooms across, clear of its middle. */
  const gatherIn = (id) => {
    const a = world.actors.get(id);
    const name = ['in', 'matrix', 'stroma'].find((n) => a.model.anchors?.[n]);
    if (!name) return null;
    const [p] = world.toWorld(id, [a.model.anchors[name]]);
    return { at: [p[0], p[1], p[2] + a.model.room.r * 1.2], r: a.model.room.r * 2.4 };
  };
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

  function update(run, clock) {
    for (const pool of Object.values(pools)) pool.n = 0;
    const state = run?.state;
    const ok = plan && state?.counts && state.eq;
    const flying = ok && !state.ended && state.acc > 1e-6 && Object.keys(eq.in).every((id) => world.actors.get(id)?.state?.lift >= 0.75);
    // the tableau: the run is over and the catalyst stands open, so the last round's products stay over it,
    // each atom in its element's colour: the glucose and the atoms it was made of are in the picture that is held
    const cat0 = scene.rule?.wire?.catalyst;
    const catalyst = world.actors.get(Array.isArray(cat0) ? cat0[0] : cat0);
    const made = ok && Object.keys(eq.out).every((id) => (state.counts[id] ?? 0) >= eq.out[id] && world.actors.get(id)?.state?.lift >= 0.75);
    const tableau = Boolean(made && !flying && state.ended && catalyst?.state && catalyst.state.cut > 0.5);
    const kept = (id) => (tableau ? eq.out[id] : 0);
    for (const id of Object.keys(eq.in)) world.crowdHold(id, flying ? eq.in[id] : 0);
    for (const id of Object.keys(eq.out)) world.crowdHold(id, shapes[id] && !shapes[id].complete ? Infinity : kept(id));
    if (ok) {
      // molecules that have landed and that their prop cannot show whole
      for (const id of Object.keys(eq.out)) {
        if (!shapes[id] || shapes[id].complete || !(world.actors.get(id)?.state?.lift >= 0.75)) continue;
        for (let i = 0; i < (state.counts[id] ?? 0) - kept(id); i += 1) {
          const m = seat(id, i);
          if (m) for (const [el, list] of Object.entries(m.offs)) for (const a of list) put(el, [m.centre[0] + a.o[0], m.centre[1] + a.o[1], m.centre[2] + a.o[2]], a.r);
        }
      }
    }
    if (flying || tableau) {
      const u = tableau ? TABLEAU_AT : state.acc;
      const cat = scene.rule?.wire?.catalyst;
      const catId = Array.isArray(cat) ? cat[0] : cat;
      const cb = catId && world.actors.has(catId) ? world.boxOf(catId) : null;
      const ins = plan.ins.map((m) => seat(m.species, Math.max(0, (state.counts[m.species] ?? 0) - 1 - m.k)));
      const outs = plan.outs.map((m) => seat(m.species, (state.counts[m.species] ?? 0) + m.k - kept(m.species)));
      if (ins.every(Boolean) && outs.every(Boolean)) {
        const all = [...ins, ...outs].map((m) => m.centre);
        // inside a cut organelle the molecules meet in its interior (its matrix or stroma), not in the air over its walls
        const room = catalyst?.model.room ? gatherIn(catId) : null;
        const C = room ? room.at : cb ? [(cb.min[0] + cb.max[0]) / 2, (cb.min[1] + cb.max[1]) / 2, cb.max[2] + (cb.max[2] - cb.min[2]) * 0.16] : [0, 1, 2].map((k) => all.reduce((a, p) => a + p[k], 0) / all.length);
        const R = room ? room.r : cb ? Math.min(cb.max[0] - cb.min[0], cb.max[1] - cb.min[1]) * 0.24 : world.span * 0.05;
        const ring = (i, n, r, dz) => { const ang = (2 * Math.PI * i) / n + 0.4; return [C[0] + Math.cos(ang) * r, C[1] + Math.sin(ang) * r * 0.7, C[2] + dz + (i % 2) * R * 0.25]; };
        const gIn = ins.map((_, i) => ring(i, ins.length, R, 0));
        const gOut = outs.map((_, i) => ring(i, outs.length, R * 0.62, R * 0.2));
        const arcH = world.span * 0.035;
        for (const atom of plan.atoms) {
          const [mi, ai] = atom.from;
          const [mo, ao] = atom.to;
          const a = ins[mi].offs[atom.el]?.[ai];
          const b = outs[mo].offs[atom.el]?.[ao];
          if (!a || !b) continue;
          let p;
          let r;
          if (u < PHASE.gather) {
            const w = ease((u - 0.08 * (mi / ins.length)) / (PHASE.gather - 0.08));
            const c = mix(ins[mi].centre, gIn[mi], w);
            p = [c[0] + a.o[0], c[1] + a.o[1], c[2] + a.o[2] + Math.sin(Math.PI * w) * arcH];
            r = a.r;
          } else if (u < PHASE.regroup) {
            // the molecules come apart: every atom crosses from its old place to its new one
            const w = ease((u - PHASE.gather) / (PHASE.regroup - PHASE.gather));
            p = mix([gIn[mi][0] + a.o[0], gIn[mi][1] + a.o[1], gIn[mi][2] + a.o[2]], [gOut[mo][0] + b.o[0], gOut[mo][1] + b.o[1], gOut[mo][2] + b.o[2]], w);
            p[2] += Math.sin(Math.PI * w) * arcH * 0.4;
            r = a.r + (b.r - a.r) * w;
          } else {
            const w = ease((u - PHASE.regroup - 0.06 * (mo / outs.length)) / (1 - PHASE.regroup - 0.06));
            const c = mix(gOut[mo], outs[mo].centre, w);
            p = [c[0] + b.o[0], c[1] + b.o[1], c[2] + b.o[2] + Math.sin(Math.PI * w) * arcH];
            r = b.r;
          }
          put(atom.el, p, r);
        }
      }
    }
    for (const pool of Object.values(pools)) {
      pool.mesh.count = pool.n; pool.hull.count = pool.n;
      pool.mesh.instanceMatrix.needsUpdate = true;
    }
    void clock;
  }

  return { root, update, plan, shapes, dispose() { root.clear(); } };
}
