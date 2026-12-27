/**
 * Station gf09 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs).
 *   the game board: a dark board in a wooden frame on two legs, upright like a wall game; blank stone counters (discs facing
 *     the viewer) on its face, chalk or brass rods for lines, thread hoops for circles.
 *   the chest: a wooden chest with iron bands on a stone shelf, iron padlocks hanging on staples across its front, an iron key.
 *   the globe: a glass ball on a brass axis tilted 23.5°, held by a brass half meridian ring on a turned brass foot; great
 *     circles in chalk on its skin, a triangle's sides in brass.
 *   the glass disk: a glass lens in a brass rim on a turned brass stand; its lines are chalk arcs that meet the rim at right
 *     angles, a triangle's sides in brass; a brass ruler laid along a radius.
 *   the bridges: stone islands with arch bridges of wedge stones (voussoirs and a keystone) on piers, spandrel walls and a road.
 *   the gear trains: brass gears on iron axles in a wooden frame; a brass triangle plate turned by a gear.
 * Words stand beside the things on easels or plates, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, padlock, lamp, textWidth, lerp } from './gf08-kit.js';
import * as geo from '../../../../core/geb/geometry.js';
import { diskLine } from '../../../../core/gebf/models.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, padlock, lamp, textWidth, lerp };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const SLATE = [3.3, -0.3, -0.2];

/**
 * A stone plaque standing on the floor at [x, z] with lines of words: each line's pos is the centre of its row on the plaque,
 * 0.07 past the face (size z / 2), so the letters sit on the face, not sunk in it or floating far in front.
 */
export function plaque(id, x, words, o = {}) {
  const h = o.h ?? 0.15; const w = Math.max(...words.map((s) => textWidth(s, h))) + 0.4 * h + 0.24; const gap = h * 1.5; const H = words.length * gap + 0.18;
  const z = o.z ?? 0.6; const D = 0.06; const y = o.y ?? GROUND + H / 2;
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, y, z], size: [w, H, D], g: 30, ...sh(o), ...(o.float ? { float: o.float } : {}) },
    ...words.map((s, i) => txt(`${id}-w${i}`, s, [x, y + ((words.length - 1) / 2 - i) * gap, z + D / 2 + 0.07], { h, ink: (o.inks ?? [])[i] ?? o.ink ?? 'chalk', ...sh(o), ...(o.froms?.[i] !== undefined ? { from: o.froms[i] } : {}) })),
  ];
}

// ---- the game board ----------------------------------------------------------------------------------------------------------
/** An upright board centred at [x, y, z], w by H, on two legs; at(u, v) is a point on its face (u, v in board units from the centre). */
export function boardFrame(pos, w, H) {
  const [x, y, z] = pos; return { x, y, z, w, H, face: z + 0.06, at: (u, v, dz = 0) => [x + u, y + v, z + 0.08 + dz] };
}
export function board(id, B, o = {}) {
  const { x, y, z, w, H } = B; const s = sh(o);
  return [
    { id: `${id}-face`, kind: 'slab', material: 'stone', channel: 1, tint: '#262a2f', pos: [x, y, z], size: [w, H, 0.05], g: 110, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-edge${k < 0 ? 'B' : 'T'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y + k * (H / 2 + 0.03), z], size: [w + 0.12, 0.06, 0.09], g: 18, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-edge${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + k * (w / 2 + 0.03), y, z], size: [0.06, H, 0.09], g: 18, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.36, y - H / 2, z - 0.05], b: [x + k * w * 0.44, GROUND, z - 0.3], thick: 0.04, g: 16, ...s })),
  ];
}
/** Blank stone counters (one disc each, facing the viewer) at board points. */
export const counters = (id, B, pts, o = {}) => pts.map(([u, v], k) => ({ id: `${id}${k}-disc`, kind: 'disc', material: 'stone', channel: 2, tint: o.tint ?? '#d8d0c2', pos: B.at(u, v, 0.07), radius: o.r ?? 0.13, thick: 0.06, g: o.g ?? 60, float: 'a counter on the face of an upright board', ...sh(o) }));
/** A rod on the board's face from board point a to b (a straight line of the game). */
export const rod = (id, B, a, b, o = {}) => ({ id, kind: 'bar', material: o.material ?? 'chalk', channel: o.channel ?? 2, tint: o.tint, a: B.at(...a, 0), b: B.at(...b, 0), thick: o.thick ?? 0.022, g: o.g ?? 80, float: 'a line drawn on the face of an upright board', ...sh(o) });
/** A thread hoop on the board's face: a circle of the game about board point c. */
export const hoop = (id, B, c, r, o = {}) => ({ id, kind: 'ring', material: o.material ?? 'thread', channel: o.channel ?? 2, tint: o.tint ?? '#d8cfb8', pos: B.at(...c, 0), radius: r, thick: o.thick ?? 0.014, g: o.g ?? 90, float: 'a circle drawn on the face of an upright board', ...sh(o) });
/** A polyline in board coordinates as one tube. */
export const path = (id, B, pts, o = {}) => ({ id, kind: 'tubes', material: o.material ?? 'chalk', channel: o.channel ?? 2, tint: o.tint, paths: [pts.map(([u, v]) => B.at(u, v, 0))], ...(o.straight ? { straight: true } : {}), thick: o.thick ?? 0.02, g: o.g ?? 80, float: 'a line drawn on the face of an upright board', ...sh(o) });

