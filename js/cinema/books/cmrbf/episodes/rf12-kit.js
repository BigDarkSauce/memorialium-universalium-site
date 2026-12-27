/**
 * Station rf12 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf11's kits (read only:
 * floor, slates, text, the upright board, the open water cups, the sand tray, the hearth). New here, each built as the real
 * thing is (sources in the films' credits):
 * - a pegboard (a quincunx, as a Galton board is built): an upright wooden back on two feet, ten rows of brass pegs on a
 *   triangular grid (each lower peg centred under a gap of the row above), a brass funnel fixed to its top edge, eleven bins
 *   divided by wooden slats on a wooden shelf; salt grains fall along seeded walks and settle in the bins, one grain dyed;
 * - a sheet of blotting paper (unsized, cotton-rich, a pale slab) on a low wooden drawing board, a glass dropper held in a
 *   brass stand above it, and ink as grains spread to the computed width √(2Dt), the total number of grains never changing;
 * - a row of open cups whose stone feet are joined by glass tubes (the discrete equation), a brass tap on a post as a source;
 * - a strip of wet paper ruled into 20 cells with a wax line laid across it, ink grains standing on each cell in proportion
 *   to its computed signal, a dropper refilling the drops;
 * - a meadow (a long earth slab) with fires as grains standing as tall as the computed activator, smoke over them as high as
 *   the inhibitor, and rings of stones round the peaks (the hold and the second dive).
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP } from './rf11-kit.js';
import { cup } from './rf03-kit.js';
import { tray, onSand, hearth } from './rf08-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, cup, tray, onSand, hearth };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- the board: plots on its face ----------------------------------------------------------------------------------------
/** A plot on the board's face: x in [0, 1] across 2.0 world units, y from the base (world units per unit). */
export const PB = Object.freeze({ x0: PL.cx - 1.0, w: 2.0, base: TOP + 0.55 });
export const bP = (x, y, sy = 1, h = 0.02, base = PB.base) => [PB.x0 + PB.w * x, base + sy * y, BZ + h];
/** The upright board alone. */
export const plotBoard = (id) => board(`${id}-bd`, PL.cx, PL.w, PL.h);
/** Brass bars standing on the plot's base line (heights already in world units; negative hang below). */
export function bars(id, hs, o = {}) {
  const n = hs.length; const base = o.base ?? PB.base;
  return { id, float: FL, kind: 'tubes', material: o.material ?? 'brass', channel: o.channel ?? 2, tint: o.tint, straight: true, paths: hs.map((h, i) => { const x = PB.x0 + PB.w * ((i + 0.5) / n); return [[x, base, BZ + 0.02], [x, base + (Math.abs(h) < 0.004 ? 0.004 : h), BZ + 0.02]]; }), thick: o.thick ?? Math.min(0.03, 0.5 / n), g: o.g ?? 6 * n, ...sh(o) };
}
/** A chalk (or brass) line along plot points [x, y] (y in world units above the base). */
export const curve = (id, pts, o = {}) => ({ id, float: FL, kind: 'tubes', material: o.material ?? 'chalk', channel: o.channel ?? 1, tint: o.tint, paths: (Array.isArray(pts[0][0]) ? pts : [pts]).map((q) => q.map(([x, y]) => bP(x, y, 1, o.h ?? 0.018, o.base ?? PB.base))), thick: o.thick ?? 0.008, g: o.g ?? 60, ...(o.straight ? { straight: true } : {}), ...sh(o) });
/** The plot's base line (chalk). */
export const baseLine = (id, o = {}) => curve(id, [[0, 0], [1, 0]], { straight: true, thick: 0.006, ...o });

