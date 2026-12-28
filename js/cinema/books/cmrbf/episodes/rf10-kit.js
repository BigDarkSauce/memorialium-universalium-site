/**
 * Station rf10 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf09's kits (read only:
 * floor, slates, text, the upright board and its plane, the marble, the hearth, the hourglass and jar of the props).
 * New here, each built as the real thing is (sources in the films' credits):
 * - a sand trough: a long wooden box with a low front lip (so the sand's profile shows), its sand heaped to a computed
 *   potential V(x) and wetted with a skin of honey; a glass marble rests on the sand; a gold thread follows the profile;
 * - a phase line laid on the floor in front of it: a chalk line with chalk chevrons pointing the way f says, a brass bead at
 *   each stable rest point and a chalk ring at each unstable one;
 * - a bifurcation diagram on the upright board: rest points against the dial r, traced by solving f(x; r) = 0 for r at each x
 *   (as an open textbook draws them), stable stretches in brass wire, unstable ones in chalk dashes, a gold thread for the
 *   upright slice at the present r with beads where it meets the branches;
 * - a snap-action switch built as a micro switch is built: a wooden base, a brass hinge post, a flat brass blade hinged at one
 *   end, a preloaded curved brass spring from near the blade's free end to a brass fulcrum post (the over-centre spring that
 *   makes it snap), an upper ON contact on a bracket and a lower OFF contact on a post, and a brass slider knob in a slot
 *   along the base's front with chalk ticks: the input I; the blade's tip stands at the computed state x between the
 *   contacts (a real blade has only two places; the cell's x is graded, which the film says);
 * - a lamp on a cord from the switch: a turned wooden foot, a brass socket, a glass bulb with its inner wall, a gold filament
 *   whose glow is the computed x;
 * - glass jars of mercury with a chalk line drawn on the glass at the computed threshold.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, BZ, FL, head, marble } from './rf09-kit.js';
import { hourglass, jar as glassJar } from '../../../../core/cinema/props.js';
import { FAMILIES } from './rf10-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_CORD = 'a lamp cord lies slack';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, go, run, board, BZ, FL, head, marble, hourglass, glassJar };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---- the sand trough ---------------------------------------------------------------------------------------------------------
export const TR = Object.freeze({ cx: -3.45, z: 0.35, u: 0.78, half: 2.0, d: 0.62, base: TOP + 0.1, H: 0.95 });
/** The trough's shape for a potential V on [−half, half]: sand height above the base for x (0 .. H − 0.06). */
export function profile(V) {
  const xs = range(81).map((k) => -TR.half + (2 * TR.half * k) / 80); const vs = xs.map(V);
  const lo = Math.min(...vs); const hi = Math.max(...vs); const k = Math.min(0.75, (TR.H - 0.2) / Math.max(1e-6, hi - lo));
  return (x) => 0.05 + k * (V(Math.max(-TR.half, Math.min(TR.half, x))) - lo);
}
export const troughX = (x) => TR.cx + TR.u * x;
/** The sand surface point over x (z on the trough's centre line, or a depth offset dz). */
export const onTrough = (prof, x, dz = 0, lift = 0) => [troughX(x), TR.base + prof(x) + lift, TR.z + dz];
/** The box, its sand heaped to prof, the honey skin, the gold thread along the front of the profile. */
export function trough(id, prof, o = {}) {
  const L = 2 * TR.half * TR.u + 0.16; const x0 = TR.cx; const { z, d, H } = TR;
  return [
    { id: `${id}-base`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3a2a', pos: [x0, TOP + 0.05, z], size: [L, 0.1, d + 0.1], g: 60, ...sh(o) },
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [x0, TOP + 0.1 + H / 2, z - d / 2 - 0.025], size: [L, H, 0.05], g: 50, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-end${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [x0 + k * (L / 2 - 0.025), TOP + 0.1 + H / 2, z], size: [0.05, H, d + 0.1], g: 20, ...sh(o) })),
    { id: `${id}-lip`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a4632', pos: [x0, TOP + 0.16, z + d / 2 + 0.025], size: [L, 0.12, 0.05], g: 30, ...sh(o) },
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 1800, k: 1.2, points: (j) => { const x = (hash(j, 11) * 2 - 1) * TR.half; const dz = (hash(j, 13) - 0.5) * d * 0.94; const top = prof(x); return [troughX(x), TR.base + top * Math.sqrt(hash(j, 17)), z + dz]; }, ...sh(o) },
    ...(o.honey === false ? [] : [{ id: `${id}-honey`, kind: 'cloud', material: 'honey', body: false, g: 120, k: 0.6, points: (j) => { const x = (hash(j, 21) * 2 - 1) * TR.half; return onTrough(prof, x, (hash(j, 23) - 0.5) * d * 0.9, 0.012 + 0.02 * hash(j, 25)); }, ...sh(o) }]),
    { id: `${id}-thread`, float: 'a thread laid along the sand', kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [range(61).map((k) => onTrough(prof, -TR.half + (2 * TR.half * k) / 60, d / 2 - 0.03, 0.012))], thick: 0.014, g: 60, ...sh(o) },
  ];
}
/** The marble on the trough's sand at x (radius r). */
export const troughMarble = (id, prof, x, o = {}) => marble(id, onTrough(prof, x, 0.12), { r: 0.11, tint: '#9fe0ff', ...o });

