/**
 * Film c16 (book cmrb) and its dives: the pieces they draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Every moving thing is a closed form of time and of computed values:
 *   plot      a dark stone board with chalk axes; plotMap(x, y) puts a model value on it; curves are chalk tubes
 *   tracks    sand tracks with timber sledges (wax tinted) pulled home by threads, x_i(t) = d_i (1 - left(t))
 *   vanes     an iron vane on a post whose arm length is a cell's rate (the population vote)
 *   bead row  glass beads at log-frequency positions on a glass tray
 * Slates, floor, text and the scene set come from station c09's kit (./c09-kit.js); curves from c04 (./c04-parts.js).
 */
import { floor, slate, strike, FLOOR_Y, set, lab, win, every, clamp, clamp01, mix, hash, txt, ease, textWidth, circle } from './c09-kit.js';
import { curve } from './c04-parts.js';
import { at as camAt } from '../../../episodes/ep01-parts.js';
import { easel, plinth } from './c09-kit.js';
import { ownSet, rod, FT, phonedAt } from './c12-kit.js';
import { slateOn } from './c14-kit.js';

export { floor, slate, strike, FLOOR_Y, set, lab, win, every, clamp, clamp01, mix, hash, txt, ease, textWidth, circle, curve, camAt };
export { easel, plinth, ownSet, rod, FT, phonedAt, slateOn };
export const FY = FLOOR_Y + 0.04;
export const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const TIMBER = '#8a5a3a';
/** A scene's step index: which of the given start times l has passed (0 before the second). */
export const stepOf = (l, starts) => { let k = 0; while (k + 1 < starts.length && l >= starts[k + 1]) k += 1; return k; };

/**
 * A plot board: a dark stone slab of width w, height h centred at c, with chalk axes; returns its map from model
 * coordinates (x in xr, y in yr) to a point 0.1 in front of the face, and its pieces.
 */
export function plot(id, c, w, h, xr, yr, { from, to, alpha, ticksX = [], ticksY = [], tint = '#232229' } = {}) {
  const z = c[2] + 0.1; const x0 = c[0] - w / 2 + 0.35; const x1 = c[0] + w / 2 - 0.2; const y0 = c[1] - h / 2 + 0.3; const y1 = c[1] + h / 2 - 0.2;
  const map = (x, y) => [x0 + ((x - xr[0]) / (xr[1] - xr[0])) * (x1 - x0), y0 + ((clamp(y, yr[0], yr[1]) - yr[0]) / (yr[1] - yr[0])) * (y1 - y0), z];
  const ticks = [...ticksX.map((x) => [map(x, yr[0]), [map(x, yr[0])[0], y0 - 0.08, z]]), ...ticksY.map((y) => [map(xr[0], y), [x0 - 0.08, map(xr[0], y)[1], z]])];
  return {
    map,
    pieces: [
      { id: `${id}-bd`, kind: 'slab', material: 'stone', channel: 1, tint, pos: [c[0], c[1], c[2] - 0.02], size: [w, h, 0.08], g: 160, k: 0.4, ...sh(from, to, alpha) },
      { id: `${id}-ay`, kind: 'bar', material: 'chalk', channel: 2, a: [x0, y1, z], b: [x0, y0, z], thick: 0.014, g: 40, ...sh(from, to, alpha) },
      { id: `${id}-ax`, kind: 'bar', material: 'chalk', channel: 2, a: [x0, y0, z], b: [x1, y0, z], thick: 0.014, g: 40, ...sh(from, to, alpha) },
      ...(ticks.length ? [{ id: `${id}-tk`, kind: 'tubes', material: 'chalk', channel: 2, paths: ticks, thick: 0.012, straight: true, g: 30, ...sh(from, to, alpha) }] : []),
    ],
  };
}

/** A chalk polyline through model points on a plot map. */
export const polyline = (id, map, pts, o = {}) => ({ id, kind: 'tubes', material: o.material ?? 'chalk', channel: o.channel ?? 3, paths: [pts.map(([x, y]) => map(x, y))], thick: o.thick ?? 0.022, g: o.g ?? 90, ...(o.tint ? { tint: o.tint } : {}), ...sh(o.from, o.to, o.alpha) });

/** Samples of a run's speed (motor.js ViteRun) as [t, v] pairs up to tMax, every `step` samples. */
export function speedPts(run, tMax, step = 2) {
  const out = []; for (let j = 0; j < run.t.length && run.t[j] <= tMax + 1e-9; j += step) out.push([run.t[j], run.speed[j]]); return out;
}

