/**
 * Station rf09 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf08's kits (read only:
 * floor, slates, text, boards, the sand tray, the glass bowl, the hearth, the bell). New here, each built as the real thing is
 * (sources in the films' credits):
 * - a turned wooden bowl whose inside is a paraboloid, holding a skin of packed sand (grains) that a glass marble rolls on;
 * - wax rings laid on the inside of the glass bowl (rf08's), each a circle of one height: a level set;
 * - a glass gauge tube on a brass foot holding a column of mercury, with chalk ticks and words beside it;
 * - glass jars of mercury standing on a long wooden bench, each pair joined by a siphon: a glass tube bent into an inverted U,
 *   filled, both legs dipping below the mercury in the two jars (a siphon carries flow from the higher level to the lower and
 *   stops when the levels are equal, the same tube either way: the two-way, symmetric link); a pair can instead be joined by two
 *   one-way pipes, each with a brass check valve, of unequal bore (the asymmetric link the hold makes);
 * - a ring of stone hearths (rf08's) whose fires stand as tall as the computed activities;
 * - a wooden tray of wax with six brass pins standing up (+1) or pushed down (−1) along its front, two gold seals on a stand.
 * Hollow vessels (bowls, jars, gauge tubes) are turned with their inner wall: up the outside, back down the inside, so
 * scene-check reads them as walls and the things inside them as inside a hollow.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, BZ, P, FL, head, tray, onSand, marble, raked, along, glassBowl, hearth } from './rf08-kit.js';
import { bell } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, BZ, P, FL, head, tray, onSand, marble, raked, along, glassBowl, hearth, bell };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- the sand bowl ------------------------------------------------------------------------------------------------------
/** A turned wooden bowl at (cx, cz), inner radius R, paraboloid inside of depth D above its inner floor (TOP + 0.1). */
export function sandBowl(id, cx, cz, R, D, o = {}) {
  const y0 = 0.1; const inner = range(10).map((k) => { const r = R * (1 - k / 9); return [r, y0 + D * (r / R) ** 2]; });
  const surf = (xw, zw = 0, lift = 0) => { const r = Math.hypot(xw, zw); return [cx + xw, TOP + y0 + D * (Math.min(r, R) / R) ** 2 + lift, cz + zw]; };
  return {
    surf,
    pieces: [
      { id: `${id}-wood`, kind: 'lathe', material: 'wood', channel: 1, tint: '#6b4a2e', pos: [cx, TOP, cz], profile: [[0, 0], [0.5, 0], [0.55, 0.05], [R * 0.8, D * 0.45 + 0.08], [R + 0.08, D + 0.1], [R + 0.08, D + 0.16], [R, D + 0.16], ...inner], g: 160, ...sh(o) },
      { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 700, k: 1.1, points: (j) => { const a = hash(j, 3) * Math.PI * 2; const r = R * 0.97 * Math.sqrt(hash(j, 5)); return surf(r * Math.cos(a), r * Math.sin(a), 0.004 + 0.01 * hash(j, 7)); }, ...sh(o) },
    ],
  };
}

// ---- the gauge tube -------------------------------------------------------------------------------------------------------
/**
 * A glass gauge tube of height H on a brass foot at (x, z) holding mercury to frac (0..1) of its scale; ticks [{ v, say }] at
 * fractions v with chalk words to the left (o.side 'right' puts them right).
 */
