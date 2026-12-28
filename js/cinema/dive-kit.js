/**
 * The shared kit for deep dives (docs/rebuild/geb-study/02-DIVE-BRIEF.md; first written for episodes 12 and 16): a scene is described once,
 * as a list of pieces at a moment, and the kit derives both its grains (the formations its shots gather into) and its
 * solid bodies (the same pieces, solidifying after each shot settles and dissolving before the next one moves them), so a
 * body always stands where its grains stood. Pure given a glyph sampler; formations are built once, cached by key.
 *
 *   makeDive({ play, sets, credit, glyph?, n? }) -> film (js/cinema/film.js)
 *   play: PLAY data; a scene's shots are { at, dur, lift?, stagger? }; the kit names their keys `${scene}#${k}`.
 *   sets[sceneId] = { layout(local) -> [piece], labels?(local, end) -> [label] }
 *   piece: a body spec (js/core/cinema/bodies.js) plus
 *     g      grains for it (default by kind) · k brightness · from/to: the shots it lives in (index, to exclusive)
 *     alpha  0..1 multiplier on its solidity at this moment · grains: false (a body with no grains of its own)
 *     float: 'why' (it hangs in the air on purpose: a board of words, a dream; tools/scene-check.mjs then lets it be)
 *     body: false (grains only; a granular material, or a cloud of points: kind 'cloud', points(j, count) -> [x,y,z])
 *   indexOf(play) -> INDEX (concept beats at film times)
 *   model: a scene that shows a model of our own (not the book's picture) says so, in its PLAY scene (`model: 'our toy
 *     language: ...'`) or its set (`sets[id].model`); the kit turns it into a small dim label that stays in a corner of
 *     the frame for the whole scene (modelBadge), so a viewer never takes our model for the book's.
 *   hold (optional): an interactive beat. The PLAY scene declares where the film waits (`hold: { at, id }`, as GEB films
 *     do; the player stops there) and makeDive({ ..., hold }) says what the learner does there:
 *       hold = { id, start, layout(state, prev, mix, time) -> [piece], labels?(state, prev, mix, time) -> [label],
 *                camera?, createHold? | dials?, ...anything the panel reads (goal, judge, readout, title) }
 *     layout gives pieces exactly as a set's layout does (bodies only: their solidity is `alpha`, default 1); the grains
 *     stay as the film's frame had them at the hold, so a piece should use the channel its scene's piece used there.
 *     With grains: true the hold's grains re-form as well: each state's formation is the floor and its layout's pieces
 *     (grain-only pieces too, such as a sand heap of kind 'cloud' with body: false), and a move flows between them.
 *     The film then carries hold (this object, given to the panel), holdFrame(state, prev, mix, time) (a frame: mix runs
 *     0 to 1 over a move, time is real seconds) and createHold (hold.createHold, or the generic dial panel
 *     js/cinema/dial-hold.js when hold.dials is given). A PLAY hold with no kit hold, or a kit hold the PLAY never
 *     reaches, is refused: the film would stop and wait for a move nobody can make.
 */
import { cells, cellWidth, textWidth } from '../core/cinema/type.js';
import { build, span, locate } from '../core/cinema/timeline.js';
import { solidity } from '../core/cinema/bodies.js';
import { markBody, MATERIALS } from '../core/cinema/materials.js';
import { hex } from '../core/cinema/compose.js';
import { grain } from './episodes/ep01-forms.js';
import { put, letterSampler, floorForm, copyForm } from './episodes/ep15-forms.js';
import { glyphPoints } from './glyphs.js';
import { makeFilm } from './film.js';
import { drift } from './camera.js';
import { createDialHold } from './dial-hold.js';

