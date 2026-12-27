/**
 * Station rf06 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf05's kits (read only:
 * floor, slates, graphs, text, the wooden figure, ropes) and cmrb c03's mercury jar. New here, each built as the real thing
 * is (sources in the films' credits):
 * - a pond on the floor, a dark glass sheet in a low stone kerb, with a lattice of stepping-stone tops one unit apart
 *   (east along x, north away from the viewer), and brass arrows laid on the stones (a shaft and two barbs);
 * - a surveyor's measuring chain of iron links pulled taut between two stones, with a brass tally tag at every unit, as a
 *   Gunter's chain carries a brass tag at every ten of its hundred links;
 * - closed loops of thread laid on a stone bench: the unit diamond, circle and square;
 * - a stone bench on two columns with a brass ruler along its top, a brass rod hinged at the ruler's start, rays of light
 *   falling straight down and the rod's shadow on the bench (shadow grains), drawn behind the start when the rod tilts back;
 * - open columns of mercury in turned stone cups on one brass tray (open, as rf01's water columns, so the level is what
 *   one sees), each with a brass rod up to the ceiling B and a brass ring there;
 * - a circle of wooden posts with ropes pulling a brass ring (dive one), a stone wall with round apertures in front of a lit
 *   board of moving shadow stripes (dive one), and brass stencil plates cut with windows over a lamp (dive two).
 * Every length, angle and level is a computed value from ./rf06-values.js.
 */
import { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, figure } from './rf05-kit.js';
import { rope } from './rf02-kit.js';
import { chain, column, lantern, board } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, figure, rope, lantern, column };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const frac = (x) => x - Math.floor(x);

