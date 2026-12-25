// The wiring harness of a circuit scene. A rule of the `circuit` kernel carries its topology as
// data (rule.net.parts: [{ id, kind, a, b }]); the actor wired to the kernel's `wires` slot is
// drawn as that topology: one insulated lead from every terminal to its node, laid on the board
// between the props where they actually stand. So the wires of the scene are the net of the rule.
//
//   buildHarness({ kit, parts, terminal, outward?, obstacles?, ground? }) -> Built (the prop contract of js/scene/props)
//     parts      rule.net.parts
//     terminal   (partId, 'a' | 'b') -> [x, y, z] world point of that terminal, or null
//     outward    (partId, 'a' | 'b') -> [dx, dy] the way a lead leaves that terminal (default: away from the middle of the scene)
//     obstacles  [{ x0, y0, x1, y1 }] footprints of the props, which no lead may pass under
//     ground     the name of the return node (rule.net.ground)
//   Built.leads: [{ path: [[x, y, z], ...], value: '<partId>.I', sign: +1 | -1, node, parts: [partId, ...], length }]
//     the charge on `path` moves (in the path's own direction) at sign * values[value]
//   Built.flows is empty on purpose: the world draws the charge itself, as beads strung on the
//     leads (js/scene/world/dynamics.js), so the runtime's generic flow markers stay off.
//
// Routing (route.js): leads run in straight stretches with rounded corners, keep off the props and
// do not cross where they can avoid it, so a series loop reads as a loop and two parallel branches
// read as two rails between a fork and a join.
//
// Sign rule: the kernel reports I through a part from a to b. Current therefore leaves the part
// at b and enters it at a, so a lead drawn outward from terminal b carries +I and one drawn
// outward from terminal a carries -I. This holds for a cell too (its I is negative while it delivers).
//
// Colour: one convention for every circuit. The node on a cell's + terminal is madder (a), the
// return node is ink, every node between them is indigo (d).

import { routeNets } from './route.js';

export const R_WIRE = 0.026;
const RADIAL = 6;
/** Rings of tube the whole harness may spend: about 4,700 triangles at six sides. */
const TUBE_SEGMENTS = 390;
const Z_LAY = 0.035;
const TONES = Object.freeze({ supply: 'a', between: 'd', back: 'ink' });

const len2 = (v) => Math.hypot(v[0], v[1]);

/** The 3D centre line of a lead: from the terminal out to its mouth at the terminal's own height, down to the board, along the route. */
function centreLine(route, from, to) {
  const pts = [];
  const flat = route.map((p) => [p[0], p[1], Z_LAY]);
  const high = (t) => t && t[2] > Z_LAY + 0.04;
  if (high(from) && flat.length > 1) {
    // a terminal above the board: the lead leaves level, then drops in a curve
    const d = [flat[1][0] - flat[0][0], flat[1][1] - flat[0][1]];
    const l = len2(d) || 1;
    const reach = Math.min(l * 0.8, 0.1 + from[2] * 0.25);
    pts.push(from.slice(), [from[0] + (d[0] / l) * reach * 0.5, from[1] + (d[1] / l) * reach * 0.5, from[2] - (from[2] - Z_LAY) * 0.15], [from[0] + (d[0] / l) * reach, from[1] + (d[1] / l) * reach, Z_LAY]);
    let skipped = 0;
    for (let i = 1; i < flat.length; i += 1) { skipped += len2([flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1]]); if (skipped > reach + 1e-6) pts.push(flat[i]); }
  } else pts.push(...flat);
  if (high(to) && pts.length > 1) {
    const end = pts[pts.length - 1];
    const before = pts[pts.length - 2];
    const d = [end[0] - before[0], end[1] - before[1]];
    const l = len2(d) || 1;
    const reach = Math.min(l * 0.8, 0.1 + to[2] * 0.25);
    pts.pop();
    pts.push([to[0] - (d[0] / l) * reach, to[1] - (d[1] / l) * reach, Z_LAY], [to[0] - (d[0] / l) * reach * 0.5, to[1] - (d[1] / l) * reach * 0.5, to[2] - (to[2] - Z_LAY) * 0.15], to.slice());
  }
  return pts;
}

/**
 * @param {object} o
 * @param {object} o.kit js/scene/kit (tube, sphere, cylinder, join)
 * @param {{ id: string, kind: string, a: string, b: string }[]} o.parts
 * @param {(id: string, end: 'a' | 'b') => (number[] | null)} o.terminal
 * @param {(id: string, end: 'a' | 'b') => (number[] | null)} [o.outward]
 * @param {{ x0: number, y0: number, x1: number, y1: number }[]} [o.obstacles]
 * @param {string} [o.ground]
 * @returns {object | null} a Built record, or null when fewer than two terminals are known
 */
