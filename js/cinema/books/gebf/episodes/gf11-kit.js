/**
 * Station gf11 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf07's, gf09's and gf10's kits read-only.
 *   the dominoes: stone dominoes standing in a row on the floor, each toppled about its front foot by an angle; their numerals
 *     on a low stone kerb in front, never on the stones.
 *   the rope: a hemp rope laid on the floor round the dominoes it encloses; a heap of every rope (a tall coil) and a small
 *     skein of formula ropes (a flat coil on a stone block).
 *   the trays: two wooden trays on the floor with stone counters in them (one counter for each S of a numeral).
 *   the wax tablet: a wooden frame holding a dark beeswax face, on two legs; a derivation is written on its face line by line
 *     (a wooden board filled with dark wax, written with a stylus: as wax tablets were made).
 *   the comb: iron teeth standing on a long stone base, each a little lower and closer than the last, running off into the
 *     distance; the spine an iron bar along their feet, forged only by induction.
 *   the railway: two iron rails on wooden sleepers; a turntable is a stone pit with a brass bridge on a central pivot that
 *     carries the rails round (as railway turntables are built), a small iron wagon on it.
 *   the sacks: hessian sacks standing open on the floor with sand in their mouths; a smaller sack sitting in a bigger one.
 *   the hydra: an iron stem with branches and brass heads.
 * Words stand beside the things on plaques, kerbs or the tablet, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, lamp, textWidth, lerp, SLATE, plaque, mill, race, bench, BENCH_Y } from './gf10-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, lamp, textWidth, lerp, SLATE, plaque, mill, race, bench, BENCH_Y };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const STONE = '#d8d0c2'; export const HEMP = '#c8a464'; export const WAXFACE = '#3b2a1a';

// ---- dominoes -----------------------------------------------------------------------------------------------------------------
export const DOM = Object.freeze({ w: 0.18, h: 1.05, d: 0.46 });
/** A stone domino standing with its centre at [x, z], toppled toward +x by angle (radians) about its front foot. */
export function domino(id, x, z, angle = 0, o = {}) {
  const k = o.s ?? 1; const w = DOM.w * k; const h = DOM.h * k; const d = DOM.d * k; const a = clamp01(angle / 1.45) * 1.45;
  const px = x + w / 2; const cx = px - (w / 2) * Math.cos(a) + (h / 2) * Math.sin(a); const cy = GROUND + (w / 2) * Math.sin(a) + (h / 2) * Math.cos(a);
  return { id: `${id}-stone`, kind: 'slab', material: 'stone', channel: o.channel ?? 1, tint: o.tint ?? STONE, pos: [cx, cy, z], size: [w, h, d], rot: [0, 0, -a], g: 40, k: 0.6, ...sh(o) };
}
/** The numeral S…S0 with n S's. */
export const numeral = (n) => `${'S'.repeat(n)}0`;
/** A low stone kerb standing on the floor in front of a row, with words at given x's (letters 0.07 past its face). */
export function kerb(id, x0, x1, z, words, o = {}) {
  const h = o.h ?? 0.14; const H = o.H ?? 0.26; const D = 0.06; const y = GROUND + H / 2; const s = sh(o);
  return [
    { id: `${id}-kerb`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [(x0 + x1) / 2, y, z], size: [x1 - x0, H, D], g: 40, ...s },
    ...words.map(([x, t, ink], i) => txt(`${id}-w${i}`, t, [x, y, z + D / 2 + 0.07], { h, ink: ink ?? 'chalk', ...s })),
  ];
}
/** A hemp rope laid on the floor round the rectangle x0..x1, z0..z1 (rounded ends). */
export function floorRope(id, x0, x1, z0, z1, o = {}) {
  const cx = (x0 + x1) / 2; const cz = (z0 + z1) / 2; const rx = (x1 - x0) / 2; const rz = (z1 - z0) / 2;
  const pts = range(49).map((k) => { const t = (2 * Math.PI * k) / 48; const c = Math.cos(t); const sn = Math.sin(t); return [cx + rx * Math.sign(c) * Math.abs(c) ** 0.4, GROUND + 0.03, cz + rz * Math.sign(sn) * Math.abs(sn) ** 0.4]; });
  return { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, tint: o.tint ?? HEMP, paths: [pts], thick: 0.03, g: o.g ?? 160, ...sh(o) };
}
/** A guard rope: iron posts at the corners of x0..x1, z0..z1 (height h) and a hemp rope through their tops, sagging between. */
export function guardRope(id, x0, x1, z0, z1, h = 0.45, o = {}) {
  const s = sh(o); const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; const pts = [];
  for (let k = 0; k < 4; k += 1) { const a = C[k]; const b = C[(k + 1) % 4]; for (let j = 0; j < 10; j += 1) { const u = j / 10; pts.push([lerp(a[0], b[0], u), GROUND + h - 0.12 * Math.sin(Math.PI * u), lerp(a[1], b[1], u)]); } }
  pts.push([x0, GROUND + h, z0]);
  return [
    { id: `${id}-posts`, kind: 'tubes', material: 'iron', channel: 1, tint: '#4a4f57', paths: C.map(([x, z]) => [[x, GROUND, z], [x, GROUND + h + 0.03, z]]), thick: 0.025, g: 40, ...s },
    { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, tint: o.tint ?? HEMP, paths: [pts], thick: 0.025, g: 200, float: 'a rope hung from post to post', ...s },
  ];
}
/** A coil of rope on the floor at [x, z]: `turns` turns, rising by `rise` a turn (a heap) or flat (a skein). */
export function coil(id, x, y, z, r, turns, rise, o = {}) {
  const n = Math.round(turns * 24); const pts = range(n + 1).map((k) => { const t = (2 * Math.PI * k) / 24; const rr = r * (1 - 0.55 * (k / n) * (rise > 0 ? 1 : 0.6)); return [x + rr * Math.cos(t), y + 0.03 + rise * (k / 24), z + rr * Math.sin(t) * 0.8]; });
  return { id: `${id}-coil`, kind: 'tubes', material: 'thread', channel: o.channel ?? 2, tint: o.tint ?? HEMP, paths: [pts], thick: o.thick ?? 0.028, g: o.g ?? 200, ...sh(o) };
}
/** A stone block on the floor, top at GROUND + H. */
export const block = (id, x, z, w, H, d, o = {}) => ({ id: `${id}-block`, kind: 'slab', material: 'stone', channel: 1, tint: o.tint ?? '#5a554e', pos: [x, GROUND + H / 2, z], size: [w, H, d], g: 40, ...sh(o) });

