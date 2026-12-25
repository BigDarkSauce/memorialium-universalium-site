/**
 * Formations of episode 11, "BlooP and FlooP" (pure; built on demand, kept in a small cache). The cast
 * (js/cinema/palettes.js, bloop): an hourglass whose sand is counted before it falls (a bounded loop), four wax candles of
 * known heights (the rungs of primitive recursion), a stone staircase, an avalanche of snow (Ackermann's function), a
 * whirlpool of water (a free loop), and a loom whose diagonal thread makes a row that no row holds.
 * Every count and height comes from js/core/geb/bloop-cinema.js and js/core/geb/loops.js.
 *
 * Grain map:
 *   [0, 1300) sand: 13 lumps of 100 · [1300, 1900) the bulbs' glass rims (channel 3) · [1900, 2500) the brass frame (2)
 *   [2500, 3700) four candles of wax (2) · [3700, 4100) their flames · [4100, 5300) four stone stairs (2)
 *   [5300, 8300) snow · [8300, 10300) the whirlpool's drops · [10300, 11200) the loom's rows (thread, 2)
 *   [11200, 11500) the diagonal (brass, 3) · [11500, 11800) the new row (thread, 2) · [11800, 12000) the candles' brass shelf (3)
 *
 *   createForms({ n }) -> { get(key), lumpAt(j, k), candle(k, s), ... }
 * Keys: scatter, glass:k (k lumps fallen), candles:s (s steps burnt), stairs, snow:k (k = 1..4), pool:k, loom, loom:diag,
 *   loom:new.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { stepsOf, LADDER, table, diagonalPlusOne, goldbach, boundedSquare, wondrous, FREE_ROWS } from '../../core/geb/bloop-cinema.js';
import { grain } from './ep01-forms.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ sand: C('sand'), glass: C('glass'), brass: C('brass'), wax: C('wax'), fire: C('fire'), stone: C('stone'), snow: C('snow'), water: C('water'), thread: C('thread'), gold: C('gold'), smoke: C('smoke') });

// ---- the hourglass: mul(3, 4) takes 13 steps, one lump of sand each -------------------------------------------------
export const MUL = Object.freeze([3, 4]); export const LUMPS = stepsOf('mul', ...MUL);
const LUMP = 100; const RIM = 1300; const FRAME = 1900;
export const BULB = Object.freeze({ top: [0, 1.05, 0], bottom: [0, -1.05, 0], r: 1.0 });
const TOP_ROWS = [1, 2, 3, 3, 4]; const BOTTOM_ROWS = [5, 4, 3, 1];
function slot(s, rows) { let r = 0; while (s >= rows[r]) { s -= rows[r]; r += 1; } return { r, c: s, w: rows[r] }; }
/** Where lump j lies when k lumps have fallen: the rest sink one slot toward the neck; the fallen heap up below. */
export function lumpAt(j, k) {
  if (j < k) { const { r, c, w } = slot(j, BOTTOM_ROWS); return [(c - (w - 1) / 2) * 0.27, BULB.bottom[1] - 0.82 + r * 0.22, 0]; }
  const { r, c, w } = slot(j - k, TOP_ROWS); return [(c - (w - 1) / 2) * 0.26, BULB.top[1] - 0.72 + r * 0.2, 0];
}
export const FRAME_BARS = Object.freeze([[[-1.35, 2.2, 0], [1.35, 2.2, 0]], [[-1.35, -2.2, 0], [1.35, -2.2, 0]], [[-1.25, 2.2, 0], [-1.25, -2.2, 0]], [[1.25, 2.2, 0], [1.25, -2.2, 0]]]);

// ---- the candles: succ, add, mul, pow on (2, 3) -------------------------------------------------------------------
export const LADDER_IN = Object.freeze([2, 3]);
export const CANDLE_STEPS = Object.freeze(LADDER.map((name) => stepsOf(name, ...LADDER_IN)));
export const CANDLE_X = Object.freeze([-2.4, -0.8, 0.8, 2.4]); export const CANDLE_BASE = -1.7; export const CANDLE_R = 0.17;
export const candleHeight = (k) => 0.5 + CANDLE_STEPS[k] * 0.12;
/** The height of candle k after s steps: it burns one step a tick until its count is spent, leaving a stub. */
export const candleNow = (k, s) => { const burnt = Math.min(s, CANDLE_STEPS[k]); return 0.1 + (candleHeight(k) - 0.1) * (1 - burnt / CANDLE_STEPS[k]); };
const WAX = 2500; const FLAME = 3700; const SHELF = 11800; const SHELF_N = 200;
export const SHELF_AT = Object.freeze({ a: [-3.2, -1.78, 0], b: [3.2, -1.78, 0] });

