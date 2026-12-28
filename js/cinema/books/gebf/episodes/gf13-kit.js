/**
 * Station gf13 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf06's, gf09's, gf10's, gf11's and gf12's kits read-only.
 *   the water wheel: a wooden wheel (rim, spokes, paddles) on an iron axle carried by an A-frame of two wooden posts behind
 *     it, over a stone trough with water running along it (an undershot wheel: the paddles dip in the race); one turn is one
 *     step. A wooden chute beside it drops one stone counter into a tray for each turn.
 *   the sluice: two wooden posts with notches cut in one (one notch per turn still to come) and a wooden gate between them
 *     that drops a notch at each turn: the recursion variable stepping down to zero.
 *   the hourglass: two glass bulbs blown as one piece and joined by a narrow neck (the wall drawn up the outside and back
 *     down the inside), held between two turned wooden plates by three wooden columns; sand runs from the upper bulb to the
 *     lower; a turn of the frame starts the next pass. The number of turns is cut on the kerb before the first pass.
 *   the sieve: an iron hoop with a mesh of iron wires across it hanging on a chain from a wooden trolley that runs along a
 *     beam on two posts, over a row of numbered stones inside a wooden fence (gf10's fence).
 *   the knotted cord: a primary cord tied between two wooden posts, pendant cords hanging from it, each with a cluster of
 *     knots (one knot per unit of the exponent), the strand's prime on a kerb below (as quipus hang pendant cords from a
 *     primary cord and count by knots tied in clusters).
 * Words stand beside the things on plaques, kerbs or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, block, boardFrame, board, path } from './gf12-kit.js';
import { tray, counters } from './gf11-kit.js';
import { fence } from './gf10-kit.js';
import { fog } from './gf09-kit.js';
import { rotate } from '../../../dive-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, block, boardFrame, board, path, tray, counters, fence, fog };

/** The slate stands a little nearer the stage than gf12's, so the closer camera holds both. */
export const SLATE = [2.95, -0.3, -0.2];
/** The diagonal's stripe: a short line of ink under each striped cell, on the page at depth z, beside the digit, never over it. */
export const inkRings = (id, centres, z, o = {}) => (centres.length ? { id, kind: 'cloud', material: 'ink', body: false, g: (o.g ?? 28) * centres.length, ...(o.from !== undefined ? { from: o.from } : {}), points: (j) => {
  const c = centres[j % centres.length]; const v = Math.sin(j * 12.9898 + 4.1) * 43758.5453; const u = v - Math.floor(v);
  return [c[0] + (o.rx ?? 0.15) * (2 * u - 1), c[1] - (o.below ?? 0.115), z];
} } : null);

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- the water wheel ----------------------------------------------------------------------------------------------------------
/** The axle height of a wheel of radius r. */
export const axleY = (r) => GROUND + r + 0.25;
/** A water wheel at [x, z], radius r, turned by angle (radians); over a stone trough with water running. */
export function wheel(id, x, z, r, angle, o = {}) {
  const s = sh(o); const y = axleY(r); const zb = z - 0.32;
  const spokes = range(6).map((k) => { const a = angle + (k * Math.PI) / 3; return [[x, y, z], [x + (r - 0.02) * Math.cos(a), y + (r - 0.02) * Math.sin(a), z]]; });
  const paddles = range(12).map((k) => { const a = angle + (k * Math.PI) / 6; return [[x + (r - 0.02) * Math.cos(a), y + (r - 0.02) * Math.sin(a), z], [x + (r + 0.13) * Math.cos(a), y + (r + 0.13) * Math.sin(a), z]]; });
  return [
    { id: `${id}-rim`, kind: 'ring', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y, z], radius: r, thick: 0.045, g: 90, float: 'the rim of the wheel held by its spokes', ...s },
    { id: `${id}-spokes`, kind: 'tubes', material: 'wood', channel: 1, tint: '#7a5634', straight: true, paths: spokes, thick: 0.03, g: 60, float: 'spokes of the wheel on its axle', ...s },
    { id: `${id}-paddles`, kind: 'tubes', material: 'wood', channel: 1, tint: '#5a3d26', straight: true, paths: paddles, thick: 0.045, g: 70, float: 'paddles round the rim of the wheel', ...s },
    { id: `${id}-hub`, kind: 'disc', material: 'iron', channel: 1, pos: [x, y, z + 0.03], radius: 0.08, thick: 0.06, g: 16, float: 'the hub on its axle', ...s },
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, z + 0.02], b: [x, y, zb], thick: 0.045, g: 16, float: 'the axle resting in the frame', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * (r * 0.7), GROUND, zb], b: [x, y + 0.04, zb], thick: 0.055, g: 20, ...s })),
    ...(o.trough === false ? [] : [{ id: `${id}-trough`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [o.troughX ?? x, GROUND + 0.05, z], size: [o.troughW ?? 2 * r + 0.9, 0.1, 0.42], g: 60, ...s }]),
  ];
}
/** Water running along the trough under a wheel at [x, z] (grains: the race). */
export const race = (id, x, z, r, l, o = {}) => ({ id, kind: 'cloud', material: 'water', body: false, g: o.g ?? 320, ...sh(o), points: (j) => {
  const u = (hash(j, 1) + l * 0.45) % 1; return [x - r - 0.4 + u * (2 * r + 0.8), GROUND + 0.13 + 0.025 * Math.sin(u * 9 + j), z + (hash(j, 2) - 0.5) * 0.3];
} });
/** A wooden chute leaning from the wheel's side down to a tray: counters slide down it, one per turn. */
export const chute = (id, a, b, o = {}) => ({ id: `${id}-chute`, kind: 'bar', material: 'wood', channel: 1, tint: '#7a5634', a, b, thick: 0.06, g: 24, float: 'a chute leaning from the wheel frame to the tray', ...sh(o) });
/** Floor points for n counters in a tray centred at [x, z] (two rows of up to `per`). */
export const trayPoints = (x, z, n, per = 5) => range(n).map((k) => [x + ((k % per) - (per - 1) / 2) * 0.28, z + (k < per ? -0.13 : 0.15)]);

