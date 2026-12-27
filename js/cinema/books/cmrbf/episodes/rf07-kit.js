/**
 * Station rf07 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf06's kits (read only:
 * floor, slates, text, labels, the balance, open mercury columns). New here, each built as the real thing is (sources in the
 * films' credits):
 * - an upright wooden board on two wooden feet, and on its face a woven sheet: fine threads every quarter unit both ways (the
 *   weave), a chalk grid at every whole unit, a brass frame round its edge, an iron nail at the knot that never moves (the
 *   origin) and two brass pins at the images of e₁ and e₂ (the matrix's columns). The sheet is drawn through the map M: every
 *   thread is the image of a straight thread, so it stays straight and parallel, as only a linear map keeps it;
 * - a red thread arrow laid on the sheet, a square of gold leaf (cut from a book of leaf, as gilders buy it) carried by the
 *   map, showing its darker back when the map flips the sheet, and squashed into a gold thread when the map flattens it;
 * - brass needles pinned on the sheet, pointing out from the nail, each the image of a straight needle; a needle the map does
 *   not turn takes a gold sheen; a faint chalk line keeps where each needle pointed before;
 * - red threads stretched across the sheet for the two lines of a 2 × 2 system, with a brass pin where they cross;
 * - open mercury columns standing on a brass tray with a brass ring at the rest level (zero): a level above the ring is a
 *   positive activity, below it a negative one, as a linear network allows; a brass rail across the rod tops (the surround).
 * Every position is a computed value from ./rf07-values.js and js/core/cmrbf.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp } from './rf05-kit.js';
import { balance } from '../../../../core/cinema/props.js';
import { matVec } from '../../../../core/cmrbf/linalg.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, balance };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
/** Eased progress from a over d seconds. */
export const go = (l, a, d = 1.4) => ease(run(l, a, a + d));

// ---- the board and the plane on its face ---------------------------------------------------------------------------------
export const BZ = -0.1; // the plane of the sheet; the board's face stands 0.13 behind it (a slab's bevel hides anything nearer)
/** Why the sheet's parts do not touch the board: they are held taut in front of it (scene-check reads this). */
export const FL = 'held taut on the woven sheet in front of its board';
const FOOT = 0.14;
/**
 * A plane on the board's face: plane point p (east, up) is the world point [ox + u p₀, oy + u p₁, BZ + h].
 * pl = { ox, oy, u }.
 */
export const P = (pl, p, h = 0.006) => [pl.ox + pl.u * p[0], pl.oy + pl.u * p[1], BZ + h];
/** An upright wooden board of world width w and height h centred on x = cx, on two wooden feet. */
export function board(id, cx, w, h = 2.5, o = {}) {
  const y0 = TOP + FOOT;
  return [
    { id: `${id}-face`, kind: 'slab', material: 'wood', channel: 1, tint: o.tint ?? '#3f3226', pos: [cx, y0 + h / 2, BZ - 0.16], size: [w, h, 0.06], g: 220, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#35291f', pos: [cx + k * (w / 2 - 0.25), TOP + FOOT / 2, BZ - 0.16], size: [0.16, FOOT, 0.7], g: 40, ...sh(o) })),
  ];
}
/** The top of a board of height h. */
export const boardTop = (h = 2.5) => TOP + FOOT + h;

/** The four corners of the box [lo, hi] carried by M. */
const box = (M, lo, hi) => [[lo[0], lo[1]], [hi[0], lo[1]], [hi[0], hi[1]], [lo[0], hi[1]]].map((p) => matVec(M, p));
const steps = (a, b, d) => range(Math.round((b - a) / d) + 1).map((k) => a + k * d);
/**
 * The woven sheet over the plane box [lo, hi] (plane units), carried by the map M: threads every quarter unit, chalk at
 * whole units, a brass frame, the iron nail at the origin and brass pins at M e₁ and M e₂ (o.pins: false leaves them out).
 */
export function sheet(id, pl, M, lo = [0, 0], hi = [4, 4], o = {}) {
  const img = (p, h) => P(pl, matVec(M, p), h);
  const lines = (d, h) => [
    ...steps(lo[0], hi[0], d).map((x) => [img([x, lo[1]], h), img([x, hi[1]], h)]),
    ...steps(lo[1], hi[1], d).map((y) => [img([lo[0], y], h), img([hi[0], y], h)]),
  ];
  const fine = lines(o.weave ?? 0.25, 0.005); const whole = lines(1, 0.008);
  const rim = box(M, lo, hi).map((p) => P(pl, p, 0.012));
  return [
    { id: `${id}-weave`, float: FL, kind: 'tubes', material: 'thread', channel: 2, tint: o.tint ?? '#d9cfb8', straight: true, paths: fine, thick: 0.004, g: 260, ...sh(o) },
    { id: `${id}-grid`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: whole, thick: 0.007, g: 200, ...sh(o) },
    { id: `${id}-frame`, float: FL, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[...rim, rim[0]]], thick: 0.016, g: 90, ...sh(o) },
    ...(lo[0] <= 0 && lo[1] <= 0 && hi[0] >= 0 && hi[1] >= 0 ? [{ id: `${id}-nail`, float: FL, kind: 'ring', material: 'iron', channel: 1, pos: P(pl, [0, 0], 0.016), radius: 0.035, thick: 0.014, g: 10, ...sh(o) }] : []),
    ...(o.pins === false ? [] : [{ id: `${id}-pins`, float: FL, kind: 'spheres', material: 'brass', channel: 2, points: [img([1, 0], 0.03), img([0, 1], 0.03)], radius: 0.045, g: 40, ...sh(o) }]),
  ];
}
/** The world points of the pins (M e₁, M e₂) and of any plane point carried by M. */
export const at = (pl, M, p, h) => P(pl, matVec(M, p), h);

