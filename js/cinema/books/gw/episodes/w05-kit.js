/**
 * Film w05 (book gw): the things it draws, on the shared kits (read only: floor, text, bars from cmrbf's rf24-kit through w01-kit).
 * - a field of snow: two banks of packed snow with a ditch between them, open to the dark floor; loose snow lies on them as grains;
 * - footprints: pairs of short hollows pressed into the bank, one pair for a trial; they stay, as pressed snow does (see the credit);
 * - five walkers turned in wood, each with a colour of its own, and one of glass for the mean;
 * - a sheet of glass in a wooden frame behind the field: it bears only the prints of the mean.
 * The plan of the field is a chart: to the right the trials, across the ditch the word is known. The leap is as wide for every
 * walker, and their files lie evenly about the middle one, so the mean of the five places is the place of the class's mean.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar } from './w01-kit.js';
import { READS, SLOPE } from './w05-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, slab, bar };
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

export const TINTS = Object.freeze(['#c8402c', '#e09a1a', '#3c9a58', '#2f74c4', '#8a4fc0']);
const PRINT = Object.freeze(['#8e2a1c', '#9a6408', '#1f6a3a', '#1c4c8c', '#5c2f8c']);
const SNOW_TINT = '#dfe8f2';
/** The field's measures: a trial's step, the leap, the file spacing, half the ditch, the outer edge, the snow's top. */
export const FIELD = Object.freeze({ step: 0.52, leap: 2.8, file: 0.13, slant: 0.1, ditch: 1.02, edge: 1.86, half: 3.1, top: TOP + 0.5 });
export const xOf = (t) => (t - 5) * FIELD.step;
/** Where walker i stands (feet) at trial t with the share `known` of the way across: 0 the near bank, 1 the far one. */
export const placeOf = (i, t, known) => [xOf(t) + (2 - i) * FIELD.slant, FIELD.top, FIELD.leap * (0.5 - known) + (i - 2) * FIELD.file];
/** Pane: the height at which a mean m is printed. */
export const PANE = Object.freeze({ z: -2.2, y0: FIELD.top + 0.42, h: 1.2, front: -2.11 });
export const yOf = (m) => PANE.y0 + PANE.h * m;

const lathe = (id, pos, profile, material, o = {}) => ({ id, kind: 'lathe', material, channel: o.channel ?? 1, ...(o.tint ? { tint: o.tint } : {}), pos, profile, g: o.g ?? 60, ...(o.float ? { float: o.float } : {}), ...sh(o) });

/** The two banks and the dark ditch between them. */
export function field(id, o = {}) {
  const m = sh(o); const d = FIELD.edge - FIELD.ditch; const z = (FIELD.edge + FIELD.ditch) / 2;
  const bank = (n, s) => slab(`${id}-bank${n}`, 'chalk', [0, TOP + 0.25, s * z], [2 * FIELD.half - 0.1, 0.4, d - 0.1], { tint: SNOW_TINT, g: 60, ...m });
  const loose = (n, s) => ({ id: `${id}-loose${n}`, kind: 'cloud', material: 'snow', body: false, g: 420, k: 0.7, points: (j) => [(2 * hash(j, 51 + n) - 1) * FIELD.half, FIELD.top + 0.02 + 0.05 * hash(j, 53 + n) ** 3, s * lerp(FIELD.ditch, FIELD.edge, hash(j, 55 + n))], ...m });
  return [floor(`${id}-floor`, { size: [13, 0.06, 6.4], ...m }), bank(0, 1), bank(1, -1), loose(0, 1), loose(1, -1),
    slab(`${id}-bed`, 'stone', [0, TOP + 0.04, 0], [2 * FIELD.half - 0.2, 0.01, 2 * FIELD.ditch - 0.16], { tint: '#0b1018', g: 40, ...m })];
}
/** The numbers of the trials on the floor before the near bank. */
export const ticks = (id, names = READS.map(String), o = {}) => names.map((n, k) => txt(`${id}-tick${k}`, n, [xOf(READS[k]), TOP + 0.13, FIELD.edge + 0.5], { h: 0.25, ...o }));