// ---- small furniture: the game repainted ---------------------------------------------------------------------------------------
/** A tiny wooden table with its top centre at p (a board point turned to world), scale s. */
export function tinyTable(id, p, s = 1, o = {}) {
  const [x, y, z] = p; const S = { ...sh(o), float: 'a piece of the repainted game hung on the board' };
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 2, tint: '#a0703f', pos: [x, y + 0.05 * s, z], size: [0.34 * s, 0.04 * s, 0.12 * s], g: 16, ...S },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 2, a: [x + k * 0.13 * s, y + 0.03 * s, z], b: [x + k * 0.13 * s, y - 0.14 * s, z], thick: 0.018 * s, g: 6, ...S })),
  ];
}
/** A tiny wooden chair: seat, back and legs. */
export function tinyChair(id, p, s = 1, o = {}) {
  const [x, y, z] = p; const S = { ...sh(o), float: 'a piece of the repainted game hung on the board' };
  return [
    { id: `${id}-seat`, kind: 'slab', material: 'wood', channel: 2, tint: '#8a5a34', pos: [x, y - 0.02 * s, z], size: [0.2 * s, 0.035 * s, 0.12 * s], g: 12, ...S },
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 2, tint: '#8a5a34', pos: [x - 0.085 * s, y + 0.09 * s, z], size: [0.03 * s, 0.2 * s, 0.12 * s], g: 10, ...S },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 2, a: [x + k * 0.08 * s, y - 0.04 * s, z], b: [x + k * 0.08 * s, y - 0.16 * s, z], thick: 0.016 * s, g: 6, ...S })),
  ];
}
/** A tiny glass beer mug: a hollow turned body (outer wall up, inner wall down) and a handle hoop. */
export function tinyMug(id, p, s = 1, o = {}) {
  const [x, y, z] = p; const S = { ...sh(o), float: 'a piece of the repainted game hung on the board' };
  const prof = [[0, 0], [0.07, 0], [0.075, 0.02], [0.075, 0.2], [0.06, 0.2], [0.06, 0.03], [0, 0.03]].map(([r, h]) => [r * s, h * s]);
  return [
    { id: `${id}-body`, kind: 'lathe', material: 'glass', channel: 2, tint: '#e8c870', pos: [x, y - 0.1 * s, z], profile: prof, g: 16, ...S },
    { id: `${id}-handle`, kind: 'ring', material: 'glass', channel: 2, tint: '#e8c870', pos: [x + 0.1 * s, y, z], radius: 0.045 * s, thick: 0.012 * s, g: 6, ...S },
  ];
}