// ---- the stairs: each rung's value at (3, 3) ---------------------------------------------------------------------
export const STAIR_IN = 3; export const STAIR_VALUES = Object.freeze([STAIR_IN + 1, 2 * STAIR_IN, STAIR_IN * STAIR_IN, STAIR_IN ** STAIR_IN]);
export const STAIRS = Object.freeze(STAIR_VALUES.map((v, k) => { const h = 0.6 * Math.log2(v); return Object.freeze({ x: -3.3 + k * 2.2, h, w: 2.1, d: 1.4, base: -1.8 }); }));
const STONE = 4100; const SNOW = 5300; const SNOW_N = 3000;
export const SNOWBALLS = Object.freeze([{ c: [-3.3, -0.2, 0.9], r: 0.28 }, { c: [-1.1, 0.0, 0.9], r: 0.42 }, { c: [1.1, 0.5, 0.9], r: 0.75 }, { c: [0.3, 0.2, 0.6], r: 2.7 }]);

// ---- the whirlpool and the loom -----------------------------------------------------------------------------------
export const POOL = Object.freeze([0, -1.6, -0.4]);
const DROPS = 8300; const DROPS_N = 2000;
export const LOOM_K = 6; const LOOM_K_FREE = 6; export const CELL = Object.freeze({ x0: -2.6, dx: 1.05, y0: 2.0, dy: 0.62 });
export const cellAt = (i, n) => [CELL.x0 + n * CELL.dx, CELL.y0 - i * CELL.dy, 0];
const ROWS_AT = 10300; const ROW_N = 150; const DIAG = 11200; const DIAG_N = 300; const NEW = 11500; const NEW_N = 300;
export const TABLE = table(LOOM_K); export const DIAG_PLUS = diagonalPlusOne(LOOM_K);

// ---- the ratchet: the bounded Goldbach test for one number --------------------------------------------------------
export const GOLD_N = 28; export const GOLD = goldbach(GOLD_N);
export const RATCHET = Object.freeze({ c: [-2.1, 0.9, 0], r: 1.35, teeth: GOLD.bound });
// ---- Goldbach for many numbers at once: every even number from 4 to 40, each with the pair its bounded test finds ----
export const EVENS = Object.freeze(Array.from({ length: 19 }, (_, k) => { const n = 4 + 2 * k; const g = goldbach(n); return Object.freeze({ n, p: g.pairs[0][0], q: g.pairs[0][1], turns: g.turns, at: [-3.1 + (k % 3) * 3.1, 2.5 - Math.floor(k / 3) * 0.64, 0] }); }));
// ---- the waterfall: the wondrous path of 27 --------------------------------------------------------------------------
export const WONDER_N = 27; export const WONDER = Object.freeze(wondrous(WONDER_N));
export const FALLS = Object.freeze({ x0: -5.2, x1: 5.2, y0: -1.7, y1: 2.6 });
/** Where step i of the path lies: across by step, up by the logarithm of the value. */
export const fallAt = (i) => { const top = Math.log2(Math.max(...WONDER)); return [FALLS.x0 + (FALLS.x1 - FALLS.x0) * (i / (WONDER.length - 1)), FALLS.y0 + (FALLS.y1 - FALLS.y0) * (Math.log2(WONDER[i]) / top), 0]; };
// ---- the free-loop loom: rows that may never finish ---------------------------------------------------------------
export const FREE_K = 4; export const FREE_LIMIT = 500;
export const FREE_TABLE = Object.freeze(FREE_ROWS.slice(0, FREE_K).map((r) => Object.freeze(Array.from({ length: LOOM_K_FREE }, (_, n) => r.f(n, FREE_LIMIT)))));

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.78 + 0.44 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const jit = (i, s, r) => (grain(i, s) - 0.5) * 2 * r;
const lerp = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

