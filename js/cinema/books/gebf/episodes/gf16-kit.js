/**
 * Station gf16 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf15's kit (the tape rig, the slate, kerbs, boards) and gf13's
 * ink stripe, read-only.
 *   the ledger: a dark page on a wooden cover on two legs (gf13's ledger), one row per program and one column per input,
 *     1 for halts and 0 for loops in chalk; the diagonal striped with ink grains; the flipped row D in gold below a ruled gap.
 *   the canal lock, drawn cut open along its length: a stone back wall, three stone beds stepping down (the upper reach, the
 *     chamber, the lower reach), one solid body of water in each from its bed to its level with the lit surface on top, and a
 *     wooden gate at each end of the chamber with its balance beam on top (a pound lock: mitre gates close against the higher
 *     water, paddles fill or drain the chamber, the boat rises or falls with it). The near wall is left out so the water reads.
 *   the boat: a wooden hull (a side profile extruded across the canal), a mast; its cargo is named on the kerb below it.
 *   the easel and its sheet: two wooden legs and a back leg, a dark sheet of numbered square cells; the figure painter's
 *     brass arm on a stand carries a brush to the cell it paints; a painted cell holds a patch of red ink, a ground cell a
 *     patch of slate blue. Where a set has no ground painter, an empty stand.
 *   the notary's desk: a wooden desk on four legs, a stack of papers, a seal press (an iron frame, a screw, a brass matrix
 *     that presses the wax: seals were struck in lever and screw presses), sealed papers with red wax discs.
 *   the lighthouse: a stone tower turned on a lathe, a gallery ring, a glazed lantern with a lamp, a beam of light grains; a
 *     keeper's logbook open on a stone ledge in front, ship lights on the horizon, a clock on the ledge.
 * Words stand beside the things on plaques, kerbs, boards or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, tape, head, gearTurn, RIG, cellX } from './gf15-kit.js';
import { inkRings } from './gf13-kit.js';
import { inkwell } from './gf06-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, range, SLATE, tape, head, gearTurn, RIG, cellX, inkRings };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const WATER = '#4aa3e0';
export const INK_RED = '#8a2a1e'; export const GROUND_BLUE = '#3a5a78';

// ---- the ledger ------------------------------------------------------------------------------------------------------------
/** The ledger's frame: x centre, top of the page, cell width, row height, depth. */
export const LED = Object.freeze({ x: -2.45, top: GROUND + 3.35, cw: 0.48, rh: 0.34, z: -0.3, w: 4.1, h: 0.2 });
const LLEFT = LED.x - LED.w / 2;
/** Centre of cell (r, c): r = -1 is the header row, r = 0..5 the programs, r = 7 the row D (below a gap). */
export const ledCell = (r, c) => [LLEFT + 1.45 + c * LED.cw, LED.top - 0.3 - (r + 1) * LED.rh, LED.z + 0.025 + 0.05 + 0.08];
export const ledLabel = (r) => [LLEFT + 0.7, ledCell(r, 0)[1], ledCell(r, 0)[2]];
const LH = 9 * LED.rh + 0.35; const LYC = LED.top - LH / 2;
/** The ledger body: cover, page, two legs, the ruled line above D. */
export function ledgerBody(id, o = {}) {
  const s = sh(o); const gapY = (ledCell(5, 0)[1] + ledCell(7, 0)[1]) / 2;
  return [
    { id: `${id}-cover`, kind: 'slab', material: 'wood', channel: 1, pos: [LED.x, LYC, LED.z - 0.05], size: [LED.w + 0.2, LH + 0.2, 0.06], g: 80, ...s },
    { id: `${id}-page`, kind: 'slab', material: 'stone', tint: '#24262b', channel: 1, pos: [LED.x, LYC, LED.z], size: [LED.w, LH, 0.05], g: 120, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [LED.x + k * 1.5, LYC - LH / 2 + 0.05, LED.z - 0.1], b: [LED.x + k * 1.75, GROUND, LED.z + 0.25], thick: 0.04, g: 16, ...s })),
    { id: `${id}-rule`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[LLEFT + 0.25, gapY, LED.z + 0.085], [LLEFT + LED.w - 0.25, gapY, LED.z + 0.085]]], thick: 0.012, g: 30, float: 'a chalk line ruled on the page', ...s },
  ];
}
/**
 * A row of one-character values as text bodies set in the mono cells of the ledger (4 cells to a column): one body for the
 * plain values and one for the gold ones, so a row costs two bodies. Returns [plain, gold] (either may be null).
 */