// ---- the chest and its locks -------------------------------------------------------------------------------------------------
export const CHEST = Object.freeze({ w: 2.6, h: 0.9, d: 0.8, shelf: 0.42 });
/** A wooden chest with iron bands standing on a stone shelf, its front at z + d/2; returns pieces and the front's staple points. */
export function chest(id, x, z = 0, o = {}) {
  const { w, h, d, shelf } = CHEST; const s = sh(o); const y0 = GROUND + shelf; const front = z + d / 2;
  return {
    staples: range(3).map((k) => [x + (k - 1) * 0.8, y0 + h - 0.12, front + 0.04]), top: y0 + h + 0.18, front,
    pieces: [
      { id: `${id}shelf-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, GROUND + shelf - 0.05, z], size: [w + 0.5, 0.1, d + 0.3], g: 60, ...s },
      ...[-1, 1].map((k) => ({ id: `${id}shelf-leg${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x + k * (w / 2), GROUND + (shelf - 0.1) / 2, z], size: [0.25, shelf - 0.1, d], g: 24, ...s })),
      { id: `${id}box-body`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4428', pos: [x, y0 + h / 2, z], size: [w, h, d], g: 120, k: 0.5, ...s },
      { id: `${id}box-lid`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a4f2e', pos: [x, y0 + h + 0.09, z], size: [w + 0.06, 0.18, d + 0.06], g: 50, ...s },
      ...[-1, 1].map((k) => ({ id: `${id}box-band${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'iron', channel: 1, pos: [x + k * (w / 2 - 0.15), y0 + h / 2, front + 0.015], size: [0.08, h, 0.03], g: 20, ...s })),
    ],
  };
}
/** An iron padlock hanging from a staple point p; open (0..1) lifts its shackle. */
export function hangLock(id, p, open = 0, o = {}) {
  const [x, y, z] = p; const S = sh(o); const lift = 0.1 * clamp01(open); const by = y - 0.24;
  const arc = range(9).map((k) => { const a = Math.PI * (k / 8); return [x + 0.09 * Math.cos(a), by + 0.1 + lift + 0.09 * Math.sin(a), z + 0.05]; });
  return [
    { id: `${id}-staple`, kind: 'ring', material: 'iron', channel: 1, pos: [x, y, z - 0.02], radius: 0.04, thick: 0.012, g: 6, ...S },
    { id: `${id}-shackle`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x - 0.09, by + 0.06, z + 0.05], ...arc.slice().reverse(), [x + 0.09, by + 0.06 + lift, z + 0.05]]], thick: 0.02, g: 20, ...S },
    { id: `${id}-body`, kind: 'extrude', material: 'iron', channel: 1, pos: [x, by, z + 0.02], outline: [[-0.13, -0.14], [0.13, -0.14], [0.15, -0.1], [0.15, 0.06], [0.13, 0.09], [-0.13, 0.09], [-0.15, 0.06], [-0.15, -0.1]], depth: 0.07, bevel: 0.01, g: 30, ...S },
  ];
}
/** An iron key in the x-y plane, bow at pos, pointing left (into a lock) with `bits` teeth on its blade. */
export function ironKey(id, pos, o = {}) {
  const [x, y, z] = pos; const bits = o.bits ?? 2; const S = { ...sh(o), float: o.float ?? 'a key held up to a lock' };
  return [
    { id: `${id}-bow`, kind: 'ring', material: 'iron', channel: 1, pos: [x, y, z], radius: 0.08, thick: 0.022, g: 16, ...S },
    { id: `${id}-shank`, kind: 'bar', material: 'iron', channel: 1, a: [x - 0.09, y, z], b: [x - 0.42, y, z], thick: 0.02, g: 12, ...S },
    ...range(bits).map((k) => ({ id: `${id}-bit${k}`, kind: 'slab', material: 'iron', channel: 1, pos: [x - 0.38 + 0.07 * k, y - 0.045, z], size: [0.04, 0.06, 0.02], g: 4, ...S })),
  ];
}

// ---- the globe -------------------------------------------------------------------------------------------------------------------
export const TILT = 23.5;
/** The globe's frame: centre c, radius R, seen from (lat0, lon0) with the axis tilted TILT degrees; w(lat, lon, lift) -> world. */
export function globeFrame(c, R, lat0 = 20, lon0 = 60) {
  const V = geo.view(lat0, lon0); const t = (TILT * Math.PI) / 180;
  const rot = ([a, b, d]) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t), d];
  const w = (lat, lon, lift = 1) => { const v = rot(V(geo.point(lat, lon))); return [c[0] + R * lift * v[0], c[1] + R * lift * v[1], c[2] + R * lift * v[2]]; };
  const facing = (lat, lon) => rot(V(geo.point(lat, lon)))[2];
  return { c, R, w, facing, pole: rot(V([0, 0, 1])) };
}
/** The globe on its stand: glass ball, brass axis and half meridian ring, turned brass foot on the floor. */
export function globe(id, G, o = {}) {
  const { c, R, pole } = G; const s = sh(o);
  const ax = (k) => [c[0] + pole[0] * R * k, c[1] + pole[1] * R * k, c[2] + pole[2] * R * k];
  const ul = Math.hypot(pole[0], pole[1]); const u = [pole[0] / ul, pole[1] / ul]; const n = [-u[1], u[0]]; const r = R * 1.14;
  const meridian = range(17).map((i) => { const a = (Math.PI * i) / 16 - Math.PI / 2; return [c[0] + r * (Math.sin(a) * u[0] + Math.cos(a) * n[0]), c[1] + r * (Math.sin(a) * u[1] + Math.cos(a) * n[1]), c[2] - 0.02]; });
  const low = meridian[0];
  return [
    { id: `${id}-ball`, kind: 'spheres', material: 'glass', channel: 2, tint: '#9fc4dc', k: 0.9, points: [c], radius: R, g: 400, float: 'a globe turning on pins held by its meridian ring', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-axis${k < 0 ? 'S' : 'N'}`, kind: 'bar', material: 'brass', channel: 1, a: ax(1.04 * k), b: ax(1.16 * k), thick: 0.03, g: 16, float: 'a pin of the globe\'s axis held by its meridian ring', ...s })),
    { id: `${id}-meridian`, kind: 'tubes', material: 'brass', channel: 1, paths: [meridian], thick: 0.035, g: 80, ...s },
    { id: `${id}-stem`, kind: 'bar', material: 'brass', channel: 1, a: low, b: [low[0], GROUND + 0.18, c[2] - 0.02], thick: 0.04, g: 30, ...s },
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [low[0], GROUND, c[2] - 0.02], profile: [[0, 0], [0.42, 0], [0.42, 0.05], [0.25, 0.1], [0.08, 0.16], [0.06, 0.2], [0, 0.2]], g: 50, ...s },
  ];
}
/** A great-circle arc between two [lat, lon] points on the globe (front-facing parts only when frontOnly). */
export const globeArc = (G, a, b, n = 24, lift = 1.012) => geo.greatArc(geo.point(...a), geo.point(...b), n).map((p) => {
  const lat = Math.asin(Math.max(-1, Math.min(1, p[2]))) * (180 / Math.PI); const lon = Math.atan2(p[1], p[0]) * (180 / Math.PI); return G.w(lat, lon, lift);
});
/** A whole great circle through two points, as a closed path. */
export function greatCircle(G, a, b, n = 72, lift = 1.012) {
  const A = geo.point(...a); const B0 = geo.point(...b); const d = A[0] * B0[0] + A[1] * B0[1] + A[2] * B0[2];
  const u = B0.map((x, k) => x - d * A[k]); const l = Math.hypot(...u); const Bn = u.map((x) => x / l);
  return range(n + 1).map((i) => { const t = (2 * Math.PI * i) / n; const p = A.map((x, k) => x * Math.cos(t) + Bn[k] * Math.sin(t));
    return G.w(Math.asin(Math.max(-1, Math.min(1, p[2]))) * (180 / Math.PI), Math.atan2(p[1], p[0]) * (180 / Math.PI), lift); });
}

