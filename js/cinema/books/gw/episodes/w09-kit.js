/**
 * Film w09 (book gw): the things it draws, on w01's kit (read only). Built as the real things are (sources in the film's credit):
 * - an undershot wheel: a horizontal axle, two rims with float boards between them, driven in its lowest quarter by water let out under a gate.
 *   The rims stand out past the boards, so that a brake shoe can bear on them;
 * - a shoe of wood cut to the curve of the rim, hung from a lever; the lever's other end stands on a cork float in a side tank;
 * - the tank: a glass jar on a stone arch, a brass ring at the level where the shoe touches, a tap that always leaks;
 * - the tank is filled in one of two ways: by drops the wheel flings when it runs over the line, or by a side channel from the stream itself.
 * While the shoe is off the rim the float rides on the water. Once the shoe touches, the float can rise no more: the water climbs over it, and
 * what stands over the ring is what presses. So the picture is the law: push = strength x [level - ring]+.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof } from './w01-kit.js';
import { board } from '../../../../core/cinema/props.js';
import * as V from './w09-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof };
const { PI, sin, cos, asin, min, max } = Math;
export const TINT = Object.freeze({ stone: '#8f867a', pale: '#b9b0a2', dark: '#5f5850', water: '#2f9fe8', foam: '#e8f6ff', wood: '#8a6239', deep: '#6d4a2a', iron: '#5b626b', dull: '#7d6a3c', lit: '#ffd873', cork: '#d8a869', hot: '#ff7a3c' });
const snap = (v, s = 0.01) => Math.round(v / s) * s;
const ex = (id, material, tint, pos, outline, depth, o = {}) => ({ id, kind: 'extrude', material, channel: 1, tint, pos, outline, depth, bevel: 0.008, g: 50, ...o });
const box = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
const from = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const water = (id, pos, outline, depth, o = {}) => ({ id, kind: 'extrude', material: 'wax', channel: 2, tint: TINT.water, pos, outline, depth, bevel: 0, g: 40, ...o });
const mixHex = (a, b, u) => `#${[1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), snap(clamp01(u), 0.1))).toString(16).padStart(2, '0')).join('')}`;

/** The measures of the rig: x from its middle, y from the floor. */
export const RG = Object.freeze({ wx: -0.42, wy: 1.12, R: 0.92, half: 0.2, tx: 1.45, tb: 0.44, tr: 0.42, tall: 1.5, lift: 0.55, px: 0.7, ly: 2.56, head: 2.2, hx0: -2.3, hx1: -1.46, race: 0.06 });
/** The height of the water over the tank's foot for a level y. */
export const levelH = (y) => 0.05 + RG.lift * max(y, 0);
/** How far the shoe stands off the rim at a tank level y: nought once the level is at the ring. */
export const gapOf = (y, Om = V.P.Om) => (RG.lift * max(Om - max(y, 0), 0) * (RG.px - RG.wx)) / (RG.tx - RG.px);

/** A wheel of radius R at c, turned by `angle` (against the clock, for the water runs to the right under it). */
export function wheel(id, c, angle, { R = RG.R, half = RG.half, n = 10, lit = false } = {}) {
  const [x, y, z] = c; const spokes = range(n).map((i) => { const a = (2 * PI * i) / n; return [0.09, R - 0.05].map((r) => [r * cos(a), r * sin(a)]); });
  return [
    ...[-1, 1].map((s) => ({ id: `${id}-rim${s < 0 ? "a" : "b"}`, kind: 'ring', material: 'wood', channel: 1, tint: TINT.wood, pos: [x, y, z + s * half], radius: R - 0.045, thick: 0.045, g: 60 })),
    { id: `${id}-spokes`, kind: 'tubes', material: 'wood', channel: 1, tint: TINT.deep, straight: true, thick: 0.024, pos: c, rot: [0, 0, angle], g: 120, paths: [-1, 1].flatMap((s) => spokes.map(([p, q]) => [[p[0], p[1], s * half], [q[0], q[1], s * half]])) },
    ...range(n).map((i) => ex(`${id}-board${i}`, 'wood', i === 0 ? '#e9c07a' : '#a87a48', c, from(R * 0.66, -0.02, R - 0.05, 0.02), 2 * half - 0.05, { rot: [0, 0, angle + (2 * PI * i) / n], g: 16, bevel: 0.004 })),
    { id: `${id}-hub`, kind: 'lathe', material: 'wood', channel: 1, tint: lit ? '#c98f4a' : TINT.deep, pos: [x, y, z - half - 0.16], rot: [PI / 2, 0, 0], g: 30, profile: [[0, 0], [0.05, 0], [0.05, 0.1], [0.12, 0.13], [0.12, 2 * half + 0.19], [0.05, 2 * half + 0.22], [0.05, 2 * half + 0.32], [0, 2 * half + 0.32]] },
  ];
}
/** Two timber trestles that carry the axle. */
const bearings = (id, [x, y, z], half = RG.half) => [-1, 1].map((s) => ({ id: `${id}-trestle${s < 0 ? "a" : "b"}`, kind: 'tubes', material: 'wood', channel: 1, tint: TINT.deep, straight: true, thick: 0.035, g: 40, paths: [[[x - 0.34, TOP + 0.02, z + s * (half + 0.17)], [x, y - 0.03, z + s * (half + 0.13)]], [[x + 0.34, TOP + 0.02, z + s * (half + 0.17)], [x, y - 0.03, z + s * (half + 0.13)]]] }));