export const rowText = (id, r, vals, gold, o = {}) => {
  const h = o.h ?? LED.h; const step = Math.round(LED.cw / (0.6 * h)); const line = (keep) => vals.map((v, c) => (keep(c) ? String(v) : ' ')).join(' '.repeat(step - 1)).replace(/\s+$/u, '');
  // a mono body's first letter is centred 0.5 em in from its pos
  const p0 = ledCell(r, 0); const pos = [p0[0] - 0.5 * h, p0[1], p0[2]]; const sh2 = sh(o);
  const plain = line((c) => !gold(c)); const g = line(gold);
  return [plain.trim() ? txt(`${id}`, plain, pos, { h, align: 'left', ink: o.ink ?? 'chalk', ...sh2 }) : null, g.trim() ? txt(`${id}g`, g, pos, { h, align: 'left', ink: 'gold', ...sh2 }) : null];
};
/** The ledger's words: column heads, row names, the rows shown, the D row. */
export function ledgerWords(id, names, rows, o = {}) {
  const s = sh(o); const out = [];
  out.push(txt(`${id}-hx`, 'input', [ledLabel(-1)[0], ledCell(-1, 0)[1], ledCell(-1, 0)[2]], { h: 0.14, ink: 'chalk', ...s }));
  out.push(...rowText(`${id}-h`, -1, rows[0].map((_, c) => c), () => false, { h: 0.2, ...s }).filter(Boolean));
  rows.forEach((row, r) => {
    out.push(txt(`${id}-n${r}`, names[r], ledLabel(r), { h: 0.15, ink: 'chalk', ...s }));
    if (o.shown !== false) out.push(...rowText(`${id}-r${r}`, r, row, (c) => (o.gold ? o.gold(r, c) : false), s).filter(Boolean));
  });
  if (o.D) {
    const sd = sh(o.Dfrom !== undefined ? { from: o.Dfrom } : {});
    out.push(txt(`${id}-dn`, 'D', ledLabel(7), { h: 0.18, ink: 'gold', ...sd }));
    out.push(...rowText(`${id}-d`, 7, o.D, () => true, sd).filter(Boolean));
  }
  return out;
}
const circle = (c, R, n = 18) => Array.from({ length: n + 1 }, (_, k) => [c[0] + R * Math.cos((2 * Math.PI * k) / n), c[1] + R * Math.sin((2 * Math.PI * k) / n), c[2]]);
/**
 * The diagonal's stripe as a short stroke of ink-blue under each striped cell, drawn on the page (one body). gf13's inkRings puts
 * ink grains there, but ink grains drift with their material's motion and, at this size, cross the digits; a stroke stays put.
 */
export const inkStrokes = (id, cells, o = {}) => (cells.length ? { id, kind: 'tubes', material: 'iron', channel: 1, tint: '#3d5bd0', straight: true, paths: cells.map(([r, c]) => { const p = ledCell(r, c); return [[p[0] - 0.14, p[1] - 0.15, LED.z + 0.085], [p[0] + 0.14, p[1] - 0.15, LED.z + 0.085]]; }), thick: 0.022, g: 20 * cells.length, float: 'ink strokes drawn on the page', ...sh(o) } : null);
/** Wax-red rings drawn on the page round ledger cells [[r, c], ...] (D against row e at column e): one body for all of them. */
export const clashRings = (id, cells, o = {}) => (cells.length ? { id, kind: 'tubes', material: 'brass', channel: 2, tint: '#b8402a', paths: cells.map(([r, c]) => { const p = ledCell(r, c); return circle([p[0], p[1], LED.z + 0.085], 0.19); }), thick: 0.014, g: 30 * cells.length, float: 'rings drawn on the page', ...sh(o) } : null);

/**
 * An ink pot on a stone column: gf06's inkwell with its blown-glass well exchanged for a turned brass cup (wall up the outside
 * and back down the inside), the ink a pool standing in it (opaque brass costs far less to draw on this stage than glass).
 */
export const inkPot = (id, foot, o = {}) => inkwell(id, foot, { height: o.height ?? 0.95, ...sh(o) }).map((p) => (p.id === `${id}-well`
  ? { ...p, material: 'brass', profile: [[0, 0], [0.15, 0], [0.16, 0.03], [0.16, 0.13], [0.145, 0.13], [0.145, 0.03], [0, 0.02]] }
  : p));