/** One walker turned in wood (or glass), its feet at `foot`. */
export function walker(id, foot, tint, o = {}) {
  const h = 0.46; const r = 0.075;
  return lathe(id, foot, [[0, 0], [r, 0], [r * 0.95, 0.03], [r * 0.6, h * 0.42], [r * 0.95, h * 0.62], [r * 0.7, h * 0.7], [r * 0.34, h * 0.73], [r * 0.66, h * 0.8], [r * 0.7, h * 0.9], [r * 0.42, h * 0.98], [0, h]], o.material ?? 'wood', { tint, g: 60, ...o });
}
/** Is the word known at trial t? A walker jumps once; a climber on the plank gains a tenth a trial. */
export const levelOf = (jump, t) => (jump === 'climb' ? clamp01(t / 10) : t >= jump ? 1 : 0);
export const PLANK_TOP = FIELD.top + 0.073;
const lift = (jump) => (jump === 'climb' ? PLANK_TOP - FIELD.top : 0);
/** Where a walker is at trial time tau: standing for a third of the trial, then stepping on, over the ditch when the jump is due. */
export function walkerAt(i, jump, tau) {
  const t = Math.min(10, Math.floor(tau + 1e-9)); const u = ease((tau - t - 0.35) / 0.65); const a = placeOf(i, t, levelOf(jump, t)); if (t >= 10 || u <= 0) return [a[0], a[1] + lift(jump), a[2]];
  const b = placeOf(i, t + 1, levelOf(jump, t + 1)); const far = Math.abs(b[2] - a[2]) > 1;
  return [lerp(a[0], b[0], u), a[1] + lift(jump) + (far ? 0.7 : 0.05) * 4 * u * (1 - u), lerp(a[2], b[2], u)];
}
/** The places a walker has printed by trial time tau: [x, y, z], one for a trial. */
export const printsOf = (i, jump, tau, shift = 0) => range(Math.min(10, Math.floor(tau + 1e-9)) + 1).map((t) => { const p = placeOf(i, t, levelOf(jump, t)); return [p[0] + shift, p[1] + lift(jump), p[2]]; }).filter((p) => Math.abs(p[0]) < FIELD.half - 0.1);
/** A track: a pair of short hollows at each place, drawn as one body in the walker's dark colour. */
export function track(id, i, places, o = {}) {
  if (!places.length) return [];
  return [{ id, kind: 'tubes', material: o.material ?? 'wood', channel: 2, tint: o.tint ?? PRINT[i], straight: true, thick: 0.027, g: o.g ?? 60, ...(o.float ? { float: o.float } : {}),
    paths: places.flatMap(([x, y, z]) => [[-0.02, -0.036], [0.03, 0.036]].map(([dx, dz]) => [[x + dx - 0.055, y - 0.008, z + dz], [x + dx + 0.055, y - 0.008, z + dz]])), ...sh(o) }];
}
/** The crowd: tracks up to tau and the walkers, at their places at tau, or each where it landed. */
export function crowd(id, jumps, tau, o = {}) {
  const xs = o.shift ?? [0, 0, 0, 0, 0]; const now = o.landed ? jumps.map((j, i) => (j === 'climb' ? walkerAt(i, j, 10) : placeOf(i, j, 1))) : jumps.map((j, i) => walkerAt(i, j, tau));
  return jumps.flatMap((j, i) => [...track(`${id}-w${i}-prints`, i, printsOf(i, j, tau, xs[i]), o), ...(o.empty ? [] : [walker(`${id}-w${i}-body`, [now[i][0] + xs[i], now[i][1], now[i][2]], TINTS[i], { ...sh(o), ...([FIELD.top, PLANK_TOP].every((y) => Math.abs(now[i][1] - y) > 1e-6) ? { float: 'in the middle of a step or a leap' } : {}) })])]);
}
/** The mean of five places: across and along the field, at the height of the snow. */
export const meanPlace = (places) => [0, 1, 2].map((d) => (d === 1 ? FIELD.top : places.reduce((s, p) => s + p[d], 0) / places.length));