/** A bell under a small arm on a post; it swings, brightens and sends out rings of sound while it rings. */
export function bell(id, top, h, { on = false, t = 0, foot, n = '' } = {}) {
  const sw = on ? 0.32 * sin(t * 9) : 0; const r = h * 0.5; const lip = [top[0] + h * sin(sw), top[1] - h * cos(sw), top[2]]; const px = top[0] - r - 0.14;
  const wave = (k) => range(9).map((i) => { const a = -0.55 + (1.1 * i) / 8; const q = r + 0.14 + 0.13 * k; return [q * cos(a), q * sin(a), 0]; });
  return [
    { id: `${id}-bell${n}`, kind: 'lathe', material: 'brass', channel: 2, tint: on ? TINT.lit : TINT.dull, pos: lip, rot: [0, 0, sw], g: 60, profile: [[r * 0.92, 0], [r, 0.02 * h], [r * 0.96, 0.1 * h], [r * 0.72, 0.36 * h], [r * 0.6, 0.66 * h], [r * 0.46, 0.86 * h], [r * 0.18, 0.96 * h], [0, h]] },
    bar(`${id}-tongue${n}`, [top[0], top[1] - 0.05 * h, top[2]], [lip[0] - 0.7 * r * sin(sw * 2), lip[1] - 0.05, lip[2]], 'iron', 0.045 * h, { channel: 2, g: 10 }),
    { id: `${id}-gallows${n}`, kind: 'tubes', material: 'wood', channel: 1, tint: TINT.deep, straight: true, thick: 0.03, g: 24, paths: [[[px, foot, top[2]], [px, top[1] + 0.03, top[2]]], [[px - 0.05, top[1] + 0.03, top[2]], [top[0] + 0.12, top[1] + 0.03, top[2]]]] },
    ...(on ? [-1, 1].map((s) => ({ id: `${id}-sound${n}${s < 0 ? "a" : "b"}`, kind: 'tubes', material: 'brass', channel: 2, tint: TINT.lit, smooth: 'a ring of sound', thick: 0.014, g: 16, pos: [top[0], top[1] - h * 0.55, top[2]], rot: [0, s > 0 ? 0 : PI, 0], paths: [0, 1].map(wave), float: 'rings of sound in the air' })) : []),
  ];
}