// ---- trays and counters ---------------------------------------------------------------------------------------------------------
export const TRAY = Object.freeze({ H: 0.16, d: 0.6 });
/** A wooden tray on the floor centred at [x, z], w wide: a bottom board and four straight rims. */
export function tray(id, x, z, w, o = {}) {
  const { H, d } = TRAY; const s = sh(o); const y0 = GROUND;
  return [
    { id: `${id}-bottom`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y0 + 0.025, z], size: [w, 0.05, d], g: 30, ...s },
    { id: `${id}-rims`, kind: 'tubes', material: 'wood', channel: 1, tint: '#5a3d26', straight: true, paths: [[[x - w / 2, y0 + H, z - d / 2], [x + w / 2, y0 + H, z - d / 2], [x + w / 2, y0 + H, z + d / 2], [x - w / 2, y0 + H, z + d / 2], [x - w / 2, y0 + H, z - d / 2]]], thick: 0.03, g: 40, float: 'the rim of a tray on its corner posts', ...s },
    { id: `${id}-posts`, kind: 'tubes', material: 'wood', channel: 1, tint: '#5a3d26', paths: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [[x + u * w / 2, y0 + 0.05, z + v * d / 2], [x + u * w / 2, y0 + H, z + v * d / 2]]), thick: 0.03, g: 16, ...s },
  ];
}
/** Stone counters resting in a tray (or on the floor) at the given floor points. */
export const counters = (id, pts, o = {}) => (pts.length ? { id, kind: 'spheres', material: 'stone', channel: o.channel ?? 2, tint: o.tint ?? '#e8dcc6', points: pts.map(([x, z]) => [x, GROUND + 0.05 + 0.13, z]), radius: 0.13, g: Math.max(30, 24 * pts.length), ...sh(o) } : null);

