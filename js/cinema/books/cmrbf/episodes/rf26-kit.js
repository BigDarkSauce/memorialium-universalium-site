/**
 * Station rf26 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf25's kits (read only: floor,
 * text, the slate on its easel, slabs, bars, canals, tubs, basins, stones, the props' bell, lantern, hourglass and balance). New
 * here, each built as the real thing is (sources in the films' credits):
 * - a town of workshops: stone walls cut as one gabled block, a wooden roof, a door; a mill with a water wheel, a clockmaker's
 *   shop with a clock face, a map room with a compass rose, a stone watchtower; a round stone lock basin at the centre with two
 *   wooden gates; stone canals from the lock to each door; boats of light running round the loops;
 * - a bell tower: a stone tower with a wooden belfry frame on top, four cast bells hung from its beam;
 * - twin cisterns cut open at the front (the water one tinted body from floor to level), pipes from a header above, spouts below,
 *   and a beam balance between them whose pans the spouts fill;
 * - a bucket chain: a stone gate with a lantern (the cue), five wooden tubs on stone steps, a stone fountain basin with its jet;
 * - a sluice: a stone channel cut open at the front, an iron gate plate rising in a wooden frame (a vertical lift gate), a stone
 *   weight resting on it, a rope over a brass pulley on the frame's head to a wooden winch drum;
 * - plates on posts joined by rods (a chain of stations), gears on a rack (whole teeth: a mark returns after a whole number of
 *   turns), chalk stripes on a stone floor, stepping stones along a path.
 * Every level, angle, count, lift and tilt is a computed value from the scene's own model.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, slate, SL, GOLD, WATER } from './rf25-kit.js';
import { canal, drops, tub, basin, stone } from './rf01-kit.js';
import { bell, lantern, hourglass, balance } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar, slate, SL, GOLD, WATER, canal, drops, tub, basin, stone, bell, lantern, hourglass, balance };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
/** A line of words held beside the objects, facing the camera. */
export const say = (id, s, pos, o = {}) => txt(id, s, pos, { h: o.small ? o.h : Math.max(0.17, o.h ?? 0.17), ink: o.ink ?? 'gold', ...(o.align ? { align: o.align } : {}), ...sh(o) });