// ---- the canal lock --------------------------------------------------------------------------------------------------------
/** x ranges of the upper reach, the chamber and the lower reach; bed tops; the water levels; the depth of the cut. */
export const LOCK = Object.freeze({ x0: -4.75, g1: -3.55, g2: -1.55, x1: 0.15, z: 0.0, d: 0.9, upperBed: GROUND + 0.8, lowBed: GROUND + 0.12, hi: GROUND + 1.22, lo: GROUND + 0.5, wall: GROUND + 1.5 });
const waterBlock = (id, x0, x1, y0, y1, o = {}) => (y1 - y0 > 0.01 ? [
  // one solid body of water from the bed to the level (an extruded block standing upright, as gf14's cistern), so a hull may sit in it
  { id: `${id}-body`, kind: 'extrude', material: 'glass', channel: 2, tint: WATER, pos: [(x0 + x1) / 2, (y0 + y1) / 2, LOCK.z + 0.11], rot: [-Math.PI / 2, 0, 0], outline: [[-(x1 - x0) / 2, -(LOCK.d - 0.34) / 2], [(x1 - x0) / 2, -(LOCK.d - 0.34) / 2], [(x1 - x0) / 2, (LOCK.d - 0.34) / 2], [-(x1 - x0) / 2, (LOCK.d - 0.34) / 2]], depth: y1 - y0, bevel: 0.005, g: 90, float: 'water standing in its reach', ...sh(o) },
  { id: `${id}-top`, kind: 'band', material: 'glass', channel: 2, tint: '#a8dcff', path: [[x0 + 0.02, y1 + 0.006, LOCK.z + 0.11], [x1 - 0.02, y1 + 0.006, LOCK.z + 0.11]], width: LOCK.d - 0.4, flat: true, g: 40, float: 'the lit surface lying on the water', ...sh(o) },
] : []);
/**
 * The lock at chamber level y (between LOCK.lo and LOCK.hi); open1 / open2 swing the upper and lower gates open (0 shut, 1 open).
 * The upper gate stands on the upper bed's step, the lower gate on the chamber floor.
 */
