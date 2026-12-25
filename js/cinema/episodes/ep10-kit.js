/**
 * The workshop of episode 10's later deep dives (ep10-d3.js and after): a small declarative kit so each dive can lay out
 * its own sets of grains and bodies without touching the episode's forms. Pure given a glyph sampler (frames stay pure
 * functions of time); sets are built on demand and cached by key.
 *
 *   makeKit({ glyph, n }) -> { sets(builders) -> { get(key) }, letter(ch, k, h) }
 *     builders: { [key]: (pen) => void } or a function (key, pen) for parametric keys; the pen lays grains in order:
 *       pen.seg(count, a, b, mat, o) · pen.path(count, pts, mat, o) · pen.disc(count, c, r, mat, o) · pen.ball(count, c, r, mat, o)
 *       pen.box(count, c, size, mat, o) · pen.rect(count, c, [w, h], mat, o) · pen.cloud(count, c, size, mat, o)
 *       pen.text(str, c, height, mat, o) · pen.points(pts, mat, o) · pen.skip(count) · pen.at()
 *     o: { tone ([r,g,b] or a material name), k (brightness), body (channel 1..3), thick (jitter), plane ('xy' | 'xz' | 'yz'),
 *          per (grains a letter), rot (radians about the view axis, for text), advance }
 *   Grains not laid stay in the night behind (dim starlight), so every form is a whole cloud of n grains.
 *   fade(local, a, b, c?, d?) · shotSolid(scene, local, after?) · textBody(...) · TONE
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, MATERIALS } from '../../core/cinema/materials.js';
import { span } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { grain } from './ep01-forms.js';

export const TONE = Object.freeze(Object.fromEntries(Object.keys(MATERIALS).map((m) => [m, hex(MATERIALS[m].color)])));
export const g01 = grain;
/** In 0..1: up over [a, b], down over [c, d]. */
export const fade = (local, a, b, c = Infinity, d = Infinity) => span(local, a, b) * (1 - span(local, c, d));
export const shotOf = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? scene.shots[0];
/** Solid once the current shot has settled, gone before the next shot moves its grains or the scene ends. */
export function shotSolid(scene, local, after = 0) {
  const cur = scene.shots.filter((s) => s.at <= local).at(-1); if (!cur) return 0;
  const next = scene.shots.find((s) => s.at > cur.at);
  return solidity(local, cur.at + cur.dur + after, Math.min(next ? next.at + 0.05 : Infinity, scene.dur + 0.05));
}
/** Height of grain letters that sit under a mono text body of a given height (the mesh's cap height). */
export const CAP = 0.7; export const ADV = 0.6;
/** A text body (crisp letters of a material); pos is its centre, height its em. */
export const textBody = (id, text, pos, height, material, channel, solid, o = {}) => ({ id, kind: 'text', text, pos, height, font: o.font ?? 'mono', material, channel, solid, ...(o.rot ? { rot: o.rot } : {}), ...(o.align ? { align: o.align } : {}) });

const rgb = (tone, mat) => (Array.isArray(tone) ? tone : TONE[tone ?? mat] ?? TONE.sand);
const turn = (p, c, a) => { const x = p[0] - c[0]; const y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]; };