// ---- the glass disk --------------------------------------------------------------------------------------------------------------
/** The disk's frame: centre c, radius R (world); w([x, y]) a point of the model to world, in front of the glass. */
export function diskFrame(c, R) {
  return { c, R, w: ([x, y], dz = 0) => [c[0] + R * x, c[1] + R * y, c[2] + 0.05 + 0.02 * (1 - x * x - y * y) + dz] };
}
export function disk(id, D, o = {}) {
  const { c, R } = D; const s = sh(o);
  return [
    { id: `${id}-glass`, kind: 'lens', material: 'glass', channel: 2, tint: '#cfe3ee', k: 0.8, pos: c, radius: R, thick: 0.1, g: 320, ...s },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: c, radius: R + 0.02, thick: 0.04, g: 90, ...s },
    { id: `${id}-stem`, kind: 'bar', material: 'brass', channel: 1, a: [c[0], c[1] - R - 0.05, c[2] - 0.02], b: [c[0], GROUND + 0.16, c[2] - 0.02], thick: 0.045, g: 30, ...s },
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [c[0], GROUND, c[2] - 0.02], profile: [[0, 0], [0.4, 0], [0.4, 0.05], [0.22, 0.1], [0.07, 0.16], [0, 0.16]], g: 40, ...s },
  ];
}
/** The hyperbolic segment from z to w in the disk: an arc of the orthogonal circle (or a straight piece of a diameter). */
export function segment(z, w, n = 20) {
  const L = diskLine(z, w);
  if (L.kind === 'diameter') return range(n + 1).map((i) => [lerp(z[0], w[0], i / n), lerp(z[1], w[1], i / n)]);
  const a0 = Math.atan2(z[1] - L.center[1], z[0] - L.center[0]); let a1 = Math.atan2(w[1] - L.center[1], w[0] - L.center[0]);
  if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
  return range(n + 1).map((i) => { const a = lerp(a0, a1, i / n); return [L.center[0] + L.radius * Math.cos(a), L.center[1] + L.radius * Math.sin(a)]; });
}
/** The whole disk line through z and w, from rim to rim (points inside the disk). */
export function fullLine(L, n = 40) {
  if (L.kind === 'diameter') { const d = [Math.cos(L.direction), Math.sin(L.direction)]; return range(n + 1).map((i) => { const t = lerp(-0.995, 0.995, i / n); return [d[0] * t, d[1] * t]; }); }
  const pts = range(721).map((i) => { const a = (2 * Math.PI * i) / 720; return [L.center[0] + L.radius * Math.cos(a), L.center[1] + L.radius * Math.sin(a)]; });
  const inside = pts.map((p) => p[0] * p[0] + p[1] * p[1] < 0.99);
  let start = inside.findIndex((v, i) => v && !inside[(i + 719) % 720]); if (start < 0) start = 0;
  const out = []; for (let k = 0; k < 720; k += 1) { const i = (start + k) % 720; if (!inside[i]) break; out.push(pts[i]); }
  const step = Math.max(1, Math.floor(out.length / n)); return out.filter((_, i) => i % step === 0 || i === out.length - 1);
}
export const diskTube = (id, D, pts, o = {}) => ({ id, kind: 'tubes', material: o.material ?? 'chalk', channel: o.channel ?? 2, tint: o.tint, paths: [pts.map((p) => D.w(p, o.dz ?? 0))], thick: o.thick ?? 0.02, g: o.g ?? 70, float: 'a line etched on the glass disk', ...sh(o) });
export const diskDots = (id, D, pts, o = {}) => ({ id, kind: 'spheres', material: o.material ?? 'gold', channel: o.channel ?? 2, points: pts.map((p) => D.w(p, 0.02)), radius: o.r ?? 0.05, g: Math.max(60, 14 * pts.length), float: 'points marked on the glass disk', ...sh(o) });