// ================================================ the town ===========================================================================
/** A workshop: stone walls cut as one gabled block (front at z + d/2), a wooden roof over the gable, a wooden door. */
export function house(id, x, z, w, d, h, o = {}) {
  const m = sh(o); const ridge = o.ridge ?? 0.32; const ov = 0.06;
  const roof = [[-w / 2 - ov, h - 0.04], [0, h + ridge + 0.02], [w / 2 + ov, h - 0.04], [w / 2 + ov - 0.02, h - 0.1], [0, h + ridge - 0.06], [-w / 2 - ov + 0.02, h - 0.1]];
  return [
    { id: `${id}-walls`, kind: 'extrude', material: 'stone', channel: 1, tint: o.tint ?? '#a89c88', pos: [x, TOP, z], outline: [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + ridge], [-w / 2, h]], depth: d, bevel: 0.01, g: 90, ...m },
    { id: `${id}-roof`, kind: 'extrude', material: 'wood', channel: 1, tint: o.roof ?? '#6a3a26', pos: [x, TOP, z], outline: roof, depth: d + 0.1, bevel: 0.008, g: 40, ...m },
    slab(`${id}-door`, 'wood', [x + (o.doorX ?? 0), TOP + 0.17, z + d / 2 + 0.02], [0.16, 0.3, 0.03], { tint: '#3e2616', g: 12, ...m }),
  ];
}
export const TW = Object.freeze({ lock: [-1.6, 0.1], r: 0.42 });
export const SITES = Object.freeze({
  cortex: { x: -1.6, z: -1.35, w: 2.0, d: 0.5, h: 0.62, door: [-1.6, -1.05], name: 'cortex' },
  mill: { x: -3.3, z: -0.55, w: 0.85, d: 0.6, h: 0.6, door: [-3.3, -0.2], name: 'basal ganglia: the mill' },
  clock: { x: -3.15, z: 1.05, w: 0.95, d: 0.55, h: 0.6, door: [-3.15, 1.35], name: 'cerebellum: the clockmaker' },
  map: { x: -0.05, z: 1.05, w: 0.95, d: 0.55, h: 0.6, door: [-0.05, 1.35], name: 'hippocampus: the map room' },
  tower: { x: 0.1, z: -0.6, name: 'amygdala: the watchtower' },
});
/** The lock (the thalamus): a round stone basin with water and two wooden gates across it. */
export function lock(id, x, z, o = {}) {
  const m = sh(o); const r = o.r ?? TW.r;
  return [
    ...basin(`${id}-basin`, x, z, { r, H: 0.24, level: 0.8, ...m }),
    slab(`${id}-gateA`, 'wood', [x - r * 0.35, TOP + 0.17, z], [0.05, 0.16, r * 1.7], { tint: '#5a3a22', g: 14, ...m }),
    slab(`${id}-gateB`, 'wood', [x + r * 0.35, TOP + 0.17, z], [0.05, 0.16, r * 1.7], { tint: '#5a3a22', g: 14, ...m }),
  ];
}
/** The whole town: five workshops, the lock and the canals from it to each door. */
export function town(id, o = {}) {
  const m = sh(o); const [lx, lz] = TW.lock; const S = SITES;
  const wheelAng = o.t ? -0.6 * o.t : 0;
  return [
    ...lock(`${id}-lock`, lx, lz, m),
    ...house(`${id}-cx`, S.cortex.x, S.cortex.z, S.cortex.w, S.cortex.d, S.cortex.h, { tint: '#b4a68e', ...m }),
    ...house(`${id}-ml`, S.mill.x, S.mill.z, S.mill.w, S.mill.d, S.mill.h, m),
    { id: `${id}-ml-wheel`, kind: 'gear', material: 'iron', channel: 1, tint: '#6a5a48', pos: [S.mill.x + S.mill.w / 2 + 0.2, TOP + 0.31, S.mill.z + 0.15], radius: 0.28, teeth: 10, angle: wheelAng, thick: 0.08, g: 60, float: 'the wheel on its axle from the mill wall', ...m },
    ...house(`${id}-ck`, S.clock.x, S.clock.z, S.clock.w, S.clock.d, S.clock.h, m),
    { id: `${id}-ck-face`, kind: 'disc', material: 'brass', channel: 1, pos: [S.clock.x, TOP + S.clock.h + 0.1, S.clock.z + S.clock.d / 2 + 0.02], radius: 0.13, thick: 0.03, g: 20, ...m },
    ...house(`${id}-mp`, S.map.x, S.map.z, S.map.w, S.map.d, S.map.h, m),
    { id: `${id}-mp-rose`, kind: 'disc', material: 'gold', channel: 1, pos: [S.map.x, TOP + S.map.h + 0.1, S.map.z + S.map.d / 2 + 0.02], radius: 0.12, thick: 0.03, g: 20, ...m },
    { id: `${id}-tw`, kind: 'lathe', material: 'stone', channel: 1, tint: '#9a8f7c', pos: [S.tower.x, TOP, S.tower.z], profile: [[0, 0], [0.3, 0], [0.28, 0.06], [0.22, 1.05], [0.3, 1.1], [0.3, 1.22], [0, 1.22]], g: 90, ...m },
    ...['cortex', 'mill', 'clock', 'map'].map((k) => canal(`${id}-cn-${k}`, ((u) => [lx + (S[k].door[0] - lx) * u, lz + (S[k].door[1] - lz) * u])((TW.r + 0.12) / Math.hypot(S[k].door[0] - lx, S[k].door[1] - lz)), [S[k].door[0] + (lx - S[k].door[0]) * 0.08, S[k].door[1] + (lz - S[k].door[1]) * 0.08], { ...m, w: 0.16 })),
    canal(`${id}-cn-tw`, [lx + (S.tower.x - lx) * 0.22, lz + (S.tower.z - lz) * 0.22], [S.tower.x - 0.3, S.tower.z + 0.14], { ...m, w: 0.16 }),
  ];
}
/** A loop's waypoints on the floor (y just above the canal bed): out of cortex, through a workshop, into the lock, back. */
export function loopPath(via) {
  const [lx, lz] = TW.lock; const c = SITES.cortex.door; const v = SITES[via].door; const y = TOP + 0.1;
  return [[c[0], y, c[1]], [lerp(c[0], v[0], 0.5), y, lerp(c[1], v[1], 0.5) + 0.2], [v[0], y, v[1]], [lerp(v[0], lx, 0.5), y, lerp(v[1], lz, 0.5)], [lx, y, lz], [c[0] + 0.25, y, lerp(lz, c[1], 0.5)], [c[0], y, c[1]]];
}
/** Boats of light (gold beads) running round a loop at time t. */
export const boats = (id, via, t, o = {}) => ({ ...drops(id, loopPath(via), t, { n: o.n ?? 5, speed: o.speed ?? 0.09, r: 0.05, float: 'boats of light riding the canal', ...sh(o) }), material: 'gold', channel: 3 });

