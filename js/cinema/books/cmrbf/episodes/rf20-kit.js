/**
 * Station rf20 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf19's kits (read only:
 * floor, text, slates, the upright board and its plots, rf18's cistern, rf03's stone supply basin). New here, each built as the
 * real thing is (sources in the films' credits):
 * - a branch of seed pods: two wooden posts carrying a wooden branch, ten pods hanging on short stalks (a pod splits along its
 *   seam when it dries and lets its seed fall), a low stone wall beneath with ten small wooden doors a landing seed opens;
 * - a store and its spring: rf18's cistern refilled from a stone basin on a column standing behind it, through a brass pipe and spout;
 * - a sluice: a brass outlet pipe at the cistern's foot into a wooden frame where an iron plate slides up (its lift is the signal),
 *   and, where a scene asks, a stone weir crest in the frame below the plate: water passes only through the gap above the crest;
 * - an undershot water wheel: two iron rims, iron spokes, wooden paddles, on an iron axle between wooden posts, fed at its foot
 *   by a wooden flume (Wikipedia, Water wheel: an undershot wheel is driven by water striking its lowest paddles);
 * - twin stores on one axle: two cisterns, each with its spring and sluice; the ON flume strikes the front wheel's foot from the
 *   left, the OFF flume the larger back wheel's foot from the right, so the two push the shared axle opposite ways; a brass
 *   needle on a slate dial at the axle's front end shows the net push.
 * Every level, lift, flow and angle is a computed value from the scene's own store, signal or dipole.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, drops, cistern, surfY, CS } from './rf19-kit.js';
import { supply } from './rf03-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, drops, cistern, surfY, CS };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const bar = (id, a, b, material, thick, o = {}) => ({ id, kind: 'bar', material, channel: 1, ...(o.tint ? { tint: o.tint } : {}), a, b, thick, g: o.g ?? Math.max(8, Math.round(30 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))), ...(o.float ? { float: o.float } : {}), ...sh(o) });

// ---- the branch of seed pods ----------------------------------------------------------------------------------------------------
export const PD = Object.freeze({ X0: -5.45, X1: -2.55, Z: 0.15, Y: TOP + 2.05, WALL: 0.42, N: 10, H: 0.3, STALK: 0.08 });
export const podX = (i) => PD.X0 + 0.25 + ((PD.X1 - PD.X0 - 0.5) * i) / (PD.N - 1);
const podTop = (i) => PD.Y - 0.035 - PD.STALK;
const podBottom = (i) => podTop(i) - PD.H;
const POD = [[0, 0], [0.03, 0.02], [0.055, 0.08], [0.06, 0.16], [0.05, 0.24], [0.025, 0.29], [0.008, PD.H], [0, PD.H]];
/**
 * The branch, its posts, ten pods (dropped[i]: the pod has split and is drying), seeds falling at fall[i] (0 at the pod, 1 on the
 * wall, null when none), the wall and its doors (open[i] 0..1). o.ready (0..1 each) dims pods not yet refilled.
 */