/** A plank from bank to bank, along the straight slope itself. */
export const plank = (id, o = {}) => slab(id, 'wood', [0, FIELD.top + 0.0425, 0], [5.7, 0.005, 0.5], { rot: [0, Math.atan2(FIELD.leap, 10 * FIELD.step), 0], tint: '#a9794a', g: 120, ...o });

// ---- the sheet of glass --------------------------------------------------------------------------------------------------------------
const SOLE = [[-0.1, -0.03], [-0.05, -0.045], [0.0, -0.032], [0.06, -0.05], [0.1, -0.03], [0.115, 0], [0.1, 0.03], [0.06, 0.05], [0.0, 0.032], [-0.05, 0.045], [-0.1, 0.03], [-0.115, 0]];
/** The frame, the pane and the two marks "none" and "all". */
export function pane(id, o = {}) {
  const m = sh(o); const x = 3.0; const top = yOf(1) + 0.42; const low = PANE.y0 - 0.2; const words = o.words ?? ['nobody knows it', 'all know it'];
  const wood = { tint: '#7a5530', ...m };
  return [
    ...[-x, x].map((px, k) => lathe(`${id}-post${k}`, [px, TOP, PANE.z], [[0, 0], [0.1, 0], [0.1, 0.04], [0.045, 0.08], [0.045, top - TOP], [0.06, top - TOP + 0.03], [0, top - TOP + 0.06]], 'wood', { ...wood, g: 40 })),
    bar(`${id}-rail0`, [-x, low, PANE.z], [x, low, PANE.z], 'wood', 0.035, { ...wood, g: 40 }), bar(`${id}-rail1`, [-x, top, PANE.z], [x, top, PANE.z], 'wood', 0.035, { ...wood, g: 40 }),
    slab(`${id}-glass`, 'glass', [0, (low + top) / 2, PANE.z], [2 * x - 0.14, top - low - 0.08, 0.004], { channel: 1, tint: '#3d5563', g: 140, ...m }),
    ...[0, 1].map((k) => bar(`${id}-line${k}`, [-x + 0.1, yOf(k), PANE.front - 0.03], [x - 0.1, yOf(k), PANE.front - 0.03], 'chalk', 0.007, { g: 30, ...m })),
    ...(words[0] ? [txt(`${id}-none`, words[0], [2.8, yOf(0) + 0.16, PANE.front + 0.05], { h: 0.22, align: 'right', ink: 'gold', ...m })] : []),
    ...(words[1] ? [txt(`${id}-all`, words[1], [-2.8, yOf(1) + 0.17, PANE.front + 0.05], { h: 0.22, align: 'left', ink: 'gold', ...m })] : []),
  ];
}
/** The prints of the mean on the glass, at points [x, mean], and the thread through them. */
export function meanPrints(id, points, o = {}) {
  const at = points.map(([x, m]) => [x, yOf(m), PANE.front]);
  return [
    ...at.map((p, k) => ({ id: `${id}-mean${k}`, kind: 'extrude', material: 'gold', channel: 3, pos: p, outline: SOLE, depth: 0.02, bevel: 0.004, g: 30, float: 'a print on the face of the glass', ...sh(o) })),
    ...(at.length > 1 ? [{ id: `${id}-thread`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [at.map(([x, y, z]) => [x, y, z - 0.02])], thick: 0.01, g: 30, float: 'a scratch on the face of the glass', ...sh(o) }] : []),
  ];
}
/** The slope as far as it has been read by trial time tau. */
export const slopeSoFar = (tau, curve = SLOPE) => READS.map((t, k) => [xOf(t), curve[k], t]).filter(([, , t]) => t <= tau + 1e-9).map(([x, m]) => [x, m]);

/** Fog lying over the field: grains only. */
export const fog = (id, o = {}) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: 2600, k: 1.1, points: (j) => [(2 * hash(j, 61) - 1) * (FIELD.half + 0.1), FIELD.top + 0.05 + 0.5 * hash(j, 62) ** 1.6, (2 * hash(j, 63) - 1) * (FIELD.edge + 0.05)], ...sh(o) });