// ================================================ the neuron count: beads in trays =====================================================
/** A wooden tray on a bench with n gold beads in rows of `cols`: one bead a billion neurons. Returns pieces and the tray's top. */
export function tray(id, x, z, n, cols, o = {}) {
  const m = sh(o); const s = o.s ?? 0.16; const rows = Math.ceil(n / cols); const w = cols * s + 0.16; const d = Math.max(1, rows) * s + 0.16; const y = o.y ?? TOP + 0.62;
  const pts = range(n).map((i) => [x - (cols * s) / 2 + s * ((i % cols) + 0.5), y + 0.05 + 0.055, z - (rows * s) / 2 + s * (Math.floor(i / cols) + 0.5)]);
  return [
    slab(`${id}-tray`, 'wood', [x, y, z], [w, 0.05, d], { tint: '#7a5232', g: 50, ...m }),
    slab(`${id}-rim`, 'wood', [x, y + 0.05, z - d / 2 + 0.02], [w, 0.06, 0.03], { tint: '#6a4428', g: 10, ...m }),
    { id: `${id}-beads`, kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.055, g: Math.max(40, 8 * n), ...m },
  ];
}
/** A long wooden bench: a top on four legs, top surface at TOP + 0.6 (trays rest on it). */
export function bench(id, x0, x1, z, o = {}) {
  const m = sh(o); const y = TOP + 0.57; const d = o.d ?? 1.7;
  return [
    slab(`${id}-top`, 'wood', [(x0 + x1) / 2, y, z], [x1 - x0, 0.06, d], { tint: '#4e3422', g: 70, ...m }),
    ...[x0 + 0.12, x1 - 0.12].flatMap((x, i) => [-1, 1].map((k) => bar(`${id}-leg${i}${k < 0 ? 'b' : 'f'}`, [x, TOP, z + k * (d / 2 - 0.12)], [x, y - 0.03, z + k * (d / 2 - 0.12)], 'wood', 0.05, { tint: '#3a2616', ...m }))),
  ];
}

// ================================================ the bell tower =====================================================================
export const BT = Object.freeze({ x: -1.6, z: -0.3, w: 3.5, h: 1.45, d: 0.7, beam: TOP + 2.75, bx: [-1.3, -0.43, 0.43, 1.3] });
/** A stone tower with a wooden belfry on top and four bells; ring: index of the bell swinging (or -1), t its time. */
export function bellTower(id, ring, t, o = {}) {
  const m = sh(o); const { x, z, w, h, d, beam, bx } = BT; const topY = TOP + h;
  return [
    slab(`${id}-tower`, 'stone', [x, TOP + h / 2, z], [w, h, d], { tint: '#8d8272', g: 120, ...m }),
    slab(`${id}-cornice`, 'stone', [x, topY + 0.04, z], [w + 0.12, 0.08, d + 0.12], { tint: '#a09482', g: 40, ...m }),
    ...[-1, 1].map((k) => bar(`${id}-post${k < 0 ? 'L' : 'R'}`, [x + k * (w / 2 - 0.12), topY + 0.08, z], [x + k * (w / 2 - 0.12), beam - 0.05, z], 'wood', 0.08, { tint: '#5a3a22', g: 30, ...m })),
    slab(`${id}-beam`, 'wood', [x, beam, z], [w - 0.1, 0.1, 0.16], { tint: '#5a3a22', g: 50, ...m }),
    ...bx.flatMap((dx, k) => bell(`${id}-b${k}`, { top: [x + dx, beam - 0.06, z], height: 0.42, swing: k === ring ? 0.16 * Math.sin(3.2 * t) : 0, frame: false, floorY: TOP, ...(k === ring ? { material: 'gold' } : { tint: '#6e5436' }), ...m }).pieces),
  ];
}