export function podBranch(id, dropped, fall, open, o = {}) {
  const out = [
    bar(`${id}-postL`, [PD.X0, TOP, PD.Z - 0.12], [PD.X0, PD.Y + 0.04, PD.Z - 0.12], 'wood', 0.07, { tint: '#5a3c22', ...o }),
    bar(`${id}-postR`, [PD.X1, TOP, PD.Z - 0.12], [PD.X1, PD.Y + 0.04, PD.Z - 0.12], 'wood', 0.07, { tint: '#5a3c22', ...o }),
    bar(`${id}-branch`, [PD.X0 - 0.05, PD.Y, PD.Z - 0.12], [PD.X1 + 0.05, PD.Y, PD.Z - 0.12], 'wood', 0.07, { tint: '#6b4a2a', ...o }),
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [(PD.X0 + PD.X1) / 2, TOP + PD.WALL / 2, PD.Z + 0.05], size: [PD.X1 - PD.X0 - 0.2, PD.WALL, 0.16], g: 80, ...sh(o) },
  ];
  for (let i = 0; i < PD.N; i += 1) {
    const x = podX(i); const ready = o.ready ? o.ready[i] : 1;
    out.push(bar(`${id}-stalk${i}`, [x, PD.Y - 0.03, PD.Z - 0.12], [x, podTop(i) + 0.005, PD.Z - 0.12], 'wood', 0.018, { tint: '#6b4a2a', g: 6, ...o }));
    out.push({ id: `${id}-pod${i}`, kind: 'extrude', material: 'leaf', channel: 2, tint: dropped[i] ? '#b38b4d' : '#6f8f3a', pos: [x, podBottom(i), PD.Z - 0.12 - 0.025], outline: [...POD.map(([r, h]) => [r, h]), ...POD.slice().reverse().map(([r, h]) => [-r, h])].filter((q, k, a) => k === 0 || q[0] !== a[k - 1][0] || q[1] !== a[k - 1][1]), depth: 0.05, bevel: 0.01, g: 26, ...sh({ ...o, alpha: (o.alpha ?? 1) * (0.25 + 0.75 * ready) }) });
    const w = clamp01(open[i] ?? 0); const hinge = x - 0.07;
    out.push({ id: `${id}-door${i}`, kind: 'slab', material: 'wood', channel: 1, tint: '#7a5634', pos: [hinge + 0.07 * Math.cos(1.3 * w), TOP + 0.19, PD.Z + 0.14 + 0.07 * Math.sin(1.3 * w)], rot: [0, -1.3 * w, 0], size: [0.14, 0.2, 0.02], g: 10, ...sh(o) });
    if (fall[i] !== null && fall[i] !== undefined && fall[i] < 1) {
      const u = clamp01(fall[i]); const y0 = podBottom(i) - 0.03; const y1 = TOP + PD.WALL + 0.035;
      out.push({ id: `${id}-seed${i}`, kind: 'spheres', material: 'earth', channel: 2, tint: '#4a3420', points: [[x, y0 + (y1 - y0) * u * u, PD.Z - 0.12 + 0.24 * u]], radius: 0.032, g: 10, float: 'a seed falling from its split pod', ...sh(o) });
    }
  }
  return out;
}

// ---- a spring: a stone basin on a column behind the store, a brass pipe forward and a spout -----------------------------------------
/** A spring at x feeding a store at (x, z) whose surface stands at toY; flow 0..1 (drops). */
export function spring(id, x, z, height, flow, toY, t, o = {}) {
  const zb = z - 0.95; const s = supply(`${id}-sup`, x, zb, height, sh(o)); const [ox, oy] = s.out; const py = oy + 0.05;
  const f = clamp01(flow);
  return [
    ...s.pieces,
    bar(`${id}-rise`, [ox - 0.02, oy - 0.06, zb], [ox - 0.02, py, zb], 'brass', 0.03, o),
    bar(`${id}-pipe`, [ox - 0.02, py, zb], [ox - 0.02, py, z], 'brass', 0.03, o),
    bar(`${id}-elbow`, [ox - 0.02, py, z], [x + 0.12, py, z], 'brass', 0.03, o),
    bar(`${id}-spout`, [x + 0.12, py, z], [x + 0.12, py - 0.14, z], 'brass', 0.03, o),
    ...(f > 0.02 ? [drops(`${id}-run`, [[x + 0.12, py - 0.16, z], [x + 0.12, toY, z]], t, { n: Math.max(2, Math.round(2 + 7 * f)), speed: 0.4 + 0.9 * f, r: 0.018 + 0.02 * f, float: 'water falling from the spring\'s spout', ...sh(o) })] : []),
  ];
}

// ---- the store with its sluice ---------------------------------------------------------------------------------------------------------
export const LIFT = 0.1; // world units of plate lift per unit of signal
const FH = 1.2; // the sluice frame's height: room for a lift of 7
/**
 * A store at x holding y (0..1 of B; B stands at bY world units) with its spring, an outlet on side `side` (−1 left, +1 right) into a
 * sluice frame at fx whose iron plate is lifted by `lift` (signal units); a weir crest at `crest` (signal units) if given. Returns
 * { pieces, gate: [x, y, z] the water's way out under the plate }.
 */