/** The slate over the rig: the wheel's speed as it was, against the gold line at which the bell rings. */
export const BD = Object.freeze({ w: 3.7, h: 0.86, y: 3.5, top: 1.35 });
export function slateOf(id, cx, r, t, { T, z = -0.85, zoom = 1 } = {}) {
  const w = BD.w; const x0 = cx - w / 2 + 0.12; const y0 = TOP + BD.y - BD.h / 2 + 0.09; const X = (u) => x0 + ((w - 0.24) * u) / T; const Yv = (v) => y0 + ((BD.h - 0.18) * clamp01(max(v, 0) / BD.top)); const front = z + 0.05;
  const b = board(id, { pos: [cx, TOP + BD.y, z], size: [w, BD.h], floorY: null }); const step = T / 90; const n = Math.floor(min(max(t, 0), T) / step); const pts = range(n + 1).map((i) => [X(i * step), Yv(V.stateOf(r, i * step).x), front]);
  const loud = []; for (let i = 0; i < n; i += 1) { if (V.stateOf(r, i * step).x > r.G) { if (loud.at(-1)?.at(-1) !== pts[i]) loud.push([pts[i]]); loud.at(-1).push(pts[i + 1]); } }
  return [...b.pieces,
    ...[-1, 1].map((s) => bar(`${id}-pole${s < 0 ? "a" : "b"}`, [cx + s * w * 0.47, TOP, z - 0.07], [cx + s * w * 0.47, TOP + BD.y + BD.h / 2, z - 0.07], 'wood', 0.035, { tint: TINT.deep, g: 20 })),
    bar(`${id}-line`, [x0, Yv(r.G), front], [x0 + w - 0.24, Yv(r.G), front], 'brass', 0.022 * zoom, { tint: '#f0b03c', g: 20 }),
    ...(n > 1 ? [{ id: `${id}-trace`, kind: 'tubes', material: 'chalk', channel: 1, smooth: 'a line of chalk drawn as time runs', thick: 0.026 * zoom, g: 60, paths: [pts] }] : []),
    ...(loud.length ? [{ id: `${id}-loud`, kind: 'tubes', material: 'brass', channel: 2, tint: TINT.lit, smooth: 'the same line where the bell rang', thick: 0.042 * zoom, g: 40, paths: loud }] : []),
  ];
}

const DROP = 0.045; // one drop is flung in this much of the model's time
/** The path of a flung drop, u from 0 (leaving the boards) to 1 (over the mouth of the tank). */
export const flight = (u) => [lerp(RG.wx + 0.68, RG.tx - 0.12, u), 0.46 + 4.35 * u - 2.75 * u * u];
/** The drops in the air at time t: each left the wheel at a moment when it ran over the line, and flies for the lag s. */
export function dropsOf(r, t) {
  const out = []; const s = r.p.s; for (let j = max(0, Math.ceil((t - s) / DROP)); j * DROP <= t; j += 1) { const over = V.stateOf(r, j * DROP).x - r.G; if (over <= 0) continue; const k = 1 + Math.floor(over * 5); for (let q = 0; q < k; q += 1) out.push({ u: clamp01((t - j * DROP) / s), j: j * 7 + q }); }
  return out;
}

/**
 * The whole rig round x = cx at the model's time t (before 0 the gate is shut). r: its run (V.runOf). own: which brake. now: seconds of film, for foam.
 * name: letters on the head tank. brake: false leaves the tank, the lever and the shoe away.
 */
