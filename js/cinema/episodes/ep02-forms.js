/**
 * Formations of episode 2, "Meaning and isomorphism" (pure given a glyph sampler; built once, cached by key). Every
 * formation is the whole cloud { pos, col, mat, glint } of n grains, made of the station's cast (js/cinema/palettes.js,
 * meaning): glass beads for hyphens, brass for p, q and the balance, wax for the seal, water for the pool, brass gears.
 * A grain no part takes lies in the pool (it is the pool), so pieces rise out of the water and sink back into it.
 *
 * Grain map (fixed, so a bead stays the same bead from formation to formation):
 *   [0, 420) p · [420, 840) q · beads by group: x [840, 1540) · y [1540, 2240) · z [2240, 3640)   (70 grains a bead)
 *   [3640, 6240) the apparatus of a scene: balance, seal or gears · [6240, 10720) the shore: five rows and reflections
 *   the rest: the pool.
 *
 * Body channels (grains that solidify, js/core/cinema/bodies.js): 1 the pool's water, 2 the apparatus (balance, seal, gears),
 * 3 the glass beads.
 *
 *   createForms({ glyph, n }) -> { get(key), rowCentres, scaleGeometry(x, y, z, tilt?), beadCentres(key), shoreY, ... }
 * Keys: pool, scatter, row:x,y,z, scale:x,y,z, seal:x,y,z:sum|diff, shore, shore:false, gear:k.
 */
import { forms } from '../../core/cinema/index.js';
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { pq } from '../../core/geb/index.js';
import { grain } from './ep01-forms.js';
import { tiltOf } from '../rigor.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ glass: C('glass'), brass: C('brass'), wax: C('wax'), water: C('water'), light: C('light'), gold: C('gold'), shadow: C('shadow') });

const LET = 420; const BEAD = 70; const GROUP = { x: [840, 10], y: [1540, 10], z: [2240, 20] };
const APP = 3640; const APP_N = 2600; const SHORE = 6240;
const ROW_LET = 80; const ROW_BEAD = 24; const ROW_BEADS = 12; const ROW_N = 2 * ROW_LET + ROW_BEADS * ROW_BEAD; // 448
const POOL_Y = -2.3; const WATER_LINE = 0.75;
const BEAD_R = 0.16; const BEAD_W = 0.4; const LET_W = 0.62;
export const SHORE_ROWS = Object.freeze(['-p-q--', '--p-q---', '-p--q---', '--p--q----']);
export const FALSE_ROW = '--p-q-----';

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.78 + 0.44 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}

/** A ball of grains (a bead), deterministic per index. */
function ballPoint(i, c, r) {
  const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(0.35 + 0.65 * grain(i, 13));
  return [c[0] + u * q * Math.cos(a), c[1] + u * z, c[2] + u * q * Math.sin(a)];
}