// ---- the pond and its stones ------------------------------------------------------------------------------------------------
export const PD = Object.freeze({ X0: -5.0, Z0: 1.4, U: 0.42, NI: 10, NJ: 9 });
/** The floor point of stone (i east, j north), at height y above the floor's top. */
export const at = (i, j, y = 0.06) => [PD.X0 + i * PD.U, TOP + y, PD.Z0 - j * PD.U];
const POND = { x0: PD.X0 - 0.22, x1: PD.X0 + (PD.NI - 1) * PD.U + 0.22, z0: PD.Z0 + 0.22, z1: PD.Z0 - (PD.NJ - 1) * PD.U - 0.18 };
/** The pond: dark water under glass in a low stone kerb, and the lattice of stone tops. */
export function pond(id, o = {}) {
  const W = POND.x1 - POND.x0; const D = POND.z0 - POND.z1; const cx = (POND.x0 + POND.x1) / 2; const cz = (POND.z0 + POND.z1) / 2; const k = 0.1;
  const kerb = (n, p, s) => ({ id: `${id}-${n}`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: p, size: s, g: 30, ...sh(o) });
  const pts = []; for (let i = 0; i < PD.NI; i += 1) for (let j = 0; j < PD.NJ; j += 1) pts.push(at(i, j, 0.045));
  return [
    { id: `${id}-water`, kind: 'slab', material: 'glass', channel: 2, tint: '#1c3b52', pos: [cx, TOP + 0.015, cz], size: [W, 0.03, D], g: 160, ...sh(o) },
    kerb('kN', [cx, TOP + 0.04, POND.z1 - k / 2], [W + 2 * k, 0.08, k]), kerb('kS', [cx, TOP + 0.04, POND.z0 + k / 2], [W + 2 * k, 0.08, k]),
    kerb('kW', [POND.x0 - k / 2, TOP + 0.04, cz], [k, 0.08, D]), kerb('kE', [POND.x1 + k / 2, TOP + 0.04, cz], [k, 0.08, D]),
    { id: `${id}-stones`, kind: 'spheres', material: 'stone', channel: 1, tint: '#8d867b', points: pts, radius: 0.045, g: 220, ...sh(o) },
  ];
}
/** The stage floor for the pond scenes: deeper than the usual one, so the legend strip has floor under it. */
export const pondFloor = (id) => floor(id, { size: [13, 0.06, 5.0] });
/** A word in the legend strip on the floor in front of the pond (column 0..2, row 0..1), so no word lies on the stones. */
export const legend = (id, s, col, row = 0, o = {}) => ({ id, kind: 'text', text: s, pos: [PD.X0 - 0.25 + 1.55 * col, TOP + 0.13 - 0.18 * row, PD.Z0 + 0.9], height: o.h ?? 0.16, font: 'mono', material: o.ink ?? 'gold', channel: 3, g: Math.max(50, 11 * [...s].filter((c) => c.trim()).length), align: 'left', ...sh(o) });
/** A stepping stone standing proud at (i, j): a low turned stone. */
export const stoneAt = (id, i, j, o = {}) => ({ id, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#b3aa9c', pos: at(i, j, 0.03), profile: [[0, 0], [0.12, 0], [0.13, 0.025], [0.11, 0.05], [0, 0.055]], g: 24, ...sh(o) });
/**
 * A brass arrow laid over the stones from a to b (floor points): a shaft and two barbs, at height y. The barbs are
 * 0.16 long at 25° to the shaft. Real vectors of the plane map to (east, north) = (x, −z).
 */
export function arrow(id, a, b, o = {}) {
  const y = o.y ?? 0.12; const mat = o.material ?? 'brass'; const thick = o.thick ?? 0.024;
  // trimmed at both ends, so the shaft leaves its start stone and the barbs point at the end stone without entering it
  const d0 = [b[0] - a[0], b[2] - a[2]]; const L0 = Math.hypot(...d0) || 1; const ta = Math.min(o.trimA ?? 0.08, L0 * 0.2); const tb = Math.min(o.trimB ?? 0.15, L0 * 0.3);
  const A = [a[0] + (d0[0] / L0) * ta, TOP + y, a[2] + (d0[1] / L0) * ta]; const Bp = [b[0] - (d0[0] / L0) * tb, TOP + y, b[2] - (d0[1] / L0) * tb];
  const d = [Bp[0] - A[0], Bp[2] - A[2]]; const L = Math.hypot(...d) || 1; const ux = d[0] / L; const uz = d[1] / L; const h = Math.min(0.16, L * 0.35);
  const barb = (s) => { const c = Math.cos(Math.PI - s * 0.44); const sn = Math.sin(Math.PI - s * 0.44); return [Bp[0] + h * (ux * c - uz * sn), Bp[1], Bp[2] + h * (ux * sn + uz * c)]; };
  const why = o.why ?? 'a brass arrow laid across the stepping stones';
  return [
    { id: `${id}-shaft`, kind: 'bar', material: mat, channel: o.channel ?? 1, a: A, b: Bp, thick, g: 30, float: why, ...sh(o) },
    { id: `${id}-bl`, kind: 'bar', material: mat, channel: o.channel ?? 1, a: Bp, b: barb(1), thick: thick * 0.9, g: 8, float: why, ...sh(o) },
    { id: `${id}-br`, kind: 'bar', material: mat, channel: o.channel ?? 1, a: Bp, b: barb(-1), thick: thick * 0.9, g: 8, float: why, ...sh(o) },
  ];
}
/** The arrow of a plane vector v from stone (i0, j0). */
export const vecArrow = (id, v, i0 = 0, j0 = 0, o = {}) => arrow(id, at(i0, j0), at(i0 + v[0], j0 + v[1]), o);
/** A chalk lane path through the stones listed [[i, j], ...] (a walk along the lanes). */
export const lane = (id, path, o = {}) => ({ id, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [path.map(([i, j]) => at(i, j, 0.075))], thick: o.thick ?? 0.014, g: 60, float: 'chalk drawn from stone to stone', ...sh(o) });

// ---- the measuring chain --------------------------------------------------------------------------------------------------------
/** An iron measuring chain pulled taut from a to b (floor points), a brass tally tag every `unit` along it. */
export function measuringChain(id, a, b, o = {}) {
  const y = o.y ?? 0.1; const A = [a[0], TOP + y, a[2]]; const Bp = [b[0], TOP + y, b[2]]; const L = Math.hypot(Bp[0] - A[0], Bp[2] - A[2]);
  const n = Math.floor(L / (o.unit ?? PD.U) + 1e-9);
  return [
    { ...chain(`${id}-links`, A, Bp, { link: 0.05, thick: 0.012, material: 'iron', channel: 1 }), g: 40, float: 'a measuring chain pulled taut between two stones', ...sh(o) },
    ...range(n).filter((k) => (k + 1) * (o.unit ?? PD.U) < L - 0.12).map((k) => { const u = ((k + 1) * (o.unit ?? PD.U)) / L; return { id: `${id}-tag${k}`, kind: 'ring', material: 'brass', channel: 1, pos: [lerp(A[0], Bp[0], u), A[1], lerp(A[2], Bp[2], u)], radius: 0.03, thick: 0.01, g: 6, float: 'a brass tally tag on the chain', ...sh(o) }; }),
  ];
}

// ---- thread loops on a bench -----------------------------------------------------------------------------------------------------
export const LB = Object.freeze({ X: 0.45, Z: 0.95, H: 0.32, R: 0.3 });
/** A low stone bench with three loops of thread laid on it: the unit diamond (L1), circle (L2) and square (max), radius R. */
export function loops(id, shown = [1, 1, 1], o = {}) {
  const y = TOP + LB.H + 0.012; const c = [LB.X - 0.8, LB.X, LB.X + 0.8]; const r = LB.R;
  const pt = (cx, a, kind) => { const ca = Math.cos(a); const sa = Math.sin(a); const s = kind === 0 ? 1 / (Math.abs(ca) + Math.abs(sa)) : kind === 1 ? 1 : 1 / Math.max(Math.abs(ca), Math.abs(sa)); return [cx + r * s * ca, y, LB.Z - r * s * sa]; };
  return [
    { id: `${id}-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554f', pos: [LB.X, TOP + LB.H / 2, LB.Z], size: [2.45, LB.H, 0.8], g: 60, ...sh(o) },
    ...[0, 1, 2].filter((k) => shown[k]).map((k) => ({ id: `${id}-loop${k}`, kind: 'tubes', material: 'thread', channel: 2, paths: [range(65).map((q) => pt(c[k], (q / 64) * Math.PI * 2, k))], thick: 0.012, g: 70, ...sh({ ...o, alpha: (o.alpha ?? 1) * shown[k] }) })),
  ];
}
export const loopX = (k) => LB.X - 0.8 + 0.8 * k;

// ---- the bench, the ruler, the rod, the light and the shadow ---------------------------------------------------------------------
export const BN = Object.freeze({ X: -3.15, W: 4.3, Z: 0.15, D: 0.7, H: 0.72 });
export const BY = TOP + BN.H;
/** A stone bench on two stone columns; its top face is BY. */
export function bench(id, o = {}) {
  const x = o.x ?? BN.X; const w = o.w ?? BN.W;
  return [
    ...[-1, 1].flatMap((k) => column(`${id}-c${k < 0 ? 'L' : 'R'}`, { foot: [x + k * w * 0.34, TOP, BN.Z], height: BN.H - 0.07, radius: 0.12, ...sh(o) }).pieces),
    { id: `${id}-top`, kind: 'slab', material: 'stone', channel: 1, tint: '#a39b8e', pos: [x, BY - 0.035, BN.Z], size: [w, 0.07, BN.D], g: 90, ...sh(o) },
  ];
}
/**
 * The rod and its shadow: a brass ruler of length rl along the bench from x0, a brass rod of length L hinged at x0 rising at
 * angle a (radians from the ruler), light falling straight down onto it, and its shadow on the bench from x0 to
 * x0 + L cos a (behind x0 when cos a < 0). Returns pieces and the rod's tip.
 */
export function rodShadow(id, x0, rl, L, a, o = {}) {
  const z = o.z ?? BN.Z + 0.12; const y0 = BY + 0.035; const tip = [x0 + L * Math.cos(a), y0 + L * Math.sin(a), z]; const sl = L * Math.cos(a);
  const sx0 = Math.min(x0, x0 + sl); const sw = Math.abs(sl); const top = BY + (o.sky ?? 2.4);
  return {
    tip,
    pieces: [
      { id: `${id}-ruler`, kind: 'slab', material: 'brass', channel: 1, pos: [x0 + rl / 2, BY + 0.012, z - 0.13], size: [rl, 0.024, 0.09], g: 40, ...sh(o) },
      { id: `${id}-hinge`, kind: 'lathe', material: 'brass', channel: 1, pos: [x0, BY, z], profile: [[0, 0], [0.05, 0], [0.05, 0.04], [0.03, 0.05], [0, 0.05]], g: 10, ...sh(o) },
      { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x0, y0, z], b: tip, thick: 0.03, g: 50, ...sh(o) },
      ...(sw > 0.02 ? [{ id: `${id}-dark`, kind: 'slab', material: 'stone', channel: 1, tint: '#14110f', pos: [sx0 + sw / 2, BY + 0.003, z], size: [sw, 0.006, 0.18], g: 30, ...sh(o) }] : []),
      ...(sw > 0.02 ? [{ id: `${id}-shadow`, kind: 'cloud', material: 'shadow', body: false, g: o.gs ?? 600, k: 1.5, ...sh(o), points: (j) => { const u = frac(j * 0.618034); const v = frac(j * 0.7548777); return [sx0 + sw * u, BY + 0.004, z - 0.05 + 0.1 * v]; } }] : []),
      ...(o.light === false ? [] : [{ id: `${id}-light`, kind: 'cloud', material: 'light', body: false, g: o.gl ?? 420, k: 0.55, ...sh(o), points: (j) => { const u = frac(j * 0.618034); const v = frac(j * 0.7548777); const x = sx0 + sw * u; const hit = y0 + (sl === 0 ? 0 : ((x - x0) / sl) * L * Math.sin(a)); return [x, hit + (top - hit) * v, z + 0.02]; } }]),
    ],
  };
}

// ---- mercury on a tray ----------------------------------------------------------------------------------------------------------
export const TR = Object.freeze({ X0: -4.7, DX: 0.62, Z: 0.15, H: 1.5, R: 0.15 });
export const jarX = (i) => TR.X0 + i * TR.DX;
/** Where a level v (0..1 of the ceiling) stands in a column of height h whose foot is at y0. */
export const jarLevelY = (y0, h, v) => y0 + 0.07 + clamp01(v) * (h - 0.12);
/** The height of a level v (0..1 of B) on a tray column. */
export const levelY = (v) => jarLevelY(TOP + 0.04, TR.H, v);
/**
 * An open column of mercury, as rf01's water columns are open so the level is what one sees: a turned stone cup, the silver
 * column standing level v (0..1 of the ceiling), its bright surface on top, and a brass rod up to the ceiling with a brass
 * ring there (B, or any mark `ringAt` in 0..1).
 */
export function mercuryColumn(id, foot, v, { h = TR.H, r = TR.R, ringAt = 1, ...o } = {}) {
  const [x, y, z] = foot; const lv = clamp01(v); const base = y + 0.07; const top = jarLevelY(y, h, lv); const ceil = jarLevelY(y, h, ringAt); const rr = r * 0.9;
  return [
    { id: `${id}-cup`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, y, z], profile: [[0, 0], [r * 1.3, 0], [r * 1.35, 0.03], [r * 1.2, 0.07], [0, 0.07]], g: 20, ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x + r * 1.15, y + 0.06, z - 0.05], b: [x + r * 1.15, Math.max(ceil, y + 0.2) + 0.02, z - 0.05], thick: 0.012, g: 10, ...sh(o) },
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, ceil, z], rot: [Math.PI / 2, 0, 0], radius: r * 1.15, thick: 0.012, g: 10, ...sh(o) },
    ...(lv > 0.004 ? [
      { id: `${id}-hg`, kind: 'lathe', material: 'iron', channel: 2, tint: '#dfe6ee', pos: [x, base, z], profile: [[0, 0], [rr, 0], [rr, top - base], [0, top - base]], g: 40, ...sh(o) },
      { id: `${id}-top`, kind: 'water', material: 'mercury', channel: 2, pos: [x, top, z], radius: rr, ripples: 1, g: 24, ...sh(o) }] : []),
  ];
}
/** Mercury columns on one brass tray: levels in 0..1 of the ceiling B; `total` adds a wider column at the end holding the total. */
export function tray(id, levels, o = {}) {
  const n = levels.length; const x1 = jarX(n - 1) + (o.total !== undefined ? TR.DX * 1.1 : 0); const cx = (TR.X0 + x1) / 2; const W = x1 - TR.X0 + 0.7;
  const foot = (x) => [x, TOP + 0.04, TR.Z];
  return [
    { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, pos: [cx, TOP + 0.02, TR.Z], size: [W, 0.04, 0.62], g: 60, ...sh(o) },
    ...levels.flatMap((v, i) => mercuryColumn(`${id}-j${i}`, foot(jarX(i)), v, sh(o))),
    ...(o.total !== undefined ? mercuryColumn(`${id}-jt`, foot(x1), o.total, { r: TR.R * 1.35, ...sh(o) }) : []),
  ];
}
export const totalX = (n) => jarX(n - 1) + TR.DX * 1.1;

// ---- posts and a ring (dive one) ------------------------------------------------------------------------------------------------------
export const RG = Object.freeze({ X: -3.1, Z: -0.3, R: 1.55, H: 0.62, S: 0.6 });
/**
 * Wooden posts round a circle at the preferred directions (degrees; east = x, north = −z), each pulling a brass ring by a rope
 * as thick as its rate; the ring stands where the population vector (x, y) puts it, scaled by S.
 */
export function postRing(id, prefs, rates, pv, o = {}) {
  const y = TOP + RG.H; const c = [RG.X + RG.S * pv[0], y, RG.Z - RG.S * pv[1]];
  const post = (a) => [RG.X + RG.R * Math.cos((a * Math.PI) / 180), RG.Z - RG.R * Math.sin((a * Math.PI) / 180)];
  return [
    { id: `${id}-disc`, kind: 'disc', material: 'stone', channel: 1, tint: '#4b4741', pos: [RG.X, TOP + 0.015, RG.Z], rot: [-Math.PI / 2, 0, 0], radius: RG.R + 0.25, thick: 0.03, g: 120, ...sh(o) },
    ...prefs.flatMap((a, k) => { const [x, z] = post(a); return [
      { id: `${id}-p${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, z], b: [x, y + 0.08, z], thick: 0.05, g: 14, ...sh(o) },
      ...(rates[k] > 0.004 ? [{ ...rope(`${id}-r${k}`, [x, y, z], c, { thick: 0.01 + 0.03 * rates[k], inset: 0.06, ...sh(o) }), float: 'a rope pulled from a post to the ring' }] : []),
    ]; }),
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: c, rot: [Math.PI / 2, 0, 0], radius: 0.12, thick: 0.03, g: 20, float: 'the ring held where the ropes pull it', ...sh(o) },
  ];
}
export const postAt = (a, r = RG.R) => [RG.X + r * Math.cos((a * Math.PI) / 180), TOP, RG.Z - r * Math.sin((a * Math.PI) / 180)];