// ---- the wax tablet ---------------------------------------------------------------------------------------------------------------
/**
 * A wax tablet on two legs: a wooden frame round a face of dark beeswax, lines of a derivation written on it (line i arrives with
 * shot froms[i], inked by inks[i]). Letters stand 0.07 past the face; the frame is the face's rim.
 */
export function tablet(id, pos, lines, o = {}) {
  const h = o.h ?? 0.14; const gap = 1.5; const w = o.w ?? Math.max(1.6, ...lines.map((t) => textWidth(t, h) + 0.4 * h)) + 0.5;
  const H = lines.length * h * gap + 0.34; const [x, y, z] = pos; const D = 0.06; const s = sh(o); const top = y + ((lines.length - 1) / 2) * h * gap;
  return [
    { id: `${id}-wax`, kind: 'slab', material: 'wax', channel: 1, tint: WAXFACE, pos: [x, y, z], size: [w, H, D], g: 140, k: 0.5, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-rail${k < 0 ? 'B' : 'T'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, y + k * (H / 2 + 0.04), z], size: [w + 0.16, 0.08, 0.1], g: 24, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-stile${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [x + k * (w / 2 + 0.04), y, z], size: [0.08, H, 0.1], g: 24, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.36, y - H / 2 - 0.08, z - 0.04], b: [x + k * w * 0.44, GROUND, z - 0.34], thick: 0.04, g: 16, ...s })),
    ...lines.map((t, i) => (t ? txt(`${id}-l${i}`, t, [x - w / 2 + 0.25, top - i * h * gap, z + D / 2 + 0.07], { h, align: 'left', ink: (o.inks ?? [])[i] ?? 'chalk', from: (o.froms ?? [])[i] ?? o.from, to: o.to }) : null)).filter(Boolean),
  ];
}
/** A small wax tablet lying on a bench top at height y (a lemma kept for later), its words on a plaque in front. */
export const smallTablet = (id, x, y, z, lit, o = {}) => { const k = o.s ?? 1; return [
  { id: `${id}-wax`, kind: 'slab', material: 'wax', channel: 1, tint: lit ? '#8a6a2a' : WAXFACE, pos: [x, y + 0.04, z], size: [0.62 * k, 0.08, 0.42], g: 40, ...sh(o) },
  { id: `${id}-rim`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, y + 0.015, z], size: [0.7 * k, 0.03, 0.5], g: 20, ...sh(o) },
]; };

