/**
 * Pieces station c11's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): the crosswise
 * millraces (station c04's twin cisterns, reused as the book's motif, with a horizontal and a vertical iron mark for the two
 * orientation channels), a rope bridge between stone posts with iron blades folded at its posts, a glass hourglass, a brass
 * stopwatch, a torch and a chalk plot. Pure: every position is a closed form of its arguments.
 * Everything stands (repair of 2026-12-27): the wheels turn on axles on iron posts, the beam slides on a stone sill, the scale
 * stands on two posts, the tonic pipe rests on the cisterns' back walls, the J pipe and the bridge posts rise from the floor and
 * each blade stands on its own iron rod; slates stand on station c09's easel. A piece named `scene-thing` becomes its own
 * object for the contact check (js/core/cinema/contact.js groups by the name before its last dash), so the parts of one object
 * are named `scene-thing-part`.
 */
import { cistern, wheel, floor, FLOOR_Y } from './c04-parts.js';
import { slate, txt, curve as tube, standSlate, chalkBoard, pedestal, textWidth } from './c03-kit.js';
import { easel, shelf } from './c09-kit.js';
import { win, lab, set as kitSet, clamp01, ease, cloud, trail, flame } from '../../../episodes/ep01-parts.js';

export { slate, txt, win, lab, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, cistern, wheel, chalkBoard, pedestal, easel, shelf };
export { phonedAt } from './c04-parts.js';

/** The floor's upper face (station c04's floor slab, 0.06 thick at FLOOR_Y). */
export const FT = FLOOR_Y + 0.03;
/** A piece named `scene-thing` becomes `scene-thing-body`, so the contact check sees it as an object of its own. */
const own = (p) => (/^[^-]+-[^-]+$/.test(p.id ?? '') ? { ...p, id: `${p.id}-body` } : p);
/** The kit's set, every unnamed-part piece its own object. */
export const set = (name, layout, labels) => kitSet(name, (l) => layout(l).filter(Boolean).map(own), labels);

const sh = (from, to, alpha) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });
export const cam = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });

/**
 * A standing slate (station c03 standSlate) whose easel stands on floorY (a table top) instead of the floor; with no floorY it
 * stands on the floor. Lines are strings; line k arrives with froms[k]; the slab enters with its first line.
 */
export function slateOn(id, pos, lines, { floorY, h = 0.24, gap = 1.6, w = null, pad = 0.5, depth = 0.14, font = 'mono', ...o } = {}) {
  if (floorY === undefined) return standSlate(id, pos, lines, { h, gap, w, pad, depth, font, ...o });
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad; const height = lines.length * h * gap + pad * 0.7;
  const first = o.froms?.[0] ?? o.from;
  return [...standSlate(id, pos, lines, { h, gap, w, pad, depth, font, ...o, stand: false }),
    ...easel(`${id}-ez`, { x: [pos[0] - width / 2, pos[0] + width / 2], y: [pos[1] - height / 2, pos[1] + height / 2], z: pos[2], d: depth, floorY, ...sh(first, o.to) })];
}

/**
 * The crosswise millraces centred at x0: the horizontal channel's cistern on the left (it also gets the phasic sluice J), the
 * vertical channel's on the right, one tonic pipe over both, a wheel for each and the brass beam between them pushed by the
 * net output (right: horizontal wins; left: the vertical rebound). The beam slides on a stone sill and never reaches a wheel.
 */