export const FLOOR = -1.9;
const TONES = new Map();
const toneOf = (m) => { if (!TONES.has(m)) TONES.set(m, hex(MATERIALS[m].color)); return TONES.get(m); };
const DEFAULT_G = { slab: 260, bar: 90, spheres: 50, disc: 160, lens: 180, gear: 260, tubes: 160, band: 360, grid: 260, text: 70, water: 420, bowl: 200, lathe: 160, extrude: 120, ring: 30, chain: 16, cloud: 400 };
const KIT_KEYS = new Set(['g', 'k', 'from', 'to', 'alpha', 'grains', 'body', 'tone', 'delay']);

/** Euler XYZ as three.js applies it: v' = Rx Ry Rz v. */
export function rotate(v, rot) {
  if (!rot) return v;
  let [x, y, z] = v; const [a, b, c] = rot;
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  return [x, y, z];
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
/** Width of a string as a text body draws it (an em of 0.6 height for mono, 0.5 for serif). */
export { textWidth };

function polyAt(pts, s) { // s in 0..1 by arc length
  const len = [0]; for (let i = 1; i < pts.length; i += 1) len.push(len[i - 1] + Math.hypot(...pts[i].map((x, d) => x - pts[i - 1][d])));
  const want = s * len.at(-1); let i = 1; while (i < len.length - 1 && len[i] < want) i += 1;
  const u = (want - len[i - 1]) / Math.max(1e-9, len[i] - len[i - 1]); return lerp(pts[i - 1], pts[i], Math.min(1, Math.max(0, u)));
}

/** A band's width stands upright along its path and turns with it, by `twist` half turns: the same strip the renderer draws
 *  (js/cinema/bodies.js, case 'band'), so its grains and the standing check meet the body that is seen. */
const BAND_FRAMES = new WeakMap(); const BAND_N = 48;
const unit = (v, or) => { const m = Math.hypot(...v); return m > 1e-6 ? v.map((x) => x / m) : or; };
function bandFrames({ path, closed = false, flat = false }) {
  const known = BAND_FRAMES.get(path); if (known?.closed === closed && known.flat === flat) return known;
  const open = Math.hypot(...path[0].map((x, d) => x - path.at(-1)[d])) > 1e-6; const pts = closed && open ? [...path, path[0]] : path;
  const c = Array.from({ length: BAND_N + 1 }, (_, i) => polyAt(pts, i / BAND_N)); const frames = []; let n = null; let t = [1, 0, 0];
  for (let i = 0; i <= BAND_N; i += 1) {
    const from = c[Math.max(0, i - 1)]; const to = c[Math.min(BAND_N, i + 1)]; t = unit(to.map((x, d) => x - from[d]), t);
    n ??= Math.abs(t[1]) > 0.9 ? [1, 0, 0] : flat ? unit([-t[2], 0, t[0]], [0, 0, 1]) : [0, 1, 0];
    const along = n.reduce((s, x, d) => s + x * t[d], 0); n = unit(n.map((x, d) => x - along * t[d]), n); frames.push({ n, t });
  }
  const made = { closed, flat, pts, frames }; BAND_FRAMES.set(path, made); return made;
}

// A text piece's characters and its non-blank ones, worked out once per piece rather than once per grain (a long slate line
// split into cells for each of its thousands of grains made a formation cost 20 ms).
const TEXT_CELLS = new WeakMap();
function textCells(p) {
  let c = TEXT_CELLS.get(p);
  if (!c || c.text !== p.text) {
    const chars = cells(p.text); c = { text: p.text, chars, live: chars.map((ch, i) => (ch.trim() ? i : -1)).filter((i) => i >= 0) };
    TEXT_CELLS.set(p, c);
  }
  return c;
}

/** Point j of count on a piece's shape (where its grain gathers). */
export function sample(p, j, count, at, letter) {
  const r1 = grain(at + j, 301); const r2 = grain(at + j, 302); const r3 = grain(at + j, 303); const r4 = grain(at + j, 304);
  const pos = p.pos ?? [0, 0, 0];
  switch (p.kind) {
    case 'slab': {
      const [w, h, d] = p.size; const areas = [w * d, w * d, w * h, w * h, h * d, h * d]; const tot = areas.reduce((a, b) => a + b, 0);
      let f = r1 * tot; let face = 0; while (f > areas[face] && face < 5) { f -= areas[face]; face += 1; }
      const u = r2 - 0.5; const v = r3 - 0.5; const s = [[u * w, h / 2, v * d], [u * w, -h / 2, v * d], [u * w, v * h, d / 2], [u * w, v * h, -d / 2], [w / 2, u * h, v * d], [-w / 2, u * h, v * d]][face];
      return add(pos, rotate(s, p.rot));
    }
    case 'bar': {
      const a = p.a; const b = p.b; const t = p.thick ?? 0.05; const c = lerp(a, b, r1); const ang = r2 * Math.PI * 2;
      const dir = b.map((x, d) => x - a[d]); const L = Math.hypot(...dir) || 1; const n = dir.map((x) => x / L);
      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const e1 = [n[1] * ref[2] - n[2] * ref[1], n[2] * ref[0] - n[0] * ref[2], n[0] * ref[1] - n[1] * ref[0]]; const m1 = Math.hypot(...e1); const u1 = e1.map((x) => x / m1);
      const u2 = [n[1] * u1[2] - n[2] * u1[1], n[2] * u1[0] - n[0] * u1[2], n[0] * u1[1] - n[1] * u1[0]];
      return c.map((x, d) => x + t * (Math.cos(ang) * u1[d] + Math.sin(ang) * u2[d]));
    }
    case 'spheres': {
      const c = p.points[j % p.points.length]; const z = r1 * 2 - 1; const a = r2 * Math.PI * 2; const q = Math.sqrt(1 - z * z); const r = p.radius * (0.92 + 0.08 * r3);
      return [c[0] + r * q * Math.cos(a), c[1] + r * z, c[2] + r * q * Math.sin(a)];
    }
    case 'disc': {
      const r = p.radius; const t = p.thick ?? 0.25; const a = r2 * Math.PI * 2;
      const s = r1 < 0.7 ? [r * Math.sqrt(r3) * Math.cos(a), r * Math.sqrt(r3) * Math.sin(a), (r4 < 0.5 ? 0.5 : -0.5) * t] : [r * Math.cos(a), r * Math.sin(a), (r3 - 0.5) * t];
      return add(pos, rotate(s, p.rot));
    }
    case 'lathe': { const c = polyAt(p.profile, r1); const a = r2 * Math.PI * 2; return add(pos, rotate([c[0] * Math.cos(a), c[1], c[0] * Math.sin(a)], p.rot)); }
    case 'extrude': {
      // Along the outline mostly, so the shape reads as its edge; the rest on the two faces between edge and middle.
      const o = polyAt([...p.outline, p.outline[0]], r1); const n = p.outline.length; const mid = [p.outline.reduce((s, q) => s + q[0], 0) / n, p.outline.reduce((s, q) => s + q[1], 0) / n];
      const k = r4 < 0.7 ? 1 : 0.4 + 0.6 * r2; return add(pos, rotate([o[0] * k + mid[0] * (1 - k), o[1] * k + mid[1] * (1 - k), (r3 < 0.5 ? -0.5 : 0.5) * p.depth], p.rot));
    }
    case 'ring': { const a = r1 * Math.PI * 2; const b = r2 * Math.PI * 2; const t = p.thick ?? p.radius * 0.2; const R = p.radius + t * Math.cos(b); return add(pos, rotate([R * Math.cos(a), R * Math.sin(a), t * Math.sin(b)], p.rot)); }
    case 'chain': { const c = lerp(p.a, p.b, r1); return c.map((x, d) => x + ([r2, r3, r4][d] - 0.5) * 0.02); }
    case 'lens': {
      const z = r1 * 2 - 1; const a = r2 * Math.PI * 2; const q = Math.sqrt(1 - z * z); const k = (p.thick ?? p.radius * 0.3) / p.radius;
      return add(pos, rotate([p.radius * q * Math.cos(a), p.radius * q * Math.sin(a), p.radius * k * z], p.rot));
    }
    case 'gear': {
      const a = r1 * Math.PI * 2; const teeth = p.teeth ?? 8; const tooth = Math.min(0.3, p.radius * 0.2); const ph = ((a / (Math.PI * 2)) * teeth) % 1;
      const rr = r3 < 0.75 ? p.radius - tooth * 0.4 + (ph > 0.2 && ph < 0.7 ? tooth : 0) : p.radius * (0.2 + 0.5 * r4);
      const b = a + (p.angle ?? 0);
      return add(pos, rotate([rr * Math.cos(b), rr * Math.sin(b), (r2 - 0.5) * (p.thick ?? 0.28)], p.rot));
    }
    case 'tubes': {
      const path = p.paths[j % p.paths.length]; const c = polyAt(path, r1); const t = p.thick ?? 0.04;
      // Tubes too are placed at pos and turned by rot in the renderer, so a moving tube need not rewrite its paths.
      return add(pos, rotate([c[0] + (r2 - 0.5) * t * 2, c[1] + (r3 - 0.5) * t * 2, c[2] + (r4 - 0.5) * t * 2], p.rot));
    }
    case 'band': {
      const { pts, frames } = bandFrames(p); const c = polyAt(pts, r1); const { n, t } = frames[Math.round(r1 * BAND_N)];
      const a = (p.twist ?? 0) * Math.PI * r1; const b = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
      return c.map((x, d) => x + (n[d] * Math.cos(a) + b[d] * Math.sin(a)) * (r2 - 0.5) * (p.width ?? 0.3));
    }
    case 'grid': {
      const nx = p.xs.length; const ny = p.ys.length; const k = Math.floor(r1 * (nx + ny)); const t = r2;
      // The renderer places a grid at its pos and turns it by its rot (js/cinema/bodies.js), so its grains do the same.
      if (k < nx) return add(pos, rotate([p.xs[k], p.ys[0] + (p.ys.at(-1) - p.ys[0]) * t, p.z ?? 0], p.rot));
      return add(pos, rotate([p.xs[0] + (p.xs.at(-1) - p.xs[0]) * t, p.ys[k - nx], p.z ?? 0], p.rot));
    }
    case 'water': {
      const r = p.radius * Math.sqrt(r1); const a = r2 * Math.PI * 2; return [pos[0] + r * Math.cos(a), pos[1] + 0.02, pos[2] + r * Math.sin(a)];
    }
    case 'bowl': {
      const u = Math.sqrt(r1); const a = r2 * Math.PI * 2; const rr = p.radius * Math.sin((u * Math.PI) / 2);
      return add(pos, rotate([rr * Math.cos(a), -p.depth * Math.cos((u * Math.PI) / 2), rr * Math.sin(a)], p.rot));
    }
    case 'text': {
      const { chars, live } = textCells(p);
      if (!live.length) return pos;
      const per = Math.max(1, Math.floor(count / live.length)); const ci = live[Math.min(live.length - 1, Math.floor(j / per))]; const jj = j % per;
      const h = p.height ?? 0.6; const em = h * cellWidth(p.font); const w = chars.length * em;
      const x0 = p.align === 'left' ? 0 : p.align === 'right' ? -w : -w / 2;
      const tc = TEXT_CELLS.get(p); if (tc.per !== per || tc.h !== h || tc.letter !== letter) { tc.per = per; tc.h = h; tc.letter = letter; tc.pts = new Map(); }
      let pts = tc.pts.get(ci); if (!pts) { pts = letter(chars[ci], per, h * 0.72, 7 + ci); tc.pts.set(ci, pts); }
      const s = [x0 + (ci + 0.5) * em + pts[jj * 3], pts[jj * 3 + 1], pts[jj * 3 + 2] * 0.2];
      return add(pos, rotate(s, p.rot));
    }
    case 'cloud': return p.points(j, count);
    default: throw new RangeError(`the kit cannot sample a ${p.kind}`);
  }
}

/** Formations for every shot of a dive. */
function createKitForms({ glyph, n, play, sets }) {
  const letter = letterSampler(glyph); const floor = floorForm(n, FLOOR); const cache = new Map(); const budget = n - 700;
  const where = new Map();
  for (const s of play.scenes) s.shots.forEach((sh, k) => where.set(`${s.id}#${k}`, { s, k }));
  function make(key) {
    const w = where.get(key); if (!w) throw new RangeError(`no formation "${key}"`);
    const { s, k } = w; const next = s.shots[k + 1]?.at ?? s.dur;
    const rest = Math.min(next - 0.05, s.shots[k].at + (s.shots[k].dur ?? 0) + 0.6);
    return fromPieces(sets[s.id].layout(rest).filter((p) => (p.from ?? 0) <= k && k < (p.to ?? Infinity)));
  }
  /** A formation of the floor and the given pieces' grains (pieces with grains: false add none). */
  function fromPieces(all) {
    const pieces = all.filter((p) => p && p.grains !== false);
    const want = pieces.map((p) => p.g ?? DEFAULT_G[p.kind] * (p.kind === 'text' ? [...p.text].filter((c) => c.trim()).length : p.kind === 'spheres' ? Math.min(8, p.points.length) : 1));
    const tot = want.reduce((a, b) => a + b, 0); const scale = tot > budget ? budget / tot : 1;
    const f = copyForm(floor); f.whole = new Float32Array(n); let at = 0;
    pieces.forEach((p, pi) => {
      const count = Math.max(8, Math.floor(want[pi] * scale)); const tone = toneOf(p.tone ?? p.material); const kb = p.k ?? (p.kind === 'text' ? 1.3 : 0.9);
      for (let j = 0; j < count; j += 1) put(f, at + j, sample(p, j, count, at, letter), tone, kb, p.material);
      if (p.body !== false && p.channel) { markBody(f, at, count, p.channel); if (p.kind === 'text') f.whole.fill(1, at, at + count); }
      at += count;
    });
    return f;
  }
  return { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); }, fromPieces };
}

