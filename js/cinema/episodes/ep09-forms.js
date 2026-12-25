/**
 * Formations of episode 9, "Levels of description" (pure; built once, cached by key). Every formation is the whole cloud
 * of n grains, made of the station's cast (js/cinema/palettes.js, levels): thread for the knots of the weave (rule 90,
 * js/core/geb/levels-cinema.js), glass for the slide and the lens, sand for the dune, water for the sea.
 * The same low grains are the knots, then the dune, then the drops of the sea: the medium carries the idea from one
 * system to the next. A grain no system uses lies hidden (black) where it last was useful.
 *
 * Grain map:
 *   [0, 4374) knots of the weave (243 lit knots of 32 rows, 18 grains each, in reading order)
 *   [0, 3500) the dune (100 grains of the model, 35 sand grains each) · [3500, 4400) the desert floor
 *   [0, 1500) the sea section (orbits of parcels, parcels, floats)
 *   [4400, 6400) the warp: faint threads of the loom · [6400, 6700) glass: the lens's rim · [6800, 7200) the loom's beam (root)
 * Body channels (js/core/cinema/bodies.js): 1 the parcels of the sea, 2 the beam and the chunks of thread, 3 the lens and
 * the floats.
 *
 *   createForms({ n }) -> { get(key), knotAt(t, x), ... }
 * Keys: drift, weave:32:flip (one more knot lit in row 0), chess:game|random[:chunks|:recall], weave:R (R = 1..32 rows), slide (weave:32 under a glass lens: its rim), chunks, dune:s, dune:s:air,
 *   sea.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { weave, weaveFrom, duneAt, moved, reach, LIBRARY, gamePosition, randomPosition, chunksOf, recalled, SOURCE, ASSEMBLY, asmText, assemble, gas } from '../../core/geb/levels-cinema.js';
import { grain } from './ep01-forms.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ thread: C('thread'), glass: C('glass'), sand: C('sand'), water: C('water'), gold: C('gold'), light: C('light'), root: C('root'), salt: C('salt'), iron: C('iron') });

export const FLIP = 2;
export const ROWS = 32; export const DX = 0.17; export const DY = 0.19; export const TOP = 3.2;
const KNOT = 18; const WARP = 4400; const WARP_N = 2000; const GLASS = 6400; const GLASS_N = 300; const BEAM = 6800; const BEAM_N = 400;
export const BEAM_AT = Object.freeze({ a: [-5.9, 3.2 + 0.5, 0], b: [5.9, 3.2 + 0.5, 0] });
export const DUNE_H = 10; const CLUMP = 35; const FLOOR = 3500; const FLOOR_N = 900;
export const COL_W = 0.36; export const LAYER_H = 0.21; export const DUNE_Y = -2.2; export const DUNE_X0 = -1.6;
export const SEA_Y = -0.4; export const SEA_Z = 0.35;
export const FLOATS = Object.freeze([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
export const DEPTHS = Object.freeze([0.5, 1.0, 1.6]);
/** The tracked grain of the dune: it rests, then leaps (chosen as the first to leap in the second gust). */
export const TRACKED = moved(1, DUNE_H)[0];