export function rig(id, cx, r, t, { now = 0, brake = true, slate = null, zoom = 1 } = {}) {
  const S = V.stateOf(r, t); const { p, own } = r; const X = (x) => cx + x; const Y = (y) => TOP + y; const I = t > 0 ? V.streamAt(r.I, t) : 0; const open = t > 0 ? clamp01(t / 0.12) : 0;
  const mouth = snap((0.05 + 0.075 * I) * open, 0.005); const angle = 2 * PI * V.turns(S.path); const on = S.x > r.G; const c = [X(RG.wx), Y(RG.wy), 0]; const flow = now * 1.5;
  const head = [
    ex(`${id}-base`, 'stone', TINT.dark, [X((RG.hx0 + RG.hx1) / 2), Y(0), -0.1], box(RG.hx1 - RG.hx0, 0.06), 0.96),
    ex(`${id}-back`, 'stone', TINT.stone, [X((RG.hx0 + RG.hx1) / 2), Y(0.05), -0.53], box(RG.hx1 - RG.hx0, RG.head - 0.05), 0.1, { g: 80 }),
    ex(`${id}-end`, 'stone', TINT.stone, [X(RG.hx0 + 0.05), Y(0.05), -0.1], box(0.1, RG.head - 0.05), 0.76, { g: 50 }),
    ex(`${id}-lip`, 'stone', TINT.pale, [X((RG.hx0 + RG.hx1) / 2), Y(0.05), 0.33], box(RG.hx1 - RG.hx0, 0.34), 0.1, { g: 50 }),
    water(`${id}-store`, [X((RG.hx0 + RG.hx1) / 2 + 0.04), Y(0.06), -0.1], box(RG.hx1 - RG.hx0 - 0.12, RG.head - 0.2), 0.74, { g: 120 }),
    ex(`${id}-gate`, 'iron', TINT.iron, [X(RG.hx1 + 0.01), Y(0.06 + mouth), -0.1], box(0.05, RG.head - 0.02 - mouth), 0.72, { g: 60 }),
    ex(`${id}-sill`, 'stone', TINT.dark, [X((RG.hx1 + 1.0) / 2), Y(0), 0], box(1.0 - RG.hx1, 0.055), 0.86, { g: 60 }),
    ex(`${id}-kerb`, 'stone', TINT.pale, [X((RG.hx1 + 1.0) / 2), Y(0), -0.4], box(1.0 - RG.hx1, 0.2), 0.08, { g: 40 }),
  ];
  const run = open > 0 ? [water(`${id}-jet`, [X((RG.hx1 + 1.02) / 2), Y(0.056), 0], box(1.02 - RG.hx1, max(mouth + 0.05, 0.05)), 0.7, { g: 90 }),
    { id: `${id}-foam`, kind: 'spheres', material: 'water', channel: 2, tint: TINT.foam, radius: 0.022, g: 90, float: 'foam carried on the running water', points: range(18).map((j) => [X(RG.hx1 + 0.06 + ((hash(j, 3) * 2.4 + flow) % 2.4)), Y(0.056 + mouth + 0.05), (hash(j, 8) - 0.5) * 0.6]) }] : [];
  const mill = [...wheel(id, c, angle, { lit: on }), ...bearings(id, c), ...bell(id, [X(-1.62), Y(RG.head + 0.72), -0.53], 0.5 * (zoom > 1 ? 1.15 : 1), { on, t: now, foot: Y(RG.head - 0.02) })];
  const plate = slate ? slateOf(`${id}-sl`, cx, r, t, { ...slate, zoom }) : [];
  if (!brake) return [...head, ...run, ...mill, ...plate];

  const h = snap(levelH(S.y), 0.01); const over = max(S.y - p.Om, 0); const ride = RG.lift * min(max(S.y, 0), p.Om); const gap = gapOf(S.y, p.Om); const ang = asin((ride - RG.lift * p.Om) / (RG.tx - RG.px)); const L = [RG.px - RG.wx + 0.14, RG.tx - RG.px + 0.12];
  const fy = RG.tb + 0.05 + ride; const shoeR = RG.R + 0.005; const arc = (q, a0, a1) => range(13).map((i) => { const a = lerp(a0, a1, i / 12); return [q * cos(a), q * sin(a)]; }); const a0 = PI / 2 - 0.5; const a1 = PI / 2 + 0.5;
  const endY = RG.ly + sin(ang) * (RG.tx - RG.px); const leftY = RG.ly - sin(ang) * (RG.px - RG.wx);
  const side = [
    ex(`${id}-arch`, 'stone', TINT.dark, [X(RG.tx), Y(0), 0], [[-0.5, 0], [-0.5, RG.tb], [0.5, RG.tb], [0.5, 0]], 0.9, { g: 70 }),
    { id: `${id}-tank`, kind: 'lathe', material: 'glass', channel: 2, tint: '#7d95a0', pos: [X(RG.tx), Y(RG.tb), 0], g: 70, profile: [[0, 0], [RG.tr, 0], [RG.tr, RG.tall], [RG.tr * 1.05, RG.tall + 0.03], [RG.tr * 0.95, RG.tall + 0.03], [RG.tr * 0.95, 0.04], [0, 0.04]] },
    ...(h > 0.065 ? [{ id: `${id}-fill`, kind: 'lathe', material: 'wax', channel: 2, tint: '#2f9fe8', pos: [X(RG.tx), Y(RG.tb + 0.045), 0], g: 80, profile: [[0, 0], [RG.tr * 0.9, 0], [RG.tr * 0.9, h - 0.045], [0, h - 0.045]] },
      { id: `${id}-top`, kind: 'water', material: 'water', channel: 2, tint: '#7ccaff', pos: [X(RG.tx), Y(RG.tb + h + 0.005), 0], radius: RG.tr * 0.9, g: 30 }] : []),
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, tint: TINT.lit, pos: [X(RG.tx), Y(RG.tb + levelH(p.Om)), 0], rot: [PI / 2, 0, 0], radius: RG.tr * 1.035, thick: 0.02, g: 40 },
    { id: `${id}-float`, kind: 'lathe', material: 'wood', channel: 1, tint: TINT.cork, pos: [X(RG.tx), Y(fy), 0], g: 40, profile: [[0, 0], [0.37, 0], [0.392, 0.03], [0.392, 0.15], [0.37, 0.18], [0, 0.18]] },
    bar(`${id}-rod`, [X(RG.tx), Y(fy + 0.16), 0], [X(RG.tx), Y(endY), 0], 'iron', 0.022, { tint: '#9aa3ad', g: 20 }),
    bar(`${id}-spout`, [X(RG.tx), Y(RG.tb + 0.07), RG.tr - 0.04], [X(RG.tx), Y(RG.tb + 0.07), RG.tr + 0.13], 'brass', 0.03, { g: 10 }),
    ...(S.y > 0.04 ? [bar(`${id}-leak`, [X(RG.tx), Y(0.005), RG.tr + 0.12], [X(RG.tx), Y(RG.tb + 0.07), RG.tr + 0.12], 'wax', 0.008 + 0.012 * min(S.y, 2.4), { tint: '#63bdf5', channel: 2, g: 12 })] : []),
  ];
  const lever = [
    ...[-1, 1].map((s) => bar(`${id}-fork${s < 0 ? "a" : "b"}`, [X(RG.px), Y(0.0), s < 0 ? -0.66 : 0.5], [X(RG.px), Y(RG.ly + 0.06), s < 0 ? -0.66 : 0.5], 'wood', 0.04, { tint: TINT.deep, g: 20 })),
    bar(`${id}-pin`, [X(RG.px), Y(RG.ly), -0.72], [X(RG.px), Y(RG.ly), 0.56], 'iron', 0.03, { tint: '#9aa3ad', g: 14 }),
    ex(`${id}-lever`, 'wood', '#b5813f', [X(RG.px), Y(RG.ly), 0], from(-L[0], -0.05, L[1], 0.05), 0.12, { rot: [0, 0, ang], g: 60 }),
    bar(`${id}-hanger`, [X(RG.wx), Y(leftY), 0], [X(RG.wx), Y(RG.wy + shoeR + 0.05 + gap), 0], 'iron', 0.06, { tint: '#9aa3ad', g: 30 }),
    bar(`${id}-strap`, [X(RG.wx), Y(RG.wy + shoeR + 0.16 + gap), -0.24], [X(RG.wx), Y(RG.wy + shoeR + 0.16 + gap), 0.24], 'iron', 0.035, { tint: '#9aa3ad', g: 12 }),
    ex(`${id}-shoe`, 'wood', mixHex('#c98f4a', TINT.hot, p.b * over * 1.2), [X(RG.wx), Y(RG.wy + gap), 0], [...arc(shoeR, a0, a1), ...arc(shoeR + 0.15, a1, a0)], 0.52, { g: 60 }),
  ];
  const feed = own ? (() => { const pts = dropsOf(r, t).map((q) => { const f = flight(q.u); return [X(f[0] + 0.05 * (hash(q.j, 2) - 0.5)), Y(f[1] + 0.07 * (hash(q.j, 4) - 0.5)), 0.24 * (hash(q.j, 6) - 0.5)]; }); return pts.length ? [{ id: `${id}-drops`, kind: 'spheres', material: 'water', channel: 2, tint: TINT.foam, points: pts, radius: 0.032, g: 50, float: 'drops flung by the wheel' }] : []; })() : channel(id, cx, p, t, I);
  return [...head, ...run, ...mill, ...plate, ...side, ...lever, ...feed];
}
/** The side channel: a wooden trough from the head tank, behind the wheel, to the mouth of the side tank; its water needs the lag s to come through. */
function channel(id, cx, p, t, I) {
  const A = [cx + RG.hx1 - 0.03, -0.42]; const B = [cx + RG.tx - 0.1, -0.29]; const len = Math.hypot(B[0] - A[0], B[1] - A[1]); const yaw = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); const y = TOP + RG.tb + RG.tall + 0.1; const rot = [0, yaw, 0]; const mid = (u) => [lerp(A[0], B[0], u), y, lerp(A[1], B[1], u)];
  const front = t <= 0 ? 0 : p.s > 0 ? clamp01(t / p.s) : 1; const U = [[-0.1, 0], [0.1, 0], [0.1, 0.13], [0.075, 0.13], [0.075, 0.025], [-0.075, 0.025], [-0.075, 0.13], [-0.1, 0.13]]; const turn = [0, yaw + PI / 2, 0]; const wet = snap(front * len, 0.02);
  return [
    ex(`${id}-trough`, 'wood', TINT.wood, mid(0.5), U, len, { rot: turn, g: 70 }),
    ...[0.22, 0.6].map((u, k) => { const q = mid(u); return bar(`${id}-prop${k}`, [q[0], TOP, q[2] - 0.04], [q[0], y, q[2] - 0.04], 'wood', 0.026, { tint: TINT.deep, g: 16 }); }),
    ...(wet > 0.03 ? [water(`${id}-side`, mid(wet / len / 2), from(-0.07, 0.024, 0.07, 0.125), wet, { rot: turn, g: 60 })] : []),
    ...(front >= 1 ? [bar(`${id}-pour`, [B[0] + 0.01, y + 0.06, B[1]], [B[0] + 0.05, TOP + RG.tb + 0.06, B[1] + 0.02], 'wax', 0.018 + 0.016 * I, { tint: '#63bdf5', channel: 2, g: 20, float: 'water falling from the side channel' })] : []),
  ];
}