// ---- the sluice ------------------------------------------------------------------------------------------------------------------
/** A sluice at [x, z]: two posts, notches on the left post for `n` turns, the gate standing at notch `left` (left of n to go). */
export function sluice(id, x, z, n, left, o = {}) {
  const s = sh(o); const H = 1.3; const w = 0.5; const step = n ? 0.9 / n : 0.1;
  const gateY = GROUND + 0.2 + clamp01(left / Math.max(1, n)) * 0.8 + 0.12;
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w / 2, GROUND, z], b: [x + k * w / 2, GROUND + H, z], thick: 0.06, g: 20, ...s })),
    { id: `${id}-lintel`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2 - 0.05, GROUND + H, z], b: [x + w / 2 + 0.05, GROUND + H, z], thick: 0.06, g: 14, ...s },
    ...(n ? [{ id: `${id}-notches`, kind: 'tubes', material: 'iron', channel: 1, tint: '#2a2d32', straight: true, paths: range(n + 1).map((k) => [[x - w / 2 - 0.07, GROUND + 0.32 + k * step, z + 0.03], [x - w / 2 + 0.01, GROUND + 0.32 + k * step, z + 0.03]]), thick: 0.016, g: 10 * (n + 1), float: 'notches cut in the post', ...s }] : []),
    { id: `${id}-gate`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x, gateY, z], size: [w - 0.06, 0.24, 0.05], g: 30, float: 'the gate held in the grooves of its posts', ...s },
  ];
}

// ---- the hourglass -----------------------------------------------------------------------------------------------------------------
export const GLASS = Object.freeze({ R: 0.24, h: 0.86, plate: 0.06 });
/** The glass wall's profile, foot to top up the outside and back down the inside (a hollow vessel). */
const outer = (R, h) => [[0.05, 0], [R * 0.9, 0.05], [R, 0.16], [R * 0.9, h * 0.36], [0.035, h / 2], [R * 0.9, h * 0.64], [R, h - 0.16], [R * 0.9, h - 0.05], [0.05, h]];
const GLASS_PROFILE = (() => { const o = outer(GLASS.R, GLASS.h); const inner = [...o].reverse().map(([r, y]) => [Math.max(0.02, r - 0.014), y]); return [...o, ...inner]; })();
/**
 * An hourglass standing on a surface at height y0 at [x, z], turned by angle (radians, about the depth axis through its middle);
 * fill 0..1 is how much sand has run from the upper bulb into the lower one in the frame's own up.
 */