const W = weave(ROWS);
/** Lit knots in reading order: { t, x, k }. */
export const KNOTS = Object.freeze(W.flatMap((row, t) => row.flatMap((on, x) => (on ? [{ t, x }] : []))).map((c, k) => Object.freeze({ ...c, k })));
export const squareAt = (c, q, f, r) => [c[0] + (f - 3.5) * q, c[1] + (r - 3.5) * q, c[2]];
// ---- one computation at three levels (a deep dive): three glass panels, each line of text on its face ----------------
export const CODE = Object.freeze((() => {
  const words = assemble(); const lines = [];
  lines.push({ panel: 0, text: SOURCE, at: [-4.3, 1.0, 0.06], h: 0.36 });
  ASSEMBLY.forEach((ins, k) => lines.push({ panel: 1, text: asmText(ins), at: [-0.5, 2.2 - k * 0.44, 0.06], h: 0.27 }));
  words.forEach((w, k) => lines.push({ panel: 2, text: String(w).padStart(3, '0'), at: [3.6, 2.2 - k * 0.44, 0.06], h: 0.27 }));
  return Object.freeze(lines.map((l) => Object.freeze(l)));
})());
export const PANELS = Object.freeze([{ c: [-4.3, 0.4, -0.05], w: 2.6, h: 3.0 }, { c: [-0.5, 0.25, -0.05], w: 4.2, h: 4.8 }, { c: [3.6, 0.25, -0.05], w: 1.6, h: 4.8 }].map((p) => Object.freeze(p)));
// ---- a gas in a box (a deep dive) ----------------------------------------------------------------------------------
export const GAS = Object.freeze({ N: 30, L: 6, x0: -3.0, y0: -0.8, h: 2.4, d: 1.2 });
export const gasOf = (variant) => gas({ N: GAS.N, L: variant === 'squeeze' ? GAS.L / 2 : GAS.L, heat: variant === 'heat' ? 2 : 1, seed: 1 });
export const gasLength = (variant) => (variant === 'squeeze' ? GAS.L / 2 : GAS.L);
const at0 = (m, L) => { const u = ((m.x0 % (2 * L)) + 2 * L) % (2 * L); return u <= L ? u : 2 * L - u; };
/** The box's edges for a length L: the front and back rectangles and the four runs between them (glass). */
export const GAS_EDGES = (L) => { const x0 = GAS.x0; const x1 = GAS.x0 + L; const y0 = GAS.y0; const y1 = GAS.y0 + GAS.h; const z0 = -GAS.d / 2; const z1 = GAS.d / 2;
  const P = (x, y, z) => [x, y, z]; return [[P(x0, y0, z1), P(x1, y0, z1)], [P(x0, y1, z1), P(x1, y1, z1)], [P(x0, y0, z1), P(x0, y1, z1)], [P(x1, y0, z1), P(x1, y1, z1)],
    [P(x0, y0, z0), P(x1, y0, z0)], [P(x0, y1, z0), P(x1, y1, z0)], [P(x0, y0, z0), P(x0, y1, z0)], [P(x1, y0, z0), P(x1, y1, z0)], [P(x0, y0, z0), P(x0, y0, z1)], [P(x1, y0, z0), P(x1, y0, z1)], [P(x0, y1, z0), P(x0, y1, z1)], [P(x1, y1, z0), P(x1, y1, z1)]]; };
export const molAt = (mol, x) => [GAS.x0 + x, GAS.y0 + 0.15 + (GAS.h - 0.3) * mol.y, (mol.z - 0.5) * GAS.d];
export const CHESS = Object.freeze({ centre: [0, 0.5, 0], q: 0.58, left: [-2.6, 0.5, 0], right: [2.6, 0.5, 0], q2: 0.42 });
const CHUNK_TONES = [hex(MATERIALS.gold.color), hex(MATERIALS.ember.color), hex(MATERIALS.leaf.color), hex(MATERIALS.light.color)];
export const knotAt = (t, x) => [(x - (ROWS - 1)) * DX, TOP - t * DY, 0];

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.78 + 0.44 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const hide = (f, i, p, mat) => { put(f, i, p, [0, 0, 0], 0, mat); };
const jitter = (i, s, r) => (grain(i, s) - 0.5) * 2 * r;

/** Positions of the dune's model grains after s shifts (centre of each clump). */
export function duneCells(s) {
  const { crest, grains } = duneAt(s, DUNE_H);
  return { crest, cells: grains.map((g) => [DUNE_X0 + (g.x - 0) * COL_W, DUNE_Y + (g.y + 0.5) * LAYER_H, 0]), crestX: DUNE_X0 + crest * COL_W };
}

/** A parcel's centre in the sea section (world), at time t: its circle comes from js/core/geb/levels-cinema.js parcel. */
export { parcel } from '../../core/geb/levels-cinema.js';