export function gauge(id, x, z, frac, ticks = [], o = {}) {
  const H = o.H ?? 1.5; const r = o.r ?? 0.07; const base = TOP + 0.08; const lv = Math.max(0.004, Math.min(1, frac)) * (H - 0.12);
  const right = o.side === 'right'; const tx = right ? x + r + 0.12 : x - r - 0.12;
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, TOP, z], profile: [[0, 0], [0.16, 0], [0.15, 0.04], [r + 0.03, 0.08], [0, 0.085]], g: 20, ...sh(o) },
    { id: `${id}-tube`, kind: 'lathe', material: 'glass', channel: 1, tint: '#d8eef6', pos: [x, base, z], profile: [[0, 0], [r, 0], [r, H], [r - 0.012, H], [r - 0.012, 0.02], [0, 0.02]], g: 60, ...sh(o) },
    // the column drawn as props.jar draws mercury: a turned silver body, with the liquid's own surface on top
    { id: `${id}-hg`, kind: 'lathe', material: 'iron', channel: 2, tint: '#c9d2dc', pos: [x, base + 0.02, z], profile: [[0, 0], [r - 0.016, 0], [r - 0.016, lv], [0, lv]], g: 50, float: 'mercury standing in its glass tube', ...sh(o) },
    { id: `${id}-top`, kind: 'water', material: 'mercury', channel: 2, pos: [x, base + 0.02 + lv, z], radius: r - 0.016, ripples: 0, g: 10, float: 'the mercury surface', ...sh(o) },
    ...(ticks.length ? [{ id: `${id}-ticks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.008, paths: ticks.map((k) => { const y = base + 0.02 + k.v * (H - 0.12); return [[x + (right ? r : -r), y, z + 0.02], [x + (right ? r + 0.08 : -r - 0.08), y, z + 0.02]]; }), g: 20, float: 'chalk ticks marked on the glass', ...sh(o) }] : []),
    ...ticks.map((k, i) => txt(`${id}-t${i}`, k.say, [tx, base + 0.02 + Math.max(0.1, k.v * (H - 0.12)) - 0.03, z + 0.12], { h: o.h ?? 0.15, align: right ? 'left' : 'right', ink: k.ink ?? 'chalk', ...sh(o) })),
  ];
}

// ---- wax rings in the glass bowl ------------------------------------------------------------------------------------------
/** Wax rings on the bowl's inside at plane radii rs (surf from glassBowl). */
export const waxRings = (id, surf, rs, o = {}) => rs.map((rho, i) => { const c = surf([rho, 0], 0.032); const ctr = surf([0, 0]); return { id: `${id}-ring${i}`, float: 'a wax ring laid on the glass', kind: 'ring', material: 'wax', channel: o.channel ?? 2, tint: o.tints?.[i], pos: [ctr[0], c[1], ctr[2]], rot: [Math.PI / 2, 0, 0], radius: Math.abs(c[0] - ctr[0]), thick: o.thick ?? 0.016, g: 60, ...sh(o) }; });
/** A bent glass tube along the points of path, as one straight glass bar per leg (each its own part). */
export const glassPipe = (id, path, thick, o = {}) => path.slice(1).map((b, k) => ({ id: `${id}-${k}`, float: o.float ?? 'a glass tube hung over the jar rims', kind: 'bar', material: 'glass', channel: 1, tint: '#e6f2f7', a: path[k], b, thick, g: 16, ...sh(o) }));

// ---- jars of mercury on a bench, joined by siphons -------------------------------------------------------------------------
export const JARS = Object.freeze({ xs: [-4.5, -3.2, -1.9], z: 0.35, r: 0.3, H: 1.15, bench: 0.34, scale: 1.0 });
/** Bench top and a jar's mercury surface height for activity v. */
export const benchY = () => TOP + JARS.bench;
export const levelY = (v) => benchY() + 0.05 + Math.max(0.02, v * JARS.scale);
/** A long wooden bench on four legs, under the jars. */
export function bench(id, o = {}) {
  const x0 = JARS.xs[0] - 0.55; const x1 = JARS.xs.at(-1) + 0.55; const y = benchY(); const z = JARS.z;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [(x0 + x1) / 2, y - 0.03, z], size: [x1 - x0, 0.06, 0.9], g: 60, ...sh(o) },
    ...[[x0 + 0.1, z - 0.36], [x0 + 0.1, z + 0.36], [x1 - 0.1, z - 0.36], [x1 - 0.1, z + 0.36]].map(([x, zz], i) => ({ id: `${id}-leg${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, zz], b: [x, y - 0.06, zz], thick: 0.06, g: 10, ...sh(o) })),
  ];
}
/** The open core of each jar's mercury where siphon legs dip (the liquid closes round a leg; a solid would not). */
const CORE = 0.1;
/** Three glass jars on the bench with mercury at the activities xs (each 0..~0.8). */
export function jars(id, xs, o = {}) {
  const { r, H, z } = JARS; const y = benchY();
  return xs.flatMap((v, i) => {
    const x = JARS.xs[i]; const top = levelY(v) - y;
    return [
      { id: `${id}${i}-glass`, kind: 'lathe', material: 'glass', channel: 1, tint: '#cfe4ee', pos: [x, y, z], profile: [[0, 0], [r, 0], [r + 0.02, 0.03], [r + 0.02, H], [r + 0.04, H + 0.03], [r - 0.01, H + 0.03], [r - 0.01, 0.04], [0, 0.04]], g: 90, ...sh(o) },
      { id: `${id}${i}-hg`, kind: 'lathe', material: 'iron', channel: 2, tint: '#c9d2dc', pos: [x, y + 0.04, z], profile: [[CORE, 0], [r - 0.02, 0], [r - 0.02, Math.max(0.012, top - 0.04)], [CORE, Math.max(0.012, top - 0.04)], [CORE, 0]], g: 70, float: 'mercury held in its jar', ...sh(o) },
      { id: `${id}${i}-top`, kind: 'water', material: 'mercury', channel: 2, pos: [x, y + 0.04 + Math.max(0.012, top - 0.04), z], radius: r - 0.02, ripples: 1, g: 30, float: 'the mercury surface', ...sh(o) },
    ];
  });
}
/** Where siphon k's legs dip: pairs [0,1], [1,2], [0,2], each leg set off inside its jar so the three never meet. */
const PAIRS = [[0, 1, [-0.045, -0.045], 0.0], [1, 2, [0.045, -0.045], 0.12], [0, 2, [0.045, 0.045], 0.3]];
/**
 * The siphons: one glass inverted U per pair, bore growing with its c (the two-way link). skip: the pair index drawn instead by
 * oneWay(). Each leg ends 0.12 above the jar floor.
 */
