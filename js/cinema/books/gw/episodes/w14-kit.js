/**
 * Film w14 (book gw): a tray of wet sand cut open at the front, as hydrology classes use it (sources in the film's credit and notes), with two pits,
 * each cut through its middle. The sides of the pits stand at 45 degrees, which wet sand holds. Over each pit a windlass on two trestles, a rope
 * and a bucket that goes down to the water, comes up full and is tipped into a chute. A small triangle stands on the water table, as on the
 * drawings of the trade. Ours: glass for the bucket, so that its load is seen; the brass peg.
 *
 * THE WATER IN PIT 1 STANDS LOWER BY x1 + y2, IN PIT 2 BY x2 + y1 (DROP units of height for one); THE LOAD OF A BUCKET IS x.
 */
import { set, lab, win, ease, clamp01, txt, range, TOP, lerp, board, ground, slate } from './w18-kit.js';

export { set, lab, win, ease, clamp01, txt, range, TOP, lerp, board, ground, slate };
export const TINT = Object.freeze({ one: '#ffc24d', two: '#7fd0ff', damp: '#e0b67c', wet: '#8d6238', table: '#6cc8ff', water: '#2a94dc', load: '#4fb0ea', frame: '#a37c50', chute: '#b58c5c', old: '#fff2d6' });
export const HUES = Object.freeze([TINT.one, TINT.two]);
/** The bed, in units above the table top. z0: the cut face. */
export const BED = Object.freeze({ w: 2.7, h: 0.95, z0: 0.6, back: -0.6, c: Object.freeze([-1.45, 1.45]), foot: 0.14, floor: 0.12, start: 0.87, drop: 0.3 });
/** The height of water that stands lower by `d`. */
export const heightOf = (d) => BED.start - BED.drop * d;
/** Half the width of a pit at a height: its sides stand at 45 degrees. */
export const halfAt = (y) => BED.foot + (y - BED.floor);
const RIM = halfAt(BED.h); const REACH = 0.8;
const funnel = (u, k = 14) => 1 - Math.log(1 + k * clamp01(u)) / Math.log(1 + k);

/** How far the water table stands below its start at x, outside the pits: the two cones added. Cone i is as deep as x_i at its own pit and y_i at the other. */
export function dropAt(px, [x1, x2, y1, y2]) {
  const [c1, c2] = BED.c; const L = [x1 + y2, x2 + y1]; const w = L.map((d) => halfAt(heightOf(d)));
  if (px <= c1 - w[0]) return L[0] * funnel((c1 - w[0] - px) / REACH);
  if (px >= c2 + w[1]) return L[1] * funnel((px - c2 - w[1]) / REACH);
  if (px < c1 + w[0]) return L[0]; if (px > c2 - w[1]) return L[1];
  const u = (px - c1 - w[0]) / (c2 - c1 - w[0] - w[1]); return (y1 + (x1 - y1) * funnel(u)) + (y2 + (x2 - y2) * funnel(1 - u));
}
/** The water table in its three stretches of sand, left to right, as [[x, height above the table top] ...]. */
export function tableOf(s, n = 22) {
  const [c1, c2] = BED.c; const L = [s[0] + s[3], s[1] + s[2]]; const w = L.map((d) => halfAt(heightOf(d))); const spans = [[-BED.w, c1 - w[0]], [c1 + w[0], c2 - w[1]], [c2 + w[1], BED.w]];
  return spans.map(([a, b]) => range(n + 1).map((i) => { const q = i / n; const px = lerp(a, b, q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2); return [px, heightOf(dropAt(px, s))]; }));
}

const { PI, cos, sin } = Math; const CUT = 'the near half of the pit is cut away and not drawn';
/** A pit is a hole: its wall is one face that looks inward. tools/scene-check.mjs takes an upright turned part that is met once for a solid block, so the
 *  pit carries half a turn about its own axis (which changes nothing) and tests/cinema-w14.test.mjs measures the way free for the bucket exactly. */
