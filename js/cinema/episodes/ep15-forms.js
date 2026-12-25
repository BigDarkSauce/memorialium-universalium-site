/**
 * Formations of episode 15, "Church, Turing and halting" (pure given a glyph sampler; built once, cached by key). Every
 * formation is the whole cloud { pos, col, mat, glint, shape, body } of n grains. A grain no part takes lies on the sand
 * floor, so pieces rise out of the sand and settle back into it.
 *
 * Grain map (fixed, so a square stays the same square from formation to formation):
 *   [0, 2200) the tape: 11 wax squares of 200 · [2200, 3300) their marks, 100 each (a gold 1, or smooth wax for 0)
 *   [3300, 4300) the head: a brass gear and its pointer · [4300, 10300) the apparatus of a scene · the rest: the floor.
 * Body channels: 1 thread and iron (looms, grid, knot) · 2 brass (head, abacus frame, tops) · 3 wax squares and beads.
 *
 *   createForms({ glyph, n }) -> { get(key), cellX, TAPE_Y, HEAD_Y, frameOf(k), loomRows, abacusBead, tops, tableAt, ... }
 * Keys: dust, tape:blank, tape:two:k, loom, abacus:m,n,k, tops, table, table:diag, table:flip, table:try:k, knot.
 * Shared helpers (episode 16 uses them too): put, ballPoint, segment, letterSampler, TONE.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { machine, loops } from '../../core/geb/index.js';
import { TWO, addByMachine, schoolbook, haltingTimes } from '../../core/geb/halting-cinema.js';
import { grain } from './ep01-forms.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({
  sand: C('sand'), wax: C('wax'), gold: C('gold'), brass: C('brass'), thread: C('thread'), glass: C('glass'), stone: C('stone'),
  iron: C('iron'), ember: C('ember'), ash: C('ash'), light: C('light'), fire: C('fire'), water: C('water'), shadow: C('shadow'), star: C('starlight'), root: C('root'),
});

export function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.78 + 0.44 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}

/** A ball of grains, deterministic per index. */
export function ballPoint(i, c, r) {
  const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(0.35 + 0.65 * grain(i, 13));
  return [c[0] + u * q * Math.cos(a), c[1] + u * z, c[2] + u * q * Math.sin(a)];
}

/** Grains [at, at + count) along the segment a -> b; returns the next free index. */
export function segment(f, at, count, a, b, tone, k, mat, thick = 0.03) {
  for (let j = 0; j < count; j += 1) {
    const u = (j + grain(at + j, 41)) / count;
    put(f, at + j, a.map((x, d) => x + (b[d] - x) * u + (grain(at + j, 42 + d) - 0.5) * thick), tone, k, mat);
  }
  return at + count;
}

/** Grains along a polyline (points), spread by arc length. */
export function along(f, at, count, pts, tone, k, mat, thick = 0.03) {
  const len = []; let total = 0;
  for (let i = 1; i < pts.length; i += 1) { total += Math.hypot(...pts[i].map((x, d) => x - pts[i - 1][d])); len.push(total); }
  for (let j = 0; j < count; j += 1) {
    const s = ((j + grain(at + j, 47)) / count) * total; let i = 0; while (i < len.length - 1 && len[i] < s) i += 1;
    const s0 = i ? len[i - 1] : 0; const u = (s - s0) / Math.max(1e-9, len[i] - s0);
    put(f, at + j, pts[i].map((x, d) => x + (pts[i + 1][d] - x) * u + (grain(at + j, 48 + d) - 0.5) * thick), tone, k, mat);
  }
  return at + count;
}