// ---- many bells on a rack ----------------------------------------------------------------------------------------------------------------
/** Small bells in rows: cols a row, gap wide; lit(i) says which one rings. */
export function rack(id, n, { cols, gap, x = 0, y, z = 0, size = 0.2, row = 0.46, half = null, n: tag = '', lit }) {
  const rows = Math.ceil(n / cols); const ends = half ?? ((cols - 1) * gap) / 2 + 0.22;
  return [
    ...range(rows).map((k) => bar(`${id}-shelf${tag}${k}`, [x - ends, y - k * row + size + 0.03, z], [x + ends, y - k * row + size + 0.03, z], 'wood', 0.026, { tint: TINT.deep, g: 30 })),
    ...range(n).map((i) => { const k = Math.floor(i / cols); const inRow = min(cols, n - k * cols); const px = x + ((i % cols) - (inRow - 1) / 2) * gap; const on = lit(i); const r = size * 0.55; return { id: `${id}-bell${tag}${i}`, kind: 'lathe', material: 'brass', channel: 2, tint: on ? TINT.lit : '#4d4531', pos: [px, y - k * row, z], g: 14, profile: [[r * 0.94, 0], [r, 0.02], [r * 0.7, size * 0.4], [r * 0.5, size * 0.85], [0.02, size], [0.02, size + 0.03], [0, size + 0.03]] }; }),
  ];
}
export const uprights = (id, x, half, top, z = 0) => [-1, 1].map((s) => bar(`${id}-upright${s < 0 ? "a" : "b"}`, [x + s * half, TOP, z], [x + s * half, top, z], 'wood', 0.045, { tint: TINT.deep, g: 30 }));