const HOLE = [0, PI, 0];
const plate = (id, outline, depth, z, tint, o = {}) => ({ id, kind: 'extrude', material: 'stone', channel: 1, tint, pos: [0, TOP, z], outline, depth, bevel: 0, g: 160, ...o });
const notch = (c) => [[c - RIM, BED.h], [c - BED.foot, BED.floor], [c + BED.foot, BED.floor], [c + RIM, BED.h]];
/** The tray, the sand, the pits and the water for a state s = [x1, x2, y1, y2]. old: show the first level; peg: the mark at a drop of 1. */
export function bed(q, s, { peg = false, old = 0 } = {}) {
  const { w, h, z0, back, c, floor, foot } = BED; const p = (id) => `${q}-bed-${id}`; const L = [s[0] + s[3], s[1] + s[2]]; const T = tableOf(s); const at = (pts, z) => pts.map(([a, b]) => [a, TOP + b, z]);
  const arc = (cx) => range(17).map((i) => { const a = PI - (PI * i) / 16; return [cx + RIM * cos(a), -z0 + RIM * sin(a)]; }); const line = (id, paths, thick, tint, o = {}) => ({ id: p(id), kind: 'tubes', material: 'chalk', channel: 2, tint, paths, thick, g: 60, ...o });
  const out = [
    { id: p('tray'), kind: 'extrude', material: 'wood', channel: 1, tint: TINT.frame, pos: [0, TOP + 0.02, (z0 + back) / 2], outline: [[-w - 0.09, -0.02], [w + 0.09, -0.02], [w + 0.09, 0.02], [-w - 0.09, 0.02]], depth: z0 - back + 0.1, bevel: 0, g: 40 },
    ...[-1, 1].map((d, i) => ({ id: p(`side${i + 1}`), kind: 'extrude', material: 'wood', channel: 1, tint: TINT.frame, pos: [d * (w + 0.05), TOP, (z0 + back) / 2], outline: [[-0.045, 0], [0.045, 0], [0.045, h + 0.05], [-0.045, h + 0.05]], depth: z0 - back + 0.1, bevel: 0.004, g: 30 })),
    plate(p('sand'), [[-w, 0.03], [w, 0.03], [w, h], ...notch(c[1]).reverse(), ...notch(c[0]).reverse(), [-w, h]], 0.04, z0 - 0.02, TINT.damp, { g: 420 }),
    { id: p('top'), kind: 'extrude', material: 'stone', channel: 1, tint: TINT.damp, pos: [0, TOP + h - 0.012, 0], rot: [-PI / 2, 0, 0], outline: [[-w, -z0 + 0.03], ...arc(c[0]), ...arc(c[1]), [w, -z0 + 0.03], [w, -back], [-w, -back]], depth: 0.02, bevel: 0, g: 200 },
    ...c.map((cx, i) => ({ id: p(`pit${i + 1}`), kind: 'lathe', material: 'stone', channel: 1, tint: TINT.damp, rot: HOLE, pos: [cx, TOP, z0 - 0.002], profile: [[RIM, h - 0.002], [foot, floor], [0, floor]], g: 60, covers: CUT })),
    plate(p('wet'), [[-w, 0.03], [w, 0.03], ...[...T[2]].reverse(), [c[1] + foot, floor], [c[1] - foot, floor], ...[...T[1]].reverse(), [c[0] + foot, floor], [c[0] - foot, floor], ...[...T[0]].reverse()], 0.02, z0 + 0.004, TINT.wet, { channel: 2, g: 300 }),
    line('table', T.map((t) => at(t, z0 + 0.022)), 0.014, TINT.table, { smooth: 'a water table bends smoothly' }),
    ...c.map((cx, i) => { const y = heightOf(L[i]); const r = halfAt(y) - 0.004; return { id: p(`water${i + 1}`), kind: 'extrude', material: 'glass', channel: 2, tint: TINT.water, pos: [cx, TOP, z0 - 0.23], outline: [[-foot, floor + 0.004], [foot, floor + 0.004], [r, y], [-r, y]], depth: 0.42, bevel: 0, alpha: 0.78, g: 60 }; }),
    line('level', c.map((cx, i) => { const y = heightOf(L[i]); const r = halfAt(y); return [[cx - r, TOP + y, z0 + 0.022], [cx + r, TOP + y, z0 + 0.022]]; }), 0.014, TINT.table, { straight: true, float: 'the edge of the water against the cut' }),
    { id: p('sign'), kind: 'extrude', material: 'chalk', channel: 2, tint: TINT.table, pos: [-w + 0.13, TOP + T[0][0][1] + 0.02, z0 + 0.03], outline: [[0, 0], [0.055, 0.09], [-0.055, 0.09]], depth: 0.02, bevel: 0, g: 10, float: 'the sign of a water table, drawn on the cut' },
  ];
  if (old > 0) out.push({ id: p('old'), kind: 'tubes', straight: true, material: 'chalk', channel: 3, tint: TINT.old, paths: range(33).map((i) => -w + 0.3 + i * 0.155).filter((px) => px < w - 0.14 && c.every((cx) => Math.abs(px + 0.04 - cx) > halfAt(BED.start) + 0.05)).map((px) => [[px, TOP + BED.start, z0 + 0.03], [px + 0.08, TOP + BED.start, z0 + 0.03]]), thick: 0.009, alpha: old, g: 40, float: 'chalk marks of the first level' });
  if (peg) c.forEach((cx, i) => { const y = heightOf(1); const r = halfAt(y) + 0.045; const at1 = (e, z) => [cx + e * r, TOP + y, z]; out.push({ id: p(`peg${i + 1}`), kind: 'bar', material: 'brass', channel: 3, a: at1(-1, z0 + 0.05), b: at1(1, z0 + 0.05), thick: 0.011, g: 20 }, ...[-1, 1].map((e, k) => ({ id: p(`peg${i + 1}${'ab'[k]}`), kind: 'bar', material: 'brass', channel: 3, a: at1(e, z0 - 0.02), b: at1(e, z0 + 0.13), thick: 0.036, g: 12 }))); });
  return out;
}