export function siphons(id, c, o = {}) {
  const y = benchY();
  return PAIRS.map(([i, k, dz, lift], n) => {
    if (o.skip === n) return null;
    const a = JARS.xs[i]; const b = JARS.xs[k]; const za = JARS.z + dz[0]; const zb = JARS.z + dz[1]; const crest = y + JARS.H + 0.3 + lift;
    const foot = y + 0.12;
    return glassPipe(`${id}-s${i}${k}`, [[a, foot, za], [a, crest - 0.12, za], [a + 0.08, crest, za], [b - 0.08, crest, zb], [b, crest - 0.12, zb], [b, foot, zb]], 0.012 + 0.012 * c[i][k], { float: 'a siphon hung over the jar rims, its legs in the mercury', ...sh(o) });
  }).filter(Boolean).flat();
}
/**
 * Two one-way pipes joining jars 0 and 1 in place of their siphon: the upper carries jar 1's pull on jar 0 (bore by c₁₂), the
 * lower jar 0's pull on jar 1 (bore by c₂₁); a brass check valve on each, its flap turned the way the pipe lets the pull pass.
 */
export function oneWay(id, c12, c21, o = {}) {
  const y = benchY(); const a = JARS.xs[0]; const b = JARS.xs[1]; const foot = y + 0.12;
  const pipe = (n, crest, bore, dir, z) => {
    const mid = (a + b) / 2;
    return [
      ...glassPipe(`${id}-p${n}`, [[a, foot, z], [a, crest - 0.1, z], [a + 0.08, crest, z], [b - 0.08, crest, z], [b, crest - 0.1, z], [b, foot, z]], 0.01 + 0.012 * bore, { float: 'a one-way pipe hung over the jar rims', ...sh(o) }),
      { id: `${id}-p${n}-valve`, float: 'a check valve set in its pipe', kind: 'lathe', material: 'brass', channel: 1, pos: [mid, crest - 0.06, z], rot: [0, 0, (dir * Math.PI) / 2], profile: [[0, 0], [0.07, 0], [0.07, 0.04], [0.035, 0.12], [0, 0.12]], g: 16, ...sh(o) },
    ];
  };
  return [...pipe('a', y + JARS.H + 0.3, c12, 1, JARS.z - 0.075), ...pipe('b', y + JARS.H + 0.55, c21, -1, JARS.z - 0.02)];
}