export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));

export function indexOf(play) {
  const built = build(play);
  return Object.freeze(built.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
}

/**
 * The model badge of a scene at a camera: a small pill label (size xs: its own dark ground, so it stays legible over a
 * bright body) pinned in camera space high in the frame and a little right of centre (the top-left holds the anchor tag,
 * the foot the caption), near enough to the middle that a phone's narrow frame still holds it whole. It stands far
 * behind the scene (depth in units of the camera's distance to its look point), so that when a phone pulls the camera
 * back to fit the picture (camera.js fit) the badge keeps nearly its place in the frame instead of shrinking inward.
 */
export const MODEL_BADGE = Object.freeze({ depth: 8, right: 0.1, up: 0.72 });
export function modelBadge(camera, text, alpha = 1, id = 'model', place = MODEL_BADGE) {
  const { pos, look } = camera; const fwd = look.map((x, d) => x - pos[d]); const dist = Math.hypot(...fwd) || 1; const f = fwd.map((x) => x / dist);
  const r0 = [-f[2], 0, f[0]]; const rm = Math.hypot(...r0) || 1; const r = r0.map((x) => x / rm); // forward x world up
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const { depth, right, up } = { ...MODEL_BADGE, ...place };
  const D = dist * depth; const half = Math.tan(((camera.fov ?? 42) * Math.PI) / 360) * D;
  const at = pos.map((x, d) => x + f[d] * D + r[d] * half * right + u[d] * half * up);
  return { id: `badge.${id}`, text, at, tone: 'dim', size: 'xs', alpha };
}

/**
 * How a piece that arrives after the scene has opened turns solid: from this share of its shot's morph on, over this many
 * seconds. A board is sharp about 1.7 s after its caption starts (2.8 s before), so it can be read while it is spoken of.
 */
export const ARRIVE = Object.freeze({ settled: 0.75, over: 0.6 });

export function makeDive({ play, sets, credit, index = indexOf(play), glyph = glyphPoints, n = 12000, hold = null }) {
  const P = { ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) };
  const forms = createKitForms({ glyph, n, play: P, sets });
  const byId = new Map(P.scenes.map((s) => [s.id, s]));
  function bodiesAt(scene, local) {
    const s = byId.get(scene.id); const out = [];
    // A piece without an id gets one from its scene and place in the layout: the renderer keys bodies by id.
    for (const [i, p] of sets[scene.id].layout(local).entries()) {
      if (p.body === false || !p.channel) continue;
      const from = p.from ?? 0; const to = p.to ?? Infinity; const sh = s.shots[from];
      const late = from > 0; const appear = sh.at + (sh.dur ?? 0) * (late ? ARRIVE.settled : 1) + (p.delay ?? (late ? 0 : 0.3)); const gone = to < s.shots.length ? s.shots[to].at + 0.3 : s.dur + 0.35;
      const solid = solidity(local, appear, gone, late ? ARRIVE.over : 1.2) * (p.alpha ?? 1);
      if (!(solid > 0)) continue;
      const b = { solid, id: `${scene.id}.${i}` };
      for (const [key, v] of Object.entries(p)) if (!KIT_KEYS.has(key)) b[key] = v;
      out.push(b);
    }
    return out;
  }
  function labelsAt(scene, local) {
    const L = sets[scene.id].labels; if (!L) return [];
    const end = (a) => fade(local, a, a + 0.8, scene.dur - 0.8, scene.dur);
    return L(local, end).filter((l) => l && l.text).map((l) => ({ tone: 'light', size: 'sm', alpha: 1, ...l }));
  }
  const film = makeFilm({ play: P, forms, labelsAt, bodiesAt, credit, index });
  const models = Object.fromEntries(play.scenes.map((s) => [s.id, s.model ?? sets[s.id]?.model]).filter(([, m]) => m));
  return withHold(withModels(film, models), hold, models, forms);
}