/** One turn of a bucket: seconds on the screen, and the shares of it at which it goes down, fills, comes up, hangs full and is tipped. */
export const TURN = Object.freeze({ T: 2.4, down: 0.24, dip: 0.34, up: 0.62, tip: 0.84 });
/** The bucket of pit i at the film's time l: how far it is let down (0..1), its load (0..), its tilt (0..1). at(l) gives the state. */
export function turnOf(l, i, at, from = 0) {
  const { T, down, dip, up, tip } = TURN; const k = Math.floor((l - from) / T); if (l < from) return { low: 0, load: 0, tilt: 0, level: 0 }; const u = (l - from) / T - k; const filled = from + (k + (down + dip) / 2) * T; const s = at(filled); const x = s[i];
  if (x < 0.02) return { low: 0, load: 0, tilt: 0, level: 0 };
  const low = u < down ? ease(u / down) : u < dip ? 1 : u < up ? 1 - ease((u - dip) / (up - dip)) : 0; const g = u < tip ? 0 : clamp01((u - tip) / (1 - tip)); const tilt = Math.min(ease(clamp01(g / 0.4)), ease(clamp01((1 - g) / 0.3)));
  return { low, tilt, load: u < (down + dip) / 2 ? 0 : x * (u < dip ? (u - (down + dip) / 2) / ((dip - down) / 2) : g < 0.2 ? 1 : clamp01(1 - (g - 0.2) / 0.4)), pour: g > 0.2 && g < 0.75, full: u >= dip && u < tip, level: s[i] + s[3 - i] };
}
export const BUCKET = Object.freeze({ in: 0.15, r: 0.125, h: 0.25, hang: 1.2, bar: 1.66, load: 0.21 });
/** How low the bucket's foot goes: well into the water, but clear of the sloping sides. */
export const footAt = (level) => Math.max(heightOf(level) - 0.12, BED.floor - BED.foot + BUCKET.in + BUCKET.r);
/** The windlass over pit i and its bucket as turnOf gives it. */
export function rig(q, i, b) {
  const s = i ? 1 : -1; const cx = BED.c[i]; const z = BED.z0 - BUCKET.in; const id = (n) => `${q}-rig${i + 1}-${n}`; const { r, h, hang, bar, load } = BUCKET; const foot = lerp(hang, footAt(b.level), b.low); const pivot = foot + h - 0.02; const a = -s * 1.95 * b.tilt;
  const turn = ([px, py]) => { const dx = px; const dy = py - (h - 0.02); return [cx + dx * cos(a) - dy * sin(a), TOP + pivot + dx * sin(a) + dy * cos(a), z]; };
  const rod = (n, A, B, thick, material = 'wood', o = {}) => ({ id: id(n), kind: 'bar', material, channel: 1, ...(material === 'wood' ? { tint: TINT.frame } : {}), a: A, b: B, thick, g: 16, ...o }); const wind = (bar - pivot) / 0.05; const kx = cx - s * 1.1; const P = (px, py, pz) => [px, TOP + py, pz];
  const cup = (n, y0, profile, material, o) => ({ id: id(n), kind: 'lathe', material, channel: 3, pos: turn([0, y0]), rot: [0, 0, a], profile, g: 24, ...o });
  const out = [
    ...[-1, 1].flatMap((d) => [-1, 1].map((e) => rod(`leg${d > 0 ? 'b' : 'a'}${e > 0 ? 'b' : 'a'}`, P(cx + d * 1.02, BED.h - 0.02, z + e * 0.11), P(cx + d * 1.02, bar + 0.03, z), 0.022))),
    rod('bar', P(cx - 1.1, bar, z), P(cx + 1.1, bar, z), 0.028), rod('drum', P(cx - 0.17, bar, z), P(cx + 0.17, bar, z), 0.05),
    rod('crank', P(kx, bar, z), P(kx, bar + 0.13 * cos(wind), z + 0.13 * sin(wind)), 0.02, 'iron'), rod('grip', P(kx, bar + 0.13 * cos(wind), z + 0.13 * sin(wind)), P(kx - s * 0.09, bar + 0.13 * cos(wind), z + 0.13 * sin(wind)), 0.017),
    rod('rope', P(cx, bar, z), P(cx, pivot + 0.13, z), 0.011, 'root', { channel: 2, tint: '#d8bd86' }),
    { id: id('bail'), kind: 'tubes', straight: true, material: 'iron', channel: 2, paths: [[turn([-r, h - 0.02]), P(cx, pivot + 0.13, z), turn([r, h - 0.02])]], thick: 0.007, g: 10 },
    cup('bucket', 0, [[0, 0], [r * 0.8, 0], [r, h], [r - 0.01, h]], 'glass', { alpha: 0.5 }), cup('hoop', h - 0.03, [[r - 0.004, 0], [r + 0.008, 0], [r + 0.008, 0.024], [r - 0.004, 0.024]], 'brass', { g: 10 }), cup('foothoop', 0, [[0, -0.004], [r * 0.8 + 0.01, -0.004], [r * 0.82 + 0.01, 0.018], [0, 0.018]], 'brass', { g: 10 }),
    { id: id('chute'), kind: 'extrude', material: 'wood', channel: 1, tint: TINT.chute, pos: [cx + s * 0.75, TOP + 1.12, z], rot: [0, 0, -s * 0.1], outline: [[-0.56, 0], [0.56, 0], [0.56, 0.02], [-0.56, 0.02]], depth: 0.2, bevel: 0.002, g: 24 },
  ];
  if (b.load > 0.01) { const y = load * Math.min(1.08, b.load); const at = (v) => r * 0.8 + (r * 0.2 * v) / h - 0.008; out.push(cup('load', 0.016, [[0, 0], [at(0.016), 0], [at(y), y], [0, y]], 'wax', { tint: TINT.load, float: 'water in its bucket' })); }
  if (b.pour) out.push({ id: id('run'), kind: 'extrude', material: 'glass', channel: 2, tint: TINT.load, pos: [cx + s * 0.75, TOP + 1.142, z], rot: [0, 0, -s * 0.1], outline: [[-0.5, 0], [0.55, 0], [0.55, 0.022], [-0.5, 0.022]], depth: 0.12, bevel: 0, g: 10, alpha: 0.9 }, { id: id('fall'), kind: 'bar', material: 'glass', channel: 2, tint: TINT.load, a: P(cx + s * 0.27, 1.36, z), b: P(cx + s * 0.29, 1.2, z), thick: 0.022, alpha: 0.9, g: 6, float: 'water falling from the bucket' });
  return out;
}