// ================================================ twin cisterns and a balance ===========================================================
export const CS = Object.freeze({ fear: -3.65, relief: 0.45, z: -0.45, w: 1.0, dd: 0.7, H: 1.1, header: TOP + 1.75 });
/** A cistern cut open at the front: base, back and side walls of stone; the water one tinted body from the floor to `level` (0..1). */
export function cistern2(id, x, level, o = {}) {
  const m = sh(o); const { z, w, dd, H } = CS; const y0 = TOP + 0.08; const lv = Math.max(0.02, clamp01(level)) * (H - 0.12);
  return [
    slab(`${id}-base`, 'stone', [x, TOP + 0.04, z], [w + 0.12, 0.08, dd + 0.06], { tint: '#7d7468', g: 40, ...m }),
    slab(`${id}-back`, 'stone', [x, TOP + 0.08 + H / 2, z - dd / 2 - 0.0], [w + 0.12, H, 0.06], { tint: '#8d8476', g: 60, ...m }),
    ...[-1, 1].map((k) => slab(`${id}-side${k < 0 ? 'L' : 'R'}`, 'stone', [x + k * (w / 2 + 0.03), TOP + 0.08 + H / 2, z + 0.03], [0.06, H, dd - 0.06], { tint: '#8d8476', g: 40, ...m })),
    { id: `${id}-water`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [0, 0, z + 0.02], outline: [[x - w / 2 + 0.01, y0], [x + w / 2 - 0.01, y0], [x + w / 2 - 0.01, y0 + lv], [x - w / 2 + 0.01, y0 + lv]], depth: dd - 0.14, bevel: 0.004, g: 120, float: 'the store of water standing in the cistern, cut open at the front', ...m },
  ];
}
export const cisternTop = (level) => TOP + 0.08 + Math.max(0.02, clamp01(level)) * (CS.H - 0.12);
/** The header pipe over both cisterns and the feed drops: arousal into both, the shock into fear only. */
export function feeds(id, sFear, sRelief, shock, t, o = {}) {
  const m = sh(o); const { fear, relief, header } = CS; const y = header; const zc = CS.z;
  const fall = (k, x, n) => (n > 0 ? [drops(`${id}-d${k}`, [[x, y - 0.06, zc], [x, TOP + 0.5, zc]], t, { n, speed: 0.55, r: 0.035, float: 'water falling from the pipe into the cistern', ...m })] : []);
  return [
    bar(`${id}-pipe`, [fear - 0.2, y, zc], [relief + 0.2, y, zc], 'brass', 0.05, { g: 40, float: 'a header pipe on brackets over both cisterns', ...m }),
    ...[fear - 0.2, relief + 0.2].map((x, k) => bar(`${id}-hang${k}`, [x, y, zc], [x, TOP + 0.08 + CS.H, CS.z - CS.dd / 2], 'iron', 0.02, { tint: '#4a4d52', ...m })),
    ...(shock ? [bar(`${id}-shock`, [fear + 0.1, y + 0.45, zc], [fear + 0.1, y, zc], 'iron', 0.06, { tint: '#8a3a2a', g: 20, float: 'the shock pipe dropping into the header', ...m })] : []),
    ...fall(0, fear - 0.12, Math.round(2 * sFear)), ...fall(1, relief, Math.round(2 * sRelief)),
  ];
}