export function makeKit({ glyph, n = 12000 }) {
  const glyphCache = new Map();
  /** k grains on one letter, centred on the origin, cap height h. */
  const letter = (ch, k, h, seed = 1) => {
    const key = `${ch}|${k}|${h}|${seed}`;
    if (!glyphCache.has(key)) {
      const p = glyph(ch, k, { height: h, seed });
      let lo = [Infinity, Infinity]; let hi = [-Infinity, -Infinity];
      for (let j = 0; j < k; j += 1) for (let d = 0; d < 2; d += 1) { lo[d] = Math.min(lo[d], p[j * 3 + d]); hi[d] = Math.max(hi[d], p[j * 3 + d]); }
      if (!Number.isFinite(lo[0])) { lo = [0, 0]; hi = [0, 0]; }
      const cx = (lo[0] + hi[0]) / 2; const cy = (lo[1] + hi[1]) / 2;
      for (let j = 0; j < k; j += 1) { p[j * 3] -= cx; p[j * 3 + 1] -= cy; }
      glyphCache.set(key, p);
    }
    return glyphCache.get(key);
  };
  const night = blankForm(n);
  const put0 = (f, i, p, tone, k, mat) => {
    f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
    const b = k * (0.8 + 0.4 * grain(i, 5));
    f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
    stamp(f, i, 1, mat); f.body[i] = 0;
  };
  for (let i = 0; i < n; i += 1) {
    const bright = grain(i, 91) < 0.05;
    put0(night, i, [(grain(i, 92) - 0.5) * 40, -6 + grain(i, 93) * 18, -9 - grain(i, 94) * 9], TONE.starlight, bright ? 0.3 : 0.06, 'starlight');
  }
  const fresh = () => ({ pos: night.pos.slice(), col: night.col.slice(), mat: night.mat.slice(), glint: night.glint.slice(), shape: night.shape.slice(), body: night.body.slice() });

  function pen(f) {
    let i = 0;
    const room = (count) => Math.max(0, Math.min(count, n - i));
    const lay = (count, mat, o, where) => {
      const c = room(Math.round(count)); const tone = rgb(o.tone, mat); const k = o.k ?? 1;
      for (let j = 0; j < c; j += 1) { const p = where(j, c, i + j); put0(f, i + j, p, tone, k, mat); if (o.body) f.body[i + j] = o.body; }
      i += c; return P;
    };
    const jit = (q, s, th) => (grain(q, s) - 0.5) * th;
    const P = {
      at: () => i,
      skip(count) { i += room(count); return P; },
      seg: (count, a, b, mat, o = {}) => lay(count, mat, o, (j, c, q) => { const u = (j + grain(q, 41)) / c; const th = o.thick ?? 0.03; return [a[0] + (b[0] - a[0]) * u + jit(q, 42, th), a[1] + (b[1] - a[1]) * u + jit(q, 43, th), a[2] + (b[2] - a[2]) * u + jit(q, 44, th)]; }),
      path(count, pts, mat, o = {}) {
        const L = [0]; for (let k = 1; k < pts.length; k += 1) L.push(L[k - 1] + Math.hypot(...pts[k].map((v, d) => v - pts[k - 1][d])));
        const tot = L.at(-1) || 1; const th = o.thick ?? 0.03;
        return lay(count, mat, o, (j, c, q) => {
          const s = ((j + grain(q, 41)) / c) * tot; let k = 1; while (k < L.length - 1 && L[k] < s) k += 1;
          const u = (s - L[k - 1]) / ((L[k] - L[k - 1]) || 1); const a = pts[k - 1]; const b = pts[k];
          return [a[0] + (b[0] - a[0]) * u + jit(q, 42, th), a[1] + (b[1] - a[1]) * u + jit(q, 43, th), a[2] + (b[2] - a[2]) * u + jit(q, 44, th)];
        });
      },
      disc: (count, c, r, mat, o = {}) => lay(count, mat, o, (j, cn, q) => {
        const rim = o.rim && j % 4 === 0; const rr = rim ? r * (0.96 + 0.04 * grain(q, 51)) : r * Math.sqrt(grain(q, 51)); const a = grain(q, 52) * Math.PI * 2; const z = jit(q, 53, o.thick ?? 0.05);
        const u = rr * Math.cos(a); const v = rr * Math.sin(a);
        return o.plane === 'xz' ? [c[0] + u, c[1] + z, c[2] + v] : o.plane === 'yz' ? [c[0] + z, c[1] + u, c[2] + v] : [c[0] + u, c[1] + v, c[2] + z];
      }),
      ball: (count, c, r, mat, o = {}) => lay(count, mat, o, (j, cn, q) => {
        const z = grain(q, 11) * 2 - 1; const a = grain(q, 12) * Math.PI * 2; const s = Math.sqrt(1 - z * z); const u = o.solidBall ? r * Math.cbrt(grain(q, 13)) : r * (0.92 + 0.08 * grain(q, 13));
        return [c[0] + u * s * Math.cos(a), c[1] + u * z, c[2] + u * s * Math.sin(a)];
      }),
      box: (count, c, [w, h, d], mat, o = {}) => lay(count, mat, o, (j, cn, q) => {
        const u = [grain(q, 61) - 0.5, grain(q, 62) - 0.5, grain(q, 63) - 0.5]; const ax = j % 3; u[ax] = u[ax] < 0 ? -0.5 : 0.5;
        return [c[0] + u[0] * w, c[1] + u[1] * h, c[2] + u[2] * d];
      }),
      rect: (count, c, [w, h], mat, o = {}) => lay(count, mat, o, (j, cn, q) => {
        const u = (grain(q, 61) - 0.5) * w; const v = (grain(q, 62) - 0.5) * h; const z = jit(q, 63, o.thick ?? 0.04);
        return o.plane === 'xz' ? [c[0] + u, c[1] + z, c[2] + v] : o.plane === 'yz' ? [c[0] + z, c[1] + v, c[2] + u] : [c[0] + u, c[1] + v, c[2] + z];
      }),
      cloud: (count, c, [w, h, d], mat, o = {}) => lay(count, mat, o, (j, cn, q) => [c[0] + (grain(q, 71) - 0.5) * w, c[1] + (grain(q, 72) - 0.5) * h, c[2] + (grain(q, 73) - 0.5) * d]),
      points(pts, mat, o = {}) { const per = o.per ?? 1; const th = o.thick ?? 0; return lay(pts.length * per, mat, o, (j, cn, q) => { const p = pts[Math.floor(j / per)]; return [p[0] + jit(q, 81, th), p[1] + jit(q, 82, th), p[2] + jit(q, 83, th)]; }); },
      /** A string of grain letters under a mono text body of em `height` centred at c (a body over them reads crisp). */
      text(str, c, height, mat, o = {}) {
        const chars = [...str]; const per = o.per ?? 110; const step = height * (o.advance ?? ADV); const h = height * CAP;
        chars.forEach((ch, idx) => {
          if (ch === ' ') return;
          const pts = letter(ch, per, h, (o.seed ?? 1) + idx); const x = (idx - (chars.length - 1) / 2) * step;
          lay(per, mat, o, (j) => { const p = [c[0] + x + pts[j * 3], c[1] + pts[j * 3 + 1], c[2] + pts[j * 3 + 2]]; return o.rot ? turn(p, c, o.rot) : p; });
        });
        return P;
      },
    };
    return P;
  }

  /** Sets of grains by key: builders[key](pen) for fixed keys, or builders(key, pen) for parametric keys. */
  function sets(builders) {
    const cache = new Map();
    return {
      get(key) {
        if (!cache.has(key)) {
          const f = fresh(); const P = pen(f);
          if (typeof builders === 'function') builders(key, P); else (builders[key] ?? builders[key.split(':')[0]])(P, key);
          cache.set(key, Object.freeze(f));
        }
        return cache.get(key);
      },
    };
  }
  return { sets, letter, n };
}