export function lock(id, y, open1, open2, o = {}) {
  const s = sh(o); const { x0, g1, g2, x1, z, d, upperBed, lowBed, hi, lo, wall } = LOCK;
  const gate = (k, x, base, open) => {
    const b = (k ? 1 : -1) * clamp01(open) * 1.5; const H = wall - base - 0.05; const half = (d - 0.16) / 2; const hz = z - d / 2 + 0.08;
    return [
      { id: `${id}-gate${k}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x + half * Math.sin(b), base + H / 2, hz + half * Math.cos(b)], size: [0.1, H, d - 0.16], rot: [0, b, 0], g: 60, float: 'the gate hung on its heel post', ...s },
      { id: `${id}-beam${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [x, wall + 0.02, hz], b: [x + (k ? 1 : -1) * 0.8 * Math.cos(b * 0.5), wall + 0.02, hz + 0.8 * Math.abs(Math.sin(b * 0.5))], thick: 0.06, g: 20, float: 'the balance beam resting on the gate', ...s },
      { id: `${id}-heel${k}`, kind: 'bar', material: 'iron', channel: 1, a: [x, base, hz - 0.035], b: [x, wall + 0.05, hz - 0.035], thick: 0.05, g: 14, ...s },
    ];
  };
  return [
    { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#4f4a44', pos: [(x0 + x1) / 2, (GROUND + wall) / 2, z - d / 2 - 0.08], size: [x1 - x0, wall - GROUND, 0.16], g: 120, ...s },
    { id: `${id}-bedU`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [(x0 + g1) / 2, (GROUND + upperBed) / 2, z], size: [g1 - x0, upperBed - GROUND, d], g: 60, ...s },
    { id: `${id}-bedC`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [(g1 + g2) / 2, (GROUND + lowBed) / 2, z], size: [g2 - g1, lowBed - GROUND, d], g: 40, ...s },
    { id: `${id}-bedL`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [(g2 + x1) / 2, (GROUND + lowBed) / 2, z], size: [x1 - g2, lowBed - GROUND, d], g: 40, ...s },
    ...waterBlock(`${id}-wU`, x0, g1 - 0.06, upperBed + 0.05, hi, o),
    ...waterBlock(`${id}-wC`, g1 + 0.06, g2 - 0.06, lowBed + 0.05, y, o),
    { id: `${id}-pool`, kind: 'water', material: 'water', channel: 2, pos: [(g1 + g2) / 2, y + 0.008, z + 0.11], radius: d / 2 - 0.2, ripples: 2, g: 120, k: 0.9, float: 'the water surface in the chamber', ...s },
    ...waterBlock(`${id}-wL`, g2 + 0.06, x1, lowBed + 0.05, lo, o),
    ...gate(0, g1, upperBed + 0.05, open1),
    ...gate(1, g2, lowBed + 0.05, open2),
  ];
}
/** The boat: a wooden hull floating at water level y with its keel at x, about a third of its depth under the surface, and a mast. */
export function boat(id, x, y, o = {}) {
  const s = sh(o); const L = 0.95; const H = 0.22; const keel = y - H / 3;
  const hull = [[-L / 2, H], [L / 2 + 0.08, H], [L / 2 - 0.06, 0.02], [-L / 2 + 0.1, 0.0], [-L / 2 - 0.04, 0.1]];
  return [
    { id: `${id}-hull`, kind: 'extrude', material: 'wood', channel: 1, tint: '#7a5634', pos: [x, keel, LOCK.z - 0.09], outline: hull, depth: 0.4, bevel: 0.01, g: 60, float: 'the hull floating on the water', ...s },
    { id: `${id}-mast`, kind: 'bar', material: 'wood', channel: 1, tint: '#6b4a2c', a: [x, keel + H, LOCK.z + 0.11], b: [x, keel + H + 0.62, LOCK.z + 0.11], thick: 0.035, g: 12, float: 'the mast stepped in the hull', ...s },
    { id: `${id}-sail`, kind: 'slab', material: 'wax', channel: 2, tint: '#d8cfb8', pos: [x + 0.17, keel + H + 0.36, LOCK.z + 0.11], size: [0.26, 0.42, 0.01], g: 30, float: 'the sail bent to the mast', ...s },
  ];
}

// ---- the easel and its sheet --------------------------------------------------------------------------------------------------
export const SHEET = Object.freeze({ x: -2.55, y: GROUND + 1.95, z: -0.2, n: 6, cell: 0.45, h: 0.15 });
/** The centre of cell k (row-major from the top left) on the sheet, or in a line along the front when lined. */
export const sheetCell = (k) => { const c = k % SHEET.n; const r = Math.floor(k / SHEET.n); return [SHEET.x + (c - (SHEET.n - 1) / 2) * SHEET.cell, SHEET.y + ((SHEET.n - 1) / 2 - r) * SHEET.cell, SHEET.z + 0.025 + 0.05 + 0.006 + 0.002]; };
export const BENCH = Object.freeze({ x: -2.45, z: 1.0, w: 4.9, H: 0.5, d: 0.3 });
export const LINE_PITCH = 0.288; export const LINE_H = 0.12; export const LINE_N = 10;
export const lineCell = (k) => [SHEET.x + (k - (LINE_N - 1) / 2) * LINE_PITCH, SHEET.y, SHEET.z + 0.025 + 0.05 + 0.006 + 0.002];
/** The low stone bench the cells are re-laid on. */
export const bench = (id, o = {}) => ({ id: `${id}-bench`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [BENCH.x, GROUND + BENCH.H / 2, BENCH.z], size: [BENCH.w, BENCH.H, BENCH.d], g: 50, ...sh(o) });
const SW = SHEET.n * SHEET.cell + 0.3;
/** The easel: two front legs, a back leg, a ledge, and the dark sheet with its grid ruled in chalk. */
export function easel(id, o = {}) {
  const s = sh(o); const { x, y, z } = SHEET; const lines = [];
  for (let k = 0; k <= SHEET.n; k += 1) { const u = (k - SHEET.n / 2) * SHEET.cell; lines.push([[x + u, y - (SHEET.n / 2) * SHEET.cell, z + 0.082], [x + u, y + (SHEET.n / 2) * SHEET.cell, z + 0.082]], [[x - (SHEET.n / 2) * SHEET.cell, y + u, z + 0.082], [x + (SHEET.n / 2) * SHEET.cell, y + u, z + 0.082]]); }
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * (SW / 2 + 0.3), GROUND, z - 0.12], b: [x + k * (SW / 2 + 0.06), y + SW / 2 + 0.1, z - 0.1], thick: 0.05, g: 20, ...s })),
    { id: `${id}-back`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z - 0.75], b: [x, y + SW / 2, z - 0.07], thick: 0.045, g: 16, ...s },
    { id: `${id}-ledge`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, y - SW / 2 - 0.04, z + 0.05], size: [SW + 0.3, 0.06, 0.2], g: 20, float: 'the ledge pegged to the legs', ...s },
    { id: `${id}-sheet`, kind: 'slab', material: 'stone', channel: 1, tint: '#22252a', pos: [x, y, z], size: [SW, SW, 0.05], g: 140, k: 0.45, float: 'the sheet resting on the ledge', ...s },
    ...(o.grid === false ? [] : [{ id: `${id}-grid`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: lines, thick: 0.008, g: 6 * lines.length, float: 'the grid ruled on the sheet', ...s }]),
  ];
}
/**
 * Numbers on the cells (gold on a painted cell) and the paint: figure (red) and ground (slate blue). Each line of cells is two
 * text bodies (plain and gold numbers, set in mono cells) and each kind of paint one body of short thick strokes, one a cell.
 */