/** A red thread arrow on the sheet from plane point a to b (already mapped), with two barbs. */
export function arrowOn(id, pl, a, b, o = {}) {
  const d = [b[0] - a[0], b[1] - a[1]]; const L = Math.hypot(...d) || 1; const u = [d[0] / L, d[1] / L]; const hb = Math.min(0.35, L * 0.3);
  const barb = (s) => { const c = Math.cos(Math.PI - s * 0.45); const n = Math.sin(Math.PI - s * 0.45); return [b[0] + hb * (u[0] * c - u[1] * n), b[1] + hb * (u[0] * n + u[1] * c)]; };
  const h = o.h ?? 0.022;
  return { id, float: FL, kind: 'tubes', material: 'thread', channel: o.channel ?? 3, tint: o.tint ?? '#c8423a', straight: true, paths: [[P(pl, a, h), P(pl, b, h)], [P(pl, b, h), P(pl, barb(1), h)], [P(pl, b, h), P(pl, barb(-1), h)]], thick: o.thick ?? 0.014, g: 60, ...sh(o) };
}

/** A square of gold leaf: the unit square carried by M (scaled by k); its back (darker) when det M < 0; a gold thread when flat. */
export function leaf(id, pl, M, k = 1, o = {}) {
  const c = box(M, [0, 0], [k, k]); const area = (c[1][0] * c[3][1] - c[3][0] * c[1][1]);
  const o0 = P(pl, [0, 0], 0.016);
  if (Math.abs(area) < 0.02 * k * k) {
    const far = c.reduce((m, p) => (Math.hypot(...p) > Math.hypot(...m) ? p : m), [0, 0]);
    return { id: `${id}-thread`, float: FL, kind: 'bar', material: 'gold', channel: 2, a: P(pl, [0, 0], 0.036), b: P(pl, far, 0.036), thick: 0.016, g: 40, ...sh(o) };
  }
  return { id: `${id}-leaf`, float: FL, kind: 'extrude', material: 'gold', channel: 2, tint: area < 0 ? '#8a6a2a' : undefined, pos: o0, outline: c.map((p) => [pl.u * p[0], pl.u * p[1]]), depth: 0.008, bevel: 0.001, g: 160, ...sh(o) };
}

/**
 * Brass needles pinned on the sheet, pointing out from the nail at the given angles (degrees), from radius r0 to r1 (plane
 * units) before the map; each drawn as the image of its straight needle under M. A needle M does not turn (its image along
 * ± its own direction, within 0.5°) is gold; o.ghost draws where every needle pointed before, in faint chalk.
 */