export function hourglass(id, x, z, angle, fill, o = {}) {
  const s = sh(o); const { R, h, plate } = GLASS; const k = o.s ?? 1; const y0 = o.y ?? GROUND;
  const H = h * k + 2 * plate; const c = [x, y0 + H / 2, z]; const rot = [0, 0, angle];
  const at = (v) => { const r = rotate([v[0] - c[0], v[1] - c[1], v[2] - c[2]], rot); return [c[0] + r[0], c[1] + r[1], c[2] + r[2]]; };
  const lat = (foot, profile) => ({ pos: at(foot), profile: profile.map(([r, yy]) => [r * k, yy * k]), rot });
  const plateP = [[0, 0], [R + 0.08, 0], [R + 0.08, plate / k], [0, plate / k]];
  const cols = range(3).map((q) => { const a = Math.PI / 2 + (q * 2 * Math.PI) / 3; return [at([x + (R + 0.04) * k * Math.cos(a), y0 + plate, z + (R + 0.04) * k * Math.sin(a) * 0.8]), at([x + (R + 0.04) * k * Math.cos(a), y0 + H - plate, z + (R + 0.04) * k * Math.sin(a) * 0.8])]; });
  const f = clamp01(fill); const g = o.grains ?? 220;
  const sand = (j) => {
    const lower = hash(j, 7) < f; const u = Math.sqrt(hash(j, 8)); const a = hash(j, 9) * 2 * Math.PI;
    let p;
    if (lower) { const top = 0.04 + 0.3 * f; const yy = hash(j, 10) * top; const rr = R * 0.8 * (1 - yy / (top + 0.08)) * u; p = [x + rr * k * Math.cos(a), y0 + plate + 0.03 * k + yy * k, z + rr * k * Math.sin(a)]; }
    else { const depth = 0.3 * (1 - f); const yy = hash(j, 10) * depth; const rr = R * 0.8 * (0.25 + 0.75 * (yy / Math.max(0.05, depth))) * u; p = [x + rr * k * Math.cos(a), y0 + plate + (h / 2 + 0.06) * k + yy * k, z + rr * k * Math.sin(a)]; }
    return at(p);
  };
  return { c, H, pieces: [
    { id: `${id}-base`, kind: 'lathe', material: 'wood', channel: 1, tint: '#6b4a2c', ...lat([x, y0, z], plateP), g: 40, ...s },
    { id: `${id}-cap`, kind: 'lathe', material: 'wood', channel: 1, tint: '#6b4a2c', ...lat([x, y0 + H - plate, z], plateP), g: 40, float: 'the cap carried by the three columns', ...s },
    { id: `${id}-cols`, kind: 'tubes', material: 'wood', channel: 1, tint: '#7a5634', straight: true, paths: cols, thick: 0.03 * k, g: 40, float: 'columns between the plates', ...s },
    { id: `${id}-glass`, kind: 'lathe', material: 'glass', channel: 2, ...lat([x, y0 + plate, z], GLASS_PROFILE), g: 160, float: 'the glass held between the plates', ...s },
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g, ...s, points: sand },
  ] };
}