// ---- the wall with apertures and the striped board (dive one) ------------------------------------------------------------------------
export const WL = Object.freeze({ X: -3.3, Z: 0.35, W: 3.4, H: 1.9, AY: TOP + 1.05, AR: 0.42 });
/** A lit stone board behind the wall carrying shadow stripes along `edgeDeg`, sliding by velocity v (per second) at time t. */
export function stripes(id, cx, cy, edgeDeg, v, t, o = {}) {
  const n = [Math.cos(((edgeDeg + 90) * Math.PI) / 180), Math.sin(((edgeDeg + 90) * Math.PI) / 180)]; const e = [-n[1], n[0]]; const gap = 0.22; const R = WL.AR + 0.05;
  const off = (v[0] * n[0] + v[1] * n[1]) * t * 0.3;
  return { id, kind: 'cloud', material: 'shadow', body: false, g: o.g ?? 520, k: 1.4, ...sh(o), points: (j) => {
    const s = frac(j * 0.618034); const q = frac(j * 0.7548777); const band = Math.floor(frac(j * 0.5698403) * 9) - 4;
    const along = (s - 0.5) * 2 * R; const across = band * gap - frac(off / gap) * gap + (q - 0.5) * 0.07;
    let x = cx + along * e[0] + across * n[0]; let y = cy + along * e[1] + across * n[1];
    const d = Math.hypot(x - cx, y - cy); if (d > R) { x = cx + ((x - cx) * R) / d; y = cy + ((y - cy) * R) / d; }
    return [x, y, WL.Z - 0.2];
  } };
}
/** The stone wall (a plate cut with round apertures at xs, centred on o.x, o.w wide) and the lit board standing behind it. */
export function wall(id, xs, o = {}) {
  const X = o.x ?? WL.X; const W = o.w ?? WL.W; const hw = W / 2; const hh = WL.H / 2;
  const hole = (x) => range(24).map((k) => { const a = (k / 24) * Math.PI * 2; return [x - X + WL.AR * Math.cos(a), WL.AY - (TOP + hh) + WL.AR * Math.sin(a)]; });
  return [
    { id: `${id}-plate`, kind: 'extrude', material: 'stone', channel: 1, tint: '#6e675e', pos: [X, TOP + hh, WL.Z], outline: [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], holes: xs.map(hole), depth: 0.12, bevel: 0.01, g: 160, ...sh(o) },
    { id: `${id}-board`, kind: 'slab', material: 'stone', channel: 1, tint: '#d8d0bf', pos: [X, TOP + hh, WL.Z - 0.3], size: [W - 0.2, WL.H - 0.1, 0.06], g: 90, ...sh(o) },
  ];
}