export function store(id, x, y, side, fx, lift, t, o = {}) {
  const z = o.z ?? 0.1; const R = o.R ?? 0.32; const H = o.H ?? 1.4; const bY = o.bY ?? 1.15; const lev = clamp01(y) * bY;
  const top = surfY(lev, { H }); const oy = TOP + 0.24; const plate = LIFT * Math.max(0, lift); const cr = o.crest !== undefined ? LIFT * o.crest : 0;
  const pieces = [
    ...cistern(`${id}-cis`, x, lev, { R, H, z, ticks: o.ticks ?? [{ lev: bY, say: 'B' }], gx: -side * (R + 0.2), gleft: side > 0, th: 0.14 }),
    ...spring(`${id}-sp`, x, z, H + 0.5, o.refill ?? clamp01(1 - y), top, t, o),
    bar(`${id}-out`, [x + side * (R - 0.02), oy, z], [fx - side * 0.04, oy, z], 'brass', 0.05, o),
    bar(`${id}-frA`, [fx, TOP, z - 0.1], [fx, TOP + FH, z - 0.1], 'wood', 0.035, { tint: '#5a3c22', ...o }),
    bar(`${id}-frB`, [fx, TOP, z + 0.1], [fx, TOP + FH, z + 0.1], 'wood', 0.035, { tint: '#5a3c22', ...o }),
    bar(`${id}-frC`, [fx, TOP + FH, z - 0.12], [fx, TOP + FH, z + 0.12], 'wood', 0.035, { tint: '#5a3c22', ...o }),
    { id: `${id}-plate`, kind: 'slab', material: 'iron', channel: 1, pos: [fx, oy + 0.03 + Math.max(plate, cr) + 0.11, z], size: [0.04, 0.22, 0.16], g: 20, float: 'an iron sluice plate held up in its frame by the signal', ...sh(o) },
    ...(o.crest !== undefined ? [{ id: `${id}-weir`, kind: 'slab', material: 'stone', channel: 1, tint: '#8f877b', pos: [fx, TOP + (oy - TOP + 0.03 + cr) / 2, z], size: [0.07, oy - TOP + 0.03 + cr, 0.15], g: 20, ...sh(o) },
      { id: `${id}-crest`, kind: 'bar', material: 'brass', channel: 1, a: [fx, oy + 0.03 + cr + 0.012, z - 0.075], b: [fx, oy + 0.03 + cr + 0.012, z + 0.075], thick: 0.022, g: 8, float: 'a brass edge laid on the weir\'s crest', ...sh(o) }] : []),
  ];
  return { pieces, gate: [fx + side * 0.12, oy, z], top };
}