// ================================================ the bucket chain ===================================================================
export const BK = Object.freeze({ gate: -4.35, x: [-3.45, -2.6, -1.75, -0.9, -0.05], fount: 0.95, z: 0.1, step: 0.08 });
/** The stone gate with its lantern: the cue. lit 0..1. */
export function cueGate(id, lit, o = {}) {
  const m = sh(o); const x = BK.gate; const z = BK.z;
  const L = lantern(`${id}-lamp`, { foot: [x, TOP + 1.04, z], height: 0.42, level: lit, ...m });
  return [
    ...[-1, 1].map((k) => slab(`${id}-post${k < 0 ? 'L' : 'R'}`, 'stone', [x + k * 0.3, TOP + 0.5, z], [0.14, 1.0, 0.18], { tint: '#968b7a', g: 40, ...m })),
    slab(`${id}-lintel`, 'stone', [x, TOP + 1.0, z], [0.78, 0.1, 0.22], { tint: '#a69a86', g: 30, ...m }),
    ...L.pieces,
    ...(lit > 0.05 ? [{ id: `${id}-glow`, kind: 'cloud', material: 'light', body: false, g: Math.round(60 + 120 * lit), k: 0.9, points: (j) => { const a = 6.283 * hash(j, 3); const r = 0.12 + 0.18 * hash(j, 4); return [x + r * Math.cos(a), TOP + 1.3 + r * Math.sin(a) * 0.8, z + 0.1]; } }] : []),
  ];
}
/** Bucket i (0..4) on its step with water at level v (0..1 of V). */
export function bucket(id, i, v, o = {}) {
  const x = BK.x[i]; const z = BK.z; const h = BK.step * (i + 1); const m = sh(o);
  return [
    slab(`${id}-step`, 'stone', [x, TOP + h / 2, z], [0.62, h, 0.62], { tint: '#8a8070', g: 30, ...m }),
    ...tub(`${id}-tub`, x, z, { r: 0.27, H: 0.42, level: clamp01(v), ...m }).map((p) => (p.pos ? { ...p, pos: [p.pos[0], p.pos[1] + h, p.pos[2]] } : p)),
  ];
}
export const bucketTop = (i) => TOP + BK.step * (i + 1) + 0.42;
/** A splash over a vessel at x for an error d (grains: water flung up, more for a larger error). */
export function splash(id, x, y, d, o = {}) {
  const a = Math.abs(d); if (a < 0.01) return [];
  return [{ id, kind: 'cloud', material: 'water', body: false, g: Math.round(30 + 260 * Math.min(1, a)), k: 0.9, points: (j) => { const ang = 6.283 * hash(j, 7); const r = 0.05 + 0.22 * hash(j, 8); return [x + r * Math.cos(ang), y + 0.05 + 0.5 * a * hash(j, 9) * (1 - r), BK.z + r * Math.sin(ang) * 0.6]; }, ...sh(o) }];
}
/** The fountain: a stone basin with a jet of water when the reward flows (on 0..1). */
export function fountain(id, on, t, o = {}) {
  const m = sh(o); const x = BK.fount; const z = BK.z;
  return [
    ...basin(`${id}-basin`, x, z, { r: 0.42, H: 0.3, level: on > 0.05 ? 0.8 : 0.25, ...m }),
    { id: `${id}-col`, kind: 'lathe', material: 'stone', channel: 1, tint: '#9a8f7c', pos: [x, TOP + 0.08, z], profile: [[0, 0], [0.08, 0], [0.06, 0.55], [0.11, 0.6], [0, 0.62]], g: 30, ...m },
    ...(on > 0.05 ? [drops(`${id}-jet`, [[x, TOP + 0.66, z], [x, TOP + 0.66 + 0.45 * on, z], [x + 0.25, TOP + 0.5, z + 0.05], [x + 0.32, TOP + 0.26, z + 0.05]], t, { n: Math.round(5 + 7 * on), speed: 0.7, r: 0.035, float: 'water thrown up by the fountain', ...m })] : []),
  ];
}