/** Pieces as bodies at full (or `alpha`) solidity, keyed by `${prefix}.${i}` unless they carry an id. */
function piecesToBodies(pieces, prefix) {
  const out = [];
  for (const [i, p] of (pieces ?? []).entries()) {
    if (!p || p.body === false || !p.channel) continue;
    const solid = Math.max(0, Math.min(1, p.alpha ?? 1)); if (!(solid > 0)) continue;
    const b = { solid, id: `${prefix}.${i}` };
    for (const [key, v] of Object.entries(p)) if (!KIT_KEYS.has(key)) b[key] = v;
    out.push(b);
  }
  return out;
}

/** The kit's interactive hold (see the header): the film waits at the PLAY hold and draws holdFrame while the learner moves. */
function withHold(film, hold, models = {}, forms = null) {
  const ids = film.ep.holds.map((h) => h.id);
  if (!hold) {
    if (ids.length) throw new RangeError(`${film.play.id}: the screenplay holds at "${ids.join('", "')}" but makeDive was given no hold`);
    return film;
  }
  if (!hold.id || hold.start === undefined || typeof hold.layout !== 'function') throw new RangeError(`${film.play.id}: a hold needs an id, a start state and a layout`);
  if (ids.length !== 1 || ids[0] !== hold.id) throw new RangeError(`${film.play.id}: the screenplay must hold once, at "${hold.id}" (it holds at: ${ids.join(', ') || 'nowhere'})`);
  const createHold = hold.createHold ?? (hold.dials ? createDialHold : null);
  if (!createHold) throw new RangeError(`${film.play.id}: hold "${hold.id}" needs createHold or dials`);
  const t = film.ep.holds[0].t; const base = film.frameAt(t); const { scene } = locate(film.ep, t);
  const m = models[scene.id];
  // hold.grains: the hold's grains re-form too (sand heaps that grow as a dial turns): a state's formation is the floor and
  // its layout's pieces, built once per state (a small cache keeps the frame pure and cheap), and a move flows from the
  // previous state's formation into the new one over mix.
  const grainCache = new Map();
  function formOf(s) {
    const key = `hold.${hold.id}.${JSON.stringify(s)}`;
    if (!grainCache.has(key)) {
      if (grainCache.size >= 64) grainCache.delete(grainCache.keys().next().value);
      grainCache.set(key, Object.freeze(forms.fromPieces(hold.layout(s, s, 1, 0) ?? [])));
    }
    return { key, form: grainCache.get(key) };
  }
  function holdFrame(state, prev, mix, time) {
    const grains = hold.grains && forms ? { a: formOf(prev ?? state), b: formOf(state) } : null;
    // On a phone the hold is framed whole, or by its own hold.camera.phone { look, span }; the film's frame names one part only.
    const phone = hold.camera?.phone ? { ...hold.camera.phone, weight: 1, hold: true } : undefined;
    const camera = { ...drift(hold.camera ?? base.camera, time, 0.5), phone };
    const labels = (hold.labels?.(state, prev, mix, time) ?? []).filter((l) => l && l.text).map((l) => ({ tone: 'light', size: 'sm', alpha: 1, ...l }));
    if (m) { const { text, ...place } = typeof m === 'string' ? { text: m } : m; labels.push(modelBadge(camera, sayAt(text, t - scene.start).text, 1, scene.id, place)); }
    return {
      ...(grains ? { from: grains.a.form, to: grains.b.form, fromKey: grains.a.key, toKey: grains.b.key, mix, lift: 0.3, stagger: 0.3 }
        : { from: base.to, to: base.to, fromKey: base.toKey, toKey: base.toKey, mix: 1, lift: 0, stagger: 0 }),
      jitter: 1, time, size: base.size, glow: 1,
      camera, labels, bodies: piecesToBodies(hold.layout(state, prev, mix, time), `hold.${hold.id}`),
    };
  }
  return { ...film, hold, holdFrame, createHold };
}