/** A sand track along x from (x0, z) of length L (grains), a timber sledge at distance s along it, and its pulling thread. */
export function track(id, x0, z, L, s, { pullTo, from, to, g = 220 } = {}) {
  const y = FY + 0.02; const sx = x0 + s;
  return [
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g, k: 0.9, ...sh(from, to), points: (j) => [x0 - 0.15 + hash(j, 71) * (L + 0.3), y + hash(j, 73) * 0.05, z + (hash(j, 79) - 0.5) * 0.36] },
    { id: `${id}-sl`, kind: 'slab', material: 'wax', channel: 2, tint: TIMBER, pos: [sx, y + 0.12, z], size: [0.34, 0.2, 0.3], g: 40, ...sh(from, to) },
    { id: `${id}-ln`, kind: 'tubes', material: 'thread', channel: 2, paths: [[[sx + 0.17, y + 0.14, z], [pullTo ?? x0 + L + 0.4, y + 0.3, z]]], thick: 0.012, straight: true, g: 30, ...sh(from, to) },
  ];
}

/** An iron vane on a post at base: its arm points along deg (in the x-y plane of the board) with length len. */
export function rateVane(id, base, deg, len, { from, to, alpha, mat = 'iron' } = {}) {
  const a = (deg * Math.PI) / 180; const tip = [base[0] + Math.cos(a) * Math.max(0.03, len), base[1] + Math.sin(a) * Math.max(0.03, len), base[2]];
  return { id, kind: 'bar', material: mat, channel: 2, a: base, b: tip, thick: 0.035, g: 26, ...sh(from, to, alpha) };
}

/** An arrow (shaft and two head strokes) from a to b as one tubes body. */
export function arrow(id, a, b, { mat = 'gold', thick = 0.03, head = 0.16, channel = 3, from, to, alpha } = {}) {
  const d = b.map((v, i) => v - a[i]); const L = Math.hypot(d[0], d[1]) || 1; const u = [d[0] / L, d[1] / L];
  const hd = (s) => [b[0] - head * (u[0] * Math.cos(s) - u[1] * Math.sin(s)), b[1] - head * (u[0] * Math.sin(s) + u[1] * Math.cos(s)), b[2]];
  return { id, kind: 'tubes', material: mat === 'gold' ? 'brass' : mat, ...(mat === 'gold' ? { tint: '#ffcf4a' } : {}), channel, paths: [[a, b], [hd(0.5), b, hd(-0.5)]], thick, straight: true, g: 40, ...sh(from, to, alpha) };
}

/** Log-frequency axis: f (Hz) to x, with f0 at x0 and k units per octave. */
export const logX = (f, f0, x0, k) => x0 + k * Math.log2(f / f0);

/** Each scene's camera starts where the last one ended and flies to its own first view by 3.5 s (no jumps between scenes). */
export const chainCams = (scenes) => scenes.map((s, i) => {
  if (i === 0) return s; const last = scenes[i - 1].camera.at(-1); const [first, ...rest] = s.camera;
  return { ...s, camera: [{ ...last, at: 0 }, { ...first, at: Math.max(first.at, 3.5) }, ...rest] };
});

/** The plot board standing on a wooden easel (c09) whose ledge carries its lower edge: same map, same pieces, plus the easel. */
export function plotOn(id, c, w, h, xr, yr, o = {}) {
  const p = plot(id, c, w, h, xr, yr, o);
  return { map: p.map, pieces: [...p.pieces, ...easel(`${id}-ez`, { x: [c[0] - w / 2, c[0] + w / 2], y: [c[1] - h / 2, c[1] + h / 2], z: c[2] - 0.02, d: 0.08, floorY: FT, ...sh(o.from, o.to) })] };
}
/**
 * A hanger for a bell (or anything hung by its top): an iron post from the floor beside it (side: x offset of the post) and an
 * arm over its top, so the hung thing's crown rests under the arm.
 */
export function hanger(id, top, { side = -0.7, z = top[2], from, to } = {}) {
  const y = top[1] + 0.035; const px = top[0] + side; const s = sh(from, to);
  return [
    ...rod(`${id}-post`, [px, y - 0.03, z], { from, to }),
    { id: `${id}-arm`, kind: 'bar', material: 'iron', channel: 1, a: [px, y, z], b: [top[0] + 0.06 * Math.sign(-side || 1), y, z], thick: 0.03, g: 16, ...s },
  ];
}
