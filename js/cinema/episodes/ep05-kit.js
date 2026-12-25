/**
 * A small kit for episode 5's later deep dives (ep05-d3.js on): a scene's set is a list of props, each a body spec
 * (js/core/cinema/bodies.js) with a grain count, so the grains that gather and the body that solidifies share one geometry
 * by construction. Granular stuff (smoke, embers, starlight, sand) is placed as plain grains. Pure given a glyph sampler.
 *
 *   makeForms({ glyph, n, sets })  sets: { key: (b) => void } -> { get(key) }
 *     b.prop(spec, count, { k })        grains on the body's geometry, marked with spec.channel (spec.material)
 *     b.grains(points, material, { k, tone })   plain grains at points ([[x, y, z]...])
 *     b.along(paths, count, material, { k, thick, channel })   grains along polylines
 *     b.text(spec, per)                 letter grains for a text body spec, marked with its channel
 *   on(spec, solid, extra?) -> the spec as a frame body · TONE · grain · fade · mono(text, height) (text width)
 *   cam(x, y, z, lx, ly, span) -> a camera key without time
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { span } from '../../core/cinema/timeline.js';
import { grain } from './ep01-forms.js';
import { glyphPoints } from '../glyphs.js';

export { grain };
export const TONE = Object.freeze(Object.fromEntries(Object.keys(MATERIALS).map((m) => [m, hex(MATERIALS[m].color)])));
export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
export const on = (spec, solid, extra = {}) => ({ ...spec, solid: Math.max(0, Math.min(1, solid)), ...extra });
export const cam = (x, y, z, lx = x * 0.4, ly = 0.2, sp = 10) => ({ pos: [x, y, z], look: [lx, ly, 0], span: sp });
/** The width a mono text body of this height takes (the renderer's monospace advance is about 0.6 of the height). */
export const mono = (text, height) => text.length * 0.6 * height;
const ADV = { mono: 0.6, serif: 0.52 };

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.75 + 0.5 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const shell = (i, c, r, sq = [1, 1, 1]) => { const z = grain(i, 11) * 2 - 1; const a = grain(i, 12) * Math.PI * 2; const q = Math.sqrt(1 - z * z); return [c[0] + r * sq[0] * q * Math.cos(a), c[1] + r * sq[1] * z, c[2] + r * sq[2] * q * Math.sin(a)]; };
const len = (p) => { let s = 0; for (let i = 0; i + 1 < p.length; i += 1) s += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]); return s; };
/** The point at arc fraction u of a set of polylines (all of them one after another). */
function pointOn(polys, lens, total, u) {
  let s = u * total; let q = 0;
  while (q < polys.length - 1 && s > lens[q]) { s -= lens[q]; q += 1; }
  const p = polys[q];
  for (let i = 0; i + 1 < p.length; i += 1) {
    const seg = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]);
    if (s <= seg || i + 2 === p.length) { const v = seg ? Math.min(1, s / seg) : 0; return p[i].map((x, d) => x + (p[i + 1][d] - x) * v); }
    s -= seg;
  }
  return p[0];
}

