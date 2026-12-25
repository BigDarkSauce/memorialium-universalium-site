/**
 * Formations of episode 13, "The incompleteness theorem" (pure given a glyph sampler; built once, cached by key), made
 * with the grain kit of episode 12 (ep12-forms.js makeKit). A wax candle and its flame before a glass pane act out the
 * liar; a rubber stamp, an ink pad and two impressions act out quining; a mirror holds G and its own image; an iceberg
 * stands in the sea with G below the waterline; an iron lock has two keyholes no key opens; a brass cage holds a table of
 * proofs, its flipped diagonal escaping below, and every patch leaves a new one.
 *
 * Grain map: [0, 2400) letters and marks · [2400, 6400) the apparatus · [6400, 9400) the second part (flame, pad,
 *   sea, keys, the escaping row) · the rest: the night.
 * Body channels: 1 the ink pad and the sea; 2 candle, lock, cage, the stamp; 3 the glass pane, the iceberg, the keys.
 *
 *   createForms({ glyph, n }) -> { get(key), ... }
 * Keys: dust, liar:on|off, stamp:0|1|2, mirror, ice, lock, table:k (k patches).
 */
import { markBody } from '../../core/cinema/materials.js';
import { flipped } from '../../core/geb/diagonal.js';
import { patches, tableOf } from '../../core/geb/incompleteness-cinema.js';
import { makeKit, TONE } from './ep12-forms.js';
import { grain } from './ep01-forms.js';

const LET = 0; const LET_N = 2400; const APP = 2400; const APP_N = 4000; const AUX = 6400; const AUX_N = 3000;

/** The list of proofs the cage holds: five rows of eight places, our own deterministic table. */
export const BASE_TABLE = Object.freeze(tableOf(5, 8, 11).map((r) => Object.freeze(r)));
export const TABLES = Object.freeze(patches(BASE_TABLE.map((r) => [...r]), 2));