// ---- the phase line on the floor ---------------------------------------------------------------------------------------------
const PZ = TR.z + TR.d / 2 + 0.45;
/** A chalk line under the trough, chevrons along it in f's direction, a bead at each rest point (brass stable, chalk ring not). */
export function phaseLine(id, f, rests, o = {}) {
  const y = TOP + 0.012; const xs = range(13).map((k) => -1.8 + (3.6 * k) / 12).filter((x) => rests.every((p) => Math.abs(p.x - x) > 0.18));
  const chev = xs.map((x) => { const s = Math.sign(f(x)) || 1; const X = troughX(x); return [[X - 0.07 * s, y, PZ - 0.06], [X + 0.05 * s, y, PZ], [X - 0.07 * s, y, PZ + 0.06]]; });
  return [
    { id: `${id}-line`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[[troughX(-TR.half), y, PZ], [troughX(TR.half), y, PZ]]], thick: 0.016, g: 40, ...sh(o) },
    { id: `${id}-arrows`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: chev, thick: 0.018, g: 80, ...sh(o) },
    ...rests.filter((p) => Math.abs(p.x) <= TR.half).map((p, i) => (p.slope < -1e-6
      ? { id: `${id}-rest${i}`, kind: 'spheres', material: 'brass', channel: 2, points: [[troughX(p.x), TOP + 0.05, PZ]], radius: 0.05, g: 30, ...sh(o) }
      : { id: `${id}-rest${i}`, kind: 'tubes', material: 'chalk', channel: 1, paths: [range(17).map((k) => [troughX(p.x) + 0.06 * Math.cos((k / 16) * 2 * Math.PI), TOP + 0.015, PZ + 0.06 * Math.sin((k / 16) * 2 * Math.PI)])], thick: 0.012, g: 30, ...sh(o) })),
  ];
}
export const PHASE_Z = PZ;

