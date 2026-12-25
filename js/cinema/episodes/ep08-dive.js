/**
 * The workshop the newer deep dives of episode 8 are built in (ep08-d3.js onward). A dive scene is written once, as
 * props: each prop is a body spec (js/core/cinema/bodies.js) as a pure function of the scene's local time, and the same
 * spec, taken at the moment its shot settles, is sampled into grains. So grains and bodies always share one geometry:
 * grains gather into the shape, the body solidifies over them, acts, and dissolves before the next shot moves the grains
 * (docs/rebuild/cinema/02-MATTER.md). Scenes the dive borrows from the episode (sceneOf) are handed back to ep08-film.js.
 *
 *   makeDive({ glyph, n, play, credit, own }) -> the film (js/cinema/film.js), with `index` built from the beats
 *   own: { [sceneId]: { props(local) -> [prop], labels?(local, L) } }     shot keys of own scenes start with "dv:"
 *   prop: a body spec without `solid`, plus
 *     ch       the grain channel it replaces (1..3; text defaults to 3, others to 1; 0 = grains that never solidify)
 *     on, off  local times inside the shot at which the body solidifies and dissolves (default: the shot's own window)
 *     g        how many grains draw it (default from its size)          mat, tone, k   grain look (default: its material)
 *     kind 'cloud' | 'dust'   grains only: a box of grains (`pos`, `size`) or points along `paths`, in a granular material
 *   Grains are handed out in order from 0; the rest stay the sandy floor. Within a channel the grains fade together while
 *   any body of that channel stands, so props that solidify at different moments take different channels.
 */