export function createForms({ glyph, n = 12000 }) {
  if (n < AUX + AUX_N + 200) throw new RangeError('episode 13 needs at least 9600 grains');
  const K = makeKit({ glyph, n }); const { put, fresh, ball, segment, disc, box, letter } = K;
  const cache = new Map();

  // ---- the liar: a candle, its flame, and the flame's image in a pane of glass -------------------------------------
  const CANDLE = [-0.2, -1.6, 0.6]; const CANDLE_H = 1.9; const CANDLE_R = 0.28; const PANE = [0.4, 0.2, -1.3]; const PANE_S = [4.2, 3.4, 0.08];
  const flameTip = [CANDLE[0], CANDLE[1] + CANDLE_H + 0.15, CANDLE[2]];
  const imageOf = (p) => [p[0], p[1], 2 * PANE[2] - p[2]];
  const flamePoint = (i, c, k) => { const u = grain(i, 31); const a = grain(i, 32) * Math.PI * 2; const r = 0.2 * k * Math.sin(Math.PI * Math.sqrt(u)) * Math.sqrt(grain(i, 33)); return [c[0] + r * Math.cos(a), c[1] + 0.75 * k * u, c[2] + r * Math.sin(a)]; };
  function liar(on) {
    const f = fresh();
    for (let j = 0; j < 1200; j += 1) { const g = APP + j; const a = grain(g, 21) * Math.PI * 2; put(f, g, [CANDLE[0] + CANDLE_R * Math.cos(a), CANDLE[1] + CANDLE_H * grain(g, 22), CANDLE[2] + CANDLE_R * Math.sin(a)], TONE.wax, 0.7, 'wax'); }
    markBody(f, APP, 1200, 2);
    box(f, APP + 1200, 1600, PANE, PANE_S, TONE.glass, 0.25, 'glass'); markBody(f, APP + 1200, 1600, 3);
    for (let j = 0; j < 700; j += 1) { const g = AUX + j; put(f, g, flamePoint(g, flameTip, on ? 1 : 0.25), TONE.fire, on ? 1.4 : 0.12, 'fire'); }
    for (let j = 0; j < 700; j += 1) { const g = AUX + 700 + j; put(f, g, imageOf(flamePoint(g, flameTip, on ? 0.25 : 1)), TONE.fire, on ? 0.1 : 1.0, 'fire'); }
    for (let j = 0; j < 500; j += 1) { const g = AUX + 1400 + j; const a = grain(g, 23) * Math.PI * 2; put(f, g, imageOf([CANDLE[0] + CANDLE_R * Math.cos(a), CANDLE[1] + CANDLE_H * grain(g, 22), CANDLE[2] + CANDLE_R * Math.sin(a)]), TONE.wax, 0.28, 'wax'); }
    return f;
  }

  // ---- quining: a stamp over an ink pad, and two impressions: the phrase in quotes, then bare ----------------------
  const PAD = [-2.6, -1.3, 0.2]; const PAD_R = 0.95; const STAMP = [-2.6, 0.35, 0.2]; const STAMP_S = [1.3, 0.38, 0.7];
  const PAPER = [1.0, 0.1, 0]; const PAPER_S = [4.6, 2.2];
  const IMPRESS = [[1.05, 0.6], [1.05, -0.35]]; const IMP_W = 3.4;
  function stamp(k, hidden = false) {
    const f = fresh();
    for (let j = 0; j < 1500; j += 1) { const g = AUX + j; const r = PAD_R * Math.sqrt(grain(g, 41)); const a = grain(g, 42) * Math.PI * 2; put(f, g, [PAD[0] + r * Math.cos(a), PAD[1], PAD[2] + r * Math.sin(a)], TONE.ink, 0.7, 'ink'); }
    markBody(f, AUX, 1500, 1);
    box(f, APP, 1300, STAMP, STAMP_S, TONE.wax, hidden ? 0 : 0.6, 'wax');
    segment(f, APP + 1300, 500, [STAMP[0], STAMP[1] + STAMP_S[1] / 2, STAMP[2]], [STAMP[0], STAMP[1] + 1.5, STAMP[2]], TONE.root, hidden ? 0 : 0.6, 'root', 0.18);
    markBody(f, APP, 1800, 2);
    for (let j = 0; j < 1800; j += 1) { const g = APP + 1800 + j; put(f, g, [PAPER[0] + (grain(g, 43) - 0.5) * PAPER_S[0], PAPER[1] + (grain(g, 44) - 0.5) * PAPER_S[1], -0.1], TONE.chalk, 0.3, 'chalk'); }
    markBody(f, APP + 1800, 1800, 3);
    // an impression: the stamp's face printed in ink; the first carries quotation marks on either side
    let at = LET;
    for (let q = 0; q < 2; q += 1) {
      const [cx, cy] = [PAPER[0] - 1.05 + IMPRESS[q][0], PAPER[1] + IMPRESS[q][1]]; const shown = q < k;
      for (let j = 0; j < 700; j += 1) { const g = at + j; const line = Math.floor(grain(g, 45) * 3); put(f, g, shown ? [cx + (grain(g, 46) - 0.5) * IMP_W * (line === 2 ? 0.7 : 1), cy + (grain(g, 47) - 0.5) * 0.3, 0.02] : [STAMP[0] + (grain(g, 46) - 0.5) * STAMP_S[0], STAMP[1] - STAMP_S[1] / 2, STAMP[2]], TONE.ink, 0, 'ink'); }
      at += 700;
      if (q === 0) for (const [side, ch] of [[-1, '“'], [1, '”']]) {
        const pts = letter(ch, 200, 0.6, 9 + side);
        for (let j = 0; j < 200; j += 1) put(f, at + j, shown ? [cx + side * (IMP_W / 2 + 0.2) + pts[j * 3], cy + 0.1 + pts[j * 3 + 1], 0.02] : [STAMP[0], STAMP[1], STAMP[2]], TONE.ink, 0, 'ink');
        at += 200;
      }
    }
    return f;
  }

  // ---- the mirror: G before the glass, its image behind, and the image's image -------------------------------------
  const MIRROR = [0, 0.3, -0.7]; const MIRROR_S = [3.6, 3.3, 0.1];
  function mirror() {
    const f = fresh();
    box(f, APP, 2400, MIRROR, MIRROR_S, TONE.glass, 0.3, 'glass'); markBody(f, APP, 2400, 3);
    let at = APP + 2400;
    for (const [a, b] of [[[-1.9, -1.45], [1.9, -1.45]], [[1.9, -1.45], [1.9, 2.05]], [[1.9, 2.05], [-1.9, 2.05]], [[-1.9, 2.05], [-1.9, -1.45]]]) at = segment(f, at, 300, [a[0], a[1], MIRROR[2] + 0.1], [b[0], b[1], MIRROR[2] + 0.1], TONE.gold, 0.9, 'gold', 0.06);
    const G = letter('G', 1000, 1.5, 3);
    for (let j = 0; j < 1000; j += 1) put(f, LET + j, [G[j * 3], 0.3 + G[j * 3 + 1], 0.6 + G[j * 3 + 2]], TONE.light, 1.3, 'light');
    for (let j = 0; j < 800; j += 1) { const g = LET + 1000 + j; const p = [G[(j % 1000) * 3], 0.3 + G[(j % 1000) * 3 + 1], 0.6]; put(f, g, [p[0], p[1], 2 * MIRROR[2] - p[2]], TONE.light, 0.55, 'light'); }
    for (let j = 0; j < 600; j += 1) { const g = LET + 1800 + j; const p = [G[(j % 1000) * 3] * 0.55, 0.3 + G[(j % 1000) * 3 + 1] * 0.55, 0]; put(f, g, [p[0], p[1], MIRROR[2] - 1.9], TONE.light, 0.3, 'light'); }
    return f;
  }

  // ---- the iceberg: a small tip above the sea, the bulk below, G deep in it ---------------------------------------
  const SEA_Y = 0; const TIP = [0, 0.38, 0.35]; const TIP_S = [1.0, 0.9, 0.9]; const BULK = [0.1, -1.75, -0.45]; const BULK_S = [3.2, 2.9, 1.6];
  function ice() {
    const f = fresh();
    box(f, APP, 700, TIP, TIP_S, TONE.ice, 1.0, 'ice'); box(f, APP + 700, 2600, BULK, BULK_S, TONE.ice, 0.55, 'ice'); markBody(f, APP, 3300, 3);
    for (let j = 0; j < 2400; j += 1) { const g = AUX + j; const r = 7 * Math.sqrt(grain(g, 51)); const a = grain(g, 52) * Math.PI * 2; const glint = grain(g, 53) < 0.05; put(f, g, [r * Math.cos(a), SEA_Y + (grain(g, 54) - 0.5) * 0.05, r * Math.sin(a) - 1], glint ? TONE.light : TONE.water, glint ? 0.55 : 0.14, 'water'); }
    markBody(f, AUX, 2400, 1);
    const G = letter('G', 700, 0.75, 5);
    for (let j = 0; j < 700; j += 1) put(f, LET + j, [BULK[0] + G[j * 3], BULK[1] - 0.25 + G[j * 3 + 1], BULK[2] + BULK_S[2] / 2 + 0.25], TONE.gold, 1.3, 'light');
    return f;
  }

  // ---- the lock: one iron face, two keyholes (G and not-G), a ring of keys that open neither -----------------------
  const LOCK = [0, 0.95, 0]; const LOCK_R = 1.15; const HOLES = [[-0.48, 0.95], [0.48, 0.95]]; const RING = [0, -0.75, 0.3]; const KEYS = 6;
  const keyLine = (k, swing = 0) => { const a = -Math.PI / 2 + (k - (KEYS - 1) / 2) * 0.32 + swing; const base = [RING[0] + 0.3 * Math.cos(a), RING[1] + 0.3 * Math.sin(a), RING[2]]; return [base, [base[0] + 0.95 * Math.cos(a), base[1] + 0.95 * Math.sin(a), RING[2]]]; };
  function lock() {
    const f = fresh();
    disc(f, APP, 2600, [LOCK[0], LOCK[1], -0.1], LOCK_R, TONE.iron, 0.75, 'iron'); markBody(f, APP, 2600, 2);
    let at = LET;
    for (const [hx, hy] of HOLES) {
      for (let j = 0; j < 220; j += 1) { const a = grain(at + j, 55) * Math.PI * 2; put(f, at + j, [hx + 0.17 * Math.cos(a), hy + 0.1 + 0.17 * Math.sin(a), 0.2], TONE.ember, 1.2, 'ember'); }
      at += 220;
      at = segment(f, at, 160, [hx - 0.07, hy - 0.05, 0.2], [hx - 0.1, hy - 0.45, 0.2], TONE.ember, 1.2, 'ember', 0.02);
      at = segment(f, at, 160, [hx + 0.07, hy - 0.05, 0.2], [hx + 0.1, hy - 0.45, 0.2], TONE.ember, 1.2, 'ember', 0.02);
    }
    let x0 = AUX;
    for (let j = 0; j < 300; j += 1) { const a = grain(x0 + j, 56) * Math.PI * 2; put(f, x0 + j, [RING[0] + 0.3 * Math.cos(a), RING[1] + 0.3 * Math.sin(a), RING[2]], TONE.iron, 0.9, 'iron'); }
    x0 += 300;
    for (let k = 0; k < KEYS; k += 1) { const [a, b] = keyLine(k); x0 = segment(f, x0, 260, a, b, TONE.iron, 0.95, 'iron', 0.07); }
    markBody(f, AUX, x0 - AUX, 3);
    return f;
  }

  // ---- the cage: a table of proofs behind brass bars; the flipped diagonal below ------------------------------------
  const CELL = 0.56; const COLS = 8; const TAB_TOP = 2.0;
  const cellAt = (r, c) => [(c - (COLS - 1) / 2) * CELL, TAB_TOP - (r + 0.5) * CELL, 0];
  const escapeY = (rows) => TAB_TOP - (rows + 0.95) * CELL;
  const gridOf = (rows) => ({ xs: Array.from({ length: COLS + 1 }, (_, c) => (c - COLS / 2) * CELL), ys: Array.from({ length: rows + 1 }, (_, r) => TAB_TOP - r * CELL) });
  const BEAD_N = 40;
  function table(k, cand = null) {
    const f = fresh(); const rows = TABLES[k]; const g = gridOf(rows.length); let at = APP;
    const per = Math.floor(APP_N / (g.xs.length + g.ys.length));
    for (const x of g.xs) at = segment(f, at, per, [x, g.ys[0], 0.05], [x, g.ys.at(-1), 0.05], TONE.brass, 0.8, 'brass', 0.03);
    for (const y of g.ys) at = segment(f, at, per, [g.xs[0], y, 0.05], [g.xs.at(-1), y, 0.05], TONE.brass, 0.8, 'brass', 0.03);
    markBody(f, APP, at - APP, 2);
    let L = LET;
    rows.forEach((row, r) => row.forEach((bit, c) => {
      const p = cellAt(r, c); const diag = r === c; const patched = r >= BASE_TABLE.length;
      const tone = diag ? TONE.light : patched ? TONE.gold : TONE.ember;
      for (let j = 0; j < BEAD_N; j += 1) put(f, L + j, ball(L + j, p, bit ? 0.17 : 0.05), tone, bit ? (diag ? 1.7 : 1.25) : 0.12, bit ? (patched ? 'light' : 'ember') : 'ash');
      L += BEAD_N;
    }));
    const d = cand ?? flipped(rows); const y = escapeY(rows.length); let x0 = AUX;
    flipped(rows).forEach((_, c) => { const bit = d[c]; const unset = bit === undefined; const p = [cellAt(0, c)[0], y, 0]; for (let j = 0; j < 60; j += 1) put(f, x0 + j, ball(x0 + j, p, bit ? 0.17 : unset ? 0.22 : 0.06), unset ? TONE.ash : TONE.light, bit ? 1.7 : unset ? 0.25 : 0.5, 'light'); x0 += 60; });
    rows.forEach((_, r) => { if (r >= COLS) return; const p = cellAt(r, r); for (let j = 0; j < 40; j += 1) { const a = ((j + grain(x0 + j, 57)) / 40) * Math.PI * 2; put(f, x0 + j, [p[0] + 0.24 * Math.cos(a), p[1] + 0.24 * Math.sin(a), 0.1], TONE.light, 0.9, 'light'); } x0 += 40; });
    return f;
  }

  // ---- arithmoquining: a=S0 in brass type; then its own Gödel number, as a numeral, takes the place of a ---------------
  const SUBST = 'a=S0'; const SLOT_R = 0.42; const slotX = (i) => (i - 1.5) * 1.05; const SLOT_Y = 0.6;
  /** The numeral's S beads: a chain that leaves the slot of a and winds away into the dark (it has no end in view). */
  const chainPoints = (count = 48) => Array.from({ length: count }, (_, k) => { const u = k / (count - 1); const a = u * Math.PI * 5; const r = 0.5 + 1.6 * u; return [slotX(0) - 0.2 - 1.6 * u + r * 0.3 * Math.cos(a), SLOT_Y + 0.4 + 1.3 * u + r * 0.25 * Math.sin(a), -9 * u * u]; });
  function subst(done) {
    const f = fresh();
    [...SUBST].forEach((ch, i) => {
      const at = LET + i * 450; const gone = done && i === 0;
      disc(f, at, 260, [slotX(i), SLOT_Y, -0.08], SLOT_R, TONE.brass, gone ? 0 : 0.75, 'brass'); markBody(f, at, 260, 2);
      const pts = letter(ch, 190, 0.56, 7 + i);
      for (let j = 0; j < 190; j += 1) put(f, at + 260 + j, [slotX(i) + pts[j * 3], SLOT_Y + pts[j * 3 + 1], 0.08], gone ? TONE.ember : TONE.gold, gone ? 0 : 1.15, 'brass');
      markBody(f, at + 260, 190, 2);
    });
    if (done) { const cp = chainPoints(); let at = AUX; cp.forEach((c, k) => { for (let j = 0; j < 30; j += 1) put(f, at + j, ball(at + j, c, 0.12 * (1 - 0.6 * (k / cp.length))), TONE.brass, 1.1, 'brass'); at += 30; }); markBody(f, AUX, at - AUX, 3); }
    return f;
  }

  // ---- the well: a shaft of stone, a mark at every depth, a stone that falls and never lands ----------------------
  const WELL = { x: 1.05, top: 1.9, bottom: -2.9, w: 0.45, d: 1.3 }; const LEVELS = 6; const STONE_R = 0.16;
  const wellLevel = (k) => WELL.top - 0.55 - k * 0.72;
  function well() {
    const f = fresh(); let at = APP;
    for (const side of [-1, 1]) { box(f, at, 1400, [side * WELL.x, (WELL.top + WELL.bottom) / 2, 0], [WELL.w, WELL.top - WELL.bottom, WELL.d], TONE.stone, 0.6, 'stone'); at += 1400; }
    markBody(f, APP, at - APP, 2);
    let L0 = LET;
    for (let k = 0; k < LEVELS; k += 1) L0 = segment(f, L0, 160, [-WELL.x + WELL.w / 2, wellLevel(k), 0.4], [WELL.x - WELL.w / 2, wellLevel(k), 0.4], TONE.light, 0.7 - k * 0.08, 'light', 0.02);
    for (let j = 0; j < 60; j += 1) put(f, AUX + j, ball(AUX + j, [0, WELL.top + 0.35, 0.3], STONE_R), TONE.stone, 1.0, 'stone');
    markBody(f, AUX, 60, 3);
    return f;
  }

  // ---- the fork: TNT, then TNT+G and TNT+not-G, then each splits again (multifurcation) -------------------------------
  const forkNodes = (depth) => {
    const out = [{ id: 'TNT', p: [0, -1.4, 0] }];
    if (depth >= 1) out.push({ id: 'G', p: [-1.9, 0.2, 0] }, { id: '¬G', p: [1.9, 0.2, 0] });
    if (depth >= 2) out.push({ id: 'G,G′', p: [-2.9, 1.7, 0] }, { id: 'G,¬G′', p: [-0.9, 1.7, 0] }, { id: '¬G,G′', p: [0.9, 1.7, 0] }, { id: '¬G,¬G′', p: [2.9, 1.7, 0] });
    return out;
  };
  const forkPaths = (depth) => {
    const N = Object.fromEntries(forkNodes(depth).map((x) => [x.id, x.p]));
    const out = [[[0, -2.6, 0], N.TNT]];
    if (depth >= 1) out.push([N.TNT, N.G], [N.TNT, N['¬G']]);
    if (depth >= 2) out.push([N.G, N['G,G′']], [N.G, N['G,¬G′']], [N['¬G'], N['¬G,G′']], [N['¬G'], N['¬G,¬G′']]);
    return out.map(([a, b]) => [a, [a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.6, 0.15], b]);
  };
  function fork(depth) {
    const f = fresh(); let at = APP; const paths = forkPaths(depth); const per = Math.floor(APP_N / 7);
    for (const p of paths) { at = segment(f, at, Math.floor(per / 2), p[0], p[1], TONE.root, 0.9, 'root', 0.08); at = segment(f, at, Math.floor(per / 2), p[1], p[2], TONE.root, 0.9, 'root', 0.08); }
    markBody(f, APP, at - APP, 2);
    let L0 = LET;
    forkNodes(depth).forEach((nd) => { for (let j = 0; j < 80; j += 1) put(f, L0 + j, ball(L0 + j, nd.p, 0.16), nd.id.includes('¬') ? TONE.ember : TONE.gold, 1.3, 'light'); L0 += 80; });
    return f;
  }

  function make(key) {
    if (key === 'dust') return fresh();
    if (key === 'mirror') return mirror();
    if (key === 'ice') return ice();
    if (key === 'lock') return lock();
    let m = /^liar:(on|off)$/.exec(key); if (m) return liar(m[1] === 'on');
    m = /^stamp:([0-2])$/.exec(key); if (m) return stamp(+m[1], +m[1] > 0);
    m = /^table:([0-2])$/.exec(key); if (m) return table(+m[1]);
    m = /^table:([0-2]):c:([01]*)$/.exec(key); if (m) return table(+m[1], [...m[2]].map(Number));
    if (key === 'stamp:h') return stamp(0, true);
    m = /^subst:([01])$/.exec(key); if (m) return subst(m[1] === '1');
    if (key === 'well') return well();
    m = /^fork:([12])$/.exec(key); if (m) return fork(+m[1]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    CANDLE, CANDLE_H, CANDLE_R, PANE, PANE_S, flameTip, PAD, PAD_R, STAMP, STAMP_S, PAPER, IMPRESS, MIRROR, MIRROR_S,
    SEA_Y, TIP, TIP_S, BULK, BULK_S, LOCK, LOCK_R, HOLES, RING, KEYS, keyLine, cellAt, escapeY, gridOf, CELL, COLS, PAPER_S,
    SUBST, slotX, SLOT_R, chainPoints, WELL, wellLevel, LEVELS, STONE_R, forkPaths, forkNodes,
  };
}