export function makeForms({ glyph = glyphPoints, n = 12000, sets }) {
  if (n < 12000) throw new RangeError('this deep dive needs at least 12000 grains');
  const cache = new Map(); const glyphs = new Map();
  const letter = (ch, k, height, seed) => {
    const key = `${ch}|${k}|${height}|${seed}`;
    if (!glyphs.has(key)) {
      const p = glyph(ch, k, { height, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      const cy = Number.isFinite(lo[1]) ? 0 : 0; const cx = Number.isFinite(lo[0]) ? (lo[0] + hi[0]) / 2 : 0;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphs.set(key, p);
    }
    return glyphs.get(key);
  };
  const dust = (() => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) { const lit = grain(i, 3) < 0.05; put(f, i, [(grain(i, 1) - 0.5) * 28, -6 + grain(i, 2) * 14, -4 - grain(i, 4) * 9], lit ? TONE.light : TONE.shadow, lit ? 0.3 : 0.2, lit ? 'light' : 'shadow'); }
    return f;
  })();

  function build(key) {
    const f = { pos: dust.pos.slice(), col: dust.col.slice(), mat: dust.mat.slice(), glint: dust.glint.slice(), shape: dust.shape.slice(), body: dust.body.slice() };
    let at = 0;
    const take = (count) => { if (at + count > n) throw new RangeError(`${key}: more than ${n} grains`); const s = at; at += count; return s; };
    const b = {
      grains(points, material, { k = 1, tone = TONE[material] } = {}) { const s = take(points.length); points.forEach((p, j) => put(f, s + j, p, tone, k, material)); return s; },
      along(paths, count, material, { k = 0.9, thick = 0.03, channel = 0, tone = TONE[material] } = {}) {
        const lens = paths.map(len); const total = lens.reduce((a, x) => a + x, 0) || 1; const s = take(count);
        for (let j = 0; j < count; j += 1) { const i = s + j; const p = pointOn(paths, lens, total, (j + grain(i, 21)) / count); put(f, i, [p[0] + (grain(i, 22) - 0.5) * thick, p[1] + (grain(i, 23) - 0.5) * thick, p[2] + (grain(i, 24) - 0.5) * thick], tone, k, material); }
        if (channel) markBody(f, s, count, channel);
        return s;
      },
      text(spec, per = 220) {
        const h = spec.height; const adv = (ADV[spec.font ?? 'mono'] ?? 0.6) * h; const chars = [...spec.text];
        const w = chars.length * adv; const x0 = spec.align === 'left' ? spec.pos[0] : spec.align === 'right' ? spec.pos[0] - w : spec.pos[0] - w / 2;
        const tone = TONE[spec.material]; const s = take(chars.length * per);
        chars.forEach((ch, c) => {
          const p = ch === ' ' ? null : letter(ch, per, h * 0.8, 7 + c);
          for (let j = 0; j < per; j += 1) { const i = s + c * per + j; put(f, i, p ? [x0 + (c + 0.5) * adv + p[j * 3], spec.pos[1] + p[j * 3 + 1], spec.pos[2]] : dust.pos.subarray(i * 3, i * 3 + 3), p ? tone : TONE.shadow, p ? 1.2 : 0.2, p ? spec.material : 'shadow'); }
        });
        markBody(f, s, chars.length * per, spec.channel);
        return s;
      },
      prop(spec, count, { k = 0.7, tone = TONE[spec.material] } = {}) {
        if (spec.kind === 'text') return b.text(spec, Math.max(60, Math.floor(count / Math.max(1, spec.text.length))));
        if (spec.kind === 'tubes') return b.along(spec.paths, count, spec.material, { k, thick: (spec.thick ?? 0.04) * 1.5, channel: spec.channel, tone });
        if (spec.kind === 'band') return b.along([spec.path], count, spec.material, { k, thick: spec.width ?? 0.3, channel: spec.channel, tone });
        if (spec.kind === 'bar') return b.along([[spec.a, spec.b]], count, spec.material, { k, thick: (spec.thick ?? 0.05) * 1.5, channel: spec.channel, tone });
        const s = take(count); const p0 = spec.pos ?? [0, 0, 0];
        for (let j = 0; j < count; j += 1) {
          const i = s + j; let p;
          switch (spec.kind) {
            case 'spheres': { const c = spec.points[j % spec.points.length]; p = shell(i, c, spec.radius); break; }
            case 'slab': { const [w, h, d] = spec.size; p = [p0[0] + (grain(i, 31) - 0.5) * w, p0[1] + (grain(i, 32) - 0.5) * h, p0[2] + (grain(i, 33) - 0.5) * d]; break; }
            case 'disc': { const a = grain(i, 34) * Math.PI * 2; const r = spec.radius * Math.sqrt(grain(i, 35)); p = [p0[0] + r * Math.cos(a), p0[1] + r * Math.sin(a), p0[2] + (grain(i, 36) - 0.5) * (spec.thick ?? 0.2)]; break; }
            case 'lens': p = shell(i, p0, spec.radius, [1, 1, Math.max(0.05, (spec.thick ?? spec.radius * 0.3) / spec.radius)]); break;
            case 'bowl': { const a = Math.PI * (1 + grain(i, 37)); const ph = grain(i, 38) * Math.PI * 2; p = [p0[0] + spec.radius * Math.cos(a) * Math.cos(ph), p0[1] + spec.depth * Math.sin(a), p0[2] + spec.radius * Math.cos(a) * Math.sin(ph)]; break; }
            case 'gear': { const a = grain(i, 39) * Math.PI * 2; const r = spec.radius * (0.7 + 0.3 * grain(i, 40)); p = [p0[0] + r * Math.cos(a), p0[1] + r * Math.sin(a), p0[2]]; break; }
            case 'water': { const a = grain(i, 41) * Math.PI * 2; const r = spec.radius * Math.sqrt(grain(i, 42)); p = [p0[0] + r * Math.cos(a), p0[1], p0[2] + r * Math.sin(a)]; break; }
            case 'grid': { const vert = grain(i, 43) < 0.5; const xs = spec.xs; const ys = spec.ys; p = vert ? [xs[Math.floor(grain(i, 44) * xs.length)], ys[0] + (ys.at(-1) - ys[0]) * grain(i, 45), spec.z] : [xs[0] + (xs.at(-1) - xs[0]) * grain(i, 45), ys[Math.floor(grain(i, 44) * ys.length)], spec.z]; break; }
            default: throw new RangeError(`kit: no grains for kind ${spec.kind}`);
          }
          put(f, i, p, tone, k, spec.material);
        }
        markBody(f, s, count, spec.channel);
        return s;
      },
    };
    sets[key](b);
    return f;
  }
  return { get(key) { if (!cache.has(key)) { if (key !== 'dust' && !sets[key]) throw new RangeError(`no formation "${key}"`); cache.set(key, Object.freeze(key === 'dust' ? dust : build(key))); } return cache.get(key); } };
}

/** The INDEX of a play (concepts at their moments), as every episode builds it. */
export const indexOf = (built) => Object.freeze(built.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
/** A cast part with one mapping. */
export const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
/** A proof: says, run() -> { ok, cases, fault? }, optionally exhaustive over a stated domain. */
export const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
/** A small person made of grains: a head and a body, standing at foot point c, height h. */
export const figure = (c, h, count, salt = 0) => Array.from({ length: count }, (_, j) => {
  const head = j % 3 === 0; const u = grain(j + salt, 81); const a = grain(j + salt, 82) * Math.PI * 2; const z = grain(j + salt, 83) * 2 - 1; const q = Math.sqrt(1 - z * z);
  if (head) { const r = 0.13 * h; return [c[0] + r * q * Math.cos(a), c[1] + 0.84 * h + r * z, c[2] + r * q * Math.sin(a)]; }
  const y = 0.05 * h + u * 0.64 * h; const w = 0.17 * h * (1 - 0.35 * u) * Math.sqrt(grain(j + salt, 84));
  return [c[0] + w * Math.cos(a), c[1] + y, c[2] + w * Math.sin(a)];
});
