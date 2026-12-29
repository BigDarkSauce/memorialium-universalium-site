/**
 * Film w18 (book gw): an oil lamp after Carcel (1800), cut open. As in the real one: a clockwork in the foot, driven by a wound spring; a crank that
 * works a small pump standing in the oil; a pipe that lifts the oil past what is burnt; a ring-shaped wick with a knob; a glass chimney. Ours: glass
 * where the real lamp had tinplate, the glass cup at the wick (its oil is the store), and the rod from the wick to the brake of the clockwork.
 *
 * THE OIL IN THE CUP IS z, THE WICK STANDS AT S, THE FLAME AT S z, each drawn to scale by the layouts in ./w18-sets.js.
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash } from './w01-kit.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, hash };
export const TINT = Object.freeze({ oil: '#e39a1f', tin: '#2f5a50', slate: '#34373b', wood: '#6b5135', bed: '#6f5a45', wick: '#f3ecd9', rod: '#e0563a', even: '#8fa3b0', gold: '#ffcf5a', cell: '#c9826a', give: '#6cc4e8', come: '#ffb347', brass: '#d8a95c' });
/** Heights in the big lamp, before its scale. */
export const LAMP = Object.freeze({ cup: 1.56, cupH: 0.42, lip: 2.16, wick: 0.3, cupR: 0.29, top: 3.12 });
const { cos, sin, PI } = Math;
const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: 1, pos, profile, g: 50, ...o });
/** A turned part with a smooth belly: the profile's points joined by a smooth curve. */
const belly = (p, n = 4) => range((p.length - 1) * n + 1).map((j) => { const s = j / n; const i = Math.min(p.length - 2, Math.floor(s)); const u = s - i; const q = (k) => p[Math.max(0, Math.min(p.length - 1, k))]; return [0, 1].map((d) => 0.5 * (2 * q(i)[d] + (q(i + 1)[d] - q(i - 1)[d]) * u + (2 * q(i - 1)[d] - 5 * q(i)[d] + 4 * q(i + 1)[d] - q(i + 2)[d]) * u * u + (3 * q(i)[d] - q(i - 1)[d] - 3 * q(i + 1)[d] + q(i + 2)[d]) * u ** 3)); });
/** The flame's own shape, its height exactly `h`: a pointed leaf, turned; grains of fire play over it. */
const leaf = (h, w) => range(13).map((i) => { const u = i / 12; return [w * sin(PI * u ** 0.62) * (1 - 0.35 * u), h * u]; });
export const core = (id, pos, h, w) => ({ id, kind: 'lathe', material: 'wax', channel: 3, tint: '#ffae2b', pos, profile: leaf(h, w), g: 40, alpha: 0.9, float: 'a flame over its wick' });
/** Grains of fire over the wick, `h` high. */
export const flame = (id, [x, y, z], h, w, seed = 0) => ({ id, kind: 'cloud', material: 'fire', body: false, g: 240, k: 0.3, points: (j) => { const u = (j * 0.618034 + seed) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1; const r = w * sin(PI * Math.min(1, 0.22 + 0.78 * u)) * Math.sqrt(q); return [x + r * cos(2 * PI * v), y + h * u, z + r * sin(2 * PI * v)]; } });

/** The big lamp. S: how far the wick is out (0..1); z: oil in the cup (0..1); f: height of the flame; turn: how far the crank has gone (turns);
 * rod: 0..1 how far our rod is fitted (0: none); lift: 0..1 how far the brake is lifted; streams: drops in the pipes. */