export function sheetCells(id, n, figure, ground, o = {}) {
  const lined = !!o.lined; const at = lined ? lineCell : sheetCell; const F = new Set(figure); const Gd = new Set(ground); const out = [];
  const h = lined ? LINE_H : SHEET.h; const per = lined ? n : SHEET.n; const pitch = lined ? LINE_PITCH : SHEET.cell; const chars = Math.round(pitch / (0.6 * h));
  const size = lined ? LINE_PITCH - 0.12 : SHEET.cell - 0.1;
  /** Paint as few slabs as it takes: each run of neighbouring painted cells in a line is one slab (ids name the run's first cell). */
  const paint = (key, set, tint, material) => {
    const out2 = []; const cells = [...set].filter((k) => k < n).sort((a, b) => a - b);
    for (let i = 0; i < cells.length;) {
      let j = i; while (j + 1 < cells.length && cells[j + 1] === cells[j] + 1 && Math.floor(cells[j + 1] / per) === Math.floor(cells[i] / per)) j += 1;
      const a = at(cells[i]); const b = at(cells[j]);
      out2.push({ id: `${id}-${key}${cells[i]}`, kind: 'slab', material, channel: 1, tint, pos: [(a[0] + b[0]) / 2, a[1], a[2]], size: [b[0] - a[0] + size, size, 0.004], g: 14 * (j - i + 1), float: 'paint laid on the sheet', cells: cells.slice(i, j + 1), ...sh(o) });
      i = j + 1;
    }
    return out2;
  };
  /** When the ground is every cell not in the figure, the ground painter's paint is one coat over the whole sheet. */
  const wholeGround = Gd.size > 0 && Gd.size + F.size === n && [...Gd].every((k) => !F.has(k));
  if (wholeGround) out.push({ id: `${id}-coat`, kind: 'slab', material: 'stone', channel: 1, tint: GROUND_BLUE, pos: [SHEET.x, SHEET.y, SHEET.z + 0.025 + 0.05 + 0.002], size: [SHEET.n * SHEET.cell - 0.04, SHEET.n * SHEET.cell - 0.04, 0.002], g: 60, float: 'a coat of paint over the sheet', cells: [...Gd], ...sh(o) });
  out.push(...paint('f', F, INK_RED, 'wax'), ...(wholeGround ? [] : paint('g', Gd, GROUND_BLUE, 'stone')));
  for (let r = 0; r * per < n; r += 1) {
    const ks = Array.from({ length: Math.min(per, n - r * per) }, (_, c) => r * per + c);
    const cell = (k, keep) => { const t = keep ? String(k) : ''; const lead = Math.floor((chars - t.length) / 2) + (t.length === 1 ? 0 : 0); return (' '.repeat(Math.max(0, lead)) + t).padEnd(chars, ' '); };
    const line = (keep) => ks.map((k) => cell(k, keep(k))).join('').replace(/\s+$/u, '');
    const p0 = at(ks[0]); const pos = [p0[0] - pitch / 2 - 0.2 * h, p0[1], p0[2] + 0.07];
    const plain = line((k) => !F.has(k)); const gold = line((k) => F.has(k));
    if (plain.trim()) out.push(txt(`${id}-n${r}`, plain, pos, { h, align: 'left', ink: 'chalk', ...sh(o) }));
    if (gold.trim()) out.push(txt(`${id}-n${r}g`, gold, pos, { h, align: 'left', ink: 'gold', ...sh(o) }));
  }
  return out;
}
/**
 * A painter: a stand on the floor at x beside the sheet, its arm run level along the ruled line under the cell's row to a brush at
 * the cell's lower corner nearest the stand (so neither arm nor brush covers a number); no arm when `to` is null.
 */