// ---- the bifurcation diagram on the board ------------------------------------------------------------------------------------
export const DG = Object.freeze({ cx: -0.6, w: 2.4, ox: -0.6, oy: TOP + 1.42, ur: 0.95, ux: 0.82, rmax: 1.1, xmax: 1.35 });
export const dP = (r, x, h = 0.01) => [DG.ox + DG.ur * r, DG.oy + DG.ux * x, BZ + h];
/** Branches of a family: points (r(x), x) for x on a grid, cut into stable and unstable runs; plus the line x = 0 if it always rests. */
function branches(kind) {
  const F = FAMILIES[kind]; const stable = []; const unstable = [];
  const push = (pts, st) => { if (pts.length > 1) (st ? stable : unstable).push(pts); };
  const trace = (pairs) => { let cur = []; let st = null; for (const [r, x] of pairs) { const inside = Math.abs(r) <= DG.rmax && Math.abs(x) <= DG.xmax; const s = F.fx(x, r) < 0; if (!inside || (st !== null && s !== st)) { push(cur, st); cur = []; } if (inside) { cur.push([r, x]); st = s; } } push(cur, st); };
  const xs = range(161).map((k) => -DG.xmax + (2 * DG.xmax * k) / 160).filter((x) => Math.abs(x) > 1e-6);
  trace(xs.map((x) => [F.rOf(x), x]));
  if (F.zero) trace(range(81).map((k) => [-DG.rmax + (2 * DG.rmax * k) / 80, 0]));
  return { stable, unstable };
}
const BR = new Map();
export const branchesOf = (kind) => { if (!BR.has(kind)) BR.set(kind, branches(kind)); return BR.get(kind); };
/** Unstable runs cut into dashes of about 0.08 world units. */
const dashes = (runs) => runs.flatMap((pts) => { const out = []; for (let i = 0; i + 1 < pts.length; i += 8) out.push(pts.slice(i, i + 5).map(([r, x]) => dP(r, x, 0.016))); return out.filter((p) => p.length > 1); });
/** The board, its axes, the branches of a family, the slice at r with beads at the rest points rests. */
export function diagram(id, kind, r, rests, o = {}) {
  const b = branchesOf(kind);
  return [
    ...board(`${id}-bd`, DG.cx, DG.w, 2.55),
    { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[dP(-DG.rmax, 0), dP(DG.rmax + 0.05, 0)], [dP(0, -DG.xmax), dP(0, DG.xmax + 0.05)]], thick: 0.007, g: 40, ...sh(o) },
    { id: `${id}-wire`, float: FL, kind: 'tubes', material: 'brass', channel: 2, paths: b.stable.map((pts) => pts.map(([rr, x]) => dP(rr, x, 0.02))), thick: 0.016, g: 90, ...sh(o) },
    ...(b.unstable.length ? [{ id: `${id}-dash`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: dashes(b.unstable), thick: 0.011, g: 60, ...sh(o) }] : []),
    ...(r === null ? [] : [{ id: `${id}-slice`, float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', straight: true, paths: [[dP(r, -DG.xmax, 0.012), dP(r, DG.xmax, 0.012)]], thick: 0.006, g: 30, ...sh(o) }]),
    ...(r === null || !rests.length ? [] : [{ id: `${id}-beads`, float: FL, kind: 'spheres', material: 'gold', channel: 3, points: rests.filter((p) => Math.abs(p.x) <= DG.xmax).map((p) => dP(r, p.x, 0.04)), radius: 0.035, g: 30, ...sh(o) }]),
    txt(`${id}-ar`, 'r', [DG.ox + DG.ur * DG.rmax - 0.02, DG.oy - 0.2, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
    txt(`${id}-ax`, 'x*', [DG.ox + 0.06, DG.oy + DG.ux * DG.xmax - 0.06, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
  ];
}

// ---- the snap-action switch and its lamp ------------------------------------------------------------------------------------
export const SW = Object.freeze({ x0: -5.0, z: 0.35, L: 0.95, yH: TOP + 0.42, yOff: TOP + 0.24, yOn: TOP + 0.62, lampX: -3.35 });
/** Slider position for input I (−2 .. 2) along the base's front. */
const knobX = (I) => SW.x0 + 0.15 + 0.3 * (Math.max(-2, Math.min(2, I)) + 2);
/** The switch with its blade tip at state x (0 off, 1 on), the slider at I, the spring present or removed. */
export function snapSwitch(id, x, I, o = {}) {
  const { x0, z, L, yH, yOff, yOn } = SW; const tipX = x0 + L; const tipY = lerp(yOff + 0.03, yOn - 0.03, clamp01(x));
  const along = (u) => [x0 + u * L, yH + (tipY - yH) * u, z];
  const s0 = along(0.78); const f = [x0 + 0.48, TOP + 0.33, z]; const mid = [(s0[0] + f[0]) / 2 + 0.1, (s0[1] + f[1]) / 2, z];
  const spring = range(9).map((k) => { const u = k / 8; const a = [lerp(s0[0], f[0], u), lerp(s0[1], f[1], u), z]; const bulge = Math.sin(Math.PI * u) * 0.09; return [a[0] + bulge, a[1], z]; });
  void mid;
  return [
    { id: `${id}-base`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3e28', pos: [x0 + 0.62, TOP + 0.045, z], size: [1.5, 0.09, 0.62], g: 60, ...sh(o) },
    { id: `${id}-hinge`, kind: 'lathe', material: 'brass', channel: 1, pos: [x0, TOP + 0.09, z], profile: [[0, 0], [0.06, 0], [0.05, 0.03], [0.035, 0.05], [0.035, yH - TOP - 0.09], [0, yH - TOP - 0.08]], g: 24, ...sh(o) },
    { id: `${id}-blade`, kind: 'bar', material: 'brass', channel: 2, a: [x0, yH, z], b: [tipX, tipY, z], thick: 0.035, g: 40, ...sh(o) },
    { id: `${id}-fulcrum`, kind: 'lathe', material: 'brass', channel: 1, pos: [f[0], TOP + 0.09, z], profile: [[0, 0], [0.05, 0], [0.03, 0.03], [0.03, f[1] - TOP - 0.09], [0, f[1] - TOP - 0.085]], g: 20, ...sh(o) },
    ...(o.spring === false ? [] : [{ id: `${id}-spring`, kind: 'tubes', material: 'brass', channel: 2, paths: [spring], thick: 0.014, g: 30, ...sh(o) }]),
    { id: `${id}-onpost`, kind: 'bar', material: 'brass', channel: 1, a: [tipX + 0.14, TOP + 0.09, z], b: [tipX + 0.14, yOn + 0.08, z], thick: 0.03, g: 14, ...sh(o) },
    { id: `${id}-onarm`, kind: 'bar', material: 'brass', channel: 1, a: [tipX + 0.14, yOn + 0.08, z], b: [tipX - 0.02, yOn + 0.08, z], thick: 0.026, g: 10, ...sh(o) },
    { id: `${id}-oncontact`, kind: 'spheres', material: 'gold', channel: 2, points: [[tipX - 0.02, yOn + 0.035, z]], radius: 0.035, g: 14, ...sh(o) },
    { id: `${id}-offpost`, kind: 'bar', material: 'brass', channel: 1, a: [tipX - 0.02, TOP + 0.09, z], b: [tipX - 0.02, yOff - 0.04, z], thick: 0.03, g: 12, ...sh(o) },
    { id: `${id}-offcontact`, kind: 'spheres', material: 'stone', tint: '#5c5a58', channel: 2, points: [[tipX - 0.02, yOff - 0.005, z]], radius: 0.035, g: 14, ...sh(o) },
    { id: `${id}-slot`, kind: 'slab', material: 'iron', channel: 1, tint: '#2a2a2a', pos: [x0 + 0.75, TOP + 0.05, z + 0.32], size: [1.22, 0.04, 0.03], g: 20, ...sh(o) },
    { id: `${id}-ticks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [-2, -1, 0, 1, 2].map((v) => [[knobX(v), TOP + 0.075, z + 0.345], [knobX(v), TOP + 0.03, z + 0.345]]), thick: 0.008, g: 20, float: 'chalk ticks marked on the base', ...sh(o) },
    { id: `${id}-knob`, kind: 'lathe', material: 'brass', channel: 2, pos: [knobX(I), TOP + 0.07, z + 0.32], rot: [Math.PI / 2, 0, 0], profile: [[0, 0], [0.06, 0], [0.065, 0.04], [0.05, 0.08], [0, 0.09]], g: 20, float: 'a slider knob riding in its slot', ...sh(o) },
  ];
}
/** The lamp at the cord's end: foot, socket, bulb with its inner wall, a filament glowing with x. */
export function lamp(id, x, o = {}) {
  const X = SW.lampX; const z = SW.z; const g = clamp01(x);
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'wood', channel: 1, tint: '#4a3020', pos: [X, TOP, z], profile: [[0, 0], [0.22, 0], [0.22, 0.05], [0.08, 0.1], [0.05, 0.42], [0, 0.43]], g: 40, ...sh(o) },
    { id: `${id}-socket`, kind: 'lathe', material: 'brass', channel: 1, pos: [X, TOP + 0.42, z], profile: [[0, 0], [0.09, 0], [0.09, 0.14], [0.07, 0.16], [0, 0.16]], g: 24, ...sh(o) },
    { id: `${id}-bulb`, kind: 'lathe', material: 'glass', channel: 1, tint: g > 0.5 ? '#fff2c8' : '#dfe9ee', pos: [X, TOP + 0.58, z], profile: [[0.06, 0], [0.07, 0.05], [0.2, 0.2], [0.22, 0.33], [0.16, 0.48], [0, 0.52], [0, 0.505], [0.15, 0.465], [0.205, 0.33], [0.185, 0.21], [0.055, 0.05], [0.05, 0]], g: 90, ...sh(o) },
    { id: `${id}-filament`, float: 'a filament held on the socket\'s wires', kind: 'tubes', material: 'brass', tint: '#ffd27a', channel: 3, paths: [range(13).map((k) => [X - 0.07 + (0.14 * k) / 12, TOP + 0.82 + 0.03 * Math.sin(k * 1.6), z])], thick: 0.008, g: 30, ...sh(o) },
    ...(g > 0.04 ? [{ id: `${id}-glow`, float: 'the light of the filament', kind: 'spheres', material: 'gold', channel: 3, points: [[X, TOP + 0.82, z]], radius: 0.05 + 0.1 * g, g: 30, alpha: (o.alpha ?? 1) * Math.min(1, 0.2 + 0.8 * g) }] : []),
  ];
}
/** The cord from the switch's base to the lamp's foot, lying on the floor. */
export const cord = (id, o = {}) => ({ id, kind: 'tubes', smooth: SMOOTH_CORD, material: 'thread', channel: 1, tint: '#3a2a1a', paths: [[[SW.x0 + 1.37, TOP + 0.02, SW.z], [SW.x0 + 1.55, TOP + 0.012, SW.z + 0.1], [SW.lampX - 0.22, TOP + 0.012, SW.z + 0.05]]], thick: 0.012, g: 20, ...sh(o) });

// ---- the response board: the lamp's rest states against the input ------------------------------------------------------------
export const HB = Object.freeze({ ox: -0.6, oy: TOP + 0.55, ui: 0.55, ux: 1.7, imax: 2.0 });
export const hP = (I, x, h = 0.01) => [HB.ox + HB.ui * I, HB.oy + HB.ux * x, BZ + h];
/** The response board: its axes and their names (the curves come from respCurve). */
export const respBoard = (id, o = {}) => [
  ...board(`${id}-bd`, DG.cx, DG.w, 2.55),
  { id: `${id}-axes`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[hP(-HB.imax, 0), hP(HB.imax + 0.05, 0)], [hP(0, 0), hP(0, 1.08)]], thick: 0.007, g: 40, ...sh(o) },
  txt(`${id}-ai`, 'I', [hP(HB.imax, 0)[0] - 0.02, HB.oy - 0.2, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
  txt(`${id}-ax`, 'x', [HB.ox + 0.06, HB.oy + HB.ux * 1.08 - 0.06, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
];
/** The rest states of the lamp at gain w, traced as I = Φ(x) over x: stable runs in brass wire, the middle in chalk dashes. */
export function respCurve(id, w, phi, o = {}) {
  const xs = range(161).map((k) => 0.004 + (0.992 * k) / 160).map((x) => [phi(w, x), x]).filter(([I]) => Math.abs(I) <= HB.imax);
  const st = []; const un = []; let cur = []; let s = null;
  for (const [I, x] of xs) { const stable = 1 / (x * (1 - x)) - w > 0; if (s !== null && stable !== s) { (s ? st : un).push(cur); cur = [cur.at(-1)]; } cur.push([I, x]); s = stable; }
  (s ? st : un).push(cur);
  const dash = un.flatMap((pts) => { const out = []; for (let i = 0; i + 1 < pts.length; i += 4) out.push(pts.slice(i, i + 3).map(([I, x]) => hP(I, x, 0.016))); return out.filter((p) => p.length > 1); });
  return [
    { id: `${id}-wire`, float: FL, kind: 'tubes', material: 'brass', channel: 2, tint: o.tint, paths: st.filter((p) => p.length > 1).map((p) => p.map(([I, x]) => hP(I, x, 0.02))), thick: o.thick ?? 0.016, g: 90, ...sh(o) },
    ...(dash.length ? [{ id: `${id}-dash`, float: FL, kind: 'tubes', material: 'chalk', channel: 1, paths: dash, thick: 0.011, g: 50, ...sh(o) }] : []),
  ];
}

// ---- jars of mercury with a chalk line -------------------------------------------------------------------------------------
/** A glass jar of mercury (props.jar) at (x, z) holding level (0..1 of its scale), a chalk line on the glass at line (0..1). */
export function lineJar(id, x, z, level, line, o = {}) {
  const H = o.H ?? 1.2; const j = glassJar(id, { foot: [x, TOP, z], height: H, radius: o.r ?? 0.26, level, liquid: 'mercury', ...sh(o) });
  const ly = TOP + H * 0.05 + clamp01(line) * H * 0.8; const r = (o.r ?? 0.26) + 0.012;
  const lv = Math.max(0, Math.min(1, level)); const top = TOP + H * 0.05 + lv * H * 0.8;
  return [
    ...j.pieces,
    ...(lv > 0.004 ? [{ id: `${id}-surface`, float: 'the mercury surface', kind: 'water', material: 'mercury', channel: 3, pos: [x, top, z], radius: (o.r ?? 0.26) * 0.9, ripples: 0, g: 20, ...sh(o) }] : []),
    ...(line === null ? [] : [{ id: `${id}-chalk`, float: 'a chalk line drawn on the glass', kind: 'tubes', material: 'chalk', channel: 1, paths: [range(25).map((k) => [x + r * Math.cos((k / 24) * 2 * Math.PI), ly, z + r * Math.sin((k / 24) * 2 * Math.PI)])], thick: 0.01, g: 30, ...sh(o) }]),
  ];
}