// ---- two cords over a board: the brake that is needed and the brake that is given ----------------------------------------------------------
export const CD = Object.freeze({ w: 4.0, h: 3.1, I: 3, B: 3.4, x0: -1.75, y0: TOP + 1.1, sx: 1.18, sy: 0.72 });
export const cordAt = (I, v) => [CD.x0 + CD.sx * I, CD.y0 + CD.sy * v];
export function cords(id, { need = 0, give = 0, I = null } = {}) {
  const cy = CD.y0 + CD.h / 2 - 0.52; const z = -0.05; const b = board(id, { pos: [0, cy, z], size: [CD.w, CD.h], floorY: TOP }); const front = z + 0.08; const from0 = V.LEAST; const dry = (V.P.g * V.P.Om) / V.P.d;
  const line = (n, f, i0, u, tint, th) => { const a = cordAt(i0, f(i0)); const i1 = lerp(i0, CD.I, clamp01(u)); const e = cordAt(i1, f(i1)); return u > 0.01 ? [bar(`${id}-${n}`, [...a, front], [...e, front], 'root', th, { tint, g: 60, channel: 2 }), ...[a, e].map((q, k) => bar(`${id}-${n}peg${k}`, [...q, z], [...q, front + 0.07], 'brass', 0.035, { g: 8 }))] : []; };
  const mark = I === null ? [] : (() => { const n = cordAt(I, V.needed(I)); const g = cordAt(I, V.given(I)); return [
    bar(`${id}-cursor`, [n[0], n[1] - 0.14, front + 0.05], [n[0], g[1] + 0.14, front + 0.05], 'iron', 0.018, { tint: '#aeb7c1', g: 20 }),
    bar(`${id}-spare`, [n[0], n[1], front + 0.05], [g[0], g[1], front + 0.05], 'gold', 0.04, { g: 30, channel: 3 })]; })();
  return [...b.pieces, bar(`${id}-axis`, [...cordAt(0, 0), front - 0.03], [...cordAt(CD.I + 0.06, 0), front - 0.03], 'chalk', 0.012, { g: 30 }),
    ...line('need', V.needed, from0, need, '#f1ead9', 0.03), ...line('give', V.given, dry, give, '#ff8a3a', 0.036), ...mark];
}