export function painter(id, x, to, o = {}) {
  const s = sh(o); const z = SHEET.z + 0.25; const side = x > SHEET.x ? 1 : -1;
  const tipY = to ? to[1] - SHEET.cell / 2 : SHEET.y - 0.6;
  const out = [
    { id: `${id}-foot`, kind: 'disc', material: 'iron', channel: 1, pos: [x, GROUND + 0.03, z], rot: [Math.PI / 2, 0, 0], radius: 0.18, thick: 0.06, g: 20, ...s },
    { id: `${id}-stand`, kind: 'bar', material: 'brass', channel: 1, a: [x, GROUND + 0.06, z], b: [x, tipY + 0.05, z], thick: 0.05, g: 30, ...s },
  ];
  if (to) {
    const tip = [to[0] + side * (SHEET.cell / 2), tipY, SHEET.z + 0.15];
    out.push(
      { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, tipY, z], b: tip, thick: 0.025, g: 30, float: 'the arm held by its stand', ...s },
      { id: `${id}-brush`, kind: 'spheres', material: 'stone', channel: 2, tint: o.tint ?? INK_RED, points: [tip], radius: 0.05, g: 16, float: 'the brush at the end of the arm', ...s },
    );
  }
  return out;
}

// ---- tokens ----------------------------------------------------------------------------------------------------------------
/** A wooden tray of n wax tokens in two rows; the first `done` are stamped (red wax), the rest plain. */
export const TRAY = Object.freeze({ x: -2.6, z: 0.55, dx: 0.22, per: 20 });
export const tokenAt = (k) => [TRAY.x + ((k % TRAY.per) - (TRAY.per - 1) / 2) * TRAY.dx, GROUND + 0.2, TRAY.z];
export function tokens(id, n, done, o = {}) {
  const s = sh(o); const w = TRAY.per * TRAY.dx + 0.2;
  return [
    { id: `${id}-tray`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [TRAY.x, GROUND + 0.06, TRAY.z], size: [w, 0.12, 0.4], g: 40, ...s },
    ...range(n).map((k) => { const p = tokenAt(k); return { id: `${id}-t${k}`, kind: 'disc', material: 'wax', channel: 2, tint: k < done ? '#b8402a' : '#e9d9a8', pos: [p[0], GROUND + 0.12 + 0.05 + 0.1, p[2]], radius: 0.1, thick: 0.05, g: 14, float: 'a token standing in its slot in the tray', ...s }; }),
  ];
}