// ---- the comb -----------------------------------------------------------------------------------------------------------------
/** Tooth k of a comb starting at x0: each a little closer and lower than the last, running off toward x1. */
export function toothAt(x0, x1, k, n) { const q = 0.86; const u = (1 - q ** k) / (1 - q ** n); return { x: lerp(x0, x1, u), h: 0.9 * 0.93 ** k }; }
/** A comb on its stone base: n iron teeth (shown up to `shown`), a spine forged along their feet when spine > 0. */
export function comb(id, x0, x1, n, shown, spine, o = {}) {
  const s = sh(o); const y = GROUND + 0.2; const z = o.z ?? 0;
  const T = range(Math.min(n, shown)).map((k) => toothAt(x0, x1, k, n));
  const last = toothAt(x0, x1, n - 1, n);
  return { y, teeth: T, pieces: [
    { id: `${id}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(x0 + last.x) / 2 + 0.05, GROUND + 0.1, z], size: [last.x - x0 + 0.5, 0.2, 0.5], g: 60, ...s },
    T.length ? { id: `${id}-teeth`, kind: 'tubes', material: 'iron', channel: o.channel ?? 2, tint: '#5a5f66', paths: T.map((t) => [[t.x, y, z], [t.x, y + t.h, z]]), thick: 0.035, g: 24 * T.length, ...s } : null,
    spine > 0 ? { id: `${id}-spine`, kind: 'bar', material: o.spineMaterial ?? 'iron', channel: o.channel ?? 2, tint: o.spineTint, a: [x0 - 0.06, y + 0.05, z], b: [lerp(x0, last.x, clamp01(spine)), y + 0.05, z], thick: 0.06, g: 60, ...s } : null,
  ].filter(Boolean) };
}

// ---- the railway -----------------------------------------------------------------------------------------------------------------
const GAUGE = 0.17;
/** A straight track from [xa, za] to [xb, zb]: two iron rails on wooden sleepers. `fade` thins the sleepers at both ends. */
export function track(id, a, b, o = {}) {
  const s = sh(o); const dx = b[0] - a[0]; const dz = b[1] - a[1]; const L = Math.hypot(dx, dz); const ux = dx / L; const uz = dz / L; const nx = -uz; const nz = ux;
  const n = Math.max(2, Math.round(L / 0.3)); const yaw = -Math.atan2(dz, dx);
  const rails = [-1, 1].map((k) => [[a[0] + k * GAUGE * nx, GROUND + 0.08, a[1] + k * GAUGE * nz], [b[0] + k * GAUGE * nx, GROUND + 0.08, b[1] + k * GAUGE * nz]]);
  return [
    { id: `${id}-sleepers`, kind: 'tubes', material: 'wood', channel: 1, tint: '#5a3d26', straight: true, paths: range(n + 1).map((k) => { const p = [a[0] + ux * L * (k / n), a[1] + uz * L * (k / n)]; return [[p[0] - 0.3 * nx, GROUND + 0.03, p[1] - 0.3 * nz], [p[0] + 0.3 * nx, GROUND + 0.03, p[1] + 0.3 * nz]]; }), thick: 0.035, g: 8 * (n + 1), ...s },
    { id: `${id}-rails`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a6f76', straight: true, paths: rails, thick: 0.022, g: 50, float: 'rails spiked to their sleepers', ...s },
    ...(yaw ? [] : []),
  ];
}
/** A turntable: a stone pit (rim up the outside, down the inside), a brass bridge on a pivot turned by angle, rails on it. */
export function turntable(id, x, z, r, angle, o = {}) {
  const s = sh(o); const c = Math.cos(angle); const sn = Math.sin(angle);
  const end = (k) => [x + k * (r - 0.05) * c, GROUND + 0.07, z - k * (r - 0.05) * sn];
  return { at: (u) => [x + u * c, GROUND + 0.12, z - u * sn], pieces: [
    { id: `${id}-pit`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND, z], profile: [[r + 0.12, 0], [r + 0.12, 0.06], [r, 0.06], [r, 0.02], [0, 0.02]], g: 90, ...s },
    { id: `${id}-pivot`, kind: 'lathe', material: 'iron', channel: 1, pos: [x, GROUND + 0.02, z], profile: [[0.1, 0], [0.1, 0.03], [0.05, 0.05], [0, 0.05]], g: 16, ...s },
    { id: `${id}-bridge`, kind: 'bar', material: 'brass', channel: 1, a: end(-1), b: end(1), thick: 0.04, g: 50, float: 'the bridge on its pivot and ring rail', ...s },
    { id: `${id}-rails`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a6f76', straight: true, paths: [-1, 1].map((k) => [[end(-1)[0] - k * GAUGE * sn, GROUND + 0.13, end(-1)[2] - k * GAUGE * c], [end(1)[0] - k * GAUGE * sn, GROUND + 0.13, end(1)[2] - k * GAUGE * c]]), thick: 0.02, g: 40, float: 'rails fixed on the bridge', ...s },
  ] };
}
/** A small iron wagon standing on rails at [x, y, z], turned by yaw. */
export const wagon = (id, p, yaw = 0, o = {}) => ({ id: `${id}-wagon`, kind: 'slab', material: o.material ?? 'iron', channel: o.channel ?? 2, tint: o.tint ?? '#7a3a2a', pos: [p[0], p[1] + 0.11, p[2]], size: [0.3, 0.16, 0.24], rot: [0, yaw, 0], g: 50, ...sh(o) });

// ---- sacks of sand -----------------------------------------------------------------------------------------------------------------
/** A hessian sack standing open on the floor at [x, z] (radius r, height H), sand heaped in its mouth. */
export function sack(id, x, z, r, H, o = {}) {
  const s = sh(o); const y = o.y ?? GROUND; const ring = range(25).map((k) => { const t = (2 * Math.PI * k) / 24; return [x + r * Math.cos(t), y + H / 2, z + r * Math.sin(t)]; });
  const sandTop = y + H * 0.82;
  return [
    { id: `${id}-cloth`, kind: 'band', material: 'thread', channel: 1, tint: o.tint ?? '#8a6a40', path: ring, width: H, closed: true, g: 120, float: 'a hessian sack standing open, its sand holding it up', ...s },
    { id: `${id}-tie`, kind: 'ring', material: 'thread', channel: 1, tint: '#6a5232', pos: [x, y + H * 0.88, z], radius: r + 0.012, thick: 0.014, rot: [Math.PI / 2, 0, 0], g: 20, float: 'a cord tied round the neck of a sack', ...s },
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.grains ?? 90, ...s, points: (j) => { const a = hash(j, 1) * 2 * Math.PI; const rr = Math.sqrt(hash(j, 2)) * (r - 0.02); return [x + rr * Math.cos(a), sandTop + 0.05 * (1 - rr / r) + hash(j, 3) * 0.02, z + rr * Math.sin(a)]; } },
  ];
}
/** A loose heap of sand on the floor (one unit) at [x, z]. */
export const heap = (id, x, z, r = 0.12, o = {}) => ({ id: `${id}-heap`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 70, ...sh(o), points: (j) => { const a = hash(j, 4) * 2 * Math.PI; const rr = Math.sqrt(hash(j, 5)) * r; return [x + rr * Math.cos(a), GROUND + 0.02 + (r - rr) * 0.7 * hash(j, 6), z + rr * Math.sin(a)]; } });

// ---- the hydra ---------------------------------------------------------------------------------------------------------------------
/** An iron hydra on a stone foot at [x, z]: a stem, branches to the given heads ([[dx, dy] ...] from the fork), brass heads. */
export function hydra(id, x, z, heads, o = {}) {
  const s = sh(o); const fork = [x, GROUND + 0.75, z];
  return [
    block(`${id}foot`, x, z, 0.4, 0.12, 0.4, s),
    { id: `${id}-stem`, kind: 'bar', material: 'iron', channel: 1, a: [x, GROUND + 0.12, z], b: fork, thick: 0.05, g: 20, ...s },
    { id: `${id}-necks`, kind: 'tubes', material: 'iron', channel: 1, paths: heads.map(([dx, dy]) => [fork, [fork[0] + dx * 0.5, fork[1] + dy * 0.6, z], [fork[0] + dx, fork[1] + dy, z]]), thick: 0.03, g: 20 * heads.length, float: 'necks branching from the hydra\'s stem', ...s },
    { id: `${id}-heads`, kind: 'spheres', material: 'brass', channel: 1, points: heads.map(([dx, dy]) => [fork[0] + dx, fork[1] + dy + 0.06, z]), radius: 0.07, g: 14 * heads.length, float: 'heads on the ends of the necks', ...s },
  ];
}
