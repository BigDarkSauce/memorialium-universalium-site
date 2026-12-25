/**
 * The workshop of episode 15's later deep dives (ep15-d3.js and on): a dive scene is a stage of props, a pure function
 * of local time, and each prop is at once the grains that gather into a shape and the solid body that shape becomes
 * (docs/rebuild/cinema/02-MATTER.md), so the two can never disagree. A shot of a scene freezes the stage at its settle
 * time into a formation of grains; the bodies follow the stage at every moment and may act (swing, turn, slide).
 *
 *   prop: { id, kind, material, channel, solid, grains?, tone?, glow?, ...the body kind's params }   (bodies.js KINDS)
 *         kind 'cloud': grains only (sand, ember, ash, light, starlight...), { material, grains, at(j) -> [x, y, z] }
 *   makeDive({ id, title, scenes, credit, cast, proofs }) -> { PLAY, INDEX, CREDIT, CAST, PROOFS, makeEpisode }
 *     scene: { id, dur, title, beats, camera, shots: [{ at, k, dur, stagger?, lift?, size? }], stage(local, k), labels?(local) }
 *   helpers: FRONT, fade, lerp, ease, rotXYZ, beam(...) and textProp(...)
 */
import { build, span } from '../../core/cinema/timeline.js';
import { hex } from '../../core/cinema/compose.js';
import { markBody, MATERIALS } from '../../core/cinema/materials.js';
import { makeFilm } from '../film.js';
import { glyphPoints } from '../glyphs.js';
import { put, ballPoint, floorForm, copyForm, letterSampler } from './ep15-forms.js';
import { grain } from './ep01-forms.js';

export const FRONT = (z = 10.4, y = 1.0, x = 0, spanW = 10, look = [0, 0.2, 0]) => ({ pos: [x, y, z], look, span: spanW });
export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = (u) => { const x = Math.min(1, Math.max(0, u)); return x * x * (3 - 2 * x); };
export const vlerp = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);
const TONES = Object.fromEntries(Object.entries(MATERIALS).map(([k, m]) => [k, hex(m.color)]));
const RESERVE = 400; // grains always left to the floor