export function millraces(p, { yH, yV, net = 0, aH = 0, aV = 0, jOn = 0, x0 = 0, from, to, alpha, falls = true, marks = true }) {
  const s = sh(from, to, alpha); const dx = Math.max(-0.55, Math.min(0.55, 1.6 * net));
  const CH = [x0 - 3.7, FLOOR_Y + 0.02, 0]; const CV = [x0 + 3.7, FLOOR_Y + 0.02, 0];
  const PZ = -0.5; const LEG = -0.44; // the tonic pipe runs above the cisterns' back walls (their tops at -0.5) and rests on them
  const iron = { kind: 'bar', material: 'iron', channel: 1 };
  const mill = (k, x, a) => [
    wheel(`${p}-${k}-wheel`, [x, -1.0, 0.1], a, { radius: 0.5, ...s }),
    { id: `${p}-${k}-axle`, ...iron, a: [x, -1.0, -0.25], b: [x, -1.0, 0.1], thick: 0.04, g: 10, ...s },
    { id: `${p}-${k}-post`, ...iron, a: [x, FT, -0.25], b: [x, -1.0, -0.25], thick: 0.05, g: 20, ...s },
  ];
  const SILL = -1.075;
  return [
    ...cistern(`${p}-h`, CH, yH, s), ...cistern(`${p}-v`, CV, yV, s),
    ...mill('wh', x0 - 2.15, aH), ...mill('wv', x0 + 2.15, aV),
    { id: `${p}-sill-stone`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x0, (SILL + FT) / 2, 0.1], size: [2.9, SILL - FT, 0.5], g: 60, ...s },
    { id: `${p}-beam-bar`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - 1.0 + dx, -1.0, 0.1], b: [x0 + 1.0 + dx, -1.0, 0.1], thick: 0.07, g: 50, ...s },
    { id: `${p}-beam-needle`, kind: 'bar', material: 'brass', channel: 1, a: [x0 + dx, -1.0, 0.1], b: [x0 + dx, -0.35, 0.1], thick: 0.025, g: 20, ...s },
    { id: `${p}-scale-face`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x0, -0.25, 0], size: [2.2, 0.1, 0.3], g: 60, ...s },
    ...[-1, 1].map((k) => ({ id: `${p}-scale-post${k < 0 ? 'L' : 'R'}`, ...iron, a: [x0 + k * 1.0, SILL, -0.1], b: [x0 + k * 1.0, -0.3, -0.1], thick: 0.03, g: 14, ...s })),
    { id: `${p}-pipe-run`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x0 - 3.7, LEG, PZ], [x0 - 3.7, 0.55, PZ], [x0 + 3.7, 0.55, PZ], [x0 + 3.7, LEG, PZ]], [[x0 - 3.7, 0.2, PZ], [x0 - 3.7, 0.2, -0.15]], [[x0 + 3.7, 0.2, PZ], [x0 + 3.7, 0.2, -0.15]]], thick: 0.05, g: 100, straight: true, ...s },
    { id: `${p}-jet-pipe`, kind: 'tubes', material: 'brass', channel: 1, paths: [[[x0 - 5.2, FT, 0.2], [x0 - 5.2, 0.9, 0.2], [x0 - 4.2, 0.9, 0.2], [x0 - 4.0, 0.0, 0.2]]], thick: 0.05, g: 70, straight: true, ...sh(from, to, (alpha ?? 1) * jOn) },
    ...(marks ? [
      { id: `${p}-pipe-hpost`, ...iron, a: [x0 - 3.7, 0.6, PZ], b: [x0 - 3.7, 1.0, PZ], thick: 0.03, g: 10, ...s },
      { id: `${p}-pipe-mh`, ...iron, a: [x0 - 4.35, 1.05, PZ], b: [x0 - 3.05, 1.05, PZ], thick: 0.07, g: 40, ...s },
      { id: `${p}-pipe-mv`, ...iron, a: [x0 + 3.7, 0.6, PZ], b: [x0 + 3.7, 1.75, PZ], thick: 0.07, g: 40, ...s },
    ] : []),
    ...(falls ? [
      { id: `${p}-fh`, ...trail('water', [[x0 - 3.7, 0.15, -0.15], [x0 - 3.7, -0.7, -0.15]], { g: 70, jitter: 0.06, from, to }) },
      { id: `${p}-fv`, ...trail('water', [[x0 + 3.7, 0.15, -0.15], [x0 + 3.7, -0.7, -0.15]], { g: 70, jitter: 0.06, from, to }) },
    ] : []),
  ];
}

/** A catenary-like sag between two points (n samples). */
function sagPath(a, b, sag, n = 9) {
  return Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });
}

/**
 * A rope bridge from x0 to x1 at height y, depth z: two stone posts, a deck rope and a hand rope (thread), iron blades at
 * `blades` (x positions) raised by `raise` (0 folded flat, 1 upright), an iron load on the deck (alpha `load`). `cut` (0..1)
 * parts the ropes at each blade: the pieces hang from the posts. `strength` (0..1) tightens the ropes.
 */
