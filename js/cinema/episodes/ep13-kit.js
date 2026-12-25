/**
 * The set kit of episode 13's deep dives (ep13-d3 and on): a set is a list of props, and each prop is one shape that is
 * both grains and a body. The grains are sampled on the same geometry the body is drawn with (a slab's faces, a bar's
 * skin, a text's letters), marked with the body's channel, so they gather, settle and hand over to the solid thing
 * (docs/rebuild/cinema/02-MATTER.md). A prop may move as a body (live(local, t) gives its pose, a pure function of time)
 * and may fade in or out inside its shot (win). Grain-only stuff (sand, ink, fire, light) is kind 'grains' with its own
 * sampler. The film is made by js/cinema/film.js, so every frame stays a pure function of t.
 *
 *   makeDive({ glyph?, n?, play, sets: { key: [prop] }, labelsAt?(scene, local, L), credit, index }) -> film
 *   prop: { id, kind, material, channel?=2, n?, k?, tone?, ghost?, body?=true, win?: [a,b,c,d] (shot-local), live?(shotLocal, t, sceneLocal) -> {...},
 *           ...the kind's geometry (js/cinema/bodies.js) }      kind 'grains': { pts(j, r) -> [x,y,z] }
 *   Also: P(says, run, exhaustive?) and every(cases, test) for proofs; at(pos, look, span, t) for camera keys.
 */
import { markBody } from '../../core/cinema/materials.js';
import { span } from '../../core/cinema/timeline.js';
import { glyphPoints } from '../glyphs.js';
import { makeFilm } from '../film.js';
import { makeKit, TONE, fade, currentShot, shotSolid } from './ep12-forms.js';
import { grain } from './ep01-forms.js';

export { fade, currentShot, shotSolid, span };