// ---- the pegboard ----------------------------------------------------------------------------------------------------------
export const QB = Object.freeze({ cx: -3.45, z: 0.1, dx: 0.2, row0: TOP + 2.35, dy: 0.15, rows: 10, shelf: TOP + 0.16, slat: 0.62, w: 2.7, h: 2.75 });
/** World point of walk position s after k steps (k = 0 at the funnel's mouth, k = 10 in the bins). */
export const qAt = (s, k) => [QB.cx + (s * QB.dx) / 2, QB.row0 - k * QB.dy + 0.07, QB.z + 0.08];
const binX = (m) => QB.cx + (m - 5) * QB.dx;
/** The board, pegs, funnel, shelf and slats. */
export function pegboard(id, o = {}) {
  const { cx, z, w, h } = QB;
  const pegs = []; for (let k = 0; k < QB.rows; k += 1) for (let j = 0; j <= k; j += 1) pegs.push([cx + (j - k / 2) * QB.dx, QB.row0 - k * QB.dy, z + 0.045]);
  return [
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3828', pos: [cx, TOP + 0.08 + h / 2, z - 0.04], size: [w, h, 0.05], g: 160, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#35291f', pos: [cx + k * (w / 2 - 0.2), TOP + 0.04, z - 0.04], size: [0.16, 0.08, 0.6], g: 30, ...sh(o) })),
    { id: `${id}-pegs`, float: 'brass pegs driven into the board', kind: 'spheres', material: 'brass', channel: 1, points: pegs, radius: 0.026, g: 3 * pegs.length, ...sh(o) },
    { id: `${id}-funnel`, float: 'a brass funnel fixed to the board above the first peg', kind: 'lathe', material: 'brass', channel: 1, pos: [cx, QB.row0 + 0.12, z + 0.08], profile: [[0.03, 0], [0.04, 0], [0.2, 0.22], [0.19, 0.23], [0.03, 0.015]], g: 30, ...sh(o) },
    { id: `${id}-shelf`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [cx, QB.shelf - 0.02, z + 0.08], size: [11 * QB.dx + 0.1, 0.04, 0.2], g: 40, float: 'a shelf fixed to the board', ...sh(o) },
    { id: `${id}-slats`, float: 'wooden slats fixed to the board between the bins', kind: 'tubes', material: 'wood', channel: 1, tint: '#6a5038', straight: true, paths: range(12).map((m) => [[binX(m) - QB.dx / 2, QB.shelf, z + 0.08], [binX(m) - QB.dx / 2, QB.shelf + QB.slat, z + 0.08]]), thick: 0.016, g: 60, ...sh(o) },
  ];
}
/**
 * The salt: grains[j] is a seeded walk; grain j leaves the funnel at go + j·gap and falls one row every `per` seconds; landed
 * grains heap in their bins. heap(m) gives a bin's fill fraction for the grains not drawn (counts / 252 when all landed).
 */
export function salt(id, grains, l, o = {}) {
  const go = o.go ?? 0; const gap = o.gap ?? 0.035; const per = o.per ?? 0.12; const n = grains.length;
  const landed = Array(11).fill(0);
  const pos = grains.map((path, j) => {
    const s = (l - go - j * gap) / per;
    if (s <= 0) return [QB.cx + (hash(j, 5) - 0.5) * 0.12, QB.row0 + 0.17 + 0.12 * hash(j, 7), QB.z + 0.08];
    if (s >= 10) { const m = (path[10] + 10) / 2; const k = landed[m]; landed[m] += 1; return [binX(m) + (hash(j, 9) - 0.5) * (QB.dx - 0.05), QB.shelf + 0.012 + 0.0105 * k, QB.z + 0.05 + 0.06 * hash(j, 11)]; }
    const k = Math.floor(s); const u = s - k; const a = qAt(path[k], k); const b = qAt(path[k + 1], k + 1);
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.05 * Math.sin(Math.PI * u), a[2]];
  });
  return { id, kind: 'cloud', material: 'salt', body: false, g: n, k: 0.9, points: (j) => pos[j % n], ...sh(o) };
}
/** Salt heaps in the bins at fractions fr[m] of the slat height (for the whole crowd, beyond the grains drawn). */
export function heaps(id, fr, o = {}) {
  return { id, kind: 'cloud', material: 'salt', body: false, g: o.g ?? 900, k: 0.9, points: (j) => { const m = j % 11; const hh = clamp01(fr[m]) * (QB.slat - 0.05); const u = hash(j, 13); return [binX(m) + (hash(j, 15) - 0.5) * (QB.dx - 0.05), QB.shelf + 0.01 + hh * Math.sqrt(u), QB.z + 0.04 + 0.08 * hash(j, 17)]; }, ...sh(o) };
}
/** One grain dyed with ink, its place after s rows along `path` (s may be fractional), and the thread of where it went. */
export function marked(id, path, s, o = {}) {
  const k = Math.min(9, Math.floor(Math.max(0, s))); const u = Math.min(1, Math.max(0, s) - k);
  const a = qAt(path[k], k); const b = qAt(path[k + 1], k + 1); const p = s >= 10 ? [binX((path[10] + 10) / 2), QB.shelf + 0.05, QB.z + 0.12] : [lerp(a[0], b[0], u), lerp(a[1], b[1], u), QB.z + 0.12];
  const trail = range(Math.min(10, Math.floor(Math.max(0, s))) + 1).map((q) => [qAt(path[q], q)[0], qAt(path[q], q)[1], QB.z + 0.11]);
  return [
    { id: `${id}-grain`, float: 'a dyed grain falling between the pegs', kind: 'spheres', material: 'glass', channel: 3, tint: '#3c4fd0', points: [p], radius: 0.035, g: 20, ...sh(o) },
    ...(trail.length > 1 ? [{ id: `${id}-trail`, float: 'a thread marking the dyed grain\'s path', kind: 'tubes', straight: true, material: 'thread', channel: 3, tint: '#5a6cf0', paths: [[...trail, p]], thick: 0.008, g: 40, ...sh(o) }] : []),
  ];
}
export const binTop = (m, fr) => [binX(m), QB.shelf + QB.slat + 0.08, QB.z + 0.12];