export function buildHarness({ kit, parts, terminal, outward, obstacles = [], ground }) {
  const nodes = new Map();
  let cx = 0; let cy = 0; let count = 0;
  let supply = null;
  let back = typeof ground === 'string' ? ground : null;
  for (const q of parts ?? []) {
    if (q.kind === 'cell') { supply ??= q.a; back ??= q.b; }
    for (const end of ['a', 'b']) {
      const at = terminal(q.id, end);
      if (!at || typeof q[end] !== 'string') continue;
      if (!nodes.has(q[end])) nodes.set(q[end], []);
      nodes.get(q[end]).push({ part: q.id, end, at });
      cx += at[0]; cy += at[1]; count += 1;
    }
  }
  if (count < 2) return null;
  const centre = [cx / count, cy / count];
  const live = [...nodes].filter(([, ends]) => ends.length >= 2);
  if (live.length === 0) return null;
  const nets = live.map(([node, ends]) => ({
    node,
    pins: ends.map((e) => ({ at: [e.at[0], e.at[1]], out: outward?.(e.part, e.end) ?? [e.at[0] - centre[0], e.at[1] - centre[1]] })),
  }));
  const routed = routeNets(nets, obstacles, { radius: 0.14 });
  const signOf = (e) => (e.end === 'b' ? 1 : -1);
  const leads = [];
  const joints = [];
  const clips = [];
  const built = [];
  let top = null;
  const lengthOf = (line) => line.reduce((a, p, i) => (i === 0 ? 0 : a + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1], p[2] - line[i - 1][2])), 0);
  // the whole harness is one prop: its tubes share one budget of triangles (D.7), spent by length
  const lines = live.map(([, ends], k) => routed[k].leads.map((lead) => centreLine(lead.points, ends[lead.ends[0]].at, lead.ends[1] === 'tree' ? null : ends[lead.ends[1]].at)));
  const want = lines.flat().reduce((a, line) => a + Math.round(lengthOf(line) * 26), 0);
  const thrift = Math.min(1, TUBE_SEGMENTS / Math.max(1, want));
  live.forEach(([node, ends], k) => {
    const tubes = [];
    const tone = node === supply ? TONES.supply : node === back ? TONES.back : TONES.between;
    routed[k].leads.forEach((lead, li) => {
      const from = ends[lead.ends[0]];
      const to = lead.ends[1] === 'tree' ? null : ends[lead.ends[1]];
      const line = lines[k][li];
      const length = lengthOf(line);
      const solid = kit.tube(line, R_WIRE, { radial: RADIAL, seg: Math.max(4, Math.round(length * 26 * thrift)), caps: false, sharp: true });
      tubes.push(solid);
      leads.push({ path: line, value: `${from.part}.I`, sign: signOf(from), node, length, parts: to ? [from.part, to.part] : [from.part] });
      if (!top || length > top.length) top = { length, at: line[Math.floor(line.length / 2)] };
    });
    if (routed[k].junction) { const j = routed[k].junction; joints.push(kit.sphere(R_WIRE * 1.9, { seg: 8, rows: 6, bare: true }).at(j[0], j[1], Z_LAY)); }
    for (const e of ends) clips.push(kit.cylinder(R_WIRE * 1.5, R_WIRE * 2.4, { seg: 8 }).at(e.at[0], e.at[1], Math.max(0, e.at[2] - R_WIRE * 1.2)));
    built.push({ id: `lead${k}`, material: 'cloth', tone, solid: kit.join(...tubes) });
  });
  const partOf = (id, material, tone, s) => ({ id, material, tone, solid: s.geometry, strokes: s.strokes, silhouette: s.silhouette });
  const out = built.map((b) => partOf(b.id, b.material, b.tone, b.solid));
  out.push(partOf('clips', 'brass', null, kit.join(...clips)));
  if (joints.length > 0) out.push(partOf('joints', 'brass', null, kit.join(...joints)));
  const at = top?.at ?? [centre[0], centre[1], Z_LAY];
  return {
    parts: out,
    anchors: { top: [at[0], at[1], at[2] + 0.08], mid: at },
    sockets: {},
    channels: {
      glow: (m, v) => { const ids = m.ids('lead'); m.glow(ids, Math.max(0, Math.min(1, v)) * 0.4); },
    },
    ranges: {},
    footprint: { w: 0.1, d: 0.1 },
    eye: [at[0], at[1], at[2] + 0.12],
    flows: [],
    leads,
    forced: routed.flatMap((r) => r.leads).filter((l) => l.forced).length,
  };
}

/** Which socket of a prop is the terminal `end` of a circuit part. */
export function terminalSocket(sockets, end) {
  const names = end === 'a' ? ['a', 'plus', 'in', 'base'] : ['b', 'minus', 'out', 'base'];
  for (const n of names) if (sockets?.[n]) return { at: sockets[n].at ?? sockets[n].pos ?? sockets[n], shared: n === 'base' };
  return null;
}
