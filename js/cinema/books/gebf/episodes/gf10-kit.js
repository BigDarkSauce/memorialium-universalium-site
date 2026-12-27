/**
 * Station gf10 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf07's, gf08's and gf09's kits read-only.
 *   the mould: a two-piece wax mould standing on a stone bench, its halves joined by iron key pins, a hollow pouring cup on
 *     top (lost-wax practice: a rigid two-part mould with keys and a cup); wax casts (turned pawns) in a row beside it.
 *   the wall of nails: a wooden wall on two feet with iron nails in rows (a head and a shank each); a rope tied round a few.
 *   the ruler: an iron rule lying on a stone bench, marks cut one by one (every fifth longer, as a dividing engine steps and
 *     scribes), numbers on a stone strip in front, an unmarked far stretch, a gold bead riding on it, sign plates behind.
 *   the bricks: stone bricks standing on the floor, a lit one in gold, each with its name on a plate at its foot.
 *   the postage stamp: a small light card with perforation teeth along its edges and a printed coastline, on a wooden easel.
 *   the fence: wooden posts and two rails round a patch of floor; stones inside; brass threads drawn over it from outside.
 *   the water mill: a wooden water wheel on an axle between two posts, the axle running on to a cam that lifts the helve of
 *     an iron trip hammer over an anvil (a water-driven trip hammer); a paper scroll runs out from under the hammer.
 * Words stand beside the things on plaques or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, padlock, lamp, textWidth, lerp, SLATE, plaque, boardFrame, board, path, rod } from './gf09-kit.js';
import { house, housePlate, net, fish, numberLedge } from './gf08-kit.js';
import { bench } from './gf07-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, padlock, lamp, textWidth, lerp, SLATE, plaque, boardFrame, board, path, rod, house, housePlate, net, fish, numberLedge, bench };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const WAX = '#c9a36a'; export const RED_WAX = '#b8442e';
export const BENCH_Y = GROUND + 0.75;

// ---- the mould and its casts ------------------------------------------------------------------------------------------------
const HALF = [[-0.28, 0], [0, 0], [0, 0.86], [-0.28, 0.86]];
/** A two-piece wax mould standing on a surface at height y, centred at x; open (0..1) pulls its halves apart. */
export function mould(id, x, y, z = 0, open = 0, o = {}) {
  const s = sh(o); const gap = 0.32 * clamp01(open); const tint = o.tint ?? WAX;
  return [
    { id: `${id}-halfL`, kind: 'extrude', material: 'wax', channel: 1, tint, pos: [x - gap / 2, y, z - 0.18], outline: HALF, depth: 0.36, bevel: 0.015, g: 50, ...s },
    { id: `${id}-halfR`, kind: 'extrude', material: 'wax', channel: 1, tint, pos: [x + gap / 2, y, z - 0.18], outline: HALF.map(([u, v]) => [-u, v]).reverse(), depth: 0.36, bevel: 0.015, g: 50, ...s },
    { id: `${id}-keys`, kind: 'spheres', material: 'brass', channel: 1, points: [-0.12, 0.12].map((dz) => [x - gap / 2 - 0.16, y + 0.89, z + dz]), radius: 0.035, g: 12, float: 'key pins standing on the top of the mould', ...s },
    ...(open < 0.05 ? [{ id: `${id}-cup`, kind: 'lathe', material: 'wax', channel: 1, tint, pos: [x, y + 0.86, z], profile: [[0.03, 0], [0.06, 0], [0.12, 0.14], [0.1, 0.14], [0.045, 0.02], [0.03, 0.02]], g: 16, ...s }] : []),
  ];
}
/** A small turned cast (a pawn of wax or iron) standing at foot. */
export const pawn = (id, foot, o = {}) => ({ id: `${id}-body`, kind: 'lathe', material: o.material ?? 'wax', channel: o.channel ?? 2, tint: o.tint ?? WAX, pos: foot,
  profile: [[0, 0], [0.09, 0], [0.09, 0.04], [0.05, 0.08], [0.035, 0.2], [0.06, 0.24], [0.06, 0.27], [0.04, 0.3], [0, 0.32]].map(([r, h]) => [r * (o.s ?? 1), h * (o.s ?? 1)]), g: 20, ...sh(o) });
