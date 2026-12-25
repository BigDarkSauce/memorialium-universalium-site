/**
 * Formations of episode 12, "Numbers that name sentences" (pure given a glyph sampler; built once, cached by key), and
 * the small kit of grain tools episodes 12 to 14 share (makeKit, shotSolid, fade). Every formation is the whole cloud
 * { pos, col, mat, glint, shape, body } of n grains: metal type for symbols, gold spheres for the prime powers, an iron
 * crucible and a gold ingot for the number, light through a prism for factoring, a salt card punched with as many holes as
 * each digit of an MIU string's number (M 3, I 1, U 0), a ladder of cards for a derivation, an iron key and lock for a
 * proof-pair, a ring of keys tried at MU's lock, knotted cords for the MIU-numbers (MU's cord stays bare). A grain no part takes is a
 * dim mote of starlight far behind the workbench, so pieces come out of the night and go back into it.
 *
 * Grain map (fixed, so a piece of type stays that piece):
 *   [0, 3600) type: slot i has a face [i*450, i*450+260) and a letter [i*450+260, (i+1)*450)   (eight slots)
 *   [3600, 4800) twenty gold spheres of 60 grains · [4800, 7800) the apparatus: crucible, prism, card, lock, cords
 *   [7800, 9800) light, fire, the key · the rest: the night.
 * Body channels: 2 brass type faces, the iron crucible and lock, the cords; 3 gold spheres, the ingot, the key.
 *
 *   createForms({ glyph, n }) -> { get(key), typeAt(str), stackAt(str, i, k), ... }
 * Keys: dust, type:S, stacks:S, crucible, assay:S, card:S (an MIU string, or empty), ladder, key:right|forged, search, quipu.
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { godel } from '../../core/geb/index.js';
import { holes, knots, numberOf } from '../../core/geb/godelnum-cinema.js';
import { grain } from './ep01-forms.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze(Object.fromEntries(Object.keys(MATERIALS).map((m) => [m, C(m)])));

/** In 0..1: up over [a, b], down over [c, d]. */
export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
export const currentShot = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? scene.shots[0];
/** Solid once the scene's current shot has settled, gone before the next shot moves its grains or the scene ends. */
export function shotSolid(scene, local, after = 0) {
  const cur = scene.shots.filter((s) => s.at <= local).at(-1); if (!cur) return 0;
  const next = scene.shots.find((s) => s.at > cur.at);
  return solidity(local, cur.at + cur.dur + after, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
}

/** Grain tools over n grains: letters from the glyph sampler, the night behind, balls, segments, discs, boxes. */
export function makeKit({ glyph, n }) {
  const glyphCache = new Map();
  const letter = (ch, k, height, seed = 1) => {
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
  function put(f, i, p, tone, k, mat) {
    f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
    const b = k * (0.8 + 0.4 * grain(i, 5));
    f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
    stamp(f, i, 1, mat); f.body[i] = 0;
  }
  const night = blankForm(n);
  for (let i = 0; i < n; i += 1) {
    const bright = grain(i, 91) < 0.05;
    put(night, i, [(grain(i, 92) - 0.5) * 34, -5 + grain(i, 93) * 15, -7 - grain(i, 94) * 8], TONE.starlight, bright ? 0.32 : 0.07, 'starlight');
  }
  const fresh = () => ({ pos: night.pos.slice(), col: night.col.slice(), mat: night.mat.slice(), glint: night.glint.slice(), shape: night.shape.slice(), body: night.body.slice() });
  const ball = (i, c, r) => {
    const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const u = r * Math.cbrt(0.35 + 0.65 * grain(i, 13));
    return [c[0] + u * q * Math.cos(a), c[1] + u * z, c[2] + u * q * Math.sin(a)];
  };
  function segment(f, at, count, a, b, tone, k, mat, thick = 0.03) {
    for (let j = 0; j < count; j += 1) {
      const u = (j + grain(at + j, 41)) / count; const w = (s) => (grain(at + j, s) - 0.5) * thick;
      put(f, at + j, [a[0] + (b[0] - a[0]) * u + w(42), a[1] + (b[1] - a[1]) * u + w(43), a[2] + (b[2] - a[2]) * u + w(44)], tone, k, mat);
    }
    return at + count;
  }
  /** A filled disc facing the viewer, with a brighter rim (a coin, a type face, a lock's face). */
  function disc(f, at, count, c, r, tone, k, mat) {
    for (let j = 0; j < count; j += 1) {
      const rim = j % 4 === 0; const rr = rim ? r * (0.96 + 0.04 * grain(at + j, 51)) : r * Math.sqrt(grain(at + j, 51)); const a = grain(at + j, 52) * Math.PI * 2;
      put(f, at + j, [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a), c[2] + (grain(at + j, 53) - 0.5) * 0.06], tone, rim ? k * 1.3 : k, mat);
    }
    return at + count;
  }
  function box(f, at, count, c, [w, h, d], tone, k, mat) {
    for (let j = 0; j < count; j += 1) {
      const u = [grain(at + j, 61) - 0.5, grain(at + j, 62) - 0.5, grain(at + j, 63) - 0.5]; const ax = j % 3; u[ax] = u[ax] < 0 ? -0.5 : 0.5; // on the surface
      put(f, at + j, [c[0] + u[0] * w, c[1] + u[1] * h, c[2] + u[2] * d], tone, k, mat);
    }
    return at + count;
  }
  function word(f, at, per, text, c, height, tone, k, mat, { advance = 0.62, seed = 1 } = {}) {
    const chars = [...text];
    chars.forEach((ch, i) => {
      const pts = letter(ch, per, height, seed + i); const x = c[0] + (i - (chars.length - 1) / 2) * height * advance;
      for (let j = 0; j < per; j += 1) put(f, at + j, [x + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]], tone, k, mat);
      at += per;
    });
    return at;
  }
  return { letter, put, night, fresh, ball, segment, disc, box, word };
}