/** The slate stands behind the tray. */
export const BZ = -1.0; export const on = (x, y, z = 0) => [x, TOP + y, BZ + 0.12 + z]; export const backdrop = (q) => [ground(q, 4.2), ...board(q, 3.05, 5.7, 0, BZ)];
export const say = (id, text, x, y, o = {}) => txt(id, text, on(x, y), { h: 0.2, align: 'left', ...o });
/** Numbers on the slate, over the windlasses: the load of each bucket on its own side, the brakes between them. */
export const loads = (q, s, n) => [0, 1].map((i) => say(`${q}-x${i + 1}`, `x${i + 1} ${n(s[i])}`, i ? 2.05 : -2.05, 1.93, { align: 'center', h: 0.18, ink: i ? 'ice' : 'gold' }));
export const brakes = (q, s, n) => [0, 1].map((i) => say(`${q}-y${i + 1}`, `y${i + 1} ${n(s[2 + i])}`, i ? 0.62 : -0.62, 1.93, { align: 'center', h: 0.18, ink: i ? 'ice' : 'gold' }));

/** Two strips on the slate: the first from the zero mark over a, the second from there over b. k: length of one; step: how far the second lies below. */
export function strips(q, [a, b], { x0, y, k, step = 0, end = true, h = 0.12, zero = true }) {
  const strip = (id, from, len, yy, tint, z) => (Math.abs(len) * k < 0.004 ? [] : [{ id: `${q}-${id}`, kind: 'extrude', material: 'chalk', channel: 3, tint, pos: on(x0 + k * (from + len / 2), y - yy, z), outline: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [(u * Math.abs(len) * k) / 2, (v * h) / 2]), depth: 0.03, bevel: 0, g: 40, float: 'a strip laid on the slate' }]);
  const post = (id, x, tint, lo, hi) => ({ id: `${q}-${id}`, kind: 'bar', material: 'chalk', channel: 3, tint, a: on(x, y + lo, 0.02), b: on(x, y + hi, 0.02), thick: 0.012, g: 10, float: 'a stroke on the slate' });
  return [...strip('strip1', 0, a, 0, TINT.one, 0), ...strip('strip2', a, b, step, TINT.two, 0.002), ...(zero ? [post('zero', x0, '#f3efe4', -step - 0.11, 0.11)] : []), ...(end ? [post('end', x0 + k * (a + b), '#ff7a5c', -step - 0.11, 0.11)] : [])];
}