// ---- blotting paper, dropper and ink ----------------------------------------------------------------------------------------
export const PP = Object.freeze({ cx: -3.45, cz: 0.35, w: 2.9, d: 1.5, y: TOP + 0.075, s: 0.13 });
/** The drawing board and the sheet of blotting paper on it. */
export function paper(id, o = {}) {
  const { cx, cz, w, d } = PP;
  return [
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3828', pos: [cx, TOP + 0.03, cz], size: [w + 0.2, 0.06, d + 0.2], g: 80, ...sh(o) },
    { id: `${id}-sheet`, kind: 'slab', material: 'chalk', channel: 1, tint: '#44574d', pos: [cx, TOP + 0.067, cz], size: [w, 0.014, d], g: 160, ...sh(o) },
  ];
}
/** A glass dropper held in a brass stand, its tip above (x, z) of the paper. */
export function dropper(id, x, z, o = {}) {
  const tip = PP.y + (o.lift ?? 0.55); const sx = x + 0.55;
  return [
    { id: `${id}-glass`, kind: 'lathe', material: 'glass', channel: 1, tint: '#d8eef6', pos: [x, tip, z], profile: [[0.005, 0], [0.012, 0], [0.03, 0.12], [0.03, 0.4], [0.026, 0.4], [0.026, 0.12], [0.008, 0.012]], g: 40, ...sh(o) },
    { id: `${id}-bulb`, kind: 'lathe', material: 'wood', channel: 1, tint: '#3a2418', pos: [x, tip + 0.4, z], profile: [[0, 0], [0.036, 0], [0.05, 0.06], [0.04, 0.13], [0, 0.15]], g: 20, ...sh(o) },
    { id: `${id}-clamp`, kind: 'ring', material: 'brass', channel: 1, pos: [x, tip + 0.3, z], rot: [Math.PI / 2, 0, 0], radius: 0.036, thick: 0.01, g: 10, ...sh(o) },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.04, tip + 0.3, z], b: [sx, tip + 0.3, z], thick: 0.016, g: 10, ...sh(o) },
    { id: `${id}-post`, kind: 'bar', material: 'brass', channel: 1, a: [sx, TOP + 0.075, z], b: [sx, tip + 0.32, z], thick: 0.02, g: 12, ...sh(o) },
    { id: `${id}-foot`, kind: 'lathe', material: 'brass', channel: 1, pos: [sx, TOP + 0.074, z], profile: [[0, 0], [0.12, 0], [0.11, 0.02], [0.03, 0.035], [0, 0.04]], g: 16, ...sh(o) },
  ];
}
/**
 * Ink on the paper: n grains spread as a disc whose radial spread is sigma (world), centred at (x, z), the same count always;
 * under them the wet stain the ink has soaked, out to one sigma.
 */
