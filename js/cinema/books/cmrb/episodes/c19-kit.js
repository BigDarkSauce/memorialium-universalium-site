/**
 * Pieces station c19's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): seesaws with
 * water pails, two-key strongboxes, a bell, trees of an orchard, stone wells, a sluice gate and its reservoir slots, a sieve,
 * iron combs over a bead thread, windows and gauges. Pure: every position is a closed form of its arguments. Slates, text,
 * the floor, strikes, lanterns and plotted curves come from stations c03, c04 and c15 (./c15-kit.js).
 */
import { slate, txt, curve, floor, FLOOR_Y, strike, win, lab, clamp01, ease, cloud, trail, flame, lantern, gauge, plotFn, cam, S3, shot, sh, ownSet, slateOn, rod, FT, easel, block, phonedAt } from './c15-kit.js';

/** set is ownSet (c12-kit): every two-part id becomes its own object, so scene-check sees each thing. */
export { slate, txt, curve, floor, FLOOR_Y, strike, win, lab, ownSet as set, clamp01, ease, cloud, trail, flame, lantern, gauge, plotFn, cam, S3, shot, sh, slateOn, rod, FT, easel, block, phonedAt };
/** Standing pieces from the repaired stations: hangers and hung bells, plaques on rods, boards behind drawings (c18), phone plans (c17). */
export { hanger, bellHung, plaqueOn, boardBehind } from './c18-kit.js';
import { hanger, bellHung } from './c18-kit.js';
/** The hung bell (c18 bellHung) with its brass body on channel 2, where this station's bells have always drawn their grains. */
export const bellHung2 = (p, pos, o = {}) => bellHung(p, pos, o).map((q) => (q.id === `${p}-b` ? { ...q, channel: 2 } : q));
/** A hanger (c16) with an iron collar where its arm meets its post, so the joint holds however the two are sampled. */
export function hangerCapped(id, top, o = {}) {
  const parts = hanger(id, top, o); const arm = parts.find((q) => q.id === `${id}-arm`);
  return [...parts, { id: `${id}-cap`, kind: 'slab', material: 'iron', channel: 1, pos: [arm.a[0], arm.a[1] + 0.005, arm.a[2]], size: [0.09, 0.07, 0.09], g: 10, ...sh(o.from, o.to) }];
}
export { phonePlan, phoned, phonedPlay } from './c17-kit.js';
/** A line longer than max characters broken at the space nearest its middle (again while too long); continuations are indented. */
export function wrapLine(t, max) {
  if (t.length <= max) return [t];
  const mid = t.length / 2; let best = -1;
  for (let i = 1; i < t.length - 1; i += 1) if (t[i] === ' ' && t[i - 1] !== ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  if (best < 0) return [t];
  return [...wrapLine(t.slice(0, best).trimEnd(), max), ...wrapLine(`   ${t.slice(best + 1).trimStart()}`, max)];
}
/**
 * A slate on its easel (slateOn) whose lines are broken so it is at most about 5.4 wide: on a phone, a slate that wide can be framed
 * whole with letters at least 9 px high. Each piece keeps its line's shot; an explicit width is dropped.
 */
export function slateFit(id, pos, lines, o = {}) {
  const h = o.h ?? 0.24; const max = Math.floor(((o.maxW ?? 5.4) - 0.5) / (0.6 * h)); const outL = []; const outF = [];
  lines.forEach((t, i) => { for (const piece of wrapLine(t, max)) { outL.push(piece); outF.push(o.froms?.[i]); } });
  const { w, froms, maxW, ...rest } = o;
  return slateOn(id, pos, outL, { ...rest, ...(froms ? { froms: outF } : {}) });
}
/** A rust strike through the slate line that reads `text` (a part of slateOn or slateFit), as strike would be placed by hand. */
export function strikeLine(parts, text, id, o = {}) {
  const line = parts.find((q) => q.kind === 'text' && q.text === text);
  return strike(id, line.pos, text, line.height, o);
}

const al = (alpha) => (alpha !== undefined ? { alpha: clamp01(alpha) } : {});
const rotY = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];

/**
 * A wooden seesaw at c (on the floor): an iron fulcrum, a plank (root) tilted by `tilt` radians (positive: the right end
 * down), and a brass pail at each end holding water to `levels` (0..1 of the pail).
 */
export function seesaw(id, c, tilt, { levels = [0.6, 0.6], len = 1.6, from, to, alpha, pails = true } = {}) {
  const [x, y, z] = c; const top = y + 0.42; const dx = (len / 2) * Math.cos(tilt); const dy = (len / 2) * Math.sin(tilt);
  const ends = [[x - dx, top + dy, z], [x + dx, top - dy, z]];
  const out = [
    { id: `${id}-ful`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, z], b: [x, top - 0.04, z], thick: 0.07, g: 24, ...sh(from, to), ...al(alpha) },
    { id: `${id}-pl`, kind: 'bar', material: 'wood', channel: 1, a: ends[0], b: ends[1], thick: 0.06, g: 60, ...sh(from, to), ...al(alpha) },
  ];
  if (pails) ends.forEach((e, k) => {
    out.push({ id: `${id}-p${k}`, kind: 'bowl', material: 'brass', channel: 2, pos: [e[0], e[1] + 0.22, e[2]], radius: 0.2, depth: 0.22, g: 50, ...sh(from, to), ...al(alpha) });
    const lv = clamp01(levels[k]);
    if (lv > 0.02) out.push({ id: `${id}-w${k}`, kind: 'water', material: 'water', channel: 2, pos: [e[0], e[1] + 0.06 + 0.17 * lv, e[2]], radius: 0.06 + 0.12 * lv, ripples: 0.2, g: 30, ...sh(from, to), ...al(alpha) });
  });
  return out;
}