// ---- the undershot wheel ---------------------------------------------------------------------------------------------------------------
/** A wheel at (cx, cy, z), radius r, turned by `turn` radians; paddles of half-width pw; o.posts [zBack, zFront] for its axle. */
export function wheel(id, cx, cy, z, r, turn, o = {}) {
  const pw = o.pw ?? 0.11; const P = (a, rr, dz) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a), z + dz];
  const n = o.paddles ?? 12;
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-rim${k < 0 ? 'B' : 'F'}`, kind: 'ring', material: 'iron', channel: 1, pos: [cx, cy, z + k * pw], radius: r, thick: 0.022, g: 40, ...sh(o) })),
    ...range(8).map((k) => bar(`${id}-spoke${k}`, P(turn + (k * Math.PI) / 4, 0.05, 0), P(turn + (k * Math.PI) / 4, r - 0.01, 0), 'iron', 0.022, { g: 10, ...o })),
    ...range(n).map((k) => bar(`${id}-pad${k}`, P(turn + (2 * k * Math.PI) / n, r - 0.03, -pw), P(turn + (2 * k * Math.PI) / n, r - 0.03, pw), 'wood', 0.06, { tint: o.padTint ?? '#7a5634', g: 8, ...o })),
  ];
}
/** An iron axle along z through (cx, cy) from z0 to z1 on two wooden posts. */
export function axle(id, cx, cy, z0, z1, o = {}) {
  return [
    bar(`${id}-axle`, [cx, cy, z0 - 0.04], [cx, cy, z1 + 0.04], 'iron', 0.045, o),
    bar(`${id}-postB`, [cx, TOP, z0], [cx, cy + 0.04, z0], 'wood', 0.06, { tint: '#5a3c22', ...o }),
    bar(`${id}-postF`, [cx, TOP, z1], [cx, cy + 0.04, z1], 'wood', 0.06, { tint: '#5a3c22', ...o }),
  ];
}
/** Where a flume ends beside a wheel's foot: outside the paddles' sweep, below and to the `side` (−1 left, +1 right). */
export const foot = (cx, cy, z, r, side) => { const a = -Math.PI / 2 + side * 0.42; return [cx + (r + 0.13) * Math.cos(a), cy + (r + 0.13) * Math.sin(a) + 0.06, z]; };
/** A wooden flume from a sluice's gate point a to the wheel's foot b, water running along it as many drops as `flow` (0..1+). */
export function flume(id, a, b, flow, t, o = {}) {
  const f = Math.max(0, flow);
  return [
    bar(`${id}-trough`, [a[0], a[1] - 0.06, a[2]], [b[0], b[1] - 0.06, b[2]], 'wood', 0.06, { tint: '#6b4a2a', ...o }),
    bar(`${id}-prop`, [b[0], TOP, b[2]], [b[0], b[1] - 0.09, b[2]], 'wood', 0.03, { tint: '#5a3c22', ...o }),
    ...(f > 0.01 ? [drops(`${id}-run`, [[a[0], a[1], a[2]], [b[0], b[1], b[2]]], t, { n: Math.max(2, Math.min(12, Math.round(2 + 8 * f))), speed: 0.5 + 0.6 * Math.min(1.5, f), r: 0.018 + 0.02 * Math.min(1.5, f), float: 'water running down the flume', ...sh(o) })] : []),
  ];
}

// ---- one store, one wheel --------------------------------------------------------------------------------------------------------------
export const ONE = Object.freeze({ X: -4.75, FX: -4.05, WX: -2.95, WY: TOP + 0.68, WR: 0.55, Z: 0.1 });
/** The gate scene: store y, signal S lifting the sluice, output S y down the flume, the wheel turned by `turn`. */
export function gateWheel(id, y, S, turn, t, o = {}) {
  const st = store(`${id}-st`, ONE.X, y, 1, ONE.FX, S, t, { ...o, z: ONE.Z, R: 0.36, H: 1.5, bY: 1.25 });
  return [
    ...st.pieces,
    ...flume(`${id}-fl`, st.gate, foot(ONE.WX, ONE.WY, ONE.Z, ONE.WR, -1), S * y, t, o),
    ...wheel(`${id}-wh`, ONE.WX, ONE.WY, ONE.Z, ONE.WR, turn, o),
    ...axle(`${id}-ax`, ONE.WX, ONE.WY, ONE.Z - 0.3, ONE.Z + 0.3, o),
  ];
}

// ---- twin stores on one axle ---------------------------------------------------------------------------------------------------------
export const TW = Object.freeze({ XON: -5.0, XOFF: -2.8, FON: -4.45, FOFF: -3.35, AX: -3.9, AY: TOP + 0.72, ZF: 0.45, ZB: -0.35, RF: 0.42, RB: 0.6, Z: 0.1, Z0: -0.6, Z1: 0.72 });
/**
 * The dipole: stores y1 (ON) and y2 (OFF); plate lifts w1 = I + J and w2 = I (signal units; the opening above a weir crest Γ
 * is f(w) = [w − Γ]⁺ when o.crest is given); flows T1 and T2 down the flumes; the axle turned by `turn`, the needle at `net`.
 */
export function twins(id, s, t, o = {}) {
  const on = store(`${id}-on`, TW.XON, s.y1, 1, TW.FON, s.w1, t, { ticks: [{ lev: 1.15 }], ...o, z: TW.Z });
  const off = store(`${id}-off`, TW.XOFF, s.y2, -1, TW.FOFF, s.w2, t, { ticks: [{ lev: 1.15 }], ...o, z: TW.Z });
  const ang = Math.max(-1.25, Math.min(1.25, 2.6 * s.net)); const dz = TW.Z1 + 0.09; const nl = 0.2;
  return [
    ...on.pieces, ...off.pieces,
    ...flume(`${id}-fon`, on.gate, foot(TW.AX, TW.AY, TW.ZF, TW.RF, -1), s.T1, t, o),
    ...flume(`${id}-foff`, off.gate, foot(TW.AX, TW.AY, TW.ZB, TW.RB, 1), s.T2, t, o),
    ...wheel(`${id}-wf`, TW.AX, TW.AY, TW.ZF, TW.RF, -s.turn, { ...o, padTint: '#7a5634' }),
    ...wheel(`${id}-wb`, TW.AX, TW.AY, TW.ZB, TW.RB, -s.turn, { ...o, padTint: '#4f3a28', paddles: 14 }),
    ...axle(`${id}-ax`, TW.AX, TW.AY, TW.Z0, TW.Z1, o),
    { id: `${id}-dial`, kind: 'disc', material: 'stone', channel: 1, tint: '#3b3f44', pos: [TW.AX, TW.AY, dz], radius: 0.24, thick: 0.03, g: 24, float: 'a slate dial fixed to the front post at the axle\'s end', ...sh(o) },
    bar(`${id}-needle`, [TW.AX, TW.AY, dz + 0.03], [TW.AX + nl * Math.sin(ang), TW.AY + nl * Math.cos(ang), dz + 0.03], 'brass', 0.02, { float: 'the brass needle on the axle\'s end', g: 8, ...o }),
  ];
}