export function bridge(p, { x0, x1, y = 0, z = 0, strength = 1, cut = 0, raise = 0, blades = [], load = 0, from, to, alpha, postH = 1.7 }) {
  const s = sh(from, to, alpha); const sag = 0.12 + 0.4 * (1 - clamp01(strength)); const out = [];
  out.push({ id: `${p}-pl`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x0, y + 0.55 - postH / 2, z], size: [0.34, postH, 0.34], g: 60, ...s });
  out.push({ id: `${p}-pr`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x1, y + 0.55 - postH / 2, z], size: [0.34, postH, 0.34], g: 60, ...s });
  const ropes = [[y, z + 0.12], [y + 0.5, z - 0.12]];
  ropes.forEach(([ry, rz], r) => {
    const a = [x0, ry, rz]; const b = [x1, ry, rz];
    if (cut <= 0.001) { out.push({ id: `${p}-r${r}`, kind: 'tubes', material: 'thread', channel: 2, paths: [sagPath(a, b, sag)], thick: 0.025, g: 70, ...s }); return; }
    const mid = (x0 + x1) / 2; const drop = 1.1 * ease(cut);
    out.push({ id: `${p}-r${r}a`, kind: 'tubes', material: 'thread', channel: 2, paths: [[a, [x0 + (mid - x0) * (1 - 0.6 * cut), ry - drop, rz]]], thick: 0.025, g: 40, ...s });
    out.push({ id: `${p}-r${r}b`, kind: 'tubes', material: 'thread', channel: 2, paths: [[b, [x1 - (x1 - mid) * (1 - 0.6 * cut), ry - drop, rz]]], thick: 0.025, g: 40, ...s });
  });
  blades.forEach((bx, i) => {
    const r = clamp01(raise); const ang = (1 - r) * (Math.PI / 2);
    out.push({ id: `${p}-b${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [bx, y - 0.1 + 0.42 * r, z], rot: [0, 0, ang], size: [0.06, 0.8, 0.34], g: 30, ...s });
  });
  if (load > 0.001) out.push({ id: `${p}-load`, kind: 'slab', material: 'iron', channel: 1, pos: [(x0 + x1) / 2, y + 0.05 - sag + 0.2, z], size: [0.7, 0.4, 0.4], g: 50, ...sh(from, to, (alpha ?? 1) * load) });
  return out;
}

/**
 * The same rope bridge standing: its posts rise from the floor to the hand rope, and each blade stands on its own iron rod from
 * the floor (a hinge pin at the blade's middle), so it rises through the deck. Parts of one bridge are one object.
 */
export function bridgeOn(p, { x0, x1, y = 0, z = 0, strength = 1, cut = 0, raise = 0, blades = [], load = 0, from, to, alpha }) {
  const s = sh(from, to, alpha); const postH = y + 0.55 - FT;
  const base = bridge(p, { x0, x1, y, z, strength, cut, raise, blades, load, from, to, alpha, postH }).map((q) => (q.id === `${p}-pl` || q.id === `${p}-pr` ? { ...q, pos: [q.pos[0], FT + postH / 2, z] } : q));
  const r = clamp01(raise);
  return [...base, ...blades.map((bx, i) => ({ id: `${p}-b${i}rod`, kind: 'bar', material: 'iron', channel: 1, a: [bx, FT, z], b: [bx, y - 0.1 + 0.42 * r, z], thick: 0.025, g: 16, ...s }))];
}

/** A glass hourglass standing at pos (its waist), brass caps and posts. */
export function hourglass(p, pos, { h = 1.1, from, to, alpha } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos; const r = h * 0.24;
  return [
    { id: `${p}-gt`, kind: 'lens', material: 'glass', channel: 3, pos: [x, y + r, z], radius: r, thick: r, g: 50, ...s },
    { id: `${p}-gb`, kind: 'lens', material: 'glass', channel: 3, pos: [x, y - r, z], radius: r, thick: r, g: 50, ...s },
    { id: `${p}-ct`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + 2 * r + 0.04, z], size: [2.6 * r, 0.06, 2.6 * r], g: 30, ...s },
    { id: `${p}-cb`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y - 2 * r - 0.04, z], size: [2.6 * r, 0.06, 2.6 * r], g: 30, ...s },
    { id: `${p}-p0`, kind: 'bar', material: 'brass', channel: 1, a: [x - 1.15 * r, y - 2 * r, z + 0.6 * r], b: [x - 1.15 * r, y + 2 * r, z + 0.6 * r], thick: 0.02, g: 12, ...s },
    { id: `${p}-p1`, kind: 'bar', material: 'brass', channel: 1, a: [x + 1.15 * r, y - 2 * r, z + 0.6 * r], b: [x + 1.15 * r, y + 2 * r, z + 0.6 * r], thick: 0.02, g: 12, ...s },
  ];
}

/** Sand in an hourglass at pos: a heap in the lower bulb filling `fill` (0..1) of it and a thin stream (grains only). */
export function sand(p, pos, fill, { h = 1.1, from, to, g = 280 } = {}) {
  const [x, y, z] = pos; const r = h * 0.24; const top = y - 2 * r + 2 * r * clamp01(fill) * 0.9 + 0.02;
  return [
    { id: `${p}-heap`, ...cloud('sand', [x, (y - 2 * r + top) / 2, z], [1.3 * r, Math.max(0.03, top - (y - 2 * r)), 1.3 * r], { g, k: 1.1, from, to }) },
    { id: `${p}-stream`, ...trail('sand', [[x, y + 0.05, z], [x, top, z]], { g: 16, jitter: 0.01, from, to }) },
  ];
}

/** A brass stopwatch facing the viewer: a disc, a crown and an iron hand at `turn` (0..1 of a revolution). */
export function stopwatch(p, pos, turn, { r = 0.45, from, to, alpha, stand } = {}) {
  const s = sh(from, to, alpha); const [x, y, z] = pos; const a = Math.PI / 2 - 2 * Math.PI * turn;
  return [
    // on an iron stand from stand (a floor height), behind the face; with no stand it sits on whatever is under it
    ...(stand !== undefined ? [
      // the post stands off to the left (clear of what is written under the face); an arm reaches the face's back
      { id: `${p}-stand`, kind: 'bar', material: 'iron', channel: 1, a: [x - 1.0, stand, z - 0.15], b: [x - 1.0, y, z - 0.15], thick: 0.04, g: 20, ...s },
      { id: `${p}-arm`, kind: 'bar', material: 'iron', channel: 1, a: [x - 1.0, y, z - 0.15], b: [x, y, z - 0.15], thick: 0.03, g: 12, ...s },
      { id: `${p}-foot`, kind: 'slab', material: 'iron', channel: 1, pos: [x - 1.0, stand + 0.025, z - 0.15], size: [0.42, 0.05, 0.42], g: 16, ...s },
    ] : []),
    { id: `${p}-face`, kind: 'disc', material: 'brass', channel: 1, pos, radius: r, thick: 0.08, g: 80, ...s },
    { id: `${p}-crown`, kind: 'slab', material: 'brass', channel: 1, pos: [x, y + r + 0.08, z], size: [0.12, 0.14, 0.12], g: 12, ...s },
    { id: `${p}-hand`, kind: 'bar', material: 'iron', channel: 2, a: [x, y, z + 0.07], b: [x + 0.85 * r * Math.cos(a), y + 0.85 * r * Math.sin(a), z + 0.07], thick: 0.022, g: 16, ...s },
  ];
}

/** A torch: an iron handle and its flame (grains). */
export function torch(p, base, { from, to, alpha, h = 0.9, g = 220 } = {}) {
  const [x, y, z] = base;
  return [
    { id: `${p}-handle`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, z], b: [x, y + h, z], thick: 0.05, g: 20, ...sh(from, to, alpha) },
    { id: `${p}-flame`, ...flame([x, y + h, z], { g, h: 0.55, w: 0.16, from, to }) },
  ];
}

/** A chalk plot: axes (iron) at origin o, size [w, h]; a curve through (x, y) data mapped by xs/ys ranges. */
export function plot(p, o, { w = 3, h = 1.6, data = [], xr, yr, mat = 'chalk', beads = true, from, to, tint } = {}) {
  const map = ([x, y]) => [o[0] + (w * (x - xr[0])) / (xr[1] - xr[0]), o[1] + (h * (y - yr[0])) / (yr[1] - yr[0]), o[2]];
  const pts = data.map(map);
  return [
    { id: `${p}-ax`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[o[0], o[1] + h + 0.1, o[2]], [o[0], o[1], o[2]], [o[0] + w + 0.1, o[1], o[2]]]], thick: 0.018, straight: true, g: 40, ...sh(from, to) },
    ...(pts.length > 1 ? [{ id: `${p}-cv`, ...tube(pts, { mat, thick: 0.025, from, to, ...(tint ? { tint } : {}) }) }] : []),
    ...(beads && pts.length ? [{ id: `${p}-bd`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.05, points: pts, g: 40, ...sh(from, to) }] : []),
  ];
}