// ---- two wheels that brake each other -------------------------------------------------------------------------------------------------------
export const TW = Object.freeze({ x: Object.freeze([-1.2, 1.2]), y: TOP + 0.86, R: 0.72, half: 0.15, beam: TOP + 2.75 });
/** b: a run of B.rivals; s its time (or -1). news 0..1: how far the brake's word has run along the crossing cords. */
export function twins(id, b, s, { now = 0 } = {}) {
  const m = min(b.X.length - 1, max(0, Math.round(s / b.h))); const x = s > 0 ? b.X[m] : 0; let path = 0; if (s > 0) for (let k = 0; k < m; k += 10) path += max(b.X[k], 0) * 10 * b.h; const on = x > V.RIVAL_G; const held = s >= b.arrive; const u = s <= 0 ? -1 : clamp01(s / b.arrive); const top = TW.beam;
  return [
    ...[-1, 1].map((k) => bar(`${id}-post${k < 0 ? "a" : "b"}`, [k * 2.12, TOP, -0.35], [k * 2.12, top + 0.06, -0.35], 'wood', 0.05, { tint: TINT.deep, g: 30 })),
    ...[-0.35, 0.35].map((z, k) => bar(`${id}-beam${k}`, [-2.2, top, z], [2.2, top, z], 'wood', 0.045, { tint: TINT.wood, g: 60, ...(k ? { float: 'the front beam rests on cross-bars from the rear one' } : {}) })),
    ...TW.x.flatMap((wx, i) => { const c = [wx, TW.y, 0]; const gap = held ? 0 : 0.2; const tint = ['#e0a94a', '#58c3c9'][i]; const R = TW.R + 0.005; const arc = (q, a0, a1) => range(11).map((j) => { const a = lerp(a0, a1, j / 10); return [q * cos(a), q * sin(a)]; }); const other = TW.x[1 - i];
      const hub = [wx, TW.y, TW.half + 0.18]; const pul = [lerp(wx, other, 0.94), top - 0.02, TW.half + 0.18]; const bead = u >= 0 && u < 1 ? [lerp(hub[0], pul[0], u), lerp(hub[1], pul[1], u), hub[2]] : null;
      return [...wheel(`${id}-w${i}`, c, 2.4 * path, { R: TW.R, half: TW.half, n: 8, lit: on }), ...bearings(`${id}-w${i}`, c, TW.half),
        bar(`${id}-cord${i}`, hub, pul, 'root', 0.022, { tint, g: 40 }), ...(bead ? [{ id: `${id}-news${i}`, kind: 'spheres', material: 'gold', channel: 2, points: [bead], radius: 0.085, g: 80, float: 'a bead strung on the cord' }] : []),
        ex(`${id}-shoe${i}`, 'wood', held ? TINT.hot : '#c98f4a', [wx, TW.y + gap, 0], [...arc(R, PI / 2 - 0.5, PI / 2 + 0.5), ...arc(R + 0.13, PI / 2 + 0.5, PI / 2 - 0.5)], 0.4, { g: 40 }), bar(`${id}-strap${i}`, [wx, TW.y + R + 0.14 + gap, -0.18], [wx, TW.y + R + 0.14 + gap, 0.18], 'iron', 0.03, { tint: '#9aa3ad', g: 10 }), bar(`${id}-stem${i}`, [wx, TW.y + R + 0.1 + gap, 0], [wx, top + 0.02, 0], 'iron', 0.03, { tint: '#9aa3ad', g: 12 }),
        ...bell(id, [wx + (i ? 0.3 : -0.3), top + 0.86, 0.35], 0.5, { on, t: now, foot: top, n: i }), bar(`${id}-bridge${i}`, [wx, top, -0.35], [wx, top, 0.35], 'wood', 0.045, { tint: TINT.deep, g: 10 })]; }),
    bar(`${id}-cross`, [-2.12, top, -0.38], [-2.12, top, 0.38], 'wood', 0.04, { tint: TINT.deep, g: 10 }), bar(`${id}-cross2`, [2.12, top, -0.38], [2.12, top, 0.38], 'wood', 0.04, { tint: TINT.deep, g: 10 }),
  ];
}