/** A two-key strongbox at c: an iron body, a brass lid opened by `open` (0..1), object and value keyholes with keys. */
export function strongbox(id, c, open, { keyTurn = [0, 0], bent = 0, from, to, alpha, gold = false } = {}) {
  const [x, y, z] = c; const o = clamp01(open); const ang = -1.25 * o;
  const lidC = [x, y + 0.62 + 0.3 * Math.sin(-ang), z - 0.3 + 0.3 * Math.cos(ang)];
  const out = [
    { id: `${id}-body`, kind: 'slab', material: gold ? 'gold' : 'iron', channel: 1, pos: [x, y + 0.3, z], size: [0.9, 0.6, 0.6], g: 90, ...sh(from, to), ...al(alpha) },
    { id: `${id}-lid`, kind: 'slab', material: 'brass', channel: 2, pos: lidC, rot: [ang, 0, 0], size: [0.92, 0.06, 0.62], g: 40, ...sh(from, to), ...al(alpha) },
  ];
  [-0.2, 0.2].forEach((dx, k) => {
    out.push({ id: `${id}-h${k}`, kind: 'disc', material: 'brass', channel: 2, pos: [x + dx, y + 0.34, z + 0.31], radius: 0.07, thick: 0.03, g: 16, ...sh(from, to), ...al(alpha) });
    const turn = keyTurn[k] * Math.PI / 2; const bend = k === 1 ? bent : 0;
    const tip = [x + dx, y + 0.34, z + 0.33]; const end = [x + dx + 0.2 * Math.sin(turn) * 0.3 + bend * 0.12, y + 0.34 - bend * 0.14, z + 0.6];
    out.push({ id: `${id}-k${k}`, kind: 'bar', material: 'brass', channel: 2, a: tip, b: end, thick: 0.025, g: 14, ...sh(from, to), ...al(alpha) });
    out.push({ id: `${id}-kb${k}`, kind: 'disc', material: 'brass', channel: 2, pos: end, rot: [0, 0, turn], radius: 0.06, thick: 0.02, g: 12, ...sh(from, to), ...al(alpha) });
  });
  return out;
}

/** A hanging brass bell at p, swung by `swing` radians. */
export const bell = (id, p, { swing = 0, radius = 0.32, from, to, alpha } = {}) => ({ id, kind: 'bowl', material: 'brass', channel: 2, pos: p, rot: [Math.PI, 0, swing], radius, depth: radius * 1.2, g: 90, ...sh(from, to), ...al(alpha) });

/** A tree of an orchard at c: a root trunk, a leafy crown (leaf tubes) whose fullness is `crown`, and fruit beads. */
export function tree(id, c, { crown = 1, fruit = 6, tint = '#d9a43a', from, to, alpha, h = 1.1 } = {}) {
  const [x, y, z] = c; const top = y + h; const paths = [];
  for (let k = 0; k < 7; k += 1) { const a = (k / 7) * Math.PI * 2; paths.push([[x, top, z], [x + 0.5 * Math.cos(a), top + 0.25 + 0.15 * Math.sin(2 * a), z + 0.35 * Math.sin(a)]]); }
  const pts = Array.from({ length: fruit }, (_, k) => { const a = (k / Math.max(1, fruit)) * Math.PI * 2 + 0.4; return [x + 0.38 * Math.cos(a), top + 0.12 + 0.1 * Math.sin(3 * a), z + 0.3 * Math.sin(a) + 0.08]; });
  return [
    { id: `${id}-tr`, kind: 'bar', material: 'root', channel: 1, a: [x, y, z], b: [x, top, z], thick: 0.07, g: 40, ...sh(from, to), ...al(alpha) },
    { id: `${id}-cr`, kind: 'tubes', material: 'leaf', channel: 2, paths, thick: 0.05 + 0.07 * clamp01(crown), g: 120, ...sh(from, to), ...al(alpha) },
    fruit ? { id: `${id}-fr`, kind: 'spheres', material: 'glass', channel: 3, tint, radius: 0.075, points: pts, g: 30, ...sh(from, to), ...al(alpha) } : null,
  ].filter(Boolean);
}