export function lamp(q, { x = 0, z = 0, k = 1, S = 0, oil = 1, f = 0, turn = 0, rod = 0, lift = 0, streams = true, seed = 0 } = {}) {
  const W = ([a, b, c = 0]) => [x + k * a, TOP + k * b, z + k * c]; const pr = (p) => p.map(([r, y]) => [r * k, y * k]); const t = (id, y, p, m, o) => lathe(`${q}-lamp-${id}`, W([0, y]), pr(p), m, o);
  const G = [[-0.17, 0.4, 0.19, 28], [0.115, 0.4, 0.095, 14], [0.26, 0.4, 0.05, 8]]; const a = -2 * PI * turn; const gear = (i, ang) => ({ id: `${q}-lamp-gear${i}`, kind: 'gear', material: 'brass', channel: 1, tint: ['#c08f43', '#e0b566', '#c08f43'][i], pos: W([G[i][0], G[i][1], 0.14]), radius: G[i][2] * k, teeth: G[i][3], thick: 0.05 * k, angle: ang, g: 50 });
  const pin = [G[1][0] + 0.055 * cos(a), G[1][1] + 0.055 * sin(a), 0.2]; const piston = 0.83 + (pin[1] - G[1][1]); const wire = (id, paths, thick, material, o = {}) => ({ id: `${q}-lamp-${id}`, kind: 'tubes', material, channel: 1, paths: paths.map((p) => p.map(W)), thick: thick * k, g: 30, ...o });
  const lift2 = 0.075 * lift; const spring = range(34).map((i) => { const u = i / 33; const r = 0.03 + 0.115 * u; const w = -a / 2 + u * 7.5 * PI; return [G[0][0] + r * cos(w), G[0][1] + r * sin(w), 0.185]; });
  const back = [[-0.29, 1.62], [-0.4, 1.6], [-0.42, 1.45], [-0.34, 1.3], [-0.26, 1.2]]; const along = (p, u) => { const s = clamp01(u) * (p.length - 1); const i = Math.min(p.length - 2, Math.floor(s)); return p[i].map((v, d) => lerp(v, p[i + 1][d], s - i)); };
  const up = [[0.115, 1.0], [0.04, 1.14], [0, 1.3], [0, 1.56]]; const nBack = Math.round(5 * oil);
  const pipe = (id, p) => [{ id: `${q}-lamp-${id}elbows`, kind: 'spheres', material: 'glass', channel: 2, points: p.slice(1, -1).map(([a0, b0]) => W([a0, b0, 0.05])), radius: 0.034 * k, g: 8, float: 'the bends of the pipe' }, ...range(p.length - 1).map((i) => ({ id: `${q}-lamp-${id}${i}`, kind: 'bar', material: 'glass', channel: 2, a: W([p[i][0], p[i][1], 0.05]), b: W([p[i + 1][0], p[i + 1][1], 0.05]), thick: 0.032 * k, g: 8 }))];
  const wickTop = LAMP.lip + 0.02 + LAMP.wick * S; const away = 1.1 * (1 - ease(rod));
  const out = [
    t('foot', 0, [[0, 0], [0.6, 0], [0.62, 0.04], [0.55, 0.09], [0.5, 0.14], [0, 0.14]], 'brass'),
    ...[[-0.44, -0.1], [0.44, -0.1], [-0.3, -0.36], [0.3, -0.36]].map(([px, pz], i) => ({ id: `${q}-lamp-post${i}`, kind: 'bar', material: 'brass', channel: 1, a: W([px, 0.13, pz]), b: W([px, 0.67, pz]), thick: 0.026 * k, g: 10 })),
    t('plate', 0.66, [[0, 0], [0.5, 0], [0.52, 0.03], [0.5, 0.06], [0, 0.06]], 'brass'),
    gear(0, -a / 2), gear(1, a), gear(2, -a * 1.75 + PI / 8),
    wire('spring', [spring], 0.0085, 'iron', { smooth: 'a wound spring is a spiral', g: 40, tint: '#c9d3da' }),
    { id: `${q}-lamp-key`, kind: 'ring', material: 'brass', channel: 2, pos: W([G[0][0], G[0][1], 0.33]), rot: [0, 0, 0], radius: 0.05 * k, thick: 0.013 * k, g: 10 }, { id: `${q}-lamp-keyrod`, kind: 'bar', material: 'brass', channel: 2, a: W([G[0][0], G[0][1], 0.16]), b: W([G[0][0], G[0][1], 0.33]), thick: 0.014 * k, g: 6 },
    { id: `${q}-lamp-crank`, kind: 'bar', material: 'iron', channel: 2, a: W(pin), b: W([G[1][0], piston, 0.08]), thick: 0.016 * k, g: 10 },
    t('vase', 0.72, belly([[0.3, 0], [0.45, 0.12], [0.5, 0.28], [0.43, 0.46], [0.2, 0.6], [0.09, 0.64]]), 'glass', { channel: 2, alpha: 0.6 }),
    t('stock', 0.725, [[0, 0], ...belly([[0.28, 0], [0.43, 0.12], [0.475, 0.27], [0.45, 0.36]]), [0, 0.36]], 'wax', { channel: 2, tint: TINT.oil, alpha: 0.55 }),
    lathe(`${q}-lamp-pump`, W([G[1][0], 0.74, 0.06]), pr([[0.075, 0], [0.075, 0.24], [0.03, 0.27], [0, 0.27]]), 'brass', { channel: 2, g: 24 }),
    ...pipe('riser', up), ...pipe('return', back),
    t('cupfoot', 1.5, [[0, 0], [0.12, 0], [0.31, 0.03], [0.31, 0.06], [0, 0.06]], 'brass'),
    t('oil', LAMP.cup, [[0, 0], [LAMP.cupR - 0.012, 0], [LAMP.cupR - 0.012, Math.max(0.004, LAMP.cupH * oil)], [0, Math.max(0.004, LAMP.cupH * oil)]], 'wax', { channel: 3, tint: TINT.oil }),
    t('cup', LAMP.cup, [[LAMP.cupR, 0], [LAMP.cupR, 0.46], [LAMP.cupR - 0.012, 0.46]], 'glass', { channel: 3, alpha: 0.5 }),
    { id: `${q}-lamp-full`, kind: 'ring', material: 'brass', channel: 1, pos: W([0, LAMP.cup + LAMP.cupH]), rot: [PI / 2, 0, 0], radius: (LAMP.cupR + 0.008) * k, thick: 0.009 * k, g: 14 },
    t('tube', LAMP.cup, [[0.1, 0], [0.1, LAMP.lip - LAMP.cup], [0.075, LAMP.lip - LAMP.cup]], 'brass'),
    t('gallery', 2.03, [[0.1, 0], [0.31, 0.01], [0.33, 0.05], [0.28, 0.08], [0.1, 0.07]], 'brass'),
    t('wick', LAMP.lip - 0.02, [[0.085, 0], [0.085, wickTop - LAMP.lip + 0.02], [0.05, wickTop - LAMP.lip + 0.02]], 'wax', { channel: 3, tint: TINT.wick }),
    { id: `${q}-lamp-knobrod`, kind: 'bar', material: 'brass', channel: 1, a: W([0.29, 2.07]), b: W([0.47, 2.07]), thick: 0.014 * k, g: 6 }, lathe(`${q}-lamp-knob`, W([0.47, 2.07]), pr([[0, 0], [0.055, 0], [0.06, 0.02], [0.055, 0.045], [0, 0.045]]), 'brass', { rot: [0, 0, -PI / 2], g: 12 }),
    t('chimney', 2.1, [[0.25, 0], [0.25, 0.22], [0.2, 0.34], [0.165, 0.5], [0.16, 1.02], [0.152, 1.02]], 'glass', { channel: 3, alpha: 0.4 }),
  ];
  if (f > 0.01) out.push(core(`${q}-lamp-flamebody`, W([0, wickTop - 0.01]), f * k, Math.min(0.085, 0.05 + 0.1 * f) * k), flame(`${q}-lamp-flame`, W([0, wickTop - 0.01]), 0.25 * f * k, 0.075 * k, seed));
  if (streams) { out.push({ id: `${q}-lamp-updrops`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.oil, points: range(4).map((j) => { const [p, y] = along(up, (((j / 4 + turn * 0.5) % 1) + 1) % 1); return W([p, y, 0.05]); }), radius: 0.024 * k, g: 12, float: 'oil in the pipe' });
    if (nBack) out.push({ id: `${q}-lamp-backdrops`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.oil, points: range(nBack).map((j) => { const [p, y] = along(back, (((j / nBack + turn * 0.5) % 1) + 1) % 1); return W([p, y, 0.05]); }), radius: 0.022 * k, g: 12, float: 'oil in the pipe' }); }
  if (rod > 0) { const R = (id, paths, thick = 0.02) => wire(id, paths.map((p) => p.map(([a0, b0, c0]) => [a0 + away, b0, c0])), thick, 'iron', { straight: true, channel: 2, tint: TINT.rod, float: 'our rod, let into the lamp' });
    out.push(R('rod-long', [[[0.05, 1.38 + lift2, 0.1], [0.6, 1.38 + lift2, 0.1], [0.6, 0.53 + lift2, 0.14]]]), R('rod-lever', [[[0.72, 0.5, 0.14], [0.6, 0.53 + lift2, 0.14], [0.27, 0.49 + 1.85 * lift2, 0.14]]], 0.022), { id: `${q}-lamp-rod-pad`, kind: 'spheres', material: 'earth', channel: 2, tint: '#7c2c1c', points: [W([0.27 + away, 0.475 + 1.85 * lift2, 0.14])], radius: 0.03 * k, g: 8, float: 'the brake pad on its lever' }); }
  return out;
}