export function inkSpot(id, x, z, sigma, o = {}) {
  const sg = Math.max(0.01, sigma); const n = o.g ?? 900;
  return [{ id: `${id}-stain`, float: 'ink soaked into the paper', kind: 'water', material: 'ink', channel: 2, pos: [x, PP.y + 0.002, z], radius: Math.min(PP.d / 2 - 0.04, sg), ripples: 0, g: 30, ...sh(o) }, { id, kind: 'cloud', material: 'ink', body: false, g: n, k: 0.8, points: (j) => { const r = sg * Math.sqrt(-2 * Math.log(1 - 0.98 * hash(j, 21))); const a = hash(j, 23) * Math.PI * 2; return [x + Math.min(PP.w / 2 - 0.05, r) * Math.cos(a), PP.y + 0.004, z + Math.max(-PP.d / 2 + 0.05, Math.min(PP.d / 2 - 0.05, r * Math.sin(a)))]; }, ...sh(o) }];
}
/** A thread ring laid on the paper at radius r round (x, z) (marks a computed width). */
export const paperRing = (id, x, z, r, o = {}) => ({ id, float: 'a thread ring laid on the paper', kind: 'ring', material: 'thread', channel: 2, tint: o.tint ?? '#e0b04a', pos: [x, PP.y + 0.006, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.006, g: 40, ...sh(o) });

// ---- the row of joined cups ----------------------------------------------------------------------------------------------
export const CR = Object.freeze({ x0: -5.15, dx: 0.56, z: 0.35, r: 0.2, H: 1.4, sy: 0.55 });
export const cupX = (i) => CR.x0 + i * CR.dx;
/** n cups holding levels (in the model's units; world height sy·level), their stone feet joined by glass tubes. */
export function cupRow(id, levels, o = {}) {
  const n = levels.length;
  return [
    ...levels.flatMap((v, i) => cup(`${id}${i}`, cupX(i), CR.z, CR.r, CR.H, Math.max(0, Math.min(CR.H - 0.1, CR.sy * v)), { g: 30, ...sh(o) })),
    ...range(n - 1).map((i) => ({ id: `${id}-tube${i}`, kind: 'bar', material: 'glass', channel: 1, tint: '#e6f2f7', a: [cupX(i) + CR.r * 1.1, TOP + 0.03, CR.z], b: [cupX(i + 1) - CR.r * 1.1, TOP + 0.03, CR.z], thick: 0.022, g: 10, ...sh(o) })),
  ];
}
/** A brass tap on a wooden post pouring into cup i (the source). */
export function tap(id, i, pour, l, o = {}) {
  const x = cupX(i); const px = x - 0.42; const y = TOP + CR.H + 0.35;
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [px, TOP, CR.z - 0.3], b: [px, y + 0.05, CR.z - 0.3], thick: 0.05, g: 16, ...sh(o) },
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [px, y, CR.z - 0.3], b: [x, y, CR.z - 0.05], thick: 0.03, g: 12, ...sh(o) },
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x, y, CR.z - 0.05], b: [x, y - 0.1, CR.z - 0.05], thick: 0.03, g: 8, ...sh(o) },
    ...(pour ? [{ id: `${id}-drops`, kind: 'cloud', material: 'water', body: false, g: 40, k: 0.6, points: (j) => { const u = (hash(j, 31) + l * 1.3) % 1; return [x + (hash(j, 33) - 0.5) * 0.02, y - 0.12 - u * 0.4, CR.z - 0.05]; }, ...sh(o) }] : []),
  ];
}