// ---- the ring of hearths ------------------------------------------------------------------------------------------------
export const HEARTHS = Object.freeze([[-4.35, 0.15], [-2.05, 0.15], [-3.2, -1.15]]);
/** Three hearths with fires as tall as the activities xs (and their ash heaps low). */
export const ringOfFires = (id, xs, o = {}) => HEARTHS.flatMap(([x, z], i) => hearth(`${id}${i}`, x + (o.dx ?? 0), z, 0.08 + 1.15 * Math.max(0, xs[i]), 0.05 + 0.1 * (1 - Math.max(0, Math.min(1, xs[i]))), { gf: o.gf ?? 380, ga: 160, ...sh(o) }));

// ---- the wax tray of the dive: six pins and two seals ------------------------------------------------------------------------
export const TRAYW = Object.freeze({ cx: -3.1, cz: 0.45, w: 2.9, d: 1.3 });
/** A wooden tray holding a slab of wax; six brass pins along its front, each up (+1) or down (−1); hollows pressed where given. */
export function waxTray(id, s, o = {}) {
  const { cx, cz, w, d } = TRAYW; const y = TOP + 0.14;
  const pins = s.map((v, i) => { const x = cx - w / 2 + 0.35 + (i * (w - 0.7)) / 5; const h = v > 0 ? 0.42 : 0.1; return [
    { id: `${id}-pin${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, y + 0.02, cz + d / 2 - 0.2], b: [x, y + h, cz + d / 2 - 0.2], thick: 0.035, g: 10, ...sh(o) },
    { id: `${id}-head${i}`, kind: 'spheres', material: v > 0 ? 'gold' : 'brass', channel: 2, points: [[x, y + h + 0.05, cz + d / 2 - 0.2]], radius: 0.06, g: 12, ...sh(o) },
  ]; }).flat();
  return [
    { id: `${id}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3a2a', pos: [cx, TOP + 0.06, cz], size: [w + 0.12, 0.12, d + 0.12], g: 60, ...sh(o) },
    { id: `${id}-wax`, kind: 'slab', material: 'wax', channel: 1, tint: '#e8d9a8', pos: [cx, TOP + 0.13, cz], size: [w, 0.03, d], g: 120, ...sh(o) },
    ...(o.hollows ?? []).map((hx, k) => ({ id: `${id}-hollow${k}`, float: 'the rim of a hollow pressed into the wax', kind: 'ring', material: 'wax', channel: 1, tint: '#c9b37a', pos: [cx + hx, y + 0.005, cz - 0.15], rot: [Math.PI / 2, 0, 0], radius: 0.28, thick: 0.03, g: 30, ...sh(o) })),
    ...pins,
  ];
}
/** A seal: a turned wooden handle with a gold face, standing face down at (x, y, z). */
export function seal(id, x, y, z, o = {}) {
  return [
    { id: `${id}-face`, kind: 'lathe', material: 'gold', channel: 2, pos: [x, y, z], profile: [[0, 0], [0.24, 0], [0.25, 0.04], [0.12, 0.08], [0, 0.08]], g: 40, ...sh(o) },
    { id: `${id}-grip`, kind: 'lathe', material: 'wood', channel: 1, tint: '#5a3a22', pos: [x, y + 0.08, z], profile: [[0, 0], [0.06, 0], [0.045, 0.2], [0.1, 0.32], [0.08, 0.42], [0, 0.44]], g: 30, ...sh(o) },
  ];
}