/** A small lamp of the same make, its foot and reservoir of painted tinplate. Height 1.5 k. */
export const SMALL = Object.freeze({ cup: 0.62, cupH: 0.26, lip: 0.96, wick: 0.16 });
export function small(q, { x = 0, z = 0, k = 1, S = 0, oil = 1, f = 0, rod = false, lift = 0, seed = 0 } = {}) {
  const W = ([a, b, c = 0]) => [x + k * a, TOP + k * b, z + k * c]; const t = (id, y, p, m, o) => lathe(`${q}-${id}`, W([0, y]), p.map(([r, h]) => [r * k, h * k]), m, { g: 26, ...o }); const wickTop = SMALL.lip + 0.01 + SMALL.wick * S; const h = Math.max(0.004, SMALL.cupH * oil);
  const out = [t('body', 0, [[0, 0], [0.27, 0], [0.27, 0.04], [0.2, 0.07], [0.2, 0.2], [0.24, 0.22], [0.25, 0.34], [0.2, 0.46], [0.08, 0.54], [0.07, 0.58], [0.2, 0.6], [0.2, 0.62], [0, 0.62]], 'iron', { tint: TINT.tin, g: 60 }),
    t('oil', SMALL.cup, [[0, 0], [0.178, 0], [0.178, h], [0, h]], 'wax', { channel: 3, tint: TINT.oil }), t('cup', SMALL.cup, [[0.19, 0], [0.19, 0.3], [0.18, 0.3]], 'glass', { channel: 3, alpha: 0.5 }),
    t('burner', 0.9, [[0.06, 0], [0.2, 0.01], [0.2, 0.04], [0.07, 0.06]], 'brass'), t('wick', 0.93, [[0.05, 0], [0.05, wickTop - 0.93], [0.02, wickTop - 0.93]], 'wax', { channel: 3, tint: TINT.wick }),
    t('chimney', 0.95, [[0.16, 0], [0.16, 0.14], [0.115, 0.26], [0.105, 0.62], [0.1, 0.62]], 'glass', { channel: 3, alpha: 0.35 })];
  if (rod) out.push({ id: `${q}-rod`, kind: 'tubes', straight: true, material: 'iron', channel: 3, tint: TINT.rod, paths: [[W([0.19, 0.57 + 0.04 * lift]), W([0.32, 0.57 + 0.04 * lift]), W([0.32, 0.13 + 0.04 * lift]), W([0.2, 0.13 + 0.04 * lift])]], thick: 0.018 * k, g: 14, float: 'our rod on the lamp' });
  if (f > 0.005) out.push(core(`${q}-flamebody`, W([0, wickTop]), f * k, Math.min(0.058, 0.03 + 0.1 * f) * k), { ...flame(`${q}-flame`, W([0, wickTop]), 0.25 * f * k, 0.04 * k, seed), g: 90 });
  return out;
}