export function createForms({ glyph, n = 12000 } = {}) {
  if (n < 7200) throw new RangeError('episode 9 needs at least 7200 grains');
  const cache = new Map();

  // A faint night dust every unused grain hides in.
  const dust = (i) => [jitter(i, 81, 7), -3.2 + grain(i, 82) * 0.4, -2 + jitter(i, 83, 2)];
  const base = () => { const f = blankForm(n); for (let i = 0; i < n; i += 1) hide(f, i, dust(i), 'thread'); return f; };

  // ---- the weave -------------------------------------------------------------------------------------------------
  function paintKnots(f, rows, { tone = TONE.thread, k = 1.25 } = {}) {
    for (const c of KNOTS) {
      const at = knotAt(c.t, c.x);
      for (let j = 0; j < KNOT; j += 1) {
        const i = c.k * KNOT + j; const a = grain(i, 11) * Math.PI * 2; const r = 0.065 * Math.sqrt(grain(i, 12));
        const p = [at[0] + r * Math.cos(a), at[1] + r * Math.sin(a), jitter(i, 13, 0.03)];
        if (c.t < rows) put(f, i, p, tone, k, 'thread'); else hide(f, i, [at[0], TOP + 0.6, 0], 'thread');
      }
    }
  }
  function paintWarp(f, rows) {
    for (let j = 0; j < WARP_N; j += 1) {
      const i = WARP + j; const col = j % (2 * ROWS - 1); const u = grain(i, 21);
      const y = TOP + 0.25 - u * (Math.max(rows, 1) * DY + 0.3);
      put(f, i, [(col - (ROWS - 1)) * DX, y, -0.05], TONE.thread, 0.16, 'thread');
    }
  }
  /** The loom's beam: a wooden bar the warp hangs from (it solidifies, channel 2). */
  function paintBeam(f) {
    for (let j = 0; j < BEAM_N; j += 1) {
      const i = BEAM + j; const u = (j + grain(i, 25)) / BEAM_N; const a = grain(i, 26) * Math.PI * 2;
      put(f, i, [BEAM_AT.a[0] + (BEAM_AT.b[0] - BEAM_AT.a[0]) * u, BEAM_AT.a[1] + 0.08 * Math.cos(a), 0.08 * Math.sin(a)], TONE.root, 0.9, 'root');
    }
    return markBody(f, BEAM, BEAM_N, 2);
  }
  function weaveForm(rows) { const f = base(); paintWarp(f, rows); paintKnots(f, rows); return paintBeam(f); }
  /** The weave grown from two lit knots (the second FLIP columns right of the first): every lit knot of it, in order. */
  const FLIPPED = Object.freeze(weaveFrom([ROWS - 1, ROWS - 1 + FLIP], ROWS).flatMap((row, t) => row.flatMap((on, x) => (on ? [{ t, x }] : []))));
  function flipForm() {
    const f = base(); paintWarp(f, ROWS); paintBeam(f);
    FLIPPED.forEach((c, k) => {
      const at = knotAt(c.t, c.x);
      for (let j = 0; j < 12; j += 1) { const i = k * 12 + j; const a = grain(i, 11) * Math.PI * 2; const r = 0.06 * Math.sqrt(grain(i, 12)); put(f, i, [at[0] + r * Math.cos(a), at[1] + r * Math.sin(a), 0], c.t === 0 && c.x !== ROWS - 1 ? TONE.gold : TONE.thread, c.t === 0 && c.x !== ROWS - 1 ? 1.8 : 1.2, 'thread'); }
    });
    return f;
  }

  // ---- the slide and the lens ----------------------------------------------------------------------------------------
  const LENS = Object.freeze({ c: [0, TOP - 0.45, 0.7], r: 0.85 });
  /** The weave under a glass lens: the lens's rim in glass grains (channel 3) before the lens solidifies. */
  function slideForm() {
    const f = weaveForm(ROWS);
    for (let j = 0; j < GLASS_N; j += 1) {
      const i = GLASS + j; const a = ((j + grain(i, 32)) / GLASS_N) * Math.PI * 2;
      put(f, i, [LENS.c[0] + LENS.r * Math.cos(a), LENS.c[1] + LENS.r * Math.sin(a), LENS.c[2]], TONE.glass, 1.0, 'glass');
    }
    return markBody(f, GLASS, GLASS_N, 3);
  }

  // ---- chunks: every 4-row unit's nine knots gather on one stitched triangle --------------------------------------
  const H = 4; const SMALL = weave(ROWS / H);
  /** The triangles of the chunked weave: apex and the two base corners, in world units. */
  const TRIS = Object.freeze(SMALL.flatMap((row, t) => row.flatMap((on, x) => {
    if (!on) return [];
    const bx = (ROWS - 1) + (x - (SMALL[0].length >> 1)) * H; const bt = t * H;
    return [Object.freeze({ apex: knotAt(bt, bx), left: knotAt(bt + H - 1, bx - H + 1), right: knotAt(bt + H - 1, bx + H - 1), t: bt, x: bx })];
  })));
  /** Which triangle each lit knot of the big weave belongs to (by the unit it falls in). */
  const owner = (c) => TRIS.findIndex((tr) => c.t >= tr.t && c.t < tr.t + H && Math.abs(c.x - tr.x) <= c.t - tr.t);
  function chunksForm() {
    const f = weaveForm(ROWS); const seen = new Map();
    for (const c of KNOTS) {
      const o = owner(c); const tr = TRIS[o]; const m = seen.get(o) ?? 0; seen.set(o, m + 1);
      const edges = [[tr.apex, tr.left], [tr.left, tr.right], [tr.right, tr.apex]];
      for (let j = 0; j < KNOT; j += 1) {
        const i = c.k * KNOT + j; const u = ((m * KNOT + j) + grain(i, 41)) / (9 * KNOT); const e = Math.min(2, Math.floor(u * 3)); const v = u * 3 - e;
        const [a, b] = edges[e];
        put(f, i, [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 0.02], TONE.thread, 1.3, 'thread');
      }
    }
    markBody(f, 0, KNOTS.length * KNOT, 2);
    return f;
  }

  // ---- the dune -------------------------------------------------------------------------------------------------------
  function paintFloor(f) {
    for (let j = 0; j < FLOOR_N; j += 1) {
      const i = FLOOR + j; const x = jitter(i, 51, 7.5); const z = -3 + grain(i, 52) * 4.5;
      put(f, i, [x, DUNE_Y - 0.02 + 0.04 * Math.sin(x * 4 + z * 2), z], TONE.sand, 0.32, 'sand');
    }
  }
  function duneForm(s, air) {
    const f = base(); paintFloor(f);
    const { cells, crestX: crestW } = duneCells(s); const after = air ? duneCells(s + 1).cells : null; const leaping = air ? new Set(moved(s, DUNE_H)) : null;
    cells.forEach((c, g) => {
      let at = c;
      if (air && leaping.has(g)) {
        // blown off the crest: a streamer of sand just above and downwind of the crest, ordered by where it will land
        const b = after[g]; const u = (b[0] - c[0] > 0 ? (b[0] - crestW) / (DUNE_H * COL_W) : 0);
        at = [crestW + 0.25 + u * 1.4, DUNE_Y + (DUNE_H + 0.4) * LAYER_H + 0.12 + 0.3 * u + 0.1 * grain(g, 57), 0];
      }
      const gold = g === TRACKED;
      for (let j = 0; j < CLUMP; j += 1) {
        const i = g * CLUMP + j;
        const p = [at[0] + jitter(i, 53, COL_W * 0.55), at[1] + jitter(i, 54, LAYER_H * 0.6), jitter(i, 55, 0.9) * (1 - 0.6 * (at[1] - DUNE_Y) / (DUNE_H * LAYER_H))];
        put(f, i, gold ? [at[0] + jitter(i, 56, 0.08), at[1] + jitter(i, 58, 0.06), 0.25] : p, gold ? TONE.gold : TONE.sand, gold ? 1.8 : 0.85, 'sand');
      }
    });
    return f;
  }

  // ---- the sea section --------------------------------------------------------------------------------------------
  /** Parcels drawn as bodies: the surface string and three rows below. */
  const PARCELS = Object.freeze([
    ...Array.from({ length: 41 }, (_, j) => Object.freeze([-5 + j * 0.25, 0])),
    ...DEPTHS.flatMap((d) => Array.from({ length: 21 }, (_, j) => Object.freeze([-5 + j * 0.5, d]))),
  ]);
  function seaForm() {
    const f = base(); let i = 0;
    // orbits: each parcel's circle as a faint ring of drops
    for (const [x0, d] of PARCELS) {
      if (d === 0 && Math.round(x0 * 4) % 2) continue;
      const r = reach(d); // the furthest this parcel ever strays: it never leaves this circle
      for (let j = 0; j < 14; j += 1, i += 1) { const a = (j / 14) * Math.PI * 2; put(f, i, [x0 + r * Math.cos(a), SEA_Y - d + r * Math.sin(a), SEA_Z - 0.02], TONE.light, d === 0 ? 1.15 : 0.95, 'light'); }
    }
    // the parcels at rest (they become water drops that circle)
    const p0 = i;
    for (const [x0, d] of PARCELS) for (let j = 0; j < 4; j += 1, i += 1) put(f, i, [x0 + jitter(i, 61, 0.03), SEA_Y - d + jitter(i, 62, 0.03), SEA_Z], TONE.light, 0.9, 'water');
    markBody(f, p0, i - p0, 1);
    // the glass floats at rest on the surface
    const q0 = i;
    for (const x0 of FLOATS) for (let j = 0; j < 30; j += 1, i += 1) { const a = grain(i, 63) * Math.PI * 2; const r = 0.2 * Math.sqrt(grain(i, 64)); put(f, i, [x0 + r * Math.cos(a), SEA_Y + 0.12 + r * Math.sin(a), SEA_Z + 0.05], TONE.glass, 1.1, 'glass'); }
    markBody(f, q0, i - q0, 3);
    return f;
  }

  // ---- chess: a board of letters, read by a master and by a novice -----------------------------------------------------
  const PIECE = 64; const BOARD = 7200; const BOARD_N = 600;
  const letter = (ch, k, height, seed) => {
    const p = glyph(ch, k, { height, seed }); let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
    for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
    if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
    const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
    for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
    return p;
  };
  /** Where square (file, rank) of a board centred at c with squares q wide lies. */
  const square = (c, q, f, r) => [c[0] + (f - 3.5) * q, c[1] + (r - 3.5) * q, c[2]];
  function paintBoard(f, at, c, q) {
    for (let j = 0; j < BOARD_N / 2; j += 1) {
      const i = at + j; const line = j % 18; const u = grain(i, 77); const v = (line % 9) - 4;
      const p = line < 9 ? [c[0] + v * q, c[1] + (u - 0.5) * 8 * q, c[2] - 0.06] : [c[0] + (u - 0.5) * 8 * q, c[1] + v * q, c[2] - 0.06];
      put(f, i, p, TONE.root, 0.5, 'root');
    }
    return markBody(f, at, BOARD_N / 2, 2);
  }
  function paintPieces(f, at, pieces, c, q, tint = null) {
    pieces.forEach(([p, file, rank], k) => {
      const white = p === p.toUpperCase(); const pts = letter(p.toUpperCase(), PIECE, q * 0.72, 3 + 'KQRBNP'.indexOf(p.toUpperCase()));
      const s = square(c, q, file, rank); const tone = tint?.(k) ?? (white ? TONE.salt : TONE.iron);
      for (let j = 0; j < PIECE; j += 1) put(f, at + k * PIECE + j, [s[0] + pts[j * 3], s[1] + pts[j * 3 + 1], s[2] + 0.02], tone, tint?.(k) ? 1.5 : 1.15, white ? 'salt' : 'iron');
    });
    markBody(f, at, pieces.length * PIECE, 3); // the letters hand over to crisp letters cut in chalk and iron (text bodies)
  }
  const GAME = Object.freeze(gamePosition(LIBRARY.map((p) => p.id)));
  const RANDOM = Object.freeze(randomPosition(GAME, 7));
  function chessForm(which, stage) {
    const f = base(); const pos = which === 'game' ? GAME : RANDOM;
    if (stage === 'recall') {
      const L = CHESS.left; const R = CHESS.right; paintBoard(f, BOARD, L, CHESS.q2); paintBoard(f, BOARD + BOARD_N / 2, R, CHESS.q2);
      paintPieces(f, 0, recalled(pos), L, CHESS.q2); paintPieces(f, pos.length * PIECE, recalled(pos, []), R, CHESS.q2);
      return f;
    }
    paintBoard(f, BOARD, CHESS.centre, CHESS.q);
    let tint = null;
    if (stage === 'chunks') {
      const cs = chunksOf(pos); const owner = new Map(); cs.forEach((ch, n) => ch.cells.forEach((cell) => owner.set(cell.join(), ch.id === 'piece' ? -1 : n)));
      tint = (k) => (owner.get(pos[k].join()) >= 0 ? CHUNK_TONES[owner.get(pos[k].join()) % CHUNK_TONES.length] : null);
    }
    paintPieces(f, 0, pos, CHESS.centre, CHESS.q, tint);
    return f;
  }

  // ---- code panels ------------------------------------------------------------------------------------------------------
  const CHAR = 22;
  function codeForm(stage) {
    const f = base(); const shown = { source: 1, asm: 2, machine: 3, run: 3 }[stage]; let i = 0;
    for (const l of CODE) {
      const chars = [...l.text]; const adv = l.h * 0.62; const x0 = l.at[0] - ((chars.length - 1) * adv) / 2;
      chars.forEach((ch, c) => {
        if (ch === ' ') return;
        const pts = letter(ch, CHAR, l.h, 11 + c);
        for (let j = 0; j < CHAR; j += 1, i += 1) put(f, i, [x0 + c * adv + pts[j * 3], l.at[1] + pts[j * 3 + 1], l.at[2]], l.panel === 0 ? TONE.gold : l.panel === 1 ? TONE.light : TONE.iron, l.panel < shown ? 1.2 : 0, 'glass');
      });
    }
    markBody(f, 0, i, 3);
    PANELS.forEach((p, k) => {
      for (let j = 0; j < 200; j += 1) {
        const q = BOARD + k * 200 + j; const u = (j + grain(q, 81)) / 200; const L = 2 * (p.w + p.h); let d = u * L; let e;
        if (d < p.w) e = [-p.w / 2 + d, -p.h / 2]; else if ((d -= p.w) < p.h) e = [p.w / 2, -p.h / 2 + d]; else if ((d -= p.h) < p.w) e = [p.w / 2 - d, p.h / 2]; else e = [-p.w / 2, p.h / 2 - (d - p.w)];
        put(f, q, [p.c[0] + e[0], p.c[1] + e[1], p.c[2]], TONE.glass, k < shown ? 0.8 : 0, 'glass');
      }
    });
    return markBody(f, BOARD, 600, 2);
  }
  // ---- the gas ----------------------------------------------------------------------------------------------------------
  function gasForm(variant) {
    const f = base(); const mols = gasOf(variant); const L = gasLength(variant);
    mols.forEach((m, k) => { const p = molAt(m, at0(m, L)); for (let j = 0; j < 20; j += 1) { const i = k * 20 + j; const a = grain(i, 91) * Math.PI * 2; const r = 0.08 * Math.sqrt(grain(i, 92)); put(f, i, [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), p[2]], TONE.water, 1.1, 'water'); } });
    markBody(f, 0, mols.length * 20, 1);
    const edges = GAS_EDGES(L); let i = BOARD; const per = Math.floor(600 / edges.length);
    for (const [a, b] of edges) for (let j = 0; j < per; j += 1, i += 1) { const u = (j + grain(i, 93)) / per; put(f, i, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], TONE.glass, 0.8, 'glass'); }
    return markBody(f, BOARD, i - BOARD, 2);
  }

  function drift() {
    const f = base();
    for (const c of KNOTS) for (let j = 0; j < KNOT; j += 1) {
      const i = c.k * KNOT + j; const a = grain(i, 71) * Math.PI * 2; const r = 1.2 + 4.5 * Math.sqrt(grain(i, 72));
      put(f, i, [r * Math.cos(a), 0.6 + 2.6 * Math.sin(a) * 0.6, -1.5 + jitter(i, 73, 1.5)], TONE.thread, 0.55, 'thread');
    }
    return f;
  }

  function make(key) {
    if (key === 'drift') return drift();
    if (key === 'slide') return slideForm();
    if (key === 'chunks') return chunksForm();
    if (key === 'sea') return seaForm();
    if (key === 'weave:32:flip') return flipForm();
    const cm = /^code:(source|asm|machine|run)$/.exec(key); if (cm) return codeForm(cm[1]);
    const gm = /^gas:(base|squeeze|heat)$/.exec(key); if (gm) return gasForm(gm[1]);
    const c = /^chess:(game|random)(?::(chunks|recall))?$/.exec(key); if (c) return chessForm(c[1], c[2] ?? 'board');
    let m = /^weave:(\d+)$/.exec(key); if (m) return weaveForm(Math.min(ROWS, +m[1]));
    m = /^dune:(\d+)(:air)?$/.exec(key); if (m) return duneForm(+m[1], !!m[2]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); },
    LENS, TRIS, PARCELS, GAME, RANDOM, FLIPPED,
  };
}