import { build, span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { markBody, MATERIALS } from '../../core/cinema/materials.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { grain } from './ep01-forms.js';
import { createKit, toneOf } from './ep06-forms.js';
import { filmParts } from './ep08-film.js';
import { FLOOR_Y } from './ep08-forms.js';

export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
export const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
/** Each concept with the moment its caption starts. */
export const indexOf = (play) => Object.freeze(build(play).scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
/** Proof helpers shared by the dives: P(says, run, exhaustive?) and every(cases, test). */
export const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 80)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
export const upto = (n, from = 0) => Array.from({ length: n - from + 1 }, (_, k) => k + from);

const GRAINS_ONLY = new Set(['cloud', 'dust']);
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(x)));
/** Turn an offset by Euler angles (x, then y, then z). */
function turn(p, rot) {
  if (!rot) return p;
  let [x, y, z] = p; const [ax, ay, az] = rot;
  if (ax) { const c = Math.cos(ax); const s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (ay) { const c = Math.cos(ay); const s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; }
  if (az) { const c = Math.cos(az); const s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c]; }
  return [x, y, z];
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const pathLen = (pts) => pts.slice(1).reduce((s, p, i) => s + len(pts[i], p), 0);

export function makeDive({ glyph = glyphPoints, n = 12000, play, credit, own }) {
  const parts = filmParts({ glyph, n });
  const K = createKit({ glyph, n });
  const floor = K.pool(FLOOR_Y, { mat: 'sand', tone: toneOf('sand'), dim: 0.07, channel: 0, radius: 12 });
  const ep = build(play);
  const ownShot = new Map(); // key -> { scene, shot, settle }
  for (const s of ep.scenes) if (own[s.id]) s.shots.forEach((sh) => { if (!sh.key.startsWith('dv:')) throw new RangeError(`${s.id}: own shot keys start with "dv:"`); if (!ownShot.has(sh.key)) ownShot.set(sh.key, { scene: s, settle: sh.at + Math.max(sh.dur, 0.05) }); });

  /** Grains for one prop, from `at`; returns the next free grain. */
  function draw(f, at, p) {
    const mat = p.mat ?? p.material; const tone = p.tone ?? toneOf(mat); const k = p.k ?? 0.95; const pos = p.pos ?? [0, 0, 0];
    const put = (i, q) => K.put(f, i, add(pos, turn(q, p.rot)), tone, k * (0.85 + 0.3 * grain(i, 7)), mat);
    const fill = (count, fn) => { for (let j = 0; j < count; j += 1) put(at + j, fn(at + j, j, count)); return at + count; };
    switch (p.kind) {
      case 'bar': return K.rod(f, at, p.g ?? clamp(len(p.a, p.b) * 150, 50, 700), p.a, p.b, tone, k, mat, Math.max(0.03, (p.thick ?? 0.05) * 1.6));
      case 'slab': { const h = p.size.map((v) => v / 2); return fill(p.g ?? clamp(p.size[0] * p.size[1] * 160 + 60, 80, 900), (i) => [(grain(i, 61) * 2 - 1) * h[0], (grain(i, 62) * 2 - 1) * h[1], (grain(i, 63) * 2 - 1) * h[2]]); }
      case 'disc': case 'lens': { const r = p.radius; return fill(p.g ?? clamp(r * r * 900 + 60, 80, 900), (i) => { const u = r * Math.sqrt(grain(i, 64)); const a = grain(i, 65) * 6.2832; return [u * Math.cos(a), u * Math.sin(a), (grain(i, 66) - 0.5) * (p.thick ?? 0.1)]; }); }
      case 'water': { const r = p.radius; return fill(p.g ?? clamp(r * r * 120, 120, 900), (i) => { const u = r * Math.sqrt(grain(i, 64)); const a = grain(i, 65) * 6.2832; return [u * Math.cos(a), 0, u * Math.sin(a)]; }); }
      case 'gear': { const { radius: r, teeth } = p; const a0 = p.angle ?? 0; return fill(p.g ?? clamp(r * 700, 200, 1000), (i, j, c) => { const a = ((j + grain(i, 71)) / c) * 6.2832; const tooth = Math.max(0, Math.cos(teeth * (a - a0))) ** 0.35; const rr = r - 0.1 + 0.22 * tooth; return [rr * Math.cos(a), rr * Math.sin(a), (grain(i, 73) - 0.5) * 0.12]; }); }
      case 'bowl': { const r = p.radius; return fill(p.g ?? clamp(r * 400, 100, 600), (i) => { const a = grain(i, 64) * 6.2832; const u = grain(i, 65); const rr = r * Math.sin(u * 1.5708); return [rr * Math.cos(a), -p.depth * Math.cos(u * 1.5708), rr * Math.sin(a)]; }); }
      case 'spheres': { const per = Math.max(8, Math.floor((p.g ?? clamp(p.points.length * 40, 60, 1400)) / Math.max(1, p.points.length))); for (const q of p.points) at = K.ball(f, at, per, add(pos, q), p.radius, tone, k, mat); return at; }
      case 'tubes': case 'dust': { const paths = p.kind === 'band' ? [p.path] : p.paths; const total = paths.reduce((s, q) => s + pathLen(q), 0) || 1; const want = p.g ?? clamp(total * 110, 60, 1600);
        for (const q of paths) at = K.path(f, at, Math.max(6, Math.round((want * pathLen(q)) / total)), q, tone, k, mat, Math.max(0.03, (p.thick ?? 0.04) * 1.8)); return at; }
      case 'band': return K.path(f, at, p.g ?? clamp(pathLen(p.path) * 160, 80, 1200), p.path, tone, k, mat, Math.max(0.04, (p.width ?? 0.3) * 0.5));
      case 'grid': { let c = 0; const per = p.g ? Math.round(p.g / (p.xs.length + p.ys.length)) : 60; for (const x of p.xs) { at = K.rod(f, at, per, [x, p.ys[0], p.z], [x, p.ys.at(-1), p.z], tone, k, mat, 0.04); c += 1; } for (const y of p.ys) at = K.rod(f, at, per, [p.xs[0], y, p.z], [p.xs.at(-1), y, p.z], tone, k, mat, 0.04); return at; }
      case 'text': { const chars = [...p.text].filter((ch) => ch !== ' ').length || 1; return K.text(f, at, p.g ?? clamp(chars * 110, 120, 2200), p.text, { c: p.pos, height: p.height, tone, k: 1.4, mat, seed: 5, advance: 0.62 }); }
      case 'cloud': { const h = p.size.map((v) => v / 2); return fill(p.g ?? 300, (i) => [(grain(i, 81) * 2 - 1) * h[0], (grain(i, 82) * 2 - 1) * h[1], (grain(i, 83) * 2 - 1) * h[2]]); }
      default: throw new RangeError(`no grains for kind ${p.kind}`);
    }
  }
  const channelOf = (p) => (GRAINS_ONLY.has(p.kind) ? 0 : p.ch ?? (p.kind === 'text' ? 3 : 1));

  const cache = new Map();
  function ownForm(key) {
    const { scene, settle } = ownShot.get(key);
    const f = K.copy(floor); let at = 0;
    for (const p of own[scene.id].props(settle, key)) {
      const from = at; at = draw(f, at, p);
      if (at > n - 600) throw new RangeError(`${key}: the props need ${at} grains`);
      const ch = channelOf(p); if (ch) markBody(f, from, at - from, ch);
    }
    return f;
  }
  const forms = { get(key) { if (!key.startsWith('dv:')) return parts.F.get(key); if (!cache.has(key)) cache.set(key, Object.freeze(ownForm(key))); return cache.get(key); } };

  const shotNow = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1);
  const idsCache = new Map();
  const idsOf = (sceneId, key) => { if (!idsCache.has(key)) idsCache.set(key, new Set(own[sceneId].props(ownShot.get(key).settle, key).map((p) => p.id))); return idsCache.get(key); };

  /** A prop present in consecutive shots of a scene stands through all of them: its window is the run of those shots. */
  function windowOf(scene, k, id) {
    const has = (j) => j >= 0 && j < scene.shots.length && idsOf(scene.id, scene.shots[j].key).has(id);
    let a = k; while (has(a - 1)) a -= 1;
    let b = k; while (has(b + 1)) b += 1;
    const first = scene.shots[a]; const after = scene.shots[b + 1];
    return [first.at + Math.max(first.dur, 0.3), Math.min(after ? after.at + 0.05 : Infinity, scene.dur + 0.05)];
  }
  function bodiesAt(scene, local, t) {
    const mine = own[scene.id]; if (!mine) return parts.bodiesAt(scene, local, t);
    const sh = shotNow(scene, local); if (!sh) return [];
    const k = scene.shots.indexOf(sh); const ids = idsOf(scene.id, sh.key);
    const out = [];
    for (const p of mine.props(local, sh.key)) {
      if (GRAINS_ONLY.has(p.kind) || !ids.has(p.id)) continue;
      const { ch, on, off, g, mat, tone, k: bright, ...spec } = p; void ch; void g; void mat; void tone; void bright;
      const [appear, gone] = windowOf(scene, k, p.id);
      const solid = solidity(local, Math.max(appear, on ?? -Infinity), Math.min(gone, off ?? Infinity));
      if (solid <= 0) continue;
      out.push({ ...spec, ...(p.kind === 'text' ? { font: p.font ?? 'mono', material: p.material ?? 'chalk' } : {}), channel: channelOf(p), solid });
    }
    return out;
  }
  function labelsAt(scene, local) {
    const mine = own[scene.id]; if (!mine) return parts.labelsAt(scene, local);
    const out = [];
    const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
    mine.labels?.(local, L, scene);
    return out.filter((l) => l.alpha > 0.001);
  }
  return makeFilm({ play, forms, labelsAt, bodiesAt, credit, index: indexOf(play) });
}

/** Materials whose nature is granular, for checks: such a prop never becomes a body. */
export const granular = (m) => MATERIALS[m]?.nature !== 'body';