/** A cone of the eye standing on its foot: foot, fibre, nucleus, inner part, and the tapered outer part that catches light; a glass electrode in its side. */
export function cone(q, x, z = 0, k = 1) {
  const W = ([a, b, c = 0]) => [x + k * a, TOP + k * b, z + k * c]; const pr = (p) => p.map(([r, y]) => [r * k, y * k]);
  return [lathe(`${q}-cone-body`, W([0, 0]), pr([[0, 0], [0.24, 0], ...belly([[0.26, 0.06], [0.18, 0.14], [0.07, 0.2], [0.055, 0.5], [0.09, 0.62], [0.2, 0.76], [0.21, 0.88], [0.13, 1.02], [0.17, 1.14], [0.235, 1.34], [0.22, 1.58], [0.15, 1.72]], 3), [0, 1.74]]), 'wax', { tint: TINT.cell, g: 120 }),
    lathe(`${q}-cone-outer`, W([0, 1.76]), pr([[0, 0], [0.135, 0], [0.12, 0.2], [0.095, 0.46], [0.065, 0.66], [0.03, 0.72], [0, 0.73]]), 'wax', { channel: 2, tint: '#f0c9a6', g: 70 }),
    { id: `${q}-cone-discs`, kind: 'tubes', smooth: 'the edges of its stacked discs', material: 'root', channel: 2, tint: '#a65f4c', paths: range(9).map((i) => { const y = 1.82 + 0.065 * i; const r = (0.137 - 0.0052 * i * (1 + i / 12)) ; return range(17).map((j) => W([r * cos((j / 16) * 2 * PI), y, r * sin((j / 16) * 2 * PI)])); }), thick: 0.006 * k, g: 40 },
    lathe(`${q}-cone-probe`, W([-0.95, 1.62]), pr([[0.07, 0], [0.065, 0.3], [0.03, 0.62], [0.006, 0.82], [0.004, 0.82]]), 'glass', { rot: [0, 0, -PI / 2 - 0.28], channel: 2, g: 30, float: 'a glass electrode, held from the side' })];
}