// ================================================ the sluice =========================================================================
export const SLX = Object.freeze({ x0: -4.2, x1: 0.8, gx: -1.7, z: 0, w: 0.7, head: TOP + 1.85, travel: 0.55, wy: 0.42, yaw: (-38 * Math.PI) / 180 });
/**
 * A sluice: a stone channel cut open at the front; upstream water (the cortex's drive E, 0 or 1 or between); an iron gate plate
 * lifted by `lift` (0..1 of its travel) in a wooden frame; a stone weight resting on it (down: 1) or hauled up by the rope over
 * a pulley to the winch (the striatum's pull, up 0..1); downstream water running at `flow` (0..1).
 */
/** The sluice turned about its gate by SLX.yaw, so the gate's downstream face looks toward the viewer (rigid: positions and points turned, bodies given the same yaw). */
export function sluice(id, E, lift, up, flow, t, o = {}) { return yawAbout(sluice0(id, E, lift, up, flow, t, o), [SLX.gx, SLX.z], SLX.yaw); }
/** Turn pieces rigidly about the vertical line through c = [x, z] by angle a (bodies with no turn of their own, or a turn about y only). */
export function yawAbout(pieces, c, a) {
  const R = (p) => { const dx = p[0] - c[0]; const dz = p[2] - c[1]; return [c[0] + dx * Math.cos(a) + dz * Math.sin(a), p[1], c[1] - dx * Math.sin(a) + dz * Math.cos(a)]; };
  return pieces.map((p) => {
    const q = { ...p };
    if (q.pos) { q.pos = R(q.pos); q.rot = [0, (p.rot?.[1] ?? 0) + a, 0]; }
    if (q.a) q.a = R(q.a); if (q.b) q.b = R(q.b);
    if (q.paths) q.paths = q.paths.map((path) => path.map(R));
    if (Array.isArray(q.points)) q.points = q.points.map(R);
    if (q.kind === 'cloud' && typeof p.points === 'function') q.points = (j, n) => R(p.points(j, n));
    return q;
  });
}
function sluice0(id, E, lift, up, flow, t, o = {}) {
  const m = sh(o); const { x0, x1, gx, z, w, head, travel, wy } = SLX; const L = x1 - x0; const gh = 0.62; const gBot = TOP + 0.08 + lift * travel; const gTop = gBot + gh;
  const wBot = gTop + 0.01 + up * 0.48; const sc = o.weight ?? 1; const ws = [0.42 * sc, 0.3 * sc, 0.42 * sc]; const lvUp = 0.03 + 0.2 * clamp01(E); const lvDn = 0.02 + 0.3 * clamp01(flow);
  const drum = [gx - 1.05, head - 0.62, z];
  return [
    slab(`${id}-bed`, 'stone', [(x0 + x1) / 2, TOP + 0.04, z], [L, 0.08, w + 0.14], { tint: '#7d7468', g: 60, ...m }),
    slab(`${id}-back`, 'stone', [(x0 + x1) / 2, TOP + 0.08 + 0.16, z - w / 2 - 0.03], [L, 0.32, 0.06], { tint: '#8d8476', g: 80, ...m }),
    { id: `${id}-up`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [gx, 0, z], outline: [[x0 + 0.05 - gx, TOP + 0.08], [-0.06, TOP + 0.08], [-0.06, TOP + 0.08 + lvUp], [x0 + 0.05 - gx, TOP + 0.08 + lvUp]], depth: w - 0.06, bevel: 0.004, g: 120, float: 'water standing behind the gate, cut open at the front', ...m },
    ...[{ id: `${id}-down`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [gx, 0, z], outline: [[0.06, TOP + 0.08], [x1 - 0.05 - gx, TOP + 0.08], [x1 - 0.05 - gx, TOP + 0.08 + lvDn * 0.6], [0.06, TOP + 0.08 + lvDn]], depth: w - 0.06, bevel: 0.004, g: 80, float: 'water running on past the gate', ...m }],
    ...(flow > 0.02 ? [drops(`${id}-run`, [[gx + 0.1, TOP + 0.1 + lvDn, z + 0.1], [x1 - 0.1, TOP + 0.1 + lvDn * 0.6, z + 0.1]], t, { n: Math.round(3 + 6 * flow), speed: 0.5, r: 0.04, float: 'ripples carried downstream', ...m })] : []),
    ...[-1, 1].map((k) => slab(`${id}-post${k < 0 ? 'B' : 'F'}`, 'wood', [gx, (TOP + 0.08 + head) / 2, z + k * (w / 2 + 0.07)], [0.12, head - TOP - 0.08, 0.1], { tint: '#5a3a22', g: 40, ...m })),
    slab(`${id}-head`, 'wood', [gx, head + 0.06, z], [0.2, 0.12, w + 0.34], { tint: '#5a3a22', g: 30, ...m }),
    slab(`${id}-gate`, 'iron', [gx, gBot + gh / 2, z], [0.08, gh, w - 0.02], { tint: '#7a8088', g: 60, float: 'the gate plate held in the grooves of its frame', ...m }),
    slab(`${id}-weight`, 'stone', [gx, wBot + ws[1] / 2, z], ws, { tint: '#6b6358', g: 50, float: up > 0.02 ? 'the weight hanging from the rope' : 'the weight resting on the gate', ...m }),
    { id: `${id}-pulley`, kind: 'ring', material: 'brass', channel: 1, pos: [gx - 0.18, head + 0.2, z], radius: 0.13, thick: 0.035, g: 20, float: 'the pulley on its axle above the frame', ...m },
    bar(`${id}-axle`, [gx - 0.18, head + 0.2, z - 0.1], [gx - 0.18, head + 0.12, z - 0.1], 'iron', 0.02, { tint: '#4a4d52', ...m }),
    { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: 1, tint: '#d8c49a', straight: true, paths: [[[gx, wBot + ws[1], z], [gx - 0.05, head + 0.3, z], [gx - 0.31, head + 0.2, z], [drum[0], drum[1] + 0.14, z]]], thick: 0.014, g: 30, float: 'the rope over the pulley', ...m },
    bar(`${id}-drum`, [drum[0], drum[1], z - 0.25], [drum[0], drum[1], z + 0.25], 'wood', 0.26, { tint: '#7a5232', g: 40, float: 'the winch drum on its trestle', ...m }),
    ...[-1, 1].map((k) => bar(`${id}-tr${k < 0 ? 'B' : 'F'}`, [drum[0], TOP + 0.08, z + k * 0.3], [drum[0], drum[1], z + k * 0.3], 'wood', 0.05, { tint: '#4a3018', ...m })),
  ];
}