/** A crack down the face of a mould standing at x on a surface at y: a rust zig-zag with sharp corners. */
export const crack = (id, x, y, z, o = {}) => ({ id, kind: 'tubes', material: 'iron', tint: '#8a3a22', channel: 2, straight: true, paths: [[[x - 0.2, y + 0.72, z + 0.21], [x - 0.07, y + 0.56, z + 0.21], [x - 0.15, y + 0.42, z + 0.21], [x + 0.04, y + 0.3, z + 0.21], [x - 0.04, y + 0.16, z + 0.21], [x + 0.12, y + 0.05, z + 0.21]]], thick: 0.022, g: 40, float: 'a crack running down the face of the mould', ...sh(o) });
/** A ring of red wax drawn round a cast standing at foot: the marked blank. */
export const markRing = (id, foot, o = {}) => ({ id, kind: 'ring', material: 'wax', channel: 2, tint: RED_WAX, pos: [foot[0], foot[1] + 0.21, foot[2] + 0.14], radius: 0.18, thick: 0.014, g: 30, float: 'a red wax ring drawn round a cast', ...sh(o) });

// ---- the wall of nails ------------------------------------------------------------------------------------------------------
/** A wooden wall centred at x, cols x rows of iron nails; at(k) is the head of nail k (row-major from the top left). */
export function nailWall(id, x, cols, rows, o = {}) {
  const s = sh(o); const dx = o.dx ?? 0.62; const dy = o.dy ?? 0.55; const w = cols * dx + 0.3; const H = rows * dy + 0.4; const y = GROUND + 0.45 + H / 2; const z = o.z ?? -0.2;
  const at = (k) => [x - ((cols - 1) * dx) / 2 + (k % cols) * dx, y + ((rows - 1) * dy) / 2 - Math.floor(k / cols) * dy, z + 0.16];
  const all = range(cols * rows);
  return { at, top: y + H / 2, pieces: [
    { id: `${id}-boards`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x, y, z], size: [w, H, 0.1], g: 120, k: 0.5, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3020', pos: [x + k * (w / 2 - 0.2), (GROUND + y - H / 2) / 2, z], size: [0.14, y - H / 2 - GROUND, 0.5], g: 20, ...s })),
    { id: `${id}-shanks`, kind: 'tubes', material: 'iron', channel: 1, paths: all.map((k) => { const p = at(k); return [[p[0], p[1], z + 0.05], [p[0], p[1], p[2]]]; }), thick: 0.016, g: 6 * all.length, ...s },
    { id: `${id}-heads`, kind: 'spheres', material: 'brass', channel: 1, points: all.map(at), radius: 0.045, g: 6 * all.length, float: 'brass nail heads driven into the wall', ...s },
  ] };
}
/** A rope tied round the nails listed, in order, sagging between them when slack (taut 0) and straight when pulled (taut 1). */
export function rope(id, pts, taut = 1, o = {}) {
  const seg = [];
  for (let k = 0; k < pts.length; k += 1) {
    const a = pts[k]; const b = pts[(k + 1) % pts.length]; const sag = 0.2 * (1 - clamp01(taut));
    for (let j = 0; j < 6; j += 1) { const u = j / 6; seg.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), a[2] + 0.04]); }
  }
  seg.push([pts[0][0], pts[0][1], pts[0][2] + 0.04]);
  return { id, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#d9b46a', paths: [seg], thick: 0.028, g: 160, float: 'a rope tied round nails on the wall', ...sh(o) };
}

/**
 * A rope tied round three nails a, b, c standing one under another (same x), led clear of the tags hanging under them: down the
 * right side at x + dx, in to b and out again, round c, and up the left side at x − dx back to a; a loop of the same cord round
 * each nail. The cord is a solid tubes body with sharp corners where it turns (straight), formed from its grains.
 */
export function ropeAround(id, [a, b, c], dx, o = {}) {
  const z = a[2] + 0.05; const x = a[0]; const R = x + dx; const L = x - dx;
  const path = [[x, a[1], z], [R, a[1], z], [R, b[1] + 0.035, z], [x, b[1] + 0.012, z], [R, b[1] - 0.035, z], [R, c[1], z], [x, c[1], z], [L, c[1], z], [L, a[1], z], [x, a[1], z]];
  return [
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#c9a35e', straight: true, paths: [path], thick: 0.03, g: 200, float: 'a rope tied round nails on the wall', ...sh(o) },
    ...[a, b, c].map((p, k) => ({ id: `${id}-loop${k}`, kind: 'ring', material: 'thread', channel: 2, tint: o.tint ?? '#c9a35e', pos: [p[0], p[1], z], radius: 0.07, thick: 0.018, g: 20, float: 'a loop of rope round a nail', ...sh(o) })),
  ];
}