// ---- the notary's desk and the seal press -------------------------------------------------------------------------------------
export const DESK = Object.freeze({ x: -2.6, z: 0.15, w: 3.0, d: 1.0, top: GROUND + 0.95 });
export function desk(id, o = {}) {
  const s = sh(o); const { z, w, d, top } = DESK; const x = o.x ?? DESK.x;
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, top - 0.04, z], size: [w, 0.08, d], g: 80, ...s },
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + a * (w / 2 - 0.1), GROUND, z + b * (d / 2 - 0.1)], b: [x + a * (w / 2 - 0.1), top - 0.08, z + b * (d / 2 - 0.1)], thick: 0.07, g: 16, ...s })),
  ];
}
/** A stack of n papers lying on the desk at x. */
export const papers = (id, x, n, o = {}) => (n > 0 ? [{ id: `${id}-stack`, kind: 'slab', material: 'stone', channel: 2, tint: '#e6dcc6', pos: [x, DESK.top + 0.012 * n / 2 + 0.001, DESK.z + 0.05], size: [0.5, 0.012 * n, 0.36], g: 30, float: 'papers lying on the desk', ...sh(o) }] : []);
/** Sealed papers: a stack at x with a red wax disc on the top sheet. */
export const sealed = (id, x, n, o = {}) => (n > 0 ? [...papers(id, x, n, o), { id: `${id}-wax`, kind: 'disc', material: 'wax', channel: 2, tint: '#b8402a', pos: [x, DESK.top + 0.012 * n + 0.02, DESK.z + 0.05], rot: [Math.PI / 2, 0, 0], radius: 0.08, thick: 0.03, g: 16, float: 'a wax seal on the top paper', ...sh(o) }] : []);
/** The seal press at x on the desk: an iron frame, a screw with a bar handle, the brass matrix lowered by `press` (0 up, 1 down). */
export function sealPress(id, x, press, o = {}) {
  const s = sh(o); const t = DESK.top; const z = DESK.z - 0.05; const drop = 0.25 * clamp01(press);
  return [
    { id: `${id}-base`, kind: 'slab', material: 'iron', channel: 1, tint: '#3c4048', pos: [x, t + 0.03, z], size: [0.6, 0.06, 0.4], g: 20, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [x + k * 0.25, t + 0.06, z], b: [x + k * 0.25, t + 0.85, z], thick: 0.05, g: 16, ...s })),
    { id: `${id}-head`, kind: 'slab', material: 'iron', channel: 1, tint: '#3c4048', pos: [x, t + 0.88, z], size: [0.62, 0.08, 0.14], g: 16, float: 'the crosshead bolted to the posts', ...s },
    { id: `${id}-screw`, kind: 'bar', material: 'iron', channel: 1, a: [x, t + 1.05, z], b: [x, t + 0.5 - drop, z], thick: 0.04, g: 14, float: 'the screw turning in the crosshead', ...s },
    { id: `${id}-handle`, kind: 'bar', material: 'brass', channel: 1, a: [x - 0.35 * Math.cos(press * 3), t + 1.05, z - 0.35 * Math.sin(press * 3)], b: [x + 0.35 * Math.cos(press * 3), t + 1.05, z + 0.35 * Math.sin(press * 3)], thick: 0.035, g: 14, float: 'the handle through the screw', ...s },
    { id: `${id}-matrix`, kind: 'lathe', material: 'brass', channel: 1, pos: [x, t + 0.3 - drop, z], profile: [[0, 0], [0.11, 0], [0.11, 0.06], [0.05, 0.1], [0.04, 0.2], [0, 0.2]], g: 30, float: 'the matrix on the foot of the screw', ...s },
  ];
}