/** Rotate a point by Euler angles in three.js's XYZ order (the order the body renderer uses). */
export function rotXYZ(p, rot) {
  if (!rot) return p;
  let [x, y, z] = p; const [a, b, c] = rot;
  [x, y] = [x * Math.cos(c) - y * Math.sin(c), x * Math.sin(c) + y * Math.cos(c)];
  [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
  [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  return [x, y, z];
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Width of a text body in world units (as js/cinema/bodies.js lays it out), for placing grains and neighbours. */
export const textWidth = (text, height, font = 'mono') => height * (font === 'serif' ? 0.5 : 0.6) * [...text].length + height * 0.3;

// ---- grains of each kind ------------------------------------------------------------------------------------------
function paint(f, at, p, letter) {
  const n = p.grains; const tone = p.tone ?? TONES[p.material] ?? TONES.sand; const k = p.glow ?? 0.9; const mat = p.material;
  const P = (j, q) => put(f, at + j, q, tone, k, mat);
  const g = (j, s) => grain(at + j, s);
  switch (p.kind) {
    case 'cloud': for (let j = 0; j < n; j += 1) P(j, p.at(j, (s) => g(j, s))); break;
    case 'slab': {
      const [w, h, d] = p.size;
      for (let j = 0; j < n; j += 1) {
        const face = g(j, 1) < 0.62; const u = (g(j, 2) - 0.5) * w; const v = (g(j, 3) - 0.5) * h;
        const q = face ? [u, v, d / 2] : (g(j, 4) < 0.5 ? [u, Math.sign(v || 1) * h / 2, (g(j, 5) - 0.5) * d] : [Math.sign(u || 1) * w / 2, v, (g(j, 5) - 0.5) * d]);
        P(j, add(p.pos, rotXYZ(q, p.rot)));
      }
      break;
    }
    case 'bar': for (let j = 0; j < n; j += 1) { const u = (j + g(j, 6)) / n; P(j, p.a.map((x, d) => x + (p.b[d] - x) * u + (g(j, 7 + d) - 0.5) * (p.thick ?? 0.05) * 1.6)); } break;
    case 'spheres': for (let j = 0; j < n; j += 1) P(j, ballPoint(at + j, p.points[j % p.points.length], p.radius)); break;
    case 'disc': {
      for (let j = 0; j < n; j += 1) {
        const rim = g(j, 11) < 0.3; const r = rim ? p.radius : p.radius * Math.sqrt(g(j, 12)); const a = g(j, 13) * Math.PI * 2;
        const q = [r * Math.cos(a), r * Math.sin(a), rim ? (g(j, 14) - 0.5) * (p.thick ?? 0.2) : (p.thick ?? 0.2) / 2];
        P(j, add(p.pos, rotXYZ(q, p.rot)));
      }
      break;
    }
    case 'lens': {
      for (let j = 0; j < n; j += 1) {
        const z = g(j, 15) * 2 - 1; const a = g(j, 16) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const t = (p.thick ?? p.radius * 0.3) / p.radius;
        P(j, add(p.pos, rotXYZ([p.radius * q * Math.cos(a), p.radius * q * Math.sin(a), p.radius * z * t], p.rot)));
      }
      break;
    }
    case 'gear': {
      for (let j = 0; j < n; j += 1) {
        const a = ((j + g(j, 17)) / n) * Math.PI * 2; const tooth = Math.max(0, Math.cos((p.teeth ?? 10) * (a - (p.angle ?? 0)))) ** 0.35;
        const r = p.radius * (0.8 + 0.2 * tooth) * (g(j, 18) < 0.8 ? 1 : 0.4);
        P(j, add(p.pos, [r * Math.cos(a), r * Math.sin(a), (g(j, 19) - 0.5) * 0.12]));
      }
      break;
    }
    case 'water': for (let j = 0; j < n; j += 1) { const r = p.radius * Math.sqrt(g(j, 20)); const a = g(j, 21) * Math.PI * 2; P(j, add(p.pos, [r * Math.cos(a), 0.03, r * Math.sin(a)])); } break;
    case 'bowl': for (let j = 0; j < n; j += 1) { const r = p.radius * Math.sqrt(g(j, 22)); const a = g(j, 23) * Math.PI * 2; P(j, add(p.pos, [r * Math.cos(a), -(p.depth ?? 0.2) * (1 - (r / p.radius) ** 2), r * Math.sin(a)])); } break;
    case 'grid': {
      const lines = [...p.xs.map((x) => [[x, p.ys[0], p.z ?? 0], [x, p.ys.at(-1), p.z ?? 0]]), ...p.ys.map((y) => [[p.xs[0], y, p.z ?? 0], [p.xs.at(-1), y, p.z ?? 0]])];
      for (let j = 0; j < n; j += 1) { const [a, b] = lines[j % lines.length]; const u = g(j, 24); P(j, a.map((x, d) => x + (b[d] - x) * u)); }
      break;
    }
    case 'tubes': case 'band': {
      const paths = p.kind === 'band' ? [p.path] : p.paths; const segs = [];
      for (const path of paths) for (let i = 1; i < path.length; i += 1) segs.push([path[i - 1], path[i], Math.hypot(...path[i].map((x, d) => x - path[i - 1][d]))]);
      const total = segs.reduce((s, x) => s + x[2], 0) || 1; const w = p.kind === 'band' ? p.width ?? 0.15 : (p.thick ?? 0.04) * 1.5;
      for (let j = 0; j < n; j += 1) {
        let s = g(j, 25) * total; let i = 0; while (i < segs.length - 1 && s > segs[i][2]) { s -= segs[i][2]; i += 1; }
        const [a, b, len] = segs[i]; const u = Math.min(1, s / (len || 1));
        P(j, a.map((x, d) => x + (b[d] - x) * u + (g(j, 26 + d) - 0.5) * w));
      }
      break;
    }
    case 'text': {
      const chars = [...p.text]; const h = p.height ?? 0.5; const adv = h * (p.font === 'serif' ? 0.5 : 0.6);
      const w = adv * chars.length; const x0 = p.align === 'left' ? 0.15 * h : p.align === 'right' ? -w - 0.15 * h : -w / 2;
      const per = Math.max(1, Math.floor(n / Math.max(1, chars.filter((c) => c !== ' ').length)));
      let j = 0;
      chars.forEach((c, ci) => {
        if (c === ' ') return;
        const pts = letter(c, per, h * 0.8, 3 + ci);
        for (let q = 0; q < per && j < n; q += 1, j += 1) P(j, add(p.pos, rotXYZ([x0 + adv * (ci + 0.5) + pts[q * 3], pts[q * 3 + 1], 0.02], p.rot)));
      });
      for (; j < n; j += 1) P(j, add(p.pos, rotXYZ([x0 + w * g(j, 29), (g(j, 30) - 0.5) * h * 0.2, 0], p.rot)));
      break;
    }
    default: throw new RangeError(`no grains for a "${p.kind}"`);
  }
  if (p.kind !== 'cloud' && p.channel) markBody(f, at, n, p.channel);
  return at + n;
}

const GRAIN_KEYS = new Set(['grains', 'tone', 'glow', 'at']);
/** The body a prop becomes (its grain fields dropped). */
export const bodyOf = (p) => Object.fromEntries(Object.entries(p).filter(([k]) => !GRAIN_KEYS.has(k)));

/** A text prop: gathered letters that solidify into crisp ones (a text body), grains by default 45 a letter. */
export const textProp = (id, text, pos, { height = 0.42, font = 'mono', material = 'chalk', channel = 3, solid = 1, grains, align, rot, tint } = {}) => ({
  id, kind: 'text', text, pos, height, font, material, channel, solid, grains: grains ?? Math.min(900, 45 * [...text].filter((c) => c !== ' ').length), ...(align ? { align } : {}), ...(rot ? { rot } : {}), ...(tint ? { tint } : {}),
});

/** A balance beam: posts, a beam tilted by `tilt`, two hanging pans; returns props and where each pan's centre is. */
export function beam(id, { x = 0, y = 0, half = 2.2, tilt = 0, material = 'brass', channel = 2, solid = 1, panR = 0.7, drop = 1.1 } = {}) {
  const pivot = [x, y, 0]; const ends = [-1, 1].map((s) => [x + s * half * Math.cos(tilt), y + s * half * Math.sin(tilt), 0]);
  const pans = ends.map((e) => [e[0], e[1] - drop, 0]);
  const props = [
    { id: `${id}-post`, kind: 'bar', material, channel, solid, a: [x, y - 2.6, 0], b: pivot, thick: 0.07, grains: 220 },
    { id: `${id}-foot`, kind: 'disc', material, channel, solid, pos: [x, y - 2.62, 0], radius: 0.7, thick: 0.12, rot: [Math.PI / 2, 0, 0], grains: 160 },
    { id: `${id}-beam`, kind: 'bar', material, channel, solid, a: ends[0], b: ends[1], thick: 0.06, grains: 260 },
    ...ends.flatMap((e, i) => [-0.45, 0.45].map((dx, q) => ({ id: `${id}-cord${i}${q}`, kind: 'bar', material, channel, solid, a: e, b: [pans[i][0] + dx * panR, pans[i][1] + 0.05, 0], thick: 0.012, grains: 40 }))),
    ...pans.map((c, i) => ({ id: `${id}-pan${i}`, kind: 'bowl', material, channel, solid, pos: c, radius: panR, depth: 0.22, grains: 200 })),
  ];
  return { props, pans, ends };
}

// ---- the dive ---------------------------------------------------------------------------------------------------------
export function makeDive({ id, title, scenes, credit, cast, proofs }) {
  const play = Object.freeze({
    id, title,
    scenes: scenes.map((s) => ({
      id: s.id, dur: s.dur, title: s.title, beats: s.beats, camera: s.camera, ...(s.math ? { math: s.math } : {}),
      shots: s.shots.map((sh) => ({ at: sh.at, key: `${s.id}:${sh.k ?? 0}`, dur: sh.dur ?? 2.6, stagger: sh.stagger ?? 0.5, lift: sh.lift ?? 0.8, ...(sh.size ? { size: sh.size } : {}) })),
    })),
  });
  const built = build(play);
  const INDEX = Object.freeze(built.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
  const byId = new Map(scenes.map((s) => [s.id, s]));
  /** The local time a shot's formation is drawn at: when its gathering has settled (or the shot's own formAt). */
  const formTime = (s, k) => { const sh = s.shots.find((x) => (x.k ?? 0) === k); return sh.formAt ?? Math.min(s.dur - 0.5, sh.at + (sh.dur ?? 2.6) + 0.6); };

  function makeEpisode({ glyph = glyphPoints, n = 12000 } = {}) {
    const letter = letterSampler(glyph); const floor = floorForm(n); const cache = new Map();
    const forms = {
      get(key) {
        if (cache.has(key)) return cache.get(key);
        const [sid, k] = key.split(':'); const s = byId.get(sid);
        if (!s) throw new RangeError(`${id}: no formation "${key}"`);
        const f = copyForm(floor); let at = 0;
        for (const p of s.stage(formTime(s, Number(k)), Number(k))) {
          if (!(p.grains > 0)) continue;
          if (at + p.grains > n - RESERVE) break; // a smaller cloud keeps what fits; the bodies still show the whole
          at = paint(f, at, p, letter);
        }
        const out = Object.freeze(f); cache.set(key, out); return out;
      },
    };
    const bodiesAt = (scene, local) => byId.get(scene.id).stage(local, null).filter((p) => p.kind !== 'cloud' && p.solid > 0).map(bodyOf);
    const labelsAt = (scene, local) => (byId.get(scene.id).labels?.(local) ?? []).map((l) => ({ tone: 'light', size: 'sm', alpha: 1, ...l }));
    return makeFilm({ play, forms, labelsAt, bodiesAt, credit, index: INDEX });
  }

  const PROOFS = Object.freeze(Object.fromEntries(Object.entries(proofs)));
  return { PLAY: play, INDEX, CREDIT: Object.freeze(credit), CAST: Object.freeze(cast.map((c) => Object.freeze(c))), PROOFS, makeEpisode };
}

/** A cast part (as episode 15's own): what it stands for, the anchor and material, its scene, one mapping, proof, breaks. */
export const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => ({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
/** A proof: says, run, and (for a whole finite domain) exhaustive { cases, domain }. */
export const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
/** A label. */
export const L = (id, text, at, o = {}) => ({ id, text, at, ...o });