// ---- the ruler --------------------------------------------------------------------------------------------------------------
/** The ruler's frame: x0 the zero mark, len the marked length for 0..maxN, far the unmarked stretch beyond, y its top. */
export function rulerFrame(x0, len, maxN, o = {}) {
  const y = o.y ?? BENCH_Y + 0.06; const z = o.z ?? 0;
  return { x0, len, maxN, far: o.far ?? 1.6, y, z, xOf: (n) => x0 + (len * n) / maxN, step: o.step ?? Math.max(1, maxN / 20), every: o.every ?? 5 };
}
/** The iron rule on its bench with its marks (every `every`-th longer) and numbers on a stone strip in front. */
export function ruler(id, R, labels, o = {}) {
  const s = sh(o); const { x0, len, far, y, z, maxN, step, every } = R; const x1 = x0 + len + far;
  const marks = []; for (let k = 0; k * step <= maxN + 1e-9; k += 1) { const x = R.xOf(k * step); const long = k % every === 0; marks.push([[x, y + 0.005, z + 0.1], [x, y + 0.005, z + 0.1 - (long ? 0.16 : 0.08)]]); }
  return [
    ...bench(`${id}bench`, x0 - 0.5, x1 + 0.4, BENCH_Y, { z, d: 0.8, ...s }),
    { id: `${id}-rule`, kind: 'slab', material: 'iron', channel: 1, tint: '#4a4f57', pos: [(x0 - 0.1 + x1) / 2, y - 0.03, z], size: [x1 - x0 + 0.1, 0.06, 0.24], g: 120, k: 0.6, ...s },
    { id: `${id}-marks`, kind: 'tubes', material: 'chalk', channel: 2, tint: '#f0ead8', paths: marks, thick: 0.01, g: 4 * marks.length, float: 'marks cut into the top of the iron rule', ...s },
    { id: `${id}-strip`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x0 + len / 2, BENCH_Y - 0.25, z + 0.43], size: [len + 0.5, 0.26, 0.04], g: 40, float: 'a number strip fixed to the front of the bench', ...s },
    ...labels.map((n) => txt(`${id}-n${n}`, String(n), [R.xOf(n), BENCH_Y - 0.25, z + 0.43 + 0.02 + 0.07], { h: o.h ?? 0.14, ink: 'chalk', ...s })),
  ];
}
/** The gold bead riding on the rule at value v (on the unmarked stretch: pass a world x with o.x). */
export const bead = (id, R, v, o = {}) => ({ id: `${id}-bead`, kind: 'spheres', material: 'gold', channel: 2, points: [[o.x ?? R.xOf(v), R.y + 0.09, R.z]], radius: 0.09, g: 60, ...sh(o) });
/** A sign plate "c > n" on a short iron post behind the rule at the mark of n (row k % 2 sits higher, so neighbours clear). */
export function sign(id, R, n, k, o = {}) {
  const x = R.xOf(n); const h = o.h ?? 0.12; const words = `c > ${n}`; const w = textWidth(words, h) + 0.16; const y = R.y + 0.34 + (k % (o.rows ?? 2)) * (o.rise ?? 0.3); const z = R.z - 0.22; const s = sh(o);
  return [
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [x, R.y - 0.06, z], b: [x, y - 0.1, z], thick: 0.012, g: 6, ...s },
    { id: `${id}-plate`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f47', pos: [x, y, z], size: [w, h + 0.08, 0.03], g: 14, ...s },
    txt(`${id}-w`, words, [x, y, z + 0.015 + 0.05 + 0.02], { h, ink: o.ink ?? 'chalk', ...s }),
  ];
}