// ---- stencils over a lamp (dive two) --------------------------------------------------------------------------------------------------
export const ST = Object.freeze({ X: -3.4, CW: 0.5, GAP: 0.18, WH: 0.9, BASE: TOP + 0.55, Z1: -0.15, Z2: 0.12 });
export const colX = (k, cx = ST.X, n = 4) => cx + (k - (n - 1) / 2) * (ST.CW + ST.GAP);
/**
 * A brass stencil plate at depth z centred on cx, cut with one window per component, each window as tall as its value
 * (0..1 of WH) from a common sill; standing on two iron feet.
 */
export function stencil(id, vals, z, cx = ST.X, o = {}) {
  const n = vals.length; const w = n * (ST.CW + ST.GAP) + ST.GAP; const h = ST.WH + 0.36; const cy = ST.BASE + ST.WH / 2;
  const holes = vals.map((v, k) => (v > 0.01 ? (() => { const x0 = colX(k, cx, n) - cx - ST.CW / 2; const y0 = ST.BASE - cy; const y1 = y0 + ST.WH * clamp01(v); return [[x0, y0], [x0 + ST.CW, y0], [x0 + ST.CW, y1], [x0, y1]]; })() : null)).filter(Boolean);
  return [
    { id: `${id}-plate`, kind: 'extrude', material: 'brass', channel: 1, pos: [cx, cy + 0.03, z], outline: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], holes, depth: 0.025, bevel: 0.004, g: 120, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, a: [cx + k * (w / 2 - 0.1), TOP, z], b: [cx + k * (w / 2 - 0.1), cy + 0.03 - h / 2 + 0.02, z], thick: 0.03, g: 10, ...sh(o) })),
  ];
}
/** Light through both stencils: a glow in each window as tall as the smaller of the two values (the fuzzy AND). */
export function through(id, a, b, cx = ST.X, o = {}) {
  const n = a.length; const m = a.map((x, k) => Math.min(x, b[k])); const tot = m.reduce((s, x) => s + x, 0);
  if (tot < 0.01) return [];
  return [{ id, kind: 'cloud', material: 'light', body: false, g: o.g ?? 600, k: 0.9, ...sh(o), points: (j) => {
    // grains spread over the open windows in proportion to their area
    let u = frac(j * 0.618034) * tot; let k = 0; while (k < n - 1 && u > m[k]) { u -= m[k]; k += 1; }
    const q = frac(j * 0.7548777); const r = frac(j * 0.5698403);
    return [colX(k, cx, n) + (q - 0.5) * ST.CW * 0.92, ST.BASE + ST.WH * m[k] * r, ST.Z2 + 0.03 + 0.25 * frac(j * 0.3819)];
  } }];
}
export { board };