/** Glyph points centred on the origin, cached. */
export function letterSampler(glyph) {
  const cache = new Map();
  return (ch, k, height, seed) => {
    const key = `${ch}|${k}|${height}|${seed}`;
    if (!cache.has(key)) {
      const p = glyph(ch, k, { height, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
      const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      cache.set(key, p);
    }
    return cache.get(key);
  };
}

/** The sand floor every unused grain belongs to. */
export function floorForm(n, y = -1.9) {
  const f = blankForm(n);
  for (let i = 0; i < n; i += 1) {
    const r = 10 * Math.sqrt(grain(i, 21)); const a = grain(i, 22) * Math.PI * 2;
    put(f, i, [r * Math.cos(a), y + (grain(i, 24) - 0.5) * 0.06, r * Math.sin(a) - 2], TONE.sand, 0.15 * (1 - r / 13), 'sand');
  }
  return f;
}
export const copyForm = (b) => ({ pos: b.pos.slice(), col: b.col.slice(), mat: b.mat.slice(), glint: b.glint.slice(), shape: b.shape.slice(), body: b.body.slice() });

// ---- layout -------------------------------------------------------------------------------------------------------
const CELLS = 11; const CELL_G = 200; const MARK0 = 2200; const MARK_G = 100; const HEAD0 = 3300; const HEAD_G = 1000; const APP = 4300; const APP_END = 10300;
const P_LOW = -4; const CELL = 0.92; const CELL_SIZE = 0.8;
export const TAPE_Y = -0.2; export const HEAD_Y = TAPE_Y + 1.4; export const GEAR_R = 0.5; export const GEAR_TEETH = 10;
export const cellX = (p) => (p - 1) * CELL;

export const RUN = machine.run(TWO, { limit: 20 });
export const LOOM_ROWS = Object.freeze([[1, 2], [3, 1], [2, 2], [4, 3], [0, 5], [3, 3]]);
const WARP = 8; const LOOM_X = 2.7; const LOOM_TOP = 1.45; const LOOM_BOTTOM = -1.6; const ROW_GAP = 0.5;
export const TABLE = Object.freeze([[1, 0, 1, 1, 0], [0, 0, 1, 0, 1], [1, 1, 1, 0, 0], [0, 1, 0, 0, 1], [1, 1, 0, 1, 1]]);
const T_CELL = 0.72; const T_Y = 0.95;
export const tableAt = (i, j) => [(j - 2) * T_CELL, T_Y + (2 - i) * T_CELL, 0];
export const C_ROW_Y = T_Y - 3 * T_CELL - 0.55;
export const TABLETS = Object.freeze(Array.from({ length: 5 }, (_, i) => Object.freeze({ pos: [(i - 2) * 1.32, -1.55 + i * 0.86, 0], size: [2.45, 0.72, 0.16] })));
/** Three multiplications, by digits: 2 × 2, 4 × 4 and 8 × 8 digits (the one-digit products are counted by schoolbook). */
export const SUMS = Object.freeze([['47', '86'], ['4721', '8613'], ['47219365', '86130572']].map(([a, b]) => Object.freeze({ a, b, ...schoolbook(a, b) })));
export const GLASS = Object.freeze({ x: [-3.1, 0, 3.1], top: 0.85, bottom: -0.55, R: 0.58 });
export const WHIRL = Object.freeze({ y: -1.55, R: 3.2, z: -1.4 });
/** Deep dive 1: how many two-state machines halt after each step count (computed), drawn as columns of sand. */
export const TIMES = haltingTimes();
export const COLUMN = Object.freeze({ gap: 1.2, base: -1.6, x: (s) => (s - 3.5) * 1.2, h: (count) => 0.25 + 0.55 * Math.log10(count + 1) });
export const TOPS = Object.freeze({ x: [-2.3, 2.3], floor: -1.82, R: 0.72, arm: 0.55, spindle: 0.75 });

export function createForms({ glyph, n = 12000 }) {
  if (n < APP_END + 600) throw new RangeError(`episode 15 needs at least ${APP_END + 600} grains`);
  const cache = new Map(); const letter = letterSampler(glyph);
  const floor = floorForm(n);
  const base = () => copyForm(floor);

  // ---- dust: a heap of sand in the middle of the floor -------------------------------------------------------------
  function dust() {
    const f = base();
    for (let i = 0; i < APP; i += 1) {
      const d = 2.6 * Math.sqrt(grain(i, 81)) * grain(i, 82) ** 0.35; const a = grain(i, 83) * Math.PI * 2;
      put(f, i, [d * Math.cos(a), -1.9 + 1.3 * (1 - d / 2.6) ** 1.6 * grain(i, 84), d * Math.sin(a) - 0.5], TONE.sand, 0.55, 'sand');
    }
    return f;
  }

  // ---- the tape ---------------------------------------------------------------------------------------------------
  function paintTape(f, cells = () => 0) {
    for (let c = 0; c < CELLS; c += 1) {
      const p = P_LOW + c; const x = cellX(p); const at = c * CELL_G;
      for (let j = 0; j < CELL_G; j += 1) {
        const i = at + j; const face = grain(i, 91) < 0.7;
        const u = (grain(i, 92) - 0.5) * CELL_SIZE; const v = (grain(i, 93) - 0.5) * CELL_SIZE;
        const edge = grain(i, 94) < 0.5 ? [u, Math.sign(v) * CELL_SIZE / 2] : [Math.sign(u) * CELL_SIZE / 2, v];
        const q = face ? [u, v] : edge;
        put(f, i, [x + q[0], TAPE_Y + q[1], face ? 0.08 : (grain(i, 95) - 0.5) * 0.16], TONE.wax, face ? 0.42 : 0.7, 'wax');
      }
      markBody(f, at, CELL_G, 3);
      const m = MARK0 + c * MARK_G;
      if (cells(p)) {
        const pts = letter('1', MARK_G, 0.6, 7 + c);
        for (let j = 0; j < MARK_G; j += 1) put(f, m + j, [x + pts[j * 3], TAPE_Y + pts[j * 3 + 1], 0.14 + pts[j * 3 + 2]], TONE.gold, 1.3, 'gold');
        markBody(f, m, MARK_G, 3); // the mark's grains hand over to a cast gold 1 (a text body) on the square's face
      } else {
        for (let j = 0; j < MARK_G; j += 1) put(f, m + j, [x + (grain(m + j, 96) - 0.5) * 0.6, TAPE_Y + (grain(m + j, 97) - 0.5) * 0.6, 0], TONE.wax, 0.35, 'wax');
        markBody(f, m, MARK_G, 3);
      }
    }
    return f;
  }
  function paintHead(f, p, k) {
    const hx = cellX(p); const turn = (k * Math.PI * 2) / GEAR_TEETH; let at = HEAD0;
    for (let j = 0; j < 700; j += 1, at += 1) {
      const a = ((j + grain(at, 71)) / 700) * Math.PI * 2; const tooth = Math.max(0, Math.cos(GEAR_TEETH * (a - turn))) ** 0.35;
      const r = GEAR_R - 0.1 + 0.18 * tooth + (grain(at, 72) - 0.5) * 0.03;
      put(f, at, [hx + r * Math.cos(a), HEAD_Y + r * Math.sin(a), 0.05 + (grain(at, 73) - 0.5) * 0.1], TONE.brass, 1.0, 'brass');
    }
    for (let j = 0; j < 100; j += 1, at += 1) { const a = (j / 100) * Math.PI * 2; put(f, at, [hx + 0.12 * Math.cos(a), HEAD_Y + 0.12 * Math.sin(a), 0.08], TONE.brass, 0.9, 'brass'); }
    at = segment(f, at, HEAD0 + HEAD_G - at, [hx, HEAD_Y - GEAR_R + 0.05, 0.05], [hx, TAPE_Y + CELL_SIZE / 2 + 0.06, 0.05], TONE.brass, 0.9, 'brass', 0.04);
    return markBody(f, HEAD0, HEAD_G, 2);
  }
  const frameOf = (k) => RUN.frames[Math.min(k, RUN.frames.length - 1)];
  const tapeTwo = (k) => { const fr = frameOf(k); return paintHead(paintTape(base(), (p) => machine.cellsOf(fr, p, p)[0]), fr.head, k); };

  // ---- two looms: the same sums by a tape machine (left) and a loop program (right) -----------------------------------
  const rowY = (r) => LOOM_TOP - 0.25 - r * ROW_GAP;
  const warpX = (side, j) => side * LOOM_X + (j - (WARP - 1) / 2) * 0.32;
  const loomRows = (side) => LOOM_ROWS.map(([m, k]) => (side < 0 ? addByMachine(m, k).ones : loops.run(loops.PROGRAMS.add, [m, k]).out));
  /** The weft of row r: over one warp thread, under the next (ends: run a little past the first and last thread). */
  const weftPath = (side, r, len, ends = false) => {
    const pts = Array.from({ length: Math.max(2, len) }, (_, j) => [warpX(side, j), rowY(r), 0.12 * ((j + r) % 2 ? 1 : -1)]);
    return ends ? [[pts[0][0] - 0.16, pts[0][1], 0], ...pts, [pts.at(-1)[0] + 0.16, pts[0][1], 0]] : pts;
  };
  const warpPath = (side, j) => [[warpX(side, j), LOOM_TOP, 0], [warpX(side, j), LOOM_BOTTOM, 0]];
  function loom() {
    const f = base(); let at = APP;
    for (const side of [-1, 1]) {
      for (let j = 0; j < WARP; j += 1) at = segment(f, at, 110, ...warpPath(side, j), TONE.thread, 0.75, 'thread', 0.02);
      loomRows(side).forEach((len, r) => {
        if (len < 1) return;
        const pts = weftPath(side, r, len); const ends = [[pts[0][0] - 0.12, pts[0][1], 0], ...pts, [pts.at(-1)[0] + 0.12, pts[0][1], 0]];
        at = along(f, at, 50 * len, ends, TONE.gold, 1.05, 'thread', 0.05);
      });
      for (const y of [LOOM_TOP + 0.08, LOOM_BOTTOM - 0.08]) at = segment(f, at, 120, [side * LOOM_X - 1.4, y, 0], [side * LOOM_X + 1.4, y, 0], TONE.thread, 0.5, 'thread', 0.04);
    }
    return markBody(f, APP, at - APP, 1);
  }

  // ---- the abacus: out gains one bead per pass, n gives one up ---------------------------------------------------------
  const AB = { left: -2.6, right: 2.6, step: 0.42, out: 0.6, bound: -0.45, top: 1.25, bottom: -1.1, R: 0.19 };
  /** The centre of bead b on a wire after k passes (out: m fixed, then n that slide; bound: n that slide). */
  function abacusBead(wire, m, nn, b, k) {
    if (wire === 'out') {
      if (b < m + k) return [AB.left + b * AB.step, AB.out, 0];
      return [AB.right - (m + nn - 1 - b) * AB.step, AB.out, 0];
    }
    if (b < k) return [AB.left + b * AB.step, AB.bound, 0];
    return [AB.right - (nn - 1 - b) * AB.step, AB.bound, 0];
  }
  const abacusFrame = () => [[[AB.left - 0.4, AB.top, 0], [AB.right + 0.4, AB.top, 0]], [[AB.left - 0.4, AB.bottom, 0], [AB.right + 0.4, AB.bottom, 0]],
    [[AB.left - 0.4, AB.top, 0], [AB.left - 0.4, AB.bottom, 0]], [[AB.right + 0.4, AB.top, 0], [AB.right + 0.4, AB.bottom, 0]],
    [[AB.left - 0.4, AB.out, 0], [AB.right + 0.4, AB.out, 0]], [[AB.left - 0.4, AB.bound, 0], [AB.right + 0.4, AB.bound, 0]]];
  function abacus(m, nn, k) {
    const f = base(); let at = APP;
    abacusFrame().forEach(([a, b], s) => { at = segment(f, at, s < 4 ? 260 : 200, a, b, TONE.brass, s < 4 ? 0.9 : 0.6, 'brass', s < 4 ? 0.06 : 0.02); });
    markBody(f, APP, at - APP, 2);
    const b0 = at;
    const beads = [...Array.from({ length: m + nn }, (_, b) => abacusBead('out', m, nn, b, k)), ...Array.from({ length: nn }, (_, b) => abacusBead('bound', m, nn, b, k))];
    beads.forEach((c, b) => { for (let j = 0; j < 70; j += 1, at += 1) put(f, at, ballPoint(at, c, AB.R), b < m ? TONE.glass : TONE.light, 1.15, 'glass'); });
    return markBody(f, b0, at - b0, 3);
  }

  // ---- two spinning tops ------------------------------------------------------------------------------------------
  function tops() {
    const f = base(); let at = APP;
    for (const cx of TOPS.x) {
      const cy = TOPS.floor + TOPS.arm;
      for (let j = 0; j < 700; j += 1, at += 1) {
        const a = grain(at, 101) * Math.PI * 2; const rim = grain(at, 102) < 0.55; const r = rim ? TOPS.R : TOPS.R * Math.sqrt(grain(at, 103));
        put(f, at, [cx + r * Math.cos(a), cy + (rim ? (grain(at, 104) - 0.5) * 0.2 : 0.1), r * Math.sin(a)], TONE.brass, rim ? 1.0 : 0.6, 'brass');
      }
      at = segment(f, at, 160, [cx, TOPS.floor, 0], [cx, cy + TOPS.spindle, 0], TONE.brass, 0.9, 'brass', 0.05);
    }
    markBody(f, APP, at - APP, 2);
    for (const cx of TOPS.x) for (let j = 0; j < 420; j += 1, at += 1) {
      const r = 1.3 * Math.sqrt(grain(at, 105)); const a = grain(at, 106) * Math.PI * 2;
      put(f, at, [cx + r * Math.cos(a) + (cx < 0 ? 0.4 : 0), -1.88, r * Math.sin(a) * 0.7], TONE.sand, 0.55 * (1 - r / 1.5), 'sand');
    }
    return f;
  }

  // ---- the decider's table, its diagonal, the contrary row ----------------------------------------------------------
  const contrary = machine.contrary(TABLE);
  const gridXs = Array.from({ length: 6 }, (_, j) => (j - 2.5) * T_CELL);
  const gridYs = Array.from({ length: 6 }, (_, i) => T_Y + (2.5 - i) * T_CELL);
  function table(stage = 'plain', k = 0) {
    const f = base(); let at = APP;
    for (const x of gridXs) at = segment(f, at, 70, [x, gridYs[0], -0.1], [x, gridYs.at(-1), -0.1], TONE.iron, 0.7, 'iron', 0.02);
    for (const y of gridYs) at = segment(f, at, 70, [gridXs[0], y, -0.1], [gridXs.at(-1), y, -0.1], TONE.iron, 0.7, 'iron', 0.02);
    markBody(f, APP, at - APP, 1);
    const b0 = at;
    TABLE.forEach((row, i) => row.forEach((v, j) => { for (let q = 0; q < 70; q += 1, at += 1) put(f, at, ballPoint(at, tableAt(i, j), 0.2), v ? TONE.glass : TONE.stone, v ? 1.2 : 0.7, v ? 'glass' : 'stone'); }));
    markBody(f, b0, at - b0, 3);
    if (stage !== 'plain') {
      for (let d = 0; d < 5; d += 1) {
        const hot = stage === 'try' && d === k; const c = tableAt(d, d);
        for (let q = 0; q < 60; q += 1, at += 1) { const a = (q / 60) * Math.PI * 2; put(f, at, [c[0] + 0.31 * Math.cos(a), c[1] + 0.31 * Math.sin(a), 0.12], hot ? TONE.ember : TONE.gold, hot ? 1.5 : 1.1, hot ? 'ember' : 'light'); }
      }
    }
    if (stage === 'flip' || stage === 'try') {
      contrary.forEach((v, j) => {
        const c = stage === 'try' ? [tableAt(k, j)[0], tableAt(k, j)[1], 0.45] : [tableAt(0, j)[0], C_ROW_Y, 0];
        for (let q = 0; q < 110; q += 1, at += 1) put(f, at, ballPoint(at, c, v ? 0.25 : 0.17), v ? TONE.ember : TONE.ash, v ? 1.6 : 0.9, v ? 'ember' : 'ash');
      });
    }
    return f;
  }

  // ---- the knot: a trefoil of thread, a glass bead where the question starts ------------------------------------------
  const KNOT_S = 0.62; const KNOT_Y = 0.35;
  const knotAt = (u) => [KNOT_S * (Math.sin(u) + 2 * Math.sin(2 * u)), KNOT_Y + KNOT_S * (Math.cos(u) - 2 * Math.cos(2 * u)), -KNOT_S * Math.sin(3 * u)];
  const knotPath = Array.from({ length: 121 }, (_, i) => knotAt((i / 120) * Math.PI * 2));
  function knot() {
    const f = base(); let at = APP;
    at = along(f, at, 2400, knotPath, TONE.thread, 1.0, 'thread', 0.06);
    markBody(f, APP, at - APP, 1);
    const b0 = at; const c = knotAt(0);
    for (let q = 0; q < 80; q += 1, at += 1) put(f, at, ballPoint(at, c, 0.17), TONE.glass, 1.3, 'glass');
    return markBody(f, b0, at - b0, 3);
  }

  // ---- five chalk tablets, weak to bold -----------------------------------------------------------------------------
  function tablets() {
    const f = base(); let at = APP;
    for (const t of TABLETS) for (let j = 0; j < 300; j += 1, at += 1) {
      const face = grain(at, 171) < 0.65; const u = (grain(at, 172) - 0.5) * t.size[0]; const v = (grain(at, 173) - 0.5) * t.size[1];
      const q = face ? [u, v] : (grain(at, 174) < 0.5 ? [u, Math.sign(v) * t.size[1] / 2] : [Math.sign(u) * t.size[0] / 2, v]);
      put(f, at, [t.pos[0] + q[0], t.pos[1] + q[1], face ? t.size[2] / 2 : 0], TONE.wax, face ? 0.45 : 0.8, 'chalk');
    }
    return markBody(f, APP, at - APP, 3);
  }
  // ---- three hourglasses: the sand run through each is its count of one-digit products ------------------------------
  function glasses() {
    const f = base(); let at = APP; const most = Math.max(...SUMS.map((x) => x.steps));
    SUMS.forEach((sum, g) => {
      const cx = GLASS.x[g]; const b0 = at;
      for (const cy of [GLASS.top, GLASS.bottom]) for (let j = 0; j < 260; j += 1, at += 1) {
        const z = grain(at, 181) * 2 - 1; const a = grain(at, 182) * Math.PI * 2; const q = Math.sqrt(1 - z * z);
        put(f, at, [cx + GLASS.R * q * Math.cos(a), cy + GLASS.R * z, GLASS.R * q * Math.sin(a)], TONE.glass, 0.5, 'glass');
      }
      markBody(f, b0, at - b0, 1);
      const fill = 0.08 + 0.8 * (sum.steps / most); const level = GLASS.bottom - GLASS.R + 2 * GLASS.R * fill;
      const k = Math.round(20 + 10 * sum.steps ** 0.85);
      for (let j = 0; j < k; j += 1, at += 1) {
        const y = GLASS.bottom - GLASS.R + (level - GLASS.bottom + GLASS.R) * Math.sqrt(grain(at, 183));
        const w = Math.sqrt(Math.max(0, GLASS.R * GLASS.R - (y - GLASS.bottom) ** 2)) * 0.92 * Math.sqrt(grain(at, 184)); const a = grain(at, 185) * Math.PI * 2;
        put(f, at, [cx + w * Math.cos(a), y, w * Math.sin(a)], TONE.sand, 1.0, 'sand');
      }
      for (let j = 0; j < 40; j += 1, at += 1) put(f, at, [cx + (grain(at, 186) - 0.5) * 0.05, GLASS.bottom + GLASS.R + (GLASS.top - GLASS.bottom - 2 * GLASS.R) * grain(at, 187) - 0.1, 0], TONE.sand, 1.1, 'sand');
    });
    return f;
  }
  // ---- a whirlpool: water spiralling down into a funnel --------------------------------------------------------------
  function whirl() {
    const f = base(); let at = APP;
    for (let j = 0; j < 2600; j += 1, at += 1) {
      // three arms winding in towards the eye, lying on the water's surface
      const u = grain(at, 191) ** 0.8; const arm = j % 3; const r = 0.12 + WHIRL.R * u;
      const ang = (arm * Math.PI * 2) / 3 - 2.6 * Math.log(1 + 6 * u) + (grain(at, 192) - 0.5) * 0.35;
      put(f, at, [r * Math.cos(ang), WHIRL.y + 0.07 + (grain(at, 193) - 0.5) * 0.03, WHIRL.z + r * Math.sin(ang)], grain(at, 194) < 0.35 ? TONE.light : TONE.water, 0.9 + 1.1 * (1 - u), 'water');
    }
    // the foam stays grains on the water (it is not the water's body)
    return f;
  }

  // ---- deep dive 1: the watchers' histogram ------------------------------------------------------------------------
  function watch() {
    const f = base(); let at = APP;
    for (const [st, count] of TIMES) {
      const x = COLUMN.x(st); const h = COLUMN.h(count);
      for (let j = 0; j < 420; j += 1, at += 1) put(f, at, [x + (grain(at, 231) - 0.5) * 0.7, COLUMN.base + h * grain(at, 232) ** 0.8, (grain(at, 233) - 0.5) * 0.5], TONE.sand, 0.95, 'sand');
    }
    const c0 = at; at = segment(f, at, 240, [COLUMN.x(3.5), COLUMN.base - 0.2, 0.3], [COLUMN.x(3.5), COLUMN.base + 2.8, 0.3], TONE.iron, 0.8, 'iron', 0.04);
    return markBody(f, c0, at - c0, 1);
  }

  function make(key) {
    if (key === 'dust') return dust();
    if (key === 'tape:blank') return paintTape(base());
    if (key === 'loom') return loom();
    if (key === 'tops') return tops();
    if (key === 'knot') return knot();
    if (key === 'tablets') return tablets();
    if (key === 'glasses') return glasses();
    if (key === 'whirl') return whirl();
    if (key === 'watch') return watch();
    if (key === 'table') return table();
    if (key === 'table:diag') return table('diag');
    if (key === 'table:flip') return table('flip');
    let m = /^tape:two:(\d+)$/.exec(key); if (m) return tapeTwo(+m[1]);
    m = /^table:try:(\d)$/.exec(key); if (m) return table('try', +m[1]);
    m = /^abacus:(\d+),(\d+),(\d+)$/.exec(key); if (m) return abacus(+m[1], +m[2], +m[3]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    frameOf, cellX, P_LOW, CELLS, CELL_SIZE, loomRows, warpPath, weftPath, rowY, LOOM_X, LOOM_BOTTOM, WARP,
    AB, abacusBead, abacusFrame, gridXs, gridYs, contrary, knotAt, knotPath,
  };
}