// ---- the same in cells -------------------------------------------------------------------------------------------------------------------------
export const CL = Object.freeze({ y: TOP + 1.35, lamp: -1.95, now: 1.25, side: Object.freeze([-0.1, TOP + 0.55]), t1: 0.9, t2: 1.75 });
const cell = (id, c, r, tint, material, o = {}) => ({ id, kind: 'lathe', material, channel: 2, tint, pos: [c[0], c[1] - r, c[2] ?? 0], g: 70, profile: range(19).map((i) => [i % 18 ? r * sin((PI * i) / 18) : 0, r - r * cos((PI * i) / 18)]), ...o });
/** A lamp, a straight thread to the cell that says now, a second thread by way of a side cell. s: seconds since the lamp was lit. */
export function nerve(id, s, { detour = 1 } = {}) {
  const lit = s > 0; const now = s > CL.t1 && !(s > CL.t2 && detour); const held = s > CL.t2 && detour; const up = CL.y + 0.45; const fork = [-1.25, up]; const sd = CL.side;
  const straight = [[CL.lamp + 0.2, up], fork, [CL.now - 0.4, up]]; const down = [fork, [-0.85, sd[1] + 0.35], [sd[0] - 0.26, sd[1]]]; const over = [[sd[0] + 0.26, sd[1]], [0.8, sd[1] + 0.05], [CL.now - 0.02, up - 0.42]];
  const along = (path, u) => { const seg = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])); let d = clamp01(u) * seg.reduce((a, v) => a + v, 0); for (let i = 0; i < seg.length; i += 1) { if (d <= seg[i] || i === seg.length - 1) { const k = min(1, d / seg[i]); return [lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k), 0]; } d -= seg[i]; } return [...path.at(-1), 0]; };
  const beads = lit ? range(8).flatMap((k) => { const q = s - k * 0.45; if (q < 0) return []; const a = q / CL.t1; const e = q / CL.t2; return [...(a < 1 ? [along(straight, a)] : []), ...(detour && e < 1 && e > 0.16 ? [e < 0.5 ? along(down, (e - 0.16) / 0.34) : along(over, (e - 0.5) / 0.5)] : [])]; }).concat(s > 4 ? range(3).map((k) => along(straight, ((s * 1.1 + k / 3) % 1))).concat(detour ? range(4).map((k) => { const v = (s * 0.57 + k / 4) % 1; return v < 0.45 ? along(down, v / 0.45) : along(over, (v - 0.45) / 0.55); }) : []) : []) : [];
  const tube = (n, path, tint, th = 0.03) => ({ id: `${id}-${n}`, kind: 'tubes', material: 'thread', channel: 1, tint, smooth: 'a nerve fibre bends softly', thick: th, g: 60, paths: [path.map(([x, y]) => [x, y, 0])], float: 'fibres stretched between the cells' });
  const stand = (n, x, y) => ({ id: `${id}-stand${n}`, kind: 'lathe', material: 'wood', channel: 1, tint: TINT.deep, pos: [x, TOP, 0], g: 30, profile: [[0, 0], [0.16, 0], [0.16, 0.05], [0.04, 0.1], [0.035, y - TOP - 0.05], [0.08, y - TOP], [0, y - TOP]] });
  return [stand('l', CL.lamp, up - 0.2), stand('n', CL.now, up - 0.34), ...(detour ? [stand('s', sd[0], sd[1] - 0.24)] : []),
    cell(`${id}-lamp`, [CL.lamp, up], 0.22, lit ? '#fff0b8' : '#5b5648', 'glass'), cell(`${id}-now`, [CL.now, up], 0.38, now ? TINT.lit : '#5d5232', 'gold'),
    tube('straight', straight, '#e0a94a'), ...(detour ? [cell(`${id}-side`, [...sd], 0.26, s > CL.t2 * 0.5 ? '#ff8a3a' : '#7a5542', 'wax'), tube('down', down, '#e0a94a'), tube('over', over, '#d0673a', 0.036),
      { id: `${id}-foot`, kind: 'lathe', material: 'wax', channel: 2, tint: held ? TINT.hot : '#8d5a40', pos: [CL.now - 0.02, up - 0.47, 0.0], g: 20, profile: [[0, 0], [0.1, 0.02], [0.13, 0.09], [0, 0.1]], float: 'the end of the fibre pressed on the cell' }] : []),
    ...(beads.length ? [{ id: `${id}-beads`, kind: 'spheres', material: 'gold', channel: 3, points: beads.map((q) => [q[0], q[1], 0.02]), radius: 0.06, g: 80, float: 'signals running along the fibres' }] : [])];
}