// ---- the stone bridges (dive 1) ---------------------------------------------------------------------------------------------------
/** A stone island (a low slab of rock) on the floor from x0 to x1. */
export const island = (id, x0, x1, o = {}) => ({ id: `${id}-rock`, kind: 'slab', material: 'stone', channel: 1, tint: o.tint ?? '#6b655c', pos: [(x0 + x1) / 2, GROUND + 0.15, o.z ?? 0], size: [x1 - x0, 0.3, 0.9], g: 70, k: 0.6, ...sh(o) });
/** A stone arch bridge from x0 to x1 resting on two islands (top at GROUND + 0.44): voussoirs, keystone, spandrels and road. */
export function arch(id, x0, x1, o = {}) {
  const s = sh(o); const z = o.z ?? 0; const base = GROUND + 0.3; const span = x1 - x0; const r = span / 2; const cx = (x0 + x1) / 2; const n = 9;
  const stones = range(n).map((k) => {
    const a0 = Math.PI - (Math.PI * k) / n; const a1 = Math.PI - (Math.PI * (k + 1)) / n; const ri = r * 0.82; const ro = r;
    const pt = (a, rr) => [cx + rr * Math.cos(a), base + rr * Math.sin(a)];
    const outline = [pt(a0, ri), pt(a0, ro), pt(a1, ro), pt(a1, ri)].map(([x, y]) => [x - cx, y - base]);
    return { id: `${id}-v${k}`, kind: 'extrude', material: 'stone', channel: 1, tint: k === (n - 1) / 2 ? '#efe4cc' : k % 2 ? '#cdbfa8' : '#b8aa92', pos: [cx, base, z - 0.25], outline, depth: 0.5, bevel: 0.01, g: 22, ...s };
  });
  const top = base + r + 0.08;
  return [
    ...stones,
    ...[-1, 1].map((k) => ({ id: `${id}-spandrel${k < 0 ? 'L' : 'R'}`, kind: 'extrude', material: 'stone', channel: 1, tint: '#5e574d', pos: [cx, base, z - 0.25], outline: (k < 0 ? [[-r, 0], [-r, top - base], [0, top - base], [-0.3 * r, 0.96 * r]] : [[r, 0], [r, top - base], [0, top - base], [0.3 * r, 0.96 * r]]).map(([u, v]) => [u, v]), depth: 0.48, bevel: 0.01, g: 24, ...s })),
    { id: `${id}-road`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [cx, top + 0.04, z], size: [span + 0.2, 0.08, 0.6], g: 30, ...s },
  ];
}
/** Fog: grains of smoke drifting over the floor between x0 and x1. */
export const fog = (id, x0, x1, l, o = {}) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: o.g ?? 700, ...sh(o), points: (j) => {
  const h = (s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  return [x0 + h(1) * (x1 - x0) + 0.2 * Math.sin(l * 0.4 + j), GROUND + 0.05 + h(2) * 0.8, -0.4 + h(3) * 0.9];
} });