// ---- bricks -------------------------------------------------------------------------------------------------------------------
/** A brick standing on the floor at [x, z]: stone, or gold when lit; its name on a plate at its foot. */
export function brick(id, x, z, name, lit, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-block`, kind: 'slab', material: lit ? 'gold' : 'stone', channel: 1, ...(lit ? { k: 1.2 } : { tint: '#a39888', k: 0.7 }), pos: [x, GROUND + 0.28, z], size: [0.62, 0.56, 0.4], g: 50, ...s },
    ...housePlate(`${id}name`, x, z + 0.42, name, { h: 0.18, ink: lit ? 'gold' : 'chalk', ...s }),
  ];
}

// ---- the postage stamp --------------------------------------------------------------------------------------------------------
/** A postage stamp w by h on a small wooden easel, centre c; perforation teeth along its edges; a printed coastline on it. */
export function stamp(id, c, w, h, coast, o = {}) {
  const s = sh(o); const [x, y, z] = c; const teeth = [];
  for (let k = 0; k <= 10; k += 1) { const u = lerp(-w / 2, w / 2, k / 10); teeth.push([x + u, y + h / 2, z], [x + u, y - h / 2, z]); }
  for (let k = 1; k < 8; k += 1) { const v = lerp(-h / 2, h / 2, k / 8); teeth.push([x - w / 2, y + v, z], [x + w / 2, y + v, z]); }
  return [
    { id: `${id}-card`, kind: 'slab', material: 'stone', channel: 1, tint: '#d8cdb4', pos: [x, y, z - 0.02], size: [w, h, 0.03], g: 60, float: 'a stamp resting on the ledge of its easel', ...s },
    { id: `${id}-teeth`, kind: 'spheres', material: 'stone', channel: 1, tint: '#efe6d0', points: teeth, radius: 0.03, g: 3 * teeth.length, float: 'perforation teeth round the edge of a stamp', ...s },
    { id: `${id}-coast`, kind: 'tubes', material: 'thread', channel: 2, tint: '#3a5a8a', paths: [coast.map(([u, v]) => [x + u * w * 0.42, y + v * h * 0.4, z + 0.08])], thick: 0.014, g: 70, float: 'a coastline printed on a stamp', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.3, y - h / 2 - 0.03, z - 0.08], b: [x + k * w * 0.45, GROUND, z - 0.4], thick: 0.03, g: 12, ...s })),
    { id: `${id}-ledge`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y - h / 2 - 0.03, z - 0.03], size: [w + 0.1, 0.05, 0.14], g: 12, ...s },
  ];
}
/** A coastline (our drawing): a closed wavy loop in unit coordinates. */
export const COAST = Object.freeze(range(41).map((k) => { const a = (2 * Math.PI * k) / 40; const r = 0.82 + 0.12 * Math.sin(5 * a) + 0.06 * Math.sin(11 * a + 1); return [r * Math.cos(a), r * Math.sin(a) * 0.9]; }));

// ---- the fence ------------------------------------------------------------------------------------------------------------------
/** A wooden fence round the rectangle x0..x1 (front at z1, back at z0): posts, and two rails along the back, sides and front. */
export function fence(id, x0, x1, z0, z1, o = {}) {
  const s = sh(o); const posts = []; const n = Math.max(2, Math.round((x1 - x0) / 0.7));
  for (let k = 0; k <= n; k += 1) posts.push([lerp(x0, x1, k / n), z1], [lerp(x0, x1, k / n), z0]);
  const rail = (yy) => [[x0, yy, z0], [x0, yy, z1], [x1, yy, z1], [x1, yy, z0], [x0, yy, z0]];
  return [
    { id: `${id}-posts`, kind: 'tubes', material: 'wood', channel: 1, paths: posts.map(([x, z]) => [[x, GROUND, z], [x, GROUND + 0.62, z]]), thick: 0.035, g: 8 * posts.length, ...s },
    { id: `${id}-rails`, kind: 'tubes', material: 'wood', channel: 1, straight: true, paths: [rail(GROUND + 0.25), rail(GROUND + 0.55)], thick: 0.025, g: 90, float: 'rails nailed to the fence posts', ...s },
  ];
}

// ---- the water mill ---------------------------------------------------------------------------------------------------------------
/** The mill: wheel at x, radius r, turned by angle; axle to a cam; helve on its pivot post; hammer head raised by lift. */
export function mill(id, x, r, angle, lift, o = {}) {
  const s = sh(o); const y = GROUND + r + 0.14; const z = o.z ?? -0.1; const xc = x + 1.0; const xp = x + 2.5; const xh = x + 1.55; const zf = z + 0.5;
  const spokes = range(8).map((k) => { const a = angle + (k * Math.PI) / 4; return [[x, y, z], [x + r * Math.cos(a), y + r * Math.sin(a), z]]; });
  const paddles = range(12).map((k) => { const a = angle + (k * Math.PI) / 6; return [[x + (r - 0.02) * Math.cos(a), y + (r - 0.02) * Math.sin(a), z], [x + (r + 0.16) * Math.cos(a), y + (r + 0.16) * Math.sin(a), z]]; });
  const headY = GROUND + 0.62 + 0.4 * clamp01(lift);
  return { anvil: [xh, GROUND + 0.42, zf], head: [xh, headY, zf], pieces: [
    { id: `${id}-rim`, kind: 'ring', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y, z], radius: r, thick: 0.05, g: 90, float: 'the rim of the wheel held by its spokes', ...s },
    { id: `${id}-spokes`, kind: 'tubes', material: 'wood', channel: 1, tint: '#7a5634', paths: spokes, thick: 0.035, g: 60, float: 'spokes of the wheel on its axle', ...s },
    { id: `${id}-paddles`, kind: 'tubes', material: 'wood', channel: 1, tint: '#5a3d26', paths: paddles, thick: 0.05, g: 60, float: 'paddles round the rim of the wheel', ...s },
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, z - 0.05], b: [xc, y, z - 0.05], thick: 0.05, g: 20, float: 'the axle carried by its two posts', ...s },
    ...[x - 0.02, xc].map((px, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [px, GROUND, z - 0.3], b: [px, y + 0.02, z - 0.08], thick: 0.07, g: 20, ...s })),
    { id: `${id}-cam`, kind: 'disc', material: 'iron', channel: 1, pos: [xc, y, z + 0.05], radius: 0.16, thick: 0.08, g: 16, float: 'a cam fixed on the turning axle', ...s },
    { id: `${id}-pivot`, kind: 'bar', material: 'wood', channel: 1, a: [xp, GROUND, zf], b: [xp, GROUND + 0.84, zf], thick: 0.07, g: 16, ...s },
    { id: `${id}-helve`, kind: 'bar', material: 'wood', channel: 1, a: [xp, GROUND + 0.86, zf], b: [xh + 0.1, headY + 0.08, zf], thick: 0.05, g: 20, float: 'the helve resting on its pivot post', ...s },
    { id: `${id}-head`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f47', pos: [xh, headY, zf], size: [0.22, 0.24, 0.22], g: 30, float: 'the hammer head on the end of its helve', ...s },
    { id: `${id}-anvil`, kind: 'slab', material: 'iron', channel: 1, tint: '#2e3238', pos: [xh, GROUND + 0.2, zf], size: [0.34, 0.4, 0.3], g: 30, ...s },
  ] };
}
/** Water running under the wheel at x: grains drifting along the race. */
export const race = (id, x, r, l, o = {}) => ({ id, kind: 'cloud', material: 'water', body: false, g: o.g ?? 500, ...sh(o), points: (j) => {
  const h = (q) => { const v = Math.sin(j * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); };
  const u = (h(1) + l * 0.5) % 1; return [x - r - 0.4 + u * (2 * r + 0.8), GROUND + 0.06 + 0.05 * Math.sin(u * 9 + j), -0.1 + (h(2) - 0.5) * 0.5];
} });
/** The paper scroll on the floor from x0 to x1, z its middle. */
export const scroll = (id, x0, x1, z, o = {}) => ({ id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: '#e6dcc6', pos: [(x0 + x1) / 2, GROUND + 0.015, z], size: [x1 - x0, 0.03, 0.42], g: 80, ...sh(o) });

// ---- a rule for back and forth ------------------------------------------------------------------------------------------------
/** A brass rule from x0 to x1 at height y for the interval (0, 1), on two wooden posts; xOf([p, q]) places a fraction. */
export function unitRule(id, x0, x1, y, z, o = {}) {
  const s = sh(o);
  return { xOf: ([p, q]) => x0 + ((x1 - x0) * p) / q, y, z, pieces: [
    { id: `${id}-rule`, kind: 'bar', material: 'brass', channel: 1, a: [x0, y, z], b: [x1, y, z], thick: 0.035, g: 60, ...s },
    ...[x0, x1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z], b: [x, y - 0.02, z], thick: 0.04, g: 12, ...s })),
  ] };
}