// ================================================ plates on posts: a chain of stations ===================================================
/** A stone plate on a wooden post with a word on its face (letters 0.12 in front of the face). */
export function node(id, x, y, z, word, o = {}) {
  const m = sh(o); const h = o.h ?? 0.17; const w = 0.6 * h * [...word].length + 0.4 * h + 0.24; const H = h + 0.2;
  return [
    slab(`${id}-plate`, 'stone', [x, y, z], [w, H, 0.06], { tint: o.tint ?? '#3a3632', g: 30, ...m }),
    bar(`${id}-post`, [x, TOP, z - 0.06], [x, y - H / 2 - 0.05, z - 0.06], 'wood', 0.045, { tint: '#4a3018', ...m }),
    txt(`${id}-w`, word, [x, y, z + 0.03 + 0.05 + 0.03], { h, ink: o.ink ?? 'chalk', ...m }),
  ];
}
export const nodeW = (word, h = 0.17) => 0.6 * h * [...word].length + 0.4 * h + 0.24;

// ================================================ gears on a rack ======================================================================
export const GR = Object.freeze({ mod: 0.0125, x: [-3.4, -1.75, 0.0], y: TOP + 0.95, z: 0 });
export const gearR = (n) => GR.mod * n;
/** A gear of n teeth turned by a rack that has moved d teeth (cm), its mark at the top when d is a multiple of n. */
export function gearOn(id, x, n, d, o = {}) {
  const m = sh(o); const r = (o.mod ?? GR.mod) * n; const ang = (2 * Math.PI * d) / n; const y = TOP + 0.2 + r + 0.05; const lit = Math.abs(((d % n) + n) % n) < 1e-9;
  const mk = [x + (r - 0.07) * Math.sin(-ang), y + (r - 0.07) * Math.cos(-ang), GR.z + 0.12];
  return [
    { id: `${id}-gear`, kind: 'gear', material: 'iron', channel: 1, tint: '#5a5e64', pos: [x, y, GR.z], radius: r, teeth: n, angle: -ang, thick: 0.14, g: 120, ...m },
    { id: `${id}-hub`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, y, GR.z - 0.2], rot: [Math.PI / 2, 0, 0], profile: [[0, 0], [0.07, 0], [0.07, 0.4], [0, 0.4]], g: 14, ...m },
    slab(`${id}-stand`, 'wood', [x, (TOP + y) / 2, GR.z - 0.22], [0.12, y - TOP, 0.08], { tint: '#4a3018', g: 30, ...m }),
    { id: `${id}-mark`, kind: 'spheres', material: lit ? 'gold' : 'brass', channel: 3, points: [mk], radius: 0.045, g: 16, float: 'a chalked mark painted on the gear face', ...m },
  ];
}
/** The rack under the gears: a brass bar with teeth, sliding left by d teeth (shown modulo its tooth pitch). */
export function rack(id, x0, x1, d, o = {}) {
  const m = sh(o); const p = 2 * Math.PI * (o.mod ?? GR.mod); const off = ((d * p) % p + p) % p; const y = TOP + 0.12; const n = Math.floor((x1 - x0) / p);
  return [
    slab(`${id}-bar`, 'brass', [(x0 + x1) / 2, TOP + 0.06, GR.z], [x1 - x0, 0.08, 0.12], { g: 60, ...m }),
    { id: `${id}-teeth`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(n).map((k) => { const x = x0 + 0.02 + k * p + (p - off) % p; return [[x, y - 0.02, GR.z], [x, y + 0.03, GR.z]]; }).filter((q) => q[0][0] < x1 - 0.02), thick: 0.02, g: 60, ...m },
  ];
}