export const slate = (id, w, h, y, z = 0, x = 0, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: TINT.slate, pos: [x, y, z], size: [w, h, 0.12], g: 130, ...o });
/** A slate standing on a wooden ledge. */
export const board = (q, h = 2.6, w = 5.2, x = 0, z = -0.1) => [slate(`${q}-slate`, w, h, TOP + h / 2 + 0.04, z, x), { id: `${q}-ledge`, kind: 'slab', material: 'wood', channel: 1, tint: TINT.wood, pos: [x, TOP + 0.05, z + 0.16], size: [w + 0.1, 0.1, 0.3], g: 40 }];
export const ground = (q, d = 3) => ({ id: `${q}-bed`, kind: 'slab', material: 'wood', channel: 1, tint: TINT.bed, pos: [0, TOP - 0.03, 0], size: [13, 0.06, d], g: 170, k: 0.3 });
/** A smooth curve of fn over [a, b], drawn on a slate through `to`. */
export const curve = (id, fn, a, b, to, tint, thick = 0.02, n = 26) => ({ id, kind: 'tubes', smooth: 'a curve of a smooth law', material: 'chalk', channel: 3, tint, paths: [range(n + 1).map((i) => { const t = lerp(a, b, i / n); return to(t, fn(t)); })], thick, g: 90, float: 'a line on the slate' });