/** A proof: what it says, how it runs, and (when it covers a whole finite domain) that domain and its size. */
export const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
export function every(cases, test) {
  for (const c of cases) { let r; try { r = test(c); } catch (e) { r = String(e.message ?? e); } if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c, (k, v) => (typeof v === 'bigint' ? String(v) : v))}: ${r}` }; }
  return { ok: true, cases: cases.length };
}
/** A camera key. */
export const at = (t, pos, look, span0 = 7) => ({ at: t, pos, look, span: span0 });

const KIT_ONLY = new Set(['n', 'k', 'tone', 'ghost', 'body', 'win', 'live', 'pts', 'solidAt']);
const DEFAULT_N = { slab: 700, bar: 260, disc: 500, spheres: 60, tubes: 500, grid: 600, water: 900, text: 0, gear: 500, band: 500, lens: 500, bowl: 400, grains: 400 };

/** Rotation by Euler angles in three.js's XYZ order (the body is turned the same way). */
function turn([x, y, z], [rx = 0, ry = 0, rz = 0] = []) {
  let c = Math.cos(rz); let s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(ry); s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
  return [x, y, z];
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** How wide a text body is, in world units (js/cinema/bodies.js textMesh: 0.6 em a character in mono, about 0.5 in serif). */
export const textWidth = (text, height, font = 'mono') => [...text].length * height * (font === 'serif' ? 0.5 : 0.64);

export function makeDive({ glyph = glyphPoints, n = 12000, play, sets, labelsAt = () => [], credit, index }) {
  const K = makeKit({ glyph, n }); const { put, fresh, letter } = K;

  function sample(f, at0, p) {
    const count = p.n ?? DEFAULT_N[p.kind] ?? 300; const tone = TONE[p.tone ?? p.material] ?? TONE.sand; const k = p.ghost ? 0 : (p.k ?? 0.8);
    const r = (i) => (s) => grain(i, s);
    const P3 = (i, q) => put(f, i, q, tone, k, p.material);
    if (p.kind === 'text') {
      const chars = [...p.text]; const h = p.height ?? 0.5; const adv = h * (p.font === 'serif' ? 0.5 : 0.6); const per = p.n ? Math.max(20, Math.floor(p.n / chars.length)) : (h > 0.6 ? 110 : 70);
      const w = chars.length * adv; const x0 = p.align === 'left' ? 0 : p.align === 'right' ? -w : -w / 2; let i = at0;
      chars.forEach((ch, c) => {
        if (ch === ' ') return;
        const pts = letter(ch, per, h * 0.72, 3 + c);
        for (let j = 0; j < per; j += 1) { P3(i, add(p.pos, turn([x0 + (c + 0.5) * adv + pts[j * 3], pts[j * 3 + 1], 0.02], p.rot))); i += 1; }
      });
      return i;
    }
    for (let j = 0; j < count; j += 1) {
      const i = at0 + j; const g = r(i); let q;
      switch (p.kind) {
        case 'slab': case 'lens': {
          const [w, h, d] = p.kind === 'lens' ? [p.radius * 2, p.radius * 2, p.thick ?? p.radius * 0.3] : p.size;
          if (p.kind === 'lens') { const a = g(61) * Math.PI * 2; const z = g(62) * 2 - 1; const s = Math.sqrt(1 - z * z); q = [s * Math.cos(a) * w / 2, s * Math.sin(a) * h / 2, z * d / 2]; }
          else { const u = [g(61) - 0.5, g(62) - 0.5, g(63) - 0.5]; const ax = (j % 5 < 3) ? 2 : j % 5 === 3 ? 0 : 1; u[ax] = u[ax] < 0 ? -0.5 : 0.5; q = [u[0] * w, u[1] * h, u[2] * d]; }
          q = add(p.pos, turn(q, p.rot)); break;
        }
        case 'bar': {
          const u = (j + g(41)) / count; const a = g(42) * Math.PI * 2; const t = p.thick ?? 0.05; const ax = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]];
          const L = Math.hypot(...ax) || 1; const e = ax.map((x) => x / L); const o = Math.abs(e[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
          const n1 = [e[1] * o[2] - e[2] * o[1], e[2] * o[0] - e[0] * o[2], e[0] * o[1] - e[1] * o[0]]; const m1 = Math.hypot(...n1); const u1 = n1.map((x) => x / m1);
          const u2 = [e[1] * u1[2] - e[2] * u1[1], e[2] * u1[0] - e[0] * u1[2], e[0] * u1[1] - e[1] * u1[0]];
          q = [0, 1, 2].map((d) => p.a[d] + ax[d] * u + t * (Math.cos(a) * u1[d] + Math.sin(a) * u2[d])); break;
        }
        case 'disc': case 'gear': {
          const rr = p.radius * (j % 4 === 0 ? 0.97 + 0.03 * g(51) : Math.sqrt(g(51))); const a = g(52) * Math.PI * 2;
          q = add(p.pos ?? [0, 0, 0], turn([rr * Math.cos(a), rr * Math.sin(a), (g(53) - 0.5) * (p.thick ?? 0.2)], p.rot)); break;
        }
        case 'water': { const rr = p.radius * Math.sqrt(g(51)); const a = g(52) * Math.PI * 2; q = [p.pos[0] + rr * Math.cos(a), p.pos[1] + (g(53) - 0.5) * 0.04, p.pos[2] + rr * Math.sin(a)]; break; }
        case 'bowl': { const a = g(52) * Math.PI * 2; const u = g(51); q = [p.pos[0] + p.radius * Math.sin(u * Math.PI / 2) * Math.cos(a), p.pos[1] - p.depth * Math.cos(u * Math.PI / 2), p.pos[2] + p.radius * Math.sin(u * Math.PI / 2) * Math.sin(a)]; break; }
        case 'spheres': { const c = p.points[j % p.points.length]; const z = g(11) * 2 - 1; const a = g(12) * Math.PI * 2; const s = Math.sqrt(1 - z * z); const rr = p.radius * Math.cbrt(0.4 + 0.6 * g(13)); q = [c[0] + rr * s * Math.cos(a), c[1] + rr * z, c[2] + rr * s * Math.sin(a)]; break; }
        case 'tubes': case 'band': {
          const paths = p.kind === 'band' ? [p.path] : p.paths; const path = paths[j % paths.length]; const u = g(41) * (path.length - 1); const s = Math.min(path.length - 2, Math.floor(u)); const f0 = u - s;
          const a = path[s]; const b = path[s + 1]; const t = p.kind === 'band' ? (p.width ?? 0.3) / 2 : (p.thick ?? 0.04);
          q = [0, 1, 2].map((d) => a[d] + (b[d] - a[d]) * f0 + (g(42 + d) - 0.5) * 2 * t); break;
        }
        case 'grid': {
          const lines = p.xs.length + p.ys.length; const L = j % lines; const u = g(41);
          q = L < p.xs.length ? [p.xs[L], p.ys[0] + (p.ys.at(-1) - p.ys[0]) * u, p.z ?? 0] : [p.xs[0] + (p.xs.at(-1) - p.xs[0]) * u, p.ys[L - p.xs.length], p.z ?? 0]; break;
        }
        case 'grains': q = p.pts(j, g); break;
        default: throw new RangeError(`the kit has no sampler for ${p.kind}`);
      }
      P3(i, q);
    }
    return at0 + count;
  }

  const cache = new Map();
  function make(key) {
    const props = sets[key]; if (!props) throw new RangeError(`no set "${key}"`);
    const f = fresh(); let i = 0;
    for (const p of props) {
      const j = sample(f, i, p);
      if (p.kind !== 'grains' && p.body !== false) markBody(f, i, j - i, p.channel ?? 2);
      i = j;
      if (i > n - 50) throw new RangeError(`set "${key}" needs more than ${n} grains`);
    }
    return f;
  }
  const forms = { get(key) { if (!cache.has(key)) cache.set(key, Object.freeze(make(key))); return cache.get(key); } };

  function bodiesAt(scene, local, t) {
    const shot = currentShot(scene, local); const key = shot.key; const props = sets[key] ?? []; const s = shotSolid(scene, local); const out = [];
    const sl = local - shot.at; // live and win run on the shot's own clock; live also gets the scene's (local)
    for (const p of props) {
      if (p.kind === 'grains' || p.body === false) continue;
      const win = p.win ? fade(sl, ...p.win) : 1; const solid = Math.min(1, Math.max(0, (p.solidAt ? p.solidAt(local, s) : s) * win));
      const spec = { channel: 2, solid };
      for (const [k, v] of Object.entries(p)) if (!KIT_ONLY.has(k)) spec[k] = v;
      if (p.live) Object.assign(spec, p.live(sl, t, local));
      spec.solid = solid; out.push(spec);
    }
    return out;
  }

  function labelsOf(scene, local) {
    const out = [];
    const L = (id, text, pos, o = {}) => out.push({ id, text, at: pos, tone: 'sand', size: 'md', alpha: 1, ...o });
    labelsAt(scene, local, L);
    return out;
  }

  return makeFilm({ play, forms, labelsAt: labelsOf, bodiesAt, credit, index });
}