// ================================================ chalk stripes on a floor =============================================================
/** Three families of chalk stripes (spacing s units) at the given angles across a square floor patch centred at c, half-size R. */
export function stripes(id, c, s, angles, R, o = {}) {
  const m = sh(o); const y = TOP + (o.y ?? 0.1);
  const paths = angles.flatMap((deg) => {
    const a = (deg * Math.PI) / 180; const n = [Math.cos(a), Math.sin(a)]; const dir = [-n[1], n[0]]; const K = Math.ceil((R * 3) / s);
    return range(2 * K + 1).map((i) => i - K).map((k) => {
      // the line n·p = k s, clipped to the square |px|, |pz| <= R
      const p0 = [n[0] * k * s, n[1] * k * s]; let t0 = -1e9; let t1 = 1e9; const bx = o.box ?? [-R, -R, R, R];
      for (const [dc, pc, lo, hi] of [[dir[0], p0[0], bx[0], bx[2]], [dir[1], p0[1], bx[1], bx[3]]]) { if (Math.abs(dc) < 1e-9) { if (pc < lo || pc > hi) { t0 = 1; t1 = 0; } continue; } const ta = (lo - pc) / dc; const tb = (hi - pc) / dc; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
      return t1 - t0 > 0.05 ? [[c[0] + p0[0] + dir[0] * t0, y, c[1] + p0[1] + dir[1] * t0], [c[0] + p0[0] + dir[0] * t1, y, c[1] + p0[1] + dir[1] * t1]] : null;
    }).filter(Boolean);
  });
  return { id, kind: 'tubes', material: 'chalk', channel: o.channel ?? 1, straight: true, paths, thick: o.thick ?? 0.012, g: Math.min(900, 14 * paths.length), float: 'chalk lines drawn on the stone floor', ...m };
}