// ---- the gear trains (dive 2) ------------------------------------------------------------------------------------------------------
/** A brass gear on an iron axle standing from a wooden beam: angle in radians. */
export const gear = (id, pos, radius, teeth, angle, o = {}) => [
  { id: `${id}-wheel`, kind: 'gear', material: 'brass', channel: 1, pos, radius, teeth, angle, thick: 0.12, g: 90, ...sh(o) },
  { id: `${id}-hub`, kind: 'disc', material: 'iron', channel: 1, pos: [pos[0], pos[1], pos[2] + 0.08], radius: radius * 0.16, thick: 0.06, g: 8, ...sh(o) },
];
/** The wooden frame the gears hang in: a back panel on two legs. */
export function gearFrame(id, x, y, w, H, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-panel`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos: [x, y, -0.2], size: [w, H, 0.08], g: 80, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.42, y - H / 2, -0.24], b: [x + k * w * 0.48, GROUND, -0.5], thick: 0.045, g: 14, ...s })),
  ];
}
/** A brass triangle plate (equilateral, circumradius r) at pos, turned by angle and mirrored when flip; corner points returned. */
export function triPlate(id, pos, r, angle, flip = false, o = {}) {
  const corner = (k) => { const a = angle + Math.PI / 2 + (2 * Math.PI * k) / 3; return [r * Math.cos(a) * (flip ? -1 : 1), r * Math.sin(a)]; };
  const outline = [0, 1, 2].map(corner);
  return { corners: outline.map(([u, v]) => [pos[0] + u, pos[1] + v, pos[2]]), pieces: [
    { id: `${id}-plate`, kind: 'extrude', material: 'brass', channel: 1, pos: [pos[0], pos[1], pos[2] - 0.03], outline: flip ? [...outline].reverse() : outline, depth: 0.05, bevel: 0.01, g: 50, float: 'a plate held on the axle of a gear', ...sh(o) },
  ] };
}