export function createForms({ n = 12000 } = {}) {
  if (n < 12000) throw new RangeError('episode 11 needs at least 12000 grains');
  const cache = new Map(); const KEEP = 8;
  const base = () => { const f = blankForm(n); for (let i = 0; i < n; i += 1) put(f, i, [jit(i, 81, 6), -2.6 + jit(i, 82, 0.3), -1.5 + jit(i, 83, 1.5)], [0, 0, 0], 0, 'sand'); return f; };
  const segment = (f, at, count, a, b, tone, k, mat, thick = 0.03) => { for (let j = 0; j < count; j += 1) { const i = at + j; const u = (j + grain(i, 41)) / count; const p = lerp(a, b, u); put(f, i, [p[0] + jit(i, 42, thick), p[1] + jit(i, 43, thick), p[2] + jit(i, 44, thick)], tone, k, mat); } };

  function hourglass(k) {
    const f = base();
    for (let j = 0; j < LUMPS; j += 1) {
      const c = lumpAt(j, k);
      for (let q = 0; q < LUMP; q += 1) { const i = j * LUMP + q; const a = grain(i, 11) * Math.PI * 2; const r = 0.12 * Math.sqrt(grain(i, 12)); put(f, i, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.8, jit(i, 13, 0.12)], TONE.sand, 1.0, 'sand'); }
    }
    for (let j = 0; j < 600; j += 1) { const i = RIM + j; const b = j < 300 ? BULB.top : BULB.bottom; const a = ((j % 300) + grain(i, 21)) / 300 * Math.PI * 2; put(f, i, [b[0] + BULB.r * Math.cos(a), b[1] + BULB.r * Math.sin(a), 0], TONE.glass, 0.9, 'glass'); }
    markBody(f, RIM, 600, 3);
    FRAME_BARS.forEach(([a, b], q) => segment(f, FRAME + q * 150, 150, a, b, TONE.brass, 1.0, 'brass', 0.04));
    return markBody(f, FRAME, 600, 2);
  }

  function candles(s) {
    const f = base();
    for (let k = 0; k < 4; k += 1) {
      const h = candleNow(k, s); const lit = s < CANDLE_STEPS[k];
      for (let j = 0; j < 300; j += 1) { const i = WAX + k * 300 + j; const a = grain(i, 31) * Math.PI * 2; put(f, i, [CANDLE_X[k] + CANDLE_R * Math.cos(a), CANDLE_BASE + h * grain(i, 32), CANDLE_R * Math.sin(a)], TONE.wax, 0.9, 'wax'); }
      // a lit candle's flame; a spent one sends up a thin wisp of smoke: it has halted
      for (let j = 0; j < 100; j += 1) {
        const i = FLAME + k * 100 + j; const u = grain(i, 33);
        if (lit) put(f, i, [CANDLE_X[k] + jit(i, 34, 0.08 * (1 - u)), CANDLE_BASE + h + 0.05 + 0.38 * u, jit(i, 35, 0.06)], TONE.fire, 1.7 * (1 - 0.5 * u), 'fire');
        else put(f, i, [CANDLE_X[k] + 0.12 * Math.sin(u * 7 + k), CANDLE_BASE + h + 0.1 + 1.4 * u, jit(i, 35, 0.05)], TONE.smoke, 0.9 * (1 - u), 'smoke');
      }
    }
    segment(f, SHELF, SHELF_N, SHELF_AT.a, SHELF_AT.b, TONE.brass, 0.9, 'brass', 0.05);
    markBody(f, SHELF, SHELF_N, 3);
    return markBody(f, WAX, 1200, 2);
  }

  function stairs(f) {
    STAIRS.forEach((st, k) => {
      for (let j = 0; j < 300; j += 1) { const i = STONE + k * 300 + j; put(f, i, [st.x + jit(i, 51, st.w / 2), st.base + st.h * grain(i, 52), st.d / 2], TONE.stone, 0.55, 'stone'); }
    });
    return markBody(f, STONE, 1200, 2);
  }

  function snow(k) {
    const f = stairs(base());
    for (let j = 0; j < SNOW_N; j += 1) {
      const i = SNOW + j; const ball = Math.min(k, 4) - 1; const mine = j < SNOW_N * [0.06, 0.12, 0.25, 1][ball];
      const { c, r } = SNOWBALLS[ball]; const z = grain(i, 61) * 2 - 1; const a = grain(i, 62) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(grain(i, 63));
      const p = [c[0] + u * q * Math.cos(a), Math.max(STAIRS[0].base + 0.02, c[1] + u * z), c[2] + u * q * Math.sin(a) * 0.6];
      put(f, i, mine ? p : [c[0] + jit(i, 64, 5), 3.4 + grain(i, 65), jit(i, 66, 1)], TONE.snow, mine ? 1.0 : 0.0, 'snow');
    }
    return f;
  }

  /** The whirlpool after k turns: three arms of drops spiralling into a funnel, turned on by each try. */
  function pool(k) {
    const f = base();
    for (let j = 0; j < DROPS_N; j += 1) {
      const i = DROPS + j; const r = 0.15 + 3.6 * (j / DROPS_N) ** 0.75; const a = (j % 3) * (Math.PI * 2 / 3) + r * 1.7 - k * 0.75 + 0.4 * (grain(i, 71) - 0.5) / (0.5 + r);
      put(f, i, [POOL[0] + r * Math.cos(a) * 1.2, POOL[1] + 0.05 - 0.9 / (1 + 2.5 * r), POOL[2] + r * Math.sin(a)], TONE.water, 0.6 + 0.6 / (0.5 + r), 'water');
    }
    return f;
  }

  function loom(stage) {
    const f = base();
    for (let r = 0; r < LOOM_K; r += 1) segment(f, ROWS_AT + r * ROW_N, ROW_N, [CELL.x0 - 0.6, cellAt(r, 0)[1] - 0.2, 0], [CELL.x0 + (LOOM_K - 1) * CELL.dx + 0.6, cellAt(r, 0)[1] - 0.2, 0], TONE.thread, 0.9, 'thread', 0.025);
    markBody(f, ROWS_AT, LOOM_K * ROW_N, 2);
    if (stage !== 'rows') {
      for (let j = 0; j < DIAG_N; j += 1) { const i = DIAG + j; const u = (j + grain(i, 91)) / DIAG_N * (LOOM_K - 1); const p = lerp(cellAt(Math.floor(u), Math.floor(u)), cellAt(Math.ceil(u), Math.ceil(u)), u - Math.floor(u)); put(f, i, [p[0] + jit(i, 92, 0.03), p[1] - 0.2 + jit(i, 93, 0.03), 0.12], TONE.brass, 1.1, 'brass'); }
      markBody(f, DIAG, DIAG_N, 3);
    }
    if (stage === 'new') { segment(f, NEW, NEW_N, [CELL.x0 - 0.6, cellAt(LOOM_K, 0)[1] - 0.45, 0], [CELL.x0 + (LOOM_K - 1) * CELL.dx + 0.6, cellAt(LOOM_K, 0)[1] - 0.45, 0], TONE.gold, 1.1, 'thread', 0.025); markBody(f, NEW, NEW_N, 2); }
    return f;
  }

  /** The ratchet: a brass wheel of n / 2 teeth, one tooth turned per pair tried (the wheel itself is a body). */
  function ratchet() {
    const f = base(); const { c, r, teeth } = RATCHET;
    for (let j = 0; j < 600; j += 1) {
      const i = FRAME + j; const a = ((j + grain(i, 23)) / 600) * Math.PI * 2; const tooth = Math.max(0, Math.cos(teeth * a)) ** 0.4;
      const rr = r - 0.12 + 0.26 * tooth; put(f, i, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), jit(i, 24, 0.05)], TONE.brass, 1.0, 'brass');
    }
    return markBody(f, FRAME, 600, 2);
  }
  /** Brass plates, one under each even number's sum (the sums themselves are text bodies, js/cinema/episodes/ep11-film.js). */
  function evens() {
    const f = base(); const per = 30;
    EVENS.forEach((e, k) => { for (let j = 0; j < per; j += 1) { const i = FRAME + k * per + j; put(f, i, [e.at[0] + jit(i, 25, 1.25), e.at[1] + jit(i, 26, 0.22), -0.06], TONE.brass, 0.55, 'brass'); } });
    return markBody(f, FRAME, EVENS.length * per, 2);
  }
  /** The hourglass holding just b lumps, all fallen (the learner's bound). */
  function bound(b) {
    const f = hourglass(LUMPS);
    for (let j = 0; j < LUMPS; j += 1) if (j >= b) for (let q = 0; q < LUMP; q += 1) put(f, j * LUMP + q, lumpAt(j, LUMPS), TONE.sand, 0, 'sand');
    return f;
  }
  /** The waterfall: drops along the wondrous path of 27, the first k steps shown. */
  function falls(k) {
    const f = base(); const per = Math.floor(DROPS_N / (WONDER.length - 1));
    for (let s = 0; s < WONDER.length - 1; s += 1) for (let q = 0; q < per; q += 1) {
      const i = DROPS + s * per + q; const u = (q + grain(i, 31)) / per; const p = lerp(fallAt(s), fallAt(s + 1), u);
      put(f, i, [p[0] + jit(i, 32, 0.03), p[1] + jit(i, 33, 0.03), jit(i, 34, 0.08)], TONE.water, s < k ? 1.1 : 0, 'water');
    }
    return f;
  }

  /** The free-loop loom: each row's thread runs only through the cells it fills; a row that never finishes is a gap. */
  function holes() {
    const f = base();
    for (let r = 0; r < FREE_K; r += 1) for (let n = 0; n < LOOM_K_FREE; n += 1) {
      if (FREE_TABLE[r][n] === null) continue;
      const a = cellAt(r, n); const per = Math.floor((LOOM_K * ROW_N) / (FREE_K * LOOM_K_FREE));
      segment(f, ROWS_AT + (r * LOOM_K_FREE + n) * per, per, [a[0] - CELL.dx / 2, a[1] - 0.2, 0], [a[0] + CELL.dx / 2, a[1] - 0.2, 0], TONE.thread, 0.9, 'thread', 0.025);
      markBody(f, ROWS_AT + (r * LOOM_K_FREE + n) * per, per, 2);
    }
    return f;
  }

  function scatter() {
    const f = base();
    for (let i = 0; i < 1300; i += 1) { const a = grain(i, 95) * Math.PI * 2; const r = 0.8 + 4.5 * Math.sqrt(grain(i, 96)); put(f, i, [r * Math.cos(a), 0.3 + r * Math.sin(a) * 0.45, -0.8 + jit(i, 97, 1)], TONE.sand, 1.0, 'sand'); }
    for (let i = SNOW; i < SNOW + 1500; i += 1) { const a = grain(i, 98) * Math.PI * 2; const r = 0.6 + 4.2 * Math.sqrt(grain(i, 99)); put(f, i, [r * Math.cos(a), 0.4 + r * Math.sin(a) * 0.5, -1.2 + jit(i, 97, 1)], TONE.snow, 0.7, 'snow'); }
    return f;
  }

  function make(key) {
    if (key === 'scatter') return scatter();
    if (key === 'stairs') return stairs(base());
    if (key === 'loom') return loom('rows');
    if (key === 'loom:diag') return loom('diag');
    if (key === 'loom:new') return loom('new');
    if (key === 'loom:holes') return holes();
    if (key === 'ratchet') return ratchet();
    if (key === 'evens') return evens();
    let b = /^bound:(\d+)$/.exec(key); if (b) return bound(+b[1]);
    b = /^falls:(\d+)$/.exec(key); if (b) return falls(+b[1]);
    let m = /^glass:(\d+)$/.exec(key); if (m && +m[1] <= LUMPS) return hourglass(+m[1]);
    m = /^candles:(\d+)$/.exec(key); if (m) return candles(+m[1]);
    m = /^snow:([1-4])$/.exec(key); if (m) return snow(+m[1]);
    m = /^pool:(\d+)$/.exec(key); if (m) return pool(+m[1]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) {
      if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
      const v = Object.freeze(make(key)); cache.set(key, v);
      while (cache.size > KEEP) cache.delete(cache.keys().next().value);
      return v;
    },
  };
}