// ---- episode 12 ---------------------------------------------------------------------------------------------------
const SLOT = 450; const FACE = 260; const SLOTS = 8;
const SPH = 3600; const SPH_N = 60; const SPHERES = 20;
const APP = 4800; const APP_N = 3000; const XTRA = 7800; const XTRA_N = 2000;
export const TYPE_R = 0.42; export const SPHERE_R = 0.19;
const STEP = 1.05;

export const codeOf = (ch) => godel.TNT_CODES[ch];
/** Primes over the places of a sentence, with each symbol's code: the factors the film stacks. */
export const factorsOf = (s, codes = godel.TNT_CODES) => { const ps = godel.primes([...s].length); return [...s].map((ch, i) => ({ ch, prime: ps[i], code: codes[ch] })); };

export function createForms({ glyph, n = 12000 }) {
  if (n < XTRA + XTRA_N + 200) throw new RangeError('episode 12 needs at least 10000 grains');
  const K = makeKit({ glyph, n }); const { put, fresh, ball, segment, disc, box, letter } = K;
  const cache = new Map();

  const xAt = (len, i, step = STEP) => (i - (len - 1) / 2) * step;
  const typeAt = (s) => [...s].map((ch, i) => ({ ch, c: [xAt([...s].length, i), 0.5, 0] }));
  const paintLetter = (f, i, ch, c, h = 0.56, tone = TONE.gold, k = 1.15) => { const pts = letter(ch, SLOT - FACE, h, 7 + i); for (let j = 0; j < SLOT - FACE; j += 1) put(f, i * SLOT + FACE + j, [c[0] + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + 0.08 + pts[j * 3 + 2]], tone, k, 'brass'); markBody(f, i * SLOT + FACE, SLOT - FACE, 2); };

  function type(s) {
    const f = fresh();
    typeAt(s).forEach(({ ch, c }, i) => {
      if (i >= SLOTS) throw new RangeError('eight symbols at most');
      disc(f, i * SLOT, FACE, [c[0], c[1], -0.08], TYPE_R, TONE.brass, 0.75, 'brass'); markBody(f, i * SLOT, FACE, 2);
      paintLetter(f, i, ch, c);
    });
    return f;
  }

  // ---- stacks: a prime under every place, its symbol's code in gold spheres above it ----------------------------
  const BASE_Y = -1.55; const PLATE_R = 0.26;
  const stackAt = (s, i, k) => [xAt([...s].length, i), BASE_Y + 0.5 + k * 0.42, 0];
  function stacks(s) {
    const f = fresh(); let sp = 0; const fs = factorsOf(s);
    fs.forEach(({ ch, code }, i) => {
      const x = xAt(fs.length, i);
      disc(f, i * SLOT, FACE, [x, BASE_Y, -0.08], PLATE_R, TONE.brass, 0.7, 'brass'); markBody(f, i * SLOT, FACE, 2);
      for (let k = 0; k < code; k += 1) {
        if (sp >= SPHERES) throw new RangeError('too many spheres');
        const c = stackAt(s, i, k);
        for (let j = 0; j < SPH_N; j += 1) { const g = SPH + sp * SPH_N + j; put(f, g, ball(g, c, SPHERE_R), TONE.gold, 1.1, 'gold'); }
        markBody(f, SPH + sp * SPH_N, SPH_N, 3); sp += 1;
      }
      paintLetter(f, i, ch, [x, stackAt(s, i, code - 1)[1] + 0.62, 0], 0.46);
    });
    return f;
  }

  // ---- the crucible and the ingot -------------------------------------------------------------------------------
  const CRU = [0, -1.0, 0]; const CRU_R = 1.5; const CRU_D = 0.95; const INGOT = [0, 0.95, 0]; const INGOT_S = [2.3, 0.6, 0.7];
  const bowlPoint = (i, c, r, d) => { const a = grain(i, 71) * Math.PI * 2; const ph = Math.acos(1 - grain(i, 72)); return [c[0] + r * Math.sin(ph) * Math.cos(a), c[1] - d * Math.cos(ph), c[2] + r * Math.sin(ph) * Math.sin(a)]; };
  function crucible() {
    const f = fresh();
    for (let i = 0; i < SLOTS; i += 1) {
      for (let j = 0; j < FACE; j += 1) put(f, i * SLOT + j, bowlPoint(i * SLOT + j, CRU, CRU_R, CRU_D), TONE.iron, 0.8, 'iron');
      markBody(f, i * SLOT, FACE, 2);
      for (let j = FACE; j < SLOT; j += 1) { const g = i * SLOT + j; const r = 1.25 * Math.sqrt(grain(g, 73)); const a = grain(g, 74) * Math.PI * 2; put(f, g, [CRU[0] + r * Math.cos(a), CRU[1] - 0.18 + grain(g, 75) * 0.25, r * Math.sin(a)], TONE.fire, 1.0, 'fire'); }
    }
    for (let j = 0; j < APP_N; j += 1) put(f, APP + j, bowlPoint(APP + j, CRU, CRU_R, CRU_D), TONE.iron, 0.7, 'iron');
    markBody(f, APP, APP_N, 2);
    box(f, SPH, SPHERES * SPH_N, INGOT, INGOT_S, TONE.gold, 1.15, 'gold'); markBody(f, SPH, SPHERES * SPH_N, 3);
    return f;
  }

  // ---- the assay: light from the ingot through a prism, split into one beam per prime ---------------------------
  const ASSAY_INGOT = [-3.3, 0.5, 0]; const ASSAY_S = [1.5, 0.5, 0.55]; const PRISM = [-1.0, 0.5, 0]; const PRISM_R = 0.8;
  const BEAM_TONES = ['gold', 'ember', 'water', 'thread', 'leaf', 'ink', 'pollen', 'ice'];
  const targetAt = (len, i) => [2.4, 0.5 + ((len - 1) / 2 - i) * 1.0, 0];
  function assay(s) {
    const f = fresh(); const fs = factorsOf(s);
    box(f, SPH, SPHERES * SPH_N, ASSAY_INGOT, ASSAY_S, TONE.gold, 1.15, 'gold'); markBody(f, SPH, SPHERES * SPH_N, 3);
    const tri = [0, 1, 2].map((k) => [PRISM[0] + PRISM_R * Math.cos(Math.PI / 2 + (k * 2 * Math.PI) / 3), PRISM[1] + PRISM_R * Math.sin(Math.PI / 2 + (k * 2 * Math.PI) / 3), 0]);
    let at = APP;
    for (let k = 0; k < 3; k += 1) at = segment(f, at, 500, tri[k], tri[(k + 1) % 3], TONE.light, 1.2, 'light', 0.04);
    for (let j = 0; at < APP + APP_N; j += 1, at += 1) { const u = grain(at, 81); const v = grain(at, 82); const a = u + v > 1 ? [1 - u, 1 - v] : [u, v]; const p = [0, 1].map((d) => tri[0][d] + (tri[1][d] - tri[0][d]) * a[0] + (tri[2][d] - tri[0][d]) * a[1]); put(f, at, [p[0], p[1], (grain(at, 83) - 0.5) * 0.3], TONE.ice, 0.22, 'light'); }
    at = segment(f, XTRA, 500, [ASSAY_INGOT[0] + ASSAY_S[0] / 2, PRISM[1], 0], [PRISM[0] - 0.35, PRISM[1], 0], TONE.light, 1.3, 'light', 0.05);
    const per = Math.floor((XTRA + XTRA_N - at) / fs.length);
    fs.forEach(({ ch }, i) => {
      const tg = targetAt(fs.length, i);
      at = segment(f, at, per, [PRISM[0] + 0.4, PRISM[1], 0], [tg[0] - 0.55, tg[1], 0], TONE[BEAM_TONES[i % BEAM_TONES.length]], 1.1, 'light', 0.05);
      disc(f, i * SLOT, FACE, [tg[0], tg[1], -0.08], TYPE_R * 0.8, TONE.brass, 0.75, 'brass'); markBody(f, i * SLOT, FACE, 2);
      paintLetter(f, i, ch, tg, 0.46);
    });
    return f;
  }

  // ---- the card: an MIU string punched into salt, a column per symbol, as many holes as its digit (M 3, I 1, U 0) ----
  const CARD_Y = -0.4; const CELL = 0.55; const HOLE_R = 0.19;
  const cardSize = (s, cell = CELL) => [[...s].length * cell * 1.24 + cell * 1.3, 3 * cell + cell * 1.1];
  const cardCell = (s, col, row, cy = CARD_Y, cell = CELL) => [xAt([...s].length, col, cell * 1.24), cy + (1 - row) * cell, 0];
  function punch(f, s, { cy = CARD_Y, cell = CELL, at = APP, count = APP_N } = {}) {
    const [w, h] = cardSize(s, cell); const hs = holes(s); const hr = HOLE_R * (cell / CELL);
    for (let j = 0; j < count; j += 1) {
      const g = at + j; let p = [(grain(g, 84) - 0.5) * w, cy + (grain(g, 85) - 0.5) * h, (grain(g, 86) - 0.5) * 0.04];
      let k = 0.3;
      hs.forEach((cnt, col) => { for (let r = 0; r < cnt; r += 1) { const c = cardCell(s, col, r, cy, cell); const dx = p[0] - c[0]; const dy = p[1] - c[1]; const d = Math.hypot(dx, dy); if (d < hr) { const a = Math.atan2(dy, dx) + (d === 0 ? grain(g, 87) * 6 : 0); p = [c[0] + hr * (1.02 + 0.1 * grain(g, 88)) * Math.cos(a), c[1] + hr * (1.02 + 0.1 * grain(g, 88)) * Math.sin(a), p[2]]; k = 1.5; } } });
      if (Math.abs(Math.abs(p[0]) - w / 2) < 0.03 || Math.abs(Math.abs(p[1] - cy) - h / 2) < 0.03) k = 0.9;
      put(f, g, p, TONE.salt, k, 'salt');
    }
  }
  function card(s) {
    const f = fresh(); if (!s) return f;
    if ([...s].length > SLOTS) throw new RangeError('eight symbols at most');
    punch(f, s); const [, h] = cardSize(s);
    [...s].forEach((ch, i) => paintLetter(f, i, ch, [cardCell(s, i, 0)[0], CARD_Y + h / 2 + 0.45, 0], 0.5));
    return f;
  }
  /** A derivation as a ladder of small cards, one per line, top to bottom. */
  const LADDER_Y = (k) => 1.75 - k * 1.22; const LADDER_CELL = 0.26;
  function ladder(lines) {
    const f = fresh(); const per = Math.floor(APP_N / lines.length);
    lines.forEach((l, k) => punch(f, l, { cy: LADDER_Y(k), cell: LADDER_CELL, at: APP + k * per, count: per }));
    return f;
  }

  // ---- the search: the lock of 30 (MU), and a ring of keys tried one after another, none turning ------------------
  const SLOCK = [0, 1.0, 0]; const SLOCK_R = 1.0; const SRING = [0, -0.8, 0.3]; const SKEYS = 7;
  const searchKey = (k, swing = 0) => { const a = -Math.PI / 2 + (k - (SKEYS - 1) / 2) * 0.3 + swing; const b = [SRING[0] + 0.3 * Math.cos(a), SRING[1] + 0.3 * Math.sin(a), SRING[2]]; return [b, [b[0] + 0.9 * Math.cos(a), b[1] + 0.9 * Math.sin(a), SRING[2]]]; };
  function search() {
    const f = fresh();
    disc(f, APP, 2200, [SLOCK[0], SLOCK[1], -0.1], SLOCK_R, TONE.iron, 0.75, 'iron'); markBody(f, APP, 2200, 2);
    for (let j = 0; j < 260; j += 1) { const a = grain(APP + 2200 + j, 57) * Math.PI * 2; put(f, APP + 2200 + j, [SLOCK[0] + 0.18 * Math.cos(a), SLOCK[1] + 0.12 + 0.18 * Math.sin(a), 0.2], TONE.ember, 1.2, 'ember'); }
    segment(f, APP + 2460, 200, [SLOCK[0], SLOCK[1] - 0.05, 0.2], [SLOCK[0], SLOCK[1] - 0.45, 0.2], TONE.ember, 1.2, 'ember', 0.05);
    let x0 = XTRA;
    for (let j = 0; j < 300; j += 1) { const a = grain(x0 + j, 56) * Math.PI * 2; put(f, x0 + j, [SRING[0] + 0.3 * Math.cos(a), SRING[1] + 0.3 * Math.sin(a), SRING[2]], TONE.iron, 0.9, 'iron'); }
    x0 += 300;
    for (let k = 0; k < SKEYS; k += 1) { const [a, b] = searchKey(k); x0 = segment(f, x0, 220, a, b, TONE.iron, 0.95, 'iron', 0.07); }
    markBody(f, XTRA, x0 - XTRA, 3);
    return f;
  }

  // ---- the lock and the key -------------------------------------------------------------------------------------
  const LOCK = [1.5, 0.4, 0]; const LOCK_R = 1.05; const LOCK_T = 0.9; const KEY_Y = 0.4;
  const keyFace = LOCK[0] - LOCK_T / 2;
  /** The key at rest in the lock: bow, shaft and one bit per line of the derivation (its length grows with the line). */
  const keyParts = (lines, dx = 0, turn = 0) => {
    const tipX = keyFace + 0.35 + dx; const bowX = tipX - 3.4; const rot = (p) => [p[0], KEY_Y + (p[1] - KEY_Y) * Math.cos(turn), (p[1] - KEY_Y) * Math.sin(turn) + p[2] * Math.cos(turn)];
    const bow = Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return rot([bowX - 0.45 + 0.45 * Math.cos(a), KEY_Y + 0.45 * Math.sin(a), 0]); });
    const shaft = [rot([bowX, KEY_Y, 0]), rot([tipX, KEY_Y, 0])];
    const bits = lines.map((l, k) => { const x = keyFace - 0.4 + dx - (lines.length - 1 - k) * 0.75; return [rot([x, KEY_Y, 0]), rot([x, KEY_Y - 0.14 - 0.11 * l.length, 0])]; });
    return { bow, shaft, bits, bowX, tipX };
  };
  function key(lines) {
    const f = fresh(); let at = APP;
    for (let j = 0; j < 1800; j += 1) { const g = at + j; const r = LOCK_R * Math.sqrt(grain(g, 88)); const a = grain(g, 89) * Math.PI * 2; const x = LOCK[0] + (grain(g, 90) - 0.5) * LOCK_T; const onFace = j % 2 === 0; put(f, g, onFace ? [keyFace, LOCK[1] + r * Math.cos(a), r * Math.sin(a)] : [x, LOCK[1] + LOCK_R * Math.cos(a), LOCK_R * Math.sin(a)], TONE.iron, 0.7, 'iron'); }
    markBody(f, at, 1800, 2); at += 1800;
    const kp = keyParts(lines); let x0 = XTRA;
    for (let k = 0; k < 16; k += 1) x0 = segment(f, x0, 30, kp.bow[k], kp.bow[k + 1], TONE.iron, 1.0, 'iron', 0.04);
    x0 = segment(f, x0, 500, kp.shaft[0], kp.shaft[1], TONE.iron, 1.0, 'iron', 0.06);
    const per = Math.floor(600 / lines.length);
    for (const b of kp.bits) x0 = segment(f, x0, per, b[0], b[1], TONE.iron, 1.05, 'iron', 0.07);
    markBody(f, XTRA, x0 - XTRA, 3);
    return f;
  }

  // ---- the cords: a main cord, a pendant for each theorem-number, knots by decimal place ------------------------
  const QUIPU_TOP = 1.7; const PEND_X = [-3.0, -1.5, 0, 1.5, 3.0]; const PLACE_Y = (k) => -1.75 + k * 0.42;
  const KNOT_R = 0.075; const KNOT_N = 16;
  const knotAt = (p, place, j, d) => { const dy = Math.min(0.075, 0.3 / Math.max(1, d - 1)); return [PEND_X[p] + (j % 2 ? 0.05 : -0.05) * (d > 4 ? 1 : 0), PLACE_Y(place) + (j - (d - 1) / 2) * dy, 0]; };
  function quipu(numbers) {
    const f = fresh(); let at = APP;
    at = segment(f, at, 700, [-3.6, QUIPU_TOP, 0], [3.6, QUIPU_TOP, 0], TONE.thread, 0.8, 'thread', 0.05);
    for (const x of PEND_X) at = segment(f, at, 420, [x, QUIPU_TOP, 0], [x, PLACE_Y(0) - 0.25, 0], TONE.thread, 0.75, 'thread', 0.035);
    markBody(f, APP, at - APP, 2);
    let g = XTRA;
    numbers.forEach((num, p) => knots(num).forEach((d, place) => { for (let j = 0; j < d; j += 1) { const c = knotAt(p, place, j, d); for (let q = 0; q < KNOT_N; q += 1) put(f, g + q, ball(g + q, c, KNOT_R), TONE.thread, 1.25, 'thread'); g += KNOT_N; if (g > XTRA + XTRA_N) throw new RangeError('too many knots'); } }));
    return f;
  }

  /** Where each painted letter of a shot stands (the film puts a crisp text body there once the grains settle). */
  function lettersOf(key) {
    const m = /^(type|stacks|assay|card):(.+)$/.exec(key); if (!m) return [];
    const st = m[2]; const chars = [...st];
    if (m[1] === 'type') return typeAt(st).map(({ ch, c }) => ({ ch, pos: [c[0], c[1], 0.12], h: 0.56 }));
    if (m[1] === 'stacks') return factorsOf(st).map(({ ch, code }, i) => ({ ch, pos: [xAt(chars.length, i), stackAt(st, i, code - 1)[1] + 0.62, 0.12], h: 0.46 }));
    if (m[1] === 'assay') return chars.map((ch, i) => ({ ch, pos: [targetAt(chars.length, i)[0], targetAt(chars.length, i)[1], 0.12], h: 0.46 }));
    const [, h] = cardSize(st); return chars.map((ch, i) => ({ ch, pos: [cardCell(st, i, 0)[0], CARD_Y + h / 2 + 0.45, 0.12], h: 0.5 }));
  }

  function make(k) {
    if (k === 'dust') return fresh();
    if (k === 'crucible') return crucible();
    if (k === 'card:') return fresh();
    let m = /^(type|stacks|assay|card):(.+)$/.exec(k);
    if (m) return { type, stacks, assay, card }[m[1]](m[2]);
    m = /^key:(right|forged)$/.exec(k); if (m) return key(KEYS[m[1]]);
    if (k === 'quipu') return quipu(QUIPU_NUMBERS);
    if (k === 'search') return search();
    if (k === 'ladder') return ladder(LADDER);
    throw new RangeError(`no formation "${k}"`);
  }

  return {
    get(k) { if (!cache.has(k)) cache.set(k, Object.freeze(make(k))); return cache.get(k); },
    lettersOf, typeAt, stackAt, factorsOf, targetAt, cardCell, cardSize, keyParts, xAt, LADDER_Y, LADDER_CELL, SLOCK, SLOCK_R, SRING, SKEYS, searchKey,
    PLATE_R, CRU, CRU_R, CRU_D, INGOT, INGOT_S, ASSAY_INGOT, ASSAY_S, PRISM, BASE_Y, CARD_Y, LOCK, LOCK_R, LOCK_T, PEND_X, PLACE_Y, QUIPU_TOP,
  };
}

/** The two keys of the film: a true derivation of MIIU, and a forged one whose middle step is no rule. */
export const KEYS = Object.freeze({ right: Object.freeze(['MI', 'MII', 'MIIU']), forged: Object.freeze(['MI', 'MIU', 'MIIU']) });
/** The theorems whose numbers hang on the cords, and MU's cord, which stays bare (30 is no MIU-number). */
export const QUIPU_STRINGS = Object.freeze(['MI', 'MII', 'MIU', 'MIIU', 'MU']);
export const QUIPU_NUMBERS = Object.freeze(QUIPU_STRINGS.slice(0, 4).map((s) => numberOf(s)));
/** A derivation shown as a ladder of cards (rules 2, 1, 2). */
export const LADDER = Object.freeze(['MI', 'MII', 'MIIU', 'MIIUIIU']);