// ---- the sieve ---------------------------------------------------------------------------------------------------------------------
/** A beam on two posts from x0 to x1 at height Y, depth z (the sieve's trolley runs along it). */
export const gantry = (id, x0, x1, Y, z, o = {}) => [
  { id: `${id}-beam`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [(x0 + x1) / 2, Y, z], size: [x1 - x0 + 0.2, 0.1, 0.12], g: 60, ...sh(o) },
  ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z], b: [x, Y - 0.05, z], thick: 0.06, g: 20, ...sh(o) })),
];
/** The sieve hanging at x from a trolley on the beam at height Y: chain, hoop, wall, mesh. Its rim stands at height y. */
export function sieve(id, x, y, z, Y, o = {}) {
  const s = sh(o); const R = o.R ?? 0.32; const wall = 0.07;
  const ring = range(25).map((k) => { const a = (2 * Math.PI * k) / 24; return [x + R * Math.cos(a), y, z + R * Math.sin(a)]; });
  const wires = range(5).flatMap((q) => { const u = -R + ((q + 1) * 2 * R) / 6; const half = Math.sqrt(R * R - u * u) - 0.01; return [[[x + u, y - wall / 2 + 0.005, z - half], [x + u, y - wall / 2 + 0.005, z + half]], [[x - half, y - wall / 2 + 0.005, z + u], [x + half, y - wall / 2 + 0.005, z + u]]]; });
  return [
    { id: `${id}-trolley`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x, Y - 0.1, z], size: [0.24, 0.1, 0.2], g: 20, float: 'a trolley riding on the beam', ...s },
    { id: `${id}-chain`, kind: 'chain', material: 'iron', channel: 1, a: [x, Y - 0.15, z], b: [x, y + wall / 2 + 0.02, z], links: 9, thick: 0.014, g: 30, float: 'the chain hanging from the trolley', ...s },
    { id: `${id}-hoop`, kind: 'band', material: 'iron', channel: 1, tint: '#4a4f57', path: ring, width: wall, closed: true, g: 120, float: 'the hoop of the sieve on its chain', ...s },
    { id: `${id}-mesh`, kind: 'tubes', material: 'iron', channel: 1, tint: '#6a6f76', straight: true, paths: wires, thick: 0.01, g: 60, float: 'wires stretched across the hoop', ...s },
  ];
}
/** Stones numbered 0..n-1 on the floor from x0 (spacing dx), at depth z: lit ones in gold. */
export const stoneX = (x0, i, dx = 0.34) => x0 + i * dx;
export function stoneRow(id, x0, z, n, lit = [], o = {}) {
  const dx = o.dx ?? 0.34; const plain = range(n).filter((i) => !lit.includes(i)); const gold = range(n).filter((i) => lit.includes(i));
  const pt = (i) => [stoneX(x0, i, dx), (o.y ?? GROUND) + 0.11, z];
  return [
    plain.length ? { id: `${id}-stones`, kind: 'spheres', material: 'stone', channel: 2, tint: '#cfc6b8', points: plain.map(pt), radius: 0.11, g: Math.max(30, 16 * plain.length), ...sh(o) } : null,
    gold.length ? { id: `${id}-gold`, kind: 'spheres', material: 'gold', channel: 2, points: gold.map(pt), radius: 0.11, g: Math.max(30, 16 * gold.length), ...sh(o) } : null,
  ].filter(Boolean);
}

/** A low stone bed from x0 to x1 at depth z (top at GROUND + 0.25) that the numbered stones lie on, clear of the kerb in front. */
export const BED_TOP = GROUND + 0.25;
export const bed = (id, x0, x1, z, o = {}) => ({ id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [(x0 + x1) / 2, GROUND + 0.125, z], size: [x1 - x0, 0.25, o.d ?? 0.5], g: 60, ...sh(o) });

// ---- the knotted cord --------------------------------------------------------------------------------------------------------------
export const CORD = Object.freeze({ top: GROUND + 2.0, knot: 0.1 });
/** Posts and the primary cord from x0 to x1 at depth z. */
export const cordFrame = (id, x0, x1, z, o = {}) => [
  ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z - 0.02], b: [x, CORD.top + 0.12, z - 0.02], thick: 0.06, g: 20, ...sh(o) })),
  { id: `${id}-primary`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c8a464', paths: [[[x0, CORD.top, z], [x1, CORD.top, z]]], thick: 0.03, g: 70, float: 'the primary cord tied between its posts', ...sh(o) },
];
/** A pendant cord hanging from the primary cord at x (length len), `knots` knots tied in a cluster near its foot. */
export function pendant(id, x, z, len, knots, o = {}) {
  const s = sh(o); const y1 = CORD.top - len;
  return [
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#d8c08a', paths: [[[x, CORD.top - 0.015, z], [x, y1, z]]], thick: 0.02, g: 50, float: 'a pendant cord hanging from the primary cord', ...s },
    ...range(knots).map((k) => ({ id: `${id}-knot${k}`, kind: 'ring', material: 'thread', channel: 2, tint: '#e8d8a8', pos: [x, y1 + 0.18 + k * CORD.knot, z], radius: 0.032, thick: 0.022, rot: [Math.PI / 2, 0, 0], g: 24, float: 'a knot tied round the cord', ...s })),
  ];
}

export { range };