// ---- the wet strip with its wax line ---------------------------------------------------------------------------------------
export const WS = Object.freeze({ x0: -5.55, cell: 0.185, z: 0.4, d: 0.5, y: TOP + 0.075 });
export const stripX = (i) => WS.x0 + (i + 0.5) * WS.cell;
/** The board, the wet paper strip of 20 cells, its chalk rules, and the wax line between cells 9 and 10 (width 0..1: scraped). */
export function strip(id, wax, o = {}) {
  const x1 = WS.x0 + 20 * WS.cell; const cx = (WS.x0 + x1) / 2;
  return [
    { id: `${id}-board`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3828', pos: [cx, TOP + 0.03, WS.z], size: [20 * WS.cell + 0.2, 0.06, WS.d + 0.2], g: 60, ...sh(o) },
    { id: `${id}-paper`, kind: 'slab', material: 'chalk', channel: 1, tint: '#44574d', pos: [cx, TOP + 0.067, WS.z], size: [20 * WS.cell, 0.014, WS.d], g: 120, ...sh(o) },
    { id: `${id}-rules`, float: 'chalk rules drawn on the paper', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: range(19).filter((i) => i !== 9).map((i) => [[WS.x0 + (i + 1) * WS.cell, WS.y + 0.002, WS.z - WS.d / 2 + 0.02], [WS.x0 + (i + 1) * WS.cell, WS.y + 0.002, WS.z + WS.d / 2 - 0.02]]), thick: 0.004, g: 40, ...sh(o) },
    ...(wax > 0.02 ? [{ id: `${id}-wax`, kind: 'slab', material: 'wax', channel: 1, tint: '#f0deb5', pos: [WS.x0 + 10 * WS.cell, WS.y + 0.012 * wax, WS.z], size: [0.05, 0.024 * wax, WS.d - 0.02], g: 30, float: 'a wax line laid on the paper', ...sh(o) }] : []),
  ];
}
/**
 * Ink grains on each cell, `per` grains for each unit of its positive signal (cells below zero hold none); grains not needed
 * wait inside the board, unseen, so the ink on the paper is as much as the signal.
 */
export function stripInk(id, S, per, o = {}) {
  const n = o.g ?? 2000; const want = S.map((v) => Math.round(Math.max(0, v) * per)); const start = []; let c = 0;
  for (const k of want) { start.push(c); c += k; }
  return { id, kind: 'cloud', material: 'ink', body: false, g: n, k: 0.8, points: (j) => {
    let i = -1; for (let q = 0; q < 20; q += 1) if (j >= start[q] && j < start[q] + want[q]) { i = q; break; }
    if (i < 0) return [stripX(10), TOP + 0.03, WS.z];
    return [stripX(i) + (hash(j, 41) - 0.5) * (WS.cell - 0.03), WS.y + 0.004, WS.z + (hash(j, 43) - 0.5) * (WS.d - 0.06)];
  }, ...sh(o) };
}

// ---- the meadow of fires ---------------------------------------------------------------------------------------------------
export const MD = Object.freeze({ x0: -5.4, x1: -1.85, z: 0.3, d: 0.8, y: TOP + 0.06 });
/** The meadow: a long slab of earth. len (0..1) of the full width, starting at x0; dz shifts it back. */
export function meadow(id, len = 1, dz = 0, o = {}) {
  const w = (MD.x1 - MD.x0) * len; const cx = MD.x0 + w / 2;
  return [{ id: `${id}-earth`, kind: 'slab', material: 'earth', channel: 1, tint: '#2f3f24', pos: [cx, TOP + 0.03, MD.z + dz], size: [w, 0.06, MD.d], g: Math.round(120 * len) + 30, ...sh(o) }];
}
/**
 * Fires along the meadow for the activator profile x (cells across the meadow's width w): grains stand as tall as
 * hx·(x − lo) at each cell; smoke above, hy·y; stones ring each peak cell.
 */
export function fires(id, x, y, peaks, o = {}) {
  const n = x.length; const len = o.len ?? 1; const dz = o.dz ?? 0; const w = (MD.x1 - MD.x0) * len; const cell = w / n;
  const lo = o.lo ?? Math.min(...x); const hx = o.hx ?? 0.22; const hy = o.hy ?? 0.08; const flat = o.flat ?? false;
  const cxAt = (i) => MD.x0 + (i + 0.5) * cell; const weights = x.map((v) => (flat ? 1 : Math.max(0.02, v - lo) ** (o.sharp ?? 1)));
  const tot = weights.reduce((a, b) => a + b, 0); const cum = []; let c = 0; for (const v of weights) { c += v / tot; cum.push(c); }
  const pick = (u) => { const i = cum.findIndex((q) => q >= u); return i < 0 ? n - 1 : i; };
  const ng = o.g ?? 1100;
  return [
    { id: `${id}-fire`, kind: 'cloud', material: 'fire', body: false, g: ng, k: 1.3, points: (j) => { const i = pick((j + 0.5) / ng); const hh = flat ? 0.12 : 0.08 + hx * Math.max(0, x[i] - lo); const u = hash(j, 51); return [cxAt(i) + (hash(j, 53) - 0.5) * cell * 0.9, MD.y + 0.02 + u * hh, MD.z + dz + (hash(j, 55) - 0.5) * 0.12 * (1 - u)]; }, ...sh(o) },
    ...(o.smoke === false ? [] : [{ id: `${id}-smoke`, kind: 'cloud', material: 'smoke', body: false, g: Math.round(ng * 0.5), k: 0.8, points: (j) => { const i = j % n; return [cxAt(i) + (hash(j, 57) - 0.5) * cell * 1.4, MD.y + 0.5 + hy * y[i] * hash(j, 59) + 0.15 * hash(j, 61), MD.z + dz - 0.1 + (hash(j, 63) - 0.5) * 0.3]; }, ...sh(o) }]),
    ...peaks.map((i, k) => ({ id: `${id}-stones${k}`, kind: 'ring', material: 'stone', channel: 1, tint: '#7a7268', pos: [cxAt(i), MD.y + 0.02, MD.z + dz], rot: [Math.PI / 2, 0, 0], radius: Math.min(0.14, cell * 1.6), thick: 0.025, g: 24, ...sh(o) })),
  ];
}
/** The world x of cell i on a meadow of n cells and fraction len. */
export const fireX = (i, n, len = 1) => MD.x0 + (i + 0.5) * ((MD.x1 - MD.x0) * len) / n;