/**
 * Any film (on this kit or its own): models[sceneId] = 'our ...' adds that scene's model badge to every frame of it,
 * fading in after the scene opens and out before it closes. A film with no models is returned as it is. A scene whose
 * own words sit where the badge goes may move it: { text, right?, up? } (fractions of the half frame, as MODEL_BADGE).
 */
/** A badge too long for a phone (about 48 characters of the xs pill) may be said in moments: text [[t, 'our ...'], ...] by
 *  scene time; the badge dips for 0.4 s either side of each change. */
function sayAt(said, local) {
  if (!Array.isArray(said)) return { text: said, dip: 1 };
  const text = said.filter(([at]) => at <= local).at(-1)?.[1] ?? said[0][1];
  return { text, dip: said.slice(1).reduce((d, [at]) => Math.min(d, Math.abs(local - at) / 0.4), 1) };
}
export function withModels(film, models) {
  const byScene = new Map(Object.entries(models ?? {}).filter(([, m]) => m));
  if (!byScene.size) return film;
  for (const id of byScene.keys()) if (!film.ep.scenes.some((s) => s.id === id)) throw new RangeError(`${film.play.id}: a model badge names no scene "${id}"`);
  function frameAt(t) {
    const f = film.frameAt(t); const { scene, local } = locate(film.ep, t);
    const m = byScene.get(scene.id); if (!m) return f;
    const a = span(local, 0.6, 1.4) * (1 - span(local, scene.dur - 0.8, scene.dur));
    const { text: said, ...place } = typeof m === 'string' ? { text: m } : m; const { text, dip } = sayAt(said, local);
    return { ...f, labels: [...(f.labels ?? []), modelBadge(f.camera, text, a * dip, scene.id, place)] };
  }
  return { ...film, frameAt, models: Object.freeze(Object.fromEntries(byScene)) };
}

/** Shared cast maker: one mapping per part. */
export const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const P = (says, run, exhaustive) => Object.freeze(exhaustive ? { says, run, exhaustive: Object.freeze(exhaustive) } : { says, run });
export const fail = (cases, fault) => ({ ok: false, cases, fault });