export function createForms({ glyph, n = 12000 }) {
  if (n < 10720 + 400) throw new RangeError('episode 2 needs at least 11120 grains');
  const cache = new Map(); const glyphCache = new Map();
  const letter = (ch, k, height, seed) => {
    const key = `${ch}|${k}|${height}|${seed}`;
    if (!glyphCache.has(key)) {
      const p = glyph(ch, k, { height, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
      const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphCache.set(key, p);
    }
    return glyphCache.get(key);
  };

  // ---- the pool: a dark disc of water that every unused grain belongs to ----------------------------------------
  const poolAt = (y) => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) {
      const r = 11 * Math.sqrt(grain(i, 21)); const a = grain(i, 22) * Math.PI * 2;
      const glint = grain(i, 23) < 0.04;
      put(f, i, [r * Math.cos(a), y + (grain(i, 24) - 0.5) * 0.08, r * Math.sin(a) - 1.5], glint ? TONE.light : TONE.water, glint ? 0.5 : 0.11 * (1 - r / 14), 'water');
    }
    return markBody(f, 0, n, 1);
  };
  const pool = poolAt(POOL_Y);
  const fromPool = (base = pool) => ({ pos: base.pos.slice(), col: base.col.slice(), mat: base.mat.slice(), glint: base.glint.slice(), shape: base.shape.slice(), body: base.body.slice() });

  // ---- a string: beads, p, beads, q, beads ------------------------------------------------------------------------
  /** Centres of each token of x p y q z, laid left to right around cx at height cy (scale s). */
  function rowCentres(x, y, z, { cx = 0, cy = 0.4, s = 1 } = {}) {
    const toks = [...Array(x).fill('x'), 'p', ...Array(y).fill('y'), 'q', ...Array(z).fill('z')];
    const w = toks.map((t) => (t === 'p' || t === 'q' ? LET_W : BEAD_W) * s);
    const total = w.reduce((a, b) => a + b, 0);
    let at = cx - total / 2; const out = [];
    toks.forEach((t, i) => { out.push({ t, c: [at + w[i] / 2, cy, 0] }); at += w[i]; });
    return out;
  }
  function paintRow(f, x, y, z, opts = {}) {
    const s = opts.s ?? 1; const k = { x: 0, y: 0, z: 0 };
    for (const { t, c } of rowCentres(x, y, z, opts)) {
      if (t === 'p' || t === 'q') {
        const pts = letter(t, LET, 0.95 * s, t === 'p' ? 3 : 5); const base = t === 'p' ? 0 : LET;
        for (let j = 0; j < LET; j += 1) put(f, base + j, [c[0] + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]], TONE.brass, 1.05, 'brass');
      } else {
        const [g0, cap] = GROUP[t]; const b = k[t]; k[t] += 1;
        if (b >= cap) throw new RangeError(`too many beads in group ${t}`);
        const tone = opts.tones?.[t] ?? TONE.glass;
        for (let j = 0; j < BEAD; j += 1) { const i = g0 + b * BEAD + j; put(f, i, ballPoint(i, c, BEAD_R * s), tone, 1.15, 'glass'); }
        markBody(f, g0 + b * BEAD, BEAD, 3);
      }
    }
    return f;
  }
  const row = (x, y, z) => paintRow(fromPool(), x, y, z);

  // ---- scatter: every piece floating on the pool ---------------------------------------------------------------
  const scatterSpot = (i, salt) => { const r = 1.2 + 4.2 * Math.sqrt(grain(i, salt)); const a = grain(i, salt + 1) * Math.PI * 2; return [r * Math.cos(a), POOL_Y + 0.18, r * Math.sin(a) - 1]; };
  /** Centres of the beads as they float in the scatter (group, index) -> [x, y, z]. */
  const scatterCentres = () => Object.entries(GROUP).flatMap(([t, [g0, cap]]) => Array.from({ length: Math.min(cap, 10) }, (_, b) => scatterSpot(g0 + b, 31 + t.charCodeAt(0))));
  function scatter() {
    const f = fromPool();
    const spot = scatterSpot;
    for (const [t, [g0, cap]] of Object.entries(GROUP)) for (let b = 0; b < Math.min(cap, 10); b += 1) {
      const c = spot(g0 + b, 31 + t.charCodeAt(0));
      for (let j = 0; j < BEAD; j += 1) { const i = g0 + b * BEAD + j; put(f, i, ballPoint(i, c, BEAD_R), TONE.glass, 1.0, 'glass'); }
      markBody(f, g0 + b * BEAD, BEAD, 3);
    }
    [['p', 0, [-1.6, POOL_Y + 0.5, 0.6]], ['q', LET, [1.8, POOL_Y + 0.5, 0.2]]].forEach(([ch, base, c]) => {
      const pts = letter(ch, LET, 0.95, ch === 'p' ? 3 : 5);
      for (let j = 0; j < LET; j += 1) put(f, base + j, [c[0] + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]], TONE.brass, 1.0, 'brass');
    });
    return f;
  }

  // ---- the balance ---------------------------------------------------------------------------------------------
  const PIVOT = [0, 1.5, 0]; const HALF = 3.0; const DROP = 1.7;
  function scaleGeometry(x, y, z, angle = null) {
    const tilt = angle ?? tiltOf(x, y, z); // the law the rigor proof pq.balance checks
    const L = [PIVOT[0] - HALF * Math.cos(tilt), PIVOT[1] + HALF * Math.sin(tilt), 0];
    const R = [PIVOT[0] + HALF * Math.cos(tilt), PIVOT[1] - HALF * Math.sin(tilt), 0];
    return { tilt, L, R, panL: [L[0], L[1] - DROP, 0], panR: [R[0], R[1] - DROP, 0] };
  }
  function segment(f, at, count, a, b, tone, k, mat, thick = 0.03) {
    for (let j = 0; j < count; j += 1) {
      const u = (j + grain(at + j, 41)) / count;
      put(f, at + j, [a[0] + (b[0] - a[0]) * u + (grain(at + j, 42) - 0.5) * thick, a[1] + (b[1] - a[1]) * u + (grain(at + j, 43) - 0.5) * thick, a[2] + (b[2] - a[2]) * u + (grain(at + j, 44) - 0.5) * thick], tone, k, mat);
    }
    return at + count;
  }
  function pan(f, at, count, c) {
    for (let j = 0; j < count; j += 1) {
      const u = (j + grain(at + j, 45)) / count; const a = Math.PI * (1 + u); // lower half of a circle: a bowl
      put(f, at + j, [c[0] + 0.85 * Math.cos(a), c[1] + 0.32 * Math.sin(a), (grain(at + j, 46) - 0.5) * 0.5], TONE.brass, 0.9, 'brass');
    }
    return at + count;
  }
  /** Where the k-th bead lies in a pan centred at c: rows of four, each row nested on the one below. */
  const pileAt = (c, k) => { const r = Math.floor(k / 4); const col = k % 4; return [c[0] + (col - 1.5) * 0.34 + (r % 2) * 0.17, c[1] - 0.2 + r * 0.3, 0]; };
  function pile(f, group, count, c, start = 0, tone = TONE.glass) {
    const [g0] = GROUP[group];
    for (let b = 0; b < count; b += 1) {
      const centre = pileAt(c, start + b);
      for (let j = 0; j < BEAD; j += 1) { const i = g0 + b * BEAD + j; put(f, i, ballPoint(i, centre, BEAD_R), tone, 1.15, 'glass'); }
      markBody(f, g0 + b * BEAD, BEAD, 3);
    }
  }
  function balance(x, y, z) {
    const f = fromPool(); const g = scaleGeometry(x, y, z);
    let at = APP;
    at = segment(f, at, 520, g.L, g.R, TONE.brass, 1.1, 'brass', 0.05);
    at = segment(f, at, 300, [0, PIVOT[1] - 0.4, 0], [0, -1.7, 0], TONE.brass, 0.8, 'brass', 0.06);
    at = segment(f, at, 220, [-1.2, -1.7, 0], [1.2, -1.7, 0], TONE.brass, 0.8, 'brass', 0.06);
    for (const [end, p] of [[g.L, g.panL], [g.R, g.panR]]) {
      at = segment(f, at, 110, end, [p[0] - 0.8, p[1], 0], TONE.brass, 0.5, 'brass', 0.015);
      at = segment(f, at, 110, end, [p[0] + 0.8, p[1], 0], TONE.brass, 0.5, 'brass', 0.015);
    }
    at = pan(f, at, 330, g.panL); at = pan(f, at, 330, g.panR);
    markBody(f, APP, at - APP, 2);
    pile(f, 'x', x, g.panL, 0, TONE.glass); pile(f, 'y', y, g.panL, x, TONE.light); pile(f, 'z', z, g.panR, 0, TONE.glass);
    // q is the pivot; p hangs over the left pan, joining x and y in one pan.
    const qp = letter('q', LET, 0.8, 5); for (let j = 0; j < LET; j += 1) put(f, LET + j, [PIVOT[0] + qp[j * 3], PIVOT[1] + 0.05 + qp[j * 3 + 1], 0.15 + qp[j * 3 + 2]], TONE.gold, 1.1, 'brass');
    const pp = letter('p', LET, 0.7, 3); for (let j = 0; j < LET; j += 1) put(f, j, [g.panL[0] + pp[j * 3], g.panL[1] + 1.0 + pp[j * 3 + 1], 0.2 + pp[j * 3 + 2]], TONE.brass, 1.0, 'brass');
    return f;
  }

  // ---- the seal: the string above, its imprint in a disc of wax below ------------------------------------------
  const SEAL_C = [0, -0.75, 0]; const SEAL_R = 1.75;
  function seal(x, y, z, reading) {
    const f = paintRow(fromPool(), x, y, z, { cy: 1.85, s: 0.85 });
    const text = reading === 'diff' ? `${x}=${z}−${y}` : `${x}+${y}=${z}`;
    let at = APP; const DISC = 1150; const RIM = 330;
    for (let j = 0; j < DISC; j += 1) { const r = SEAL_R * Math.sqrt(grain(at + j, 51)); const a = grain(at + j, 52) * Math.PI * 2; put(f, at + j, [SEAL_C[0] + r * Math.cos(a), SEAL_C[1] + r * Math.sin(a), -0.15 + (grain(at + j, 53) - 0.5) * 0.06], TONE.wax, 0.3, 'wax'); }
    at += DISC;
    for (let j = 0; j < RIM; j += 1) { const a = ((j + grain(at + j, 54)) / RIM) * Math.PI * 2; const r = SEAL_R + (grain(at + j, 55) - 0.5) * 0.1; put(f, at + j, [SEAL_C[0] + r * Math.cos(a), SEAL_C[1] + r * Math.sin(a), -0.1], TONE.wax, 0.75, 'wax'); }
    at += RIM;
    markBody(f, APP, DISC + RIM, 2);
    const chars = [...text]; const per = Math.floor((APP + APP_N - at) / chars.length); const step = 0.62;
    chars.forEach((ch, i) => {
      const pts = letter(ch, per, 0.85, 60 + i); const cx = SEAL_C[0] + (i - (chars.length - 1) / 2) * step;
      for (let j = 0; j < per; j += 1) put(f, at + j, [cx + pts[j * 3], SEAL_C[1] + pts[j * 3 + 1], 0.05 + pts[j * 3 + 2]], TONE.wax, 1.25, 'wax');
      at += per;
    });
    return f;
  }

  // ---- the shore: theorems above the water line, their reflections below ---------------------------------------
  const shoreY = (r) => WATER_LINE + 0.42 + r * 0.5;
  function paintSmallRow(f, base, s, cy, { mirror = false, broken = false } = {}) {
    const t = pq.parse(s); const items = rowCentres(t.x, t.y, t.z, { cy, s: 0.55 });
    let bead = 0;
    // A still reflection: water's colour with mercury's calm (the pool around it keeps water's swirl).
    // An unbroken reflection lies still and sharp (ice's calm); a broken one scatters as restless drops (mercury).
    const tone = mirror ? TONE.water : TONE.glass; const mat = mirror ? (broken ? 'mercury' : 'ice') : 'glass';
    const place = (p, i) => {
      if (!mirror) return p;
      const y = 2 * WATER_LINE - p[1];
      if (!broken) return [p[0], y, p[2]];
      const r = 0.25 + 1.1 * grain(i, 61); const a = grain(i, 62) * Math.PI * 2; // a ripple: the reflection scatters into rings
      return [p[0] * 0.3 + r * Math.cos(a), y - 0.15 + r * 0.12 * Math.sin(a), r * 0.5 * Math.sin(a)];
    };
    for (const { t: tk, c } of items) {
      if (tk === 'p' || tk === 'q') {
        const pts = letter(tk, ROW_LET, 0.5, tk === 'p' ? 7 : 9); const b0 = base + (tk === 'p' ? 0 : ROW_LET);
        for (let j = 0; j < ROW_LET; j += 1) { const i = b0 + j; put(f, i, place([c[0] + pts[j * 3], c[1] + pts[j * 3 + 1], pts[j * 3 + 2]], i), mirror ? TONE.water : TONE.brass, mirror ? 0.55 : 0.95, mirror ? (broken ? 'mercury' : 'ice') : 'brass'); }
      } else {
        for (let j = 0; j < ROW_BEAD; j += 1) { const i = base + 2 * ROW_LET + bead * ROW_BEAD + j; put(f, i, place(ballPoint(i, c, BEAD_R * 0.55), i), tone, mirror ? 0.6 : 1.1, mat); }
        if (!mirror) markBody(f, base + 2 * ROW_LET + bead * ROW_BEAD, ROW_BEAD, 3);
        bead += 1;
      }
    }
  }
  function shore(withFalse) {
    const f = poolAt(WATER_LINE - 0.02);
    [...SHORE_ROWS, FALSE_ROW].forEach((s, r) => {
      if (r === SHORE_ROWS.length && !withFalse) return;
      const base = SHORE + r * ROW_N * 2;
      paintSmallRow(f, base, s, shoreY(r));
      paintSmallRow(f, base + ROW_N, s, shoreY(r), { mirror: true, broken: !pq.isTheorem(s) });
    });
    return f;
  }

  // ---- two meshed gears ---------------------------------------------------------------------------------------
  const GEAR_R = 1.5; const TEETH = 12; const TOOTH = (Math.PI * 2) / TEETH; const GEAR_C = [[-1.58, 0.5, 0], [1.58, 0.5, 0]];
  function gears(k) {
    const f = fromPool(); let at = APP;
    GEAR_C.forEach((c, g) => {
      const turn = g === 0 ? k * TOOTH : -k * TOOTH + TOOTH / 2;
      const RIM = 860; const HUB = 140; const SPOKE = 70;
      for (let j = 0; j < RIM; j += 1) {
        const a = ((j + grain(at + j, 71)) / RIM) * Math.PI * 2;
        const tooth = Math.max(0, Math.cos(TEETH * (a - turn))) ** 0.35;
        const r = GEAR_R - 0.12 + 0.3 * tooth + (grain(at + j, 72) - 0.5) * 0.04;
        put(f, at + j, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), (grain(at + j, 73) - 0.5) * 0.12], TONE.brass, 1.0, 'brass');
      }
      at += RIM;
      for (let j = 0; j < HUB; j += 1) { const a = ((j + grain(at + j, 74)) / HUB) * Math.PI * 2; put(f, at + j, [c[0] + 0.28 * Math.cos(a), c[1] + 0.28 * Math.sin(a), 0], TONE.brass, 0.9, 'brass'); }
      at += HUB;
      for (let s = 0; s < 4; s += 1) {
        const a = turn + (s * Math.PI) / 2;
        at = segment(f, at, SPOKE, [c[0] + 0.28 * Math.cos(a), c[1] + 0.28 * Math.sin(a), 0], [c[0] + (GEAR_R - 0.15) * Math.cos(a), c[1] + (GEAR_R - 0.15) * Math.sin(a), 0], TONE.brass, 0.7, 'brass', 0.03);
      }
    });
    markBody(f, APP, at - APP, 2);
    // A bead rides on the left gear's first tooth, a gold mark on the right gear's: the parts that match.
    const a0 = k * TOOTH; const tip = [GEAR_C[0][0] + (GEAR_R + 0.4) * Math.cos(a0), GEAR_C[0][1] + (GEAR_R + 0.4) * Math.sin(a0), 0.1];
    for (let j = 0; j < BEAD; j += 1) { const i = GROUP.x[0] + j; put(f, i, ballPoint(i, tip, BEAD_R), TONE.glass, 1.2, 'glass'); }
    return markBody(f, GROUP.x[0], BEAD, 3);
  }

  function make(key) {
    if (key === 'pool') return pool;
    if (key === 'scatter') return scatter();
    if (key === 'shore') return shore(false);
    if (key === 'shore:false') return shore(true);
    let m = /^row:(\d+),(\d+),(\d+)$/.exec(key); if (m) return row(+m[1], +m[2], +m[3]);
    m = /^scale:(\d+),(\d+),(\d+)$/.exec(key); if (m) return balance(+m[1], +m[2], +m[3]);
    m = /^seal:(\d+),(\d+),(\d+):(sum|diff)$/.exec(key); if (m) return seal(+m[1], +m[2], +m[3], m[4]);
    m = /^gear:(\d+)$/.exec(key); if (m) return gears(+m[1]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    rowCentres, scaleGeometry, shoreY, WATER_LINE, POOL_Y, SEAL_C, SEAL_R, GEAR_C, GEAR_R, TEETH, PIVOT, BEAD_R, pileAt, scatterCentres,
    /** Bead centres of a small shore row r (for the solid beads). */
    shoreBeads: (s, r) => { const t = pq.parse(s); return rowCentres(t.x, t.y, t.z, { cy: shoreY(r), s: 0.55 }).filter((c) => c.t !== 'p' && c.t !== 'q').map((c) => c.c); },
  };
}