// ---- the lighthouse ----------------------------------------------------------------------------------------------------------
export const LIGHT = Object.freeze({ x: -4.1, z: -0.6, H: 3.0 });
export function lighthouse(id, l, o = {}) {
  const s = sh(o); const { x, z, H } = LIGHT; const y = GROUND;
  const beamA = l * 0.9;
  return [
    { id: `${id}-tower`, kind: 'lathe', material: 'stone', channel: 1, tint: '#d8d0c2', pos: [x, y, z], profile: [[0.55, 0], [0.5, 0.2], [0.36, H], [0, H]], g: 160, ...s },
    { id: `${id}-gallery`, kind: 'lathe', material: 'iron', channel: 1, tint: '#3c4048', pos: [x, y + H, z], profile: [[0, 0], [0.52, 0], [0.52, 0.06], [0, 0.06]], g: 40, ...s },
    { id: `${id}-lantern`, kind: 'lathe', material: 'glass', channel: 2, tint: '#f4e2a0', pos: [x, y + H + 0.06, z], profile: [[0, 0], [0.3, 0], [0.3, 0.45], [0.28, 0.45], [0.28, 0.02], [0, 0.02]], g: 60, ...s },
    { id: `${id}-roof`, kind: 'lathe', material: 'iron', channel: 1, tint: '#2a2c30', pos: [x, y + H + 0.51, z], profile: [[0, 0], [0.36, 0], [0.04, 0.3], [0, 0.32]], g: 30, float: 'the roof on the lantern', ...s },
    { id: `${id}-lamp`, kind: 'spheres', material: 'gold', channel: 2, points: [[x, y + H + 0.28, z]], radius: 0.12, g: 30, float: 'the lamp inside the lantern', ...s },
    { id: `${id}-beam`, kind: 'cloud', material: 'light', body: false, g: o.beamG ?? 260, ...s, points: (j) => { const u = hash(j, 1); const spread = (hash(j, 2) - 0.5) * 0.25 * (0.3 + u); const ang = beamA + spread; const r = 0.4 + u * 4.5; return [x + r * Math.cos(ang) * 1.0, y + H + 0.28 + (hash(j, 3) - 0.5) * 0.1 * (0.3 + u), z + r * Math.sin(ang) * 0.35]; } },
  ];
}
/** The keeper's ledge: a stone ledge in front with the logbook open on it (two pages); entries are text bodies set by the caller. */
export const LOG = Object.freeze({ x: -2.0, z: 0.75, top: GROUND + 0.8, w: 2.5, d: 0.7 });
export function ledgeAndBook(id, o = {}) {
  const s = sh(o); const { x, z, top, w, d } = LOG;
  return [
    { id: `${id}-ledge`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x + 0.25, (GROUND + top) / 2, z - 0.25], size: [w + 0.8, top - GROUND, d * 0.5], g: 60, ...s },
    { id: `${id}-book`, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2a26', pos: [x, top + 0.75, z - 0.42], size: [w, 1.5, 0.04], rot: [-0.18, 0, 0], g: 100, float: 'the logbook propped open on the ledge', ...s },
  ];
}
/** The point on the logbook's page for line i (left aligned), standing in front of the tilted page. */
export const logLine = (i) => { const yy = LOG.top + 1.32 - i * 0.2; const off = (yy - (LOG.top + 0.75)); return [LOG.x - LOG.w / 2 + 0.16, yy, LOG.z - 0.42 + 0.02 + 0.05 + 0.03 - Math.tan(0.18) * off * 1.0 + 0.04]; };
/** A small clock on the ledge: a face, two hands; crossed out with two rust strokes when `crossed`. */
export function clock(id, x, crossed, o = {}) {
  const s = sh(o); const y = LOG.top + 0.25; const z = LOG.z - 0.05;
  return [
    { id: `${id}-case`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y, z - 0.04], radius: 0.24, thick: 0.08, g: 30, float: 'the clock standing on the ledge', ...s },
    { id: `${id}-face`, kind: 'disc', material: 'stone', channel: 1, tint: '#e6dcc6', pos: [x, y, z + 0.01], radius: 0.2, thick: 0.02, g: 20, float: 'the face set in the case', ...s },
    { id: `${id}-hands`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[[x, y, z + 0.035], [x, y + 0.15, z + 0.035]], [[x, y, z + 0.035], [x + 0.1, y - 0.04, z + 0.035]]], thick: 0.012, g: 10, float: 'the hands on the face', ...s },
    { id: `${id}-foot`, kind: 'slab', material: 'brass', channel: 1, pos: [x, LOG.top + 0.01 + 0.002, z - 0.04], size: [0.2, 0.02, 0.1], g: 6, ...s },
    ...(crossed ? [{ id: `${id}-cross`, kind: 'tubes', material: 'iron', channel: 2, tint: '#b8402a', straight: true, paths: [[[x - 0.26, y - 0.26, z + 0.07], [x + 0.26, y + 0.26, z + 0.07]], [[x - 0.26, y + 0.26, z + 0.07], [x + 0.26, y - 0.26, z + 0.07]]], thick: 0.025, g: 20, float: 'two strokes across the clock', ...s }] : []),
  ];
}
/** A ship on the horizon at x: a dark hull and a light at its masthead (lit when it is coming). */
export function ship(id, x, z, lit, o = {}) {
  const s = sh(o); const y = GROUND;
  return [
    { id: `${id}-hull`, kind: 'extrude', material: 'wood', channel: 1, tint: '#2a2622', pos: [x, y, z], outline: [[-0.18, 0.09], [0.21, 0.09], [0.15, 0], [-0.15, 0]], depth: 0.12, bevel: 0.005, g: 20, ...s },
    { id: `${id}-mast`, kind: 'bar', material: 'wood', channel: 1, tint: '#3a2a1a', a: [x, y + 0.09, z + 0.06], b: [x, y + 0.5, z + 0.06], thick: 0.025, g: 8, float: 'the mast stepped in the hull', ...s },
    ...(lit ? [{ id: `${id}-light`, kind: 'spheres', material: 'gold', channel: 2, points: [[x, y + 0.54, z + 0.06]], radius: 0.05, g: 10, float: 'the masthead light', ...s }] : []),
  ];
}