/** A stone well at c with water at `level` (0..1). */
export function well(id, c, level, { from, to, alpha } = {}) {
  const [x, y, z] = c;
  return [
    { id: `${id}-r`, kind: 'slab', material: 'stone', channel: 1, tint: '#6f675d', pos: [x, y + 0.2, z], size: [0.8, 0.4, 0.8], g: 70, ...sh(from, to), ...al(alpha) },
    { id: `${id}-w`, kind: 'water', material: 'water', channel: 2, pos: [x, y + 0.2 + 0.18 * clamp01(level), z], radius: 0.32, ripples: 0.3, g: 60, ...sh(from, to), ...al(alpha) },
    { id: `${id}-p0`, kind: 'bar', material: 'wood', channel: 1, a: [x - 0.38, y + 0.4, z], b: [x - 0.38, y + 1.0, z], thick: 0.04, g: 14, ...sh(from, to), ...al(alpha) },
    { id: `${id}-p1`, kind: 'bar', material: 'wood', channel: 1, a: [x + 0.38, y + 0.4, z], b: [x + 0.38, y + 1.0, z], thick: 0.04, g: 14, ...sh(from, to), ...al(alpha) },
    { id: `${id}-b`, kind: 'bar', material: 'wood', channel: 1, a: [x - 0.42, y + 1.0, z], b: [x + 0.42, y + 1.0, z], thick: 0.04, g: 14, ...sh(from, to), ...al(alpha) },
  ];
}

/** An iron comb of n teeth lying along x from x0 at height y: a back bar and its teeth hanging down. */
export function comb(id, x0, y, z, n, { step = 0.36, from, to, alpha, mat = 'iron' } = {}) {
  const x1 = x0 + step * (n - 1);
  return [
    { id: `${id}-bk`, kind: 'bar', material: mat, channel: 1, a: [x0 - 0.12, y, z], b: [x1 + 0.12, y, z], thick: 0.05, g: 24, ...sh(from, to), ...al(alpha) },
    ...Array.from({ length: n }, (_, k) => ({ id: `${id}-t${k}`, kind: 'bar', material: mat, channel: 1, a: [x0 + step * k, y, z], b: [x0 + step * k, y - 0.22, z], thick: 0.025, g: 10, ...sh(from, to), ...al(alpha) })),
  ];
}

/** A sieve: an iron grid in the plane z = c[2] centred on c, w by h, with n holes a side. */
export const sieve = (id, c, w, h, { n = 6, from, to, alpha, rot } = {}) => ({
  id, kind: 'grid', material: 'iron', channel: 1, pos: c, xs: Array.from({ length: n + 1 }, (_, k) => -w / 2 + (w * k) / n),
  ys: Array.from({ length: n + 1 }, (_, k) => -h / 2 + (h * k) / n), z: 0, thick: 0.02, g: 120, ...(rot ? { rot } : {}), ...sh(from, to), ...al(alpha),
});

/** A glass window pane at p facing the viewer turned by `yaw`, its brightness `lit` (0..1) as light grains in front. */
export function pane(id, p, lit, { yaw = 0, w = 0.5, h = 0.7, tint = '#9fc4d8', from, to, alpha } = {}) {
  const front = rotY([0, 0, 0.12], yaw);
  return [
    { id: `${id}-g`, kind: 'slab', material: 'glass', channel: 2, tint, pos: p, rot: [0, yaw, 0], size: [w, h, 0.04], g: 50, ...sh(from, to), ...al(alpha) },
    { ...cloud('light', [p[0] + front[0], p[1] + front[1], p[2] + front[2]], [w * 0.8, h * 0.8, 0.08], { g: Math.round(10 + 220 * clamp01(lit)), k: 0.4 + 1.2 * clamp01(lit), ...sh(from, to) }), id: `${id}-l` },
  ];
}

/** A pebble bead string: stones tinted dark (true) or pale (false) along a thread from a to b. */
export function pebbles(id, a, b, marks, { from, to, alpha, r = 0.09 } = {}) {
  const n = marks.length; const at = (k) => a.map((v, d) => v + ((b[d] - v) * (k + 0.5)) / n);
  const dark = marks.map((m, k) => (m ? at(k) : null)).filter(Boolean); const pale = marks.map((m, k) => (m ? null : at(k))).filter(Boolean);
  return [
    { id: `${id}-t`, kind: 'tubes', material: 'thread', channel: 1, paths: [[a, b]], thick: 0.012, g: 30, ...sh(from, to), ...al(alpha) },
    dark.length ? { id: `${id}-d`, kind: 'spheres', material: 'stone', channel: 2, tint: '#3d4d5e', radius: r, points: dark, g: 24, ...sh(from, to), ...al(alpha) } : null,
    pale.length ? { id: `${id}-p`, kind: 'spheres', material: 'stone', channel: 2, tint: '#d8cfbf', radius: r, points: pale, g: 24, ...sh(from, to), ...al(alpha) } : null,
  ].filter(Boolean);
}

/** A labelled value column: a brass gauge at p for value v of a scale vmax, with its name in gold under it. */
export function column(id, p, v, vmax, name, { h = 1.2, from, to, mat = 'brass', th = 0.15 } = {}) {
  return [
    ...gauge(id, p, v / vmax, { h, from, to, mat }),
    { ...txt(name, [p[0], p[1] + h + 0.18, p[2] + 0.12], { h: th, ink: 'gold', font: 'serif', from, to }), id: `${id}-n` },
  ];
}