export function needles(id, pl, M, angles, r0 = 0.35, r1 = 1.1, o = {}) {
  const out = [];
  const dirs = angles.map((a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]);
  const kept = dirs.map((d) => { const m = matVec(M, d); const L = Math.hypot(...m); return L > 1e-9 && Math.abs(m[0] * d[1] - m[1] * d[0]) / L < Math.sin((0.5 * Math.PI) / 180); });
  if (o.ghost) out.push({ id: `${id}-ghost`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: dirs.map((d) => [P(pl, [r0 * d[0], r0 * d[1]], 0.01), P(pl, [r1 * d[0], r1 * d[1]], 0.01)]), thick: 0.005, g: 80, ...sh({ ...o, alpha: (o.alpha ?? 1) * (o.ghost ?? 1) }) });
  dirs.forEach((d, k) => {
    const a = matVec(M, [r0 * d[0], r0 * d[1]]); const b = matVec(M, [r1 * d[0], r1 * d[1]]);
    out.push({ id: `${id}-n${k}`, float: FL, kind: 'bar', material: kept[k] && o.mark !== false ? 'gold' : 'iron', channel: kept[k] && o.mark !== false ? 2 : 1, a: P(pl, a, 0.028), b: P(pl, b, 0.028), thick: kept[k] ? 0.026 : 0.02, g: 24, ...sh(o) });
  });
  out.push({ id: `${id}-hub`, float: FL, kind: 'ring', material: 'brass', channel: 1, pos: P(pl, [0, 0], 0.03), radius: 0.04, thick: 0.015, g: 10, ...sh(o) });
  return { pieces: out, kept };
}

/** A red thread stretched across the box [lo, hi] along the line a x + b y = c (plane units, identity map). */
export function lineOn(id, pl, [a, b, c], lo, hi, o = {}) {
  const pts = [];
  if (Math.abs(b) > 1e-12) for (const x of [lo[0], hi[0]]) { const y = (c - a * x) / b; if (y >= lo[1] - 1e-9 && y <= hi[1] + 1e-9) pts.push([x, y]); }
  if (Math.abs(a) > 1e-12) for (const y of [lo[1], hi[1]]) { const x = (c - b * y) / a; if (x >= lo[0] - 1e-9 && x <= hi[0] + 1e-9) pts.push([x, y]); }
  const two = pts.filter((p, i) => pts.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-6) === i).slice(0, 2);
  if (two.length < 2) return [];
  return [{ id, float: FL, kind: 'tubes', material: 'thread', channel: o.channel ?? 3, tint: o.tint ?? '#c8423a', straight: true, paths: [two.map((p) => P(pl, p, 0.02))], thick: 0.012, g: 70, ...sh(o) }];
}

// ---- mercury columns about a rest ring (a linear network) ------------------------------------------------------------------
export const JR = Object.freeze({ H: 1.5, REST: 0.75, SY: 0.3 });
/** The height a level v stands at in a column whose foot is at y0 (rest at JR.REST, JR.SY a unit), kept inside the glass. */
export const restY = (y0, v) => y0 + 0.07 + Math.min(JR.H - 0.12, Math.max(0.02, JR.REST + v * JR.SY));
/** An open mercury column at foot standing at level v about its brass rest ring (zero). */
export function restColumn(id, foot, v, { r = 0.11, ...o } = {}) {
  const [x, y, z] = foot; const base = y + 0.07; const top = restY(y, v); const rest = restY(y, 0); const rr = r * 0.9;
  return [
    { id: `${id}-cup`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, y, z], profile: [[0, 0], [r * 1.3, 0], [r * 1.35, 0.03], [r * 1.2, 0.07], [0, 0.07]], g: 20, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x + r * 1.15, y + 0.06, z - 0.05], b: [x + r * 1.15, y + JR.H, z - 0.05], thick: 0.012, g: 10, ...sh(o) },
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, rest, z], rot: [Math.PI / 2, 0, 0], radius: r * 1.15, thick: 0.012, g: 10, ...sh(o) },
    { id: `${id}-hg`, kind: 'lathe', material: 'iron', channel: 2, tint: '#dfe6ee', pos: [x, base, z], profile: [[0, 0], [rr, 0], [rr, top - base], [0, top - base]], g: 30, ...sh(o) },
    { id: `${id}-top`, kind: 'water', material: 'mercury', channel: 2, pos: [x, top, z], radius: rr, ripples: 1, g: 20, ...sh(o) },
  ];
}
/** n columns on one brass tray from x0 spaced dx, at levels vs, with a brass rail across the rod tops (the shared surround). */
export function restTray(id, x0, dx, vs, o = {}) {
  const n = vs.length; const z = o.z ?? 0.15; const r = Math.min(0.11, dx * 0.3); const x1 = x0 + (n - 1) * dx; const y = TOP + 0.04;
  return [
    { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [(x0 + x1) / 2, TOP + 0.02, z], size: [x1 - x0 + 4 * r + 0.2, 0.04, 0.5], g: 50, ...sh(o) },
    ...vs.flatMap((v, i) => restColumn(`${id}-j${i}`, [x0 + i * dx, y, z], v, { r, ...sh(o) })),
    { id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [x0 + r * 1.15, y + JR.H, z - 0.05], b: [x1 + r * 1.15, y + JR.H, z - 0.05], thick: 0.014, g: 20, ...sh(o) },
  ];
}
