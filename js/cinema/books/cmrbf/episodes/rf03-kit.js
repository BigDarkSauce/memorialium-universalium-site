/**
 * Station rf03 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's and rf02's kits (read
 * only: floor, slates, graphs, drops, text). New here, each built as the real thing is (sources in the films' credits):
 * - a water clock of the inflow kind: a stone supply basin on a stone column feeds a brass pipe whose spout pours into
 *   open glass cups standing on the floor; the cups are the strips of a Riemann sum (width Δx, water height f at the
 *   sample point), and a tall graduated glass measure takes their total;
 * - a straight-sided glass vessel filled by a brass tap from the supply basin, a brass float on the water carrying an
 *   indicator rod and a pointer that slides up a wooden scale post (the float clock's indicator rod);
 * - three glass tanks whose iron sluice gates are lifted together by one iron link bar from one iron lever on a post;
 * - a footpath (trodden earth) with stone milestones and a brass ball rolling along it;
 * - two stone cisterns leaking through brass spouts, fed by brass pipes on wooden posts, and a brass lantern;
 * - a paper strip (pale wax) printed with dark blocks, a wooden stamp with three pads (one inking, two blotting) inked
 *   from an ink pad in a wooden tray, and two wooden boxes that slide through each other.
 * Every height is a computed value: a cup's water is f at its sample point, the float rides the accumulated integral,
 * a tank's water is D₀ e^(−S(t)), a cistern's level is the leaky trace, a printed block is the convolution's output.
 */
import { set, lab, win, ease, clamp01, floor, txt, proof, inksFor, graph, litAt, range, TOP, lerp } from './rf02-kit.js';
import { drops } from './rf01-kit.js';
import { column, lantern } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, txt, proof, inksFor, graph, litAt, range, TOP, lerp, drops, lantern };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const WATER = '#4aa3e0';

/**
 * An open cup (or tank) of radius r and height H standing on y0, drawn as the water clocks' measures are read: a turned stone
 * foot, a brass rim ring at its full height held by a brass rod behind, and the column of water `lev` high (world units) with
 * its lit surface. (Glass walls hid the water under this stage's light, as rf01 found; an open column shows its level.)
 */
export function cup(id, x, z, r, H, lev, o = {}) {
  const y0 = o.y0 ?? TOP; const rr = r * 0.9; const hl = Math.min(H - 0.06, Math.max(0, lev)); const g = o.g ?? 40;
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, y0, z], profile: [[0, 0], [r * 1.12, 0], [r * 1.16, 0.025], [r * 1.05, 0.05], [0, 0.05]], g: Math.round(g * 0.6), ...sh(o) },
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x, y0 + 0.04, z - r * 1.02], b: [x, y0 + H, z - r * 1.02], thick: Math.max(0.006, Math.min(0.014, r * 0.05)), g: 10, ...sh(o) },
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y0 + H, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: Math.max(0.006, Math.min(0.014, r * 0.05)), g: 10, ...sh(o) },
    ...(hl > 0.008 ? [
      { id: `${id}-fill`, kind: 'lathe', material: 'glass', channel: 2, tint: WATER, pos: [x, y0 + 0.05, z], profile: [[0, 0], [rr, 0], [rr, hl], [0, hl]], g: o.gw ?? 30, ...sh(o) },
      { id: `${id}-surf`, kind: 'water', material: 'water', channel: 2, pos: [x, y0 + 0.05 + hl, z], radius: rr, ripples: 1, g: 14, ...sh(o) },
    ] : []),
  ];
}

// ---- the water clock and its cups --------------------------------------------------------------------------------------
/** The map of [0, 1] onto the cup row: X(x) on the floor, height SY per unit of f. */
export const ROW = Object.freeze({ X0: -5.0, X1: -1.65, SY: 1.25, Z: 0.1 });
export const rowX = (x) => ROW.X0 + x * (ROW.X1 - ROW.X0);
export const CUP_H = ROW.SY + 0.14;
/**
 * n cups for f on [0, 1], each holding f at the sample point `at` (0 left, 1 right, 0.5 middle) times SY; `fill` (0..n)
 * says how many have been poured so far (the last one partly). Returns pieces and the cups' water heights.
 */
export function cups(id, f, n, at, fill = n, o = {}) {
  const dx = 1 / n; const r = Math.min(0.36, 0.44 * dx * (ROW.X1 - ROW.X0)); const out = []; const lv = [];
  for (let i = 0; i < n; i += 1) {
    const full = f(i * dx + at * dx) * ROW.SY; const k = clamp01(fill - i); const h = full * k; lv.push(h);
    out.push(...cup(`${id}${i}`, rowX((i + 0.5) * dx), ROW.Z, r, CUP_H, h, { g: n > 8 ? 18 : 40, gw: n > 8 ? 14 : 30, ...sh(o) }));
  }
  return { pieces: out, levels: lv, r };
}
/** The rate rail: a bent brass rod tracing f over [0, 1] behind the cups, its right end on a wooden post. */
export function rail(id, f, o = {}) {
  const z = -0.5; const pts = range(33).map((k) => { const x = k / 32; return [rowX(x), TOP + f(x) * ROW.SY, z]; });
  const top = pts.at(-1);
  return [
    { id: `${id}-rod`, kind: 'tubes', material: 'brass', channel: 1, paths: [pts], thick: 0.022, g: 60, ...sh(o) },
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [top[0], TOP, z], b: [top[0], top[1] + 0.02, z], thick: 0.035, g: 20, ...sh(o) },
  ];
}
/** A stone basin on a stone column: the supply; returns pieces and the point where its pipe leaves (right side). */
export function supply(id, x, z, height, o = {}) {
  const col = column(`${id}-col`, { foot: [x, TOP, z], height, radius: 0.13, ...sh(o) });
  const y = TOP + height; const r = 0.32;
  return {
    out: [x + r * 0.95, y + 0.2, z],
    pieces: [
      ...col.pieces,
      { id: `${id}-basin`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, y, z], profile: [[0, 0], [r * 0.5, 0], [r, 0.12], [r * 1.04, 0.3], [r * 0.94, 0.3], [r * 0.9, 0.14], [0, 0.1]], g: 50, ...sh(o) },
      { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, y + 0.25, z], radius: r * 0.9, ripples: 1, g: 30, ...sh(o) },
    ],
  };
}
/** The water clock over the cup row: supply on the left, a brass pipe along the row on a wooden post, a spout at X. */
export function clock(id, X, flowing, t, toY, o = {}) {
  const s = supply(`${id}-sup`, -5.55, ROW.Z, 2.05, o); const py = s.out[1]; const px1 = ROW.X1 + 0.25; const z = ROW.Z;
  return [
    ...s.pieces,
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.05, py, z], b: [px1, py, z], thick: 0.035, g: 40, ...sh(o) },
    { id: `${id}-pp`, kind: 'bar', material: 'wood', channel: 1, a: [px1, TOP, z - 0.0], b: [px1, py - 0.03, z], thick: 0.04, g: 20, ...sh(o) },
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [X, py, z], b: [X, py - 0.2, z], thick: 0.03, g: 12, float: 'a spout sliding on the pipe', ...sh(o) },
    ...(flowing ? [drops(`${id}-run`, [[X, py - 0.22, z], [X, toY, z]], t, { n: 5, speed: 0.9, r: 0.03, float: 'water falling from the spout', ...sh(o) })] : []),
  ];
}
/** The tall graduated measure: total `sum` (in units where `full` fills it), a brass ring at `mark` with its word beside. */
export function measure(id, x, sum, o = {}) {
  const H = o.H ?? 1.5; const r = o.r ?? 0.24; const full = o.full ?? 0.5; const lev = (v) => 0.05 + (H - 0.12) * clamp01(v / full);
  return [
    ...cup(`${id}`, x, o.z ?? ROW.Z, r, H, lev(sum) - 0.03, o),
    ...(o.mark !== undefined ? [
      { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + lev(o.mark), o.z ?? ROW.Z], rot: [Math.PI / 2, 0, 0], radius: r + 0.012, thick: 0.012, g: 10, float: 'a brass ring round the glass', ...sh(o) },
      ...(o.markSay === '' ? [] : [txt(`${id}-mk`, o.markSay ?? '1/3', [x + r + 0.12, TOP + lev(o.mark), (o.z ?? ROW.Z) + 0.05], { h: o.h ?? 0.17, ink: 'gold', align: 'left', ...sh(o) })]),
    ] : []),
    ...(o.say ? [txt(`${id}-say`, o.say, [x - 0.15, TOP + H + 0.22, (o.z ?? ROW.Z) + 0.05], { h: o.h ?? 0.17, ink: 'chalk', align: 'left', ...sh(o) })] : []),
  ];
}

// ---- the vessel, the float and the tap ----------------------------------------------------------------------------------
export const VES = Object.freeze({ X: -3.55, Z: 0.1, R: 0.48, H: 1.25, LIFT: 1.05, ROD: 1.25, POST: -2.6 });
/** The water's top for a level u (0..1 of the lift). */
export const vesTop = (u) => TOP + 0.08 + VES.LIFT * clamp01(u);
/**
 * The vessel with water at u (0..1), the float and its rod and pointer, the scale post with ticks [{ u, say, ink? }],
 * and the tap from the supply basin pouring at `flow` (0..1).
 */
export function vessel(id, u, flow, t, ticks, o = {}) {
  const top = vesTop(u); const tipY = top + 0.06 + VES.ROD; const z = VES.Z; const sx = o.shift ?? 0; const VX = VES.X + sx; const VP = VES.POST + sx;
  const s = supply(`${id}-sup`, -4.75 + sx, z, 2.2, o); const tapX = VX - 0.12;
  return [
    ...cup(`${id}-v`, VX, z, VES.R, VES.H, top - TOP - 0.03, { ...o, g: 70 }),
    { id: `${id}-v-float`, kind: 'disc', material: 'brass', channel: 1, pos: [VX, top + 0.03, z], rot: [Math.PI / 2, 0, 0], radius: VES.R * 0.62, thick: 0.05, g: 40, float: 'a float riding on the water', ...sh(o) },
    { id: `${id}-v-rod`, kind: 'bar', material: 'brass', channel: 1, a: [VX + 0.18, top + 0.05, z], b: [VX + 0.18, tipY, z], thick: 0.02, g: 20, float: 'the float\'s indicator rod', ...sh(o) },
    { id: `${id}-v-ptr`, kind: 'bar', material: 'brass', channel: 1, a: [VX + 0.18, tipY, z], b: [VP - 0.03, tipY, z], thick: 0.02, g: 20, float: 'the pointer on the float\'s rod', ...sh(o) },
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [VP, TOP, z - 0.03], b: [VP, vesTop(1) + VES.ROD + 0.4, z - 0.03], thick: 0.045, g: 30, ...sh(o) },
    ...ticks.map((k, i) => txt(`${id}-tk${i}`, k.say, [VP + 0.12, vesTop(k.u) + 0.06 + VES.ROD + (k.rise ?? 0), z + 0.06], { h: o.h ?? 0.17, ink: k.ink ?? 'chalk', align: 'left', ...sh(o) })),
    { id: `${id}-marks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: ticks.map((k) => [[VP + 0.03, vesTop(k.u) + 0.06 + VES.ROD, z + 0.03], [VP + 0.09, vesTop(k.u) + 0.06 + VES.ROD, z + 0.03]]), g: 14, ...sh(o) },
    ...s.pieces,
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.05, s.out[1], z], b: [tapX, s.out[1], z], thick: 0.035, g: 30, ...sh(o) },
    { id: `${id}-tap`, kind: 'bar', material: 'brass', channel: 1, a: [tapX, s.out[1], z], b: [tapX, s.out[1] - 0.22, z], thick: 0.035, g: 12, ...sh(o) },
    { id: `${id}-key`, kind: 'bar', material: 'brass', channel: 1, a: [tapX, s.out[1] + 0.02, z], b: [tapX + 0.2 * Math.cos(1.57 * (1 - flow)), s.out[1] + 0.02 + 0.2 * Math.sin(1.57 * (1 - flow)), z], thick: 0.02, g: 10, ...sh(o) },
    ...(flow > 0.02 ? [drops(`${id}-run`, [[tapX, s.out[1] - 0.24, z], [tapX, top, z]], t, { n: Math.max(2, Math.round(2 + 8 * flow)), speed: 0.4 + 1.1 * flow, r: 0.02 + 0.025 * flow, float: 'water falling from the tap', ...sh(o) })] : []),
  ];
}

// ---- the tanks, their gates and the one lever -----------------------------------------------------------------------------
export const TANK = Object.freeze({ XS: [-4.9, -4.05, -3.2], R: 0.3, H: 1.75, SY: 2.6, Z: 0.1, PX: -2.2 });
/** Three tanks holding depths ds (world height ds·SY), gates opened by `open` (0..1), the lever, drops ∝ `speeds`. */
export function tanks(id, ds, open, speeds, t, o = {}) {
  const z = TANK.Z; const gy = TOP + 0.13 + 0.16 * clamp01(open); const front = z + TANK.R + 0.04; const PY = TOP + 0.62;
  // lever: short arm 0.3 to the bar, handle 0.9; the bar sits at the gates' tops
  const yb = gy + 0.12; const s = Math.max(-0.99, Math.min(0.99, (PY - yb) / 0.3)); const c = Math.sqrt(1 - s * s);
  const short = [TANK.PX - 0.3 * c, yb, front]; const hand = [TANK.PX + 0.9 * c, PY + 0.9 * s, front];
  return [
    ...TANK.XS.flatMap((x, i) => [
      ...cup(`${id}-t${i}`, x, z, TANK.R, TANK.H, ds[i] * TANK.SY, { ...o, g: 50 }),
      { id: `${id}-g${i}`, kind: 'slab', material: 'iron', channel: 1, pos: [x, gy, front], size: [0.2, 0.24, 0.04], g: 24, float: 'a sluice gate sliding in its frame', ...sh(o) },
      { id: `${id}-f${i}`, kind: 'bar', material: 'wood', channel: 1, a: [x - 0.14, TOP, front - 0.02], b: [x - 0.14, TOP + 0.55, front - 0.02], thick: 0.025, g: 10, ...sh(o) },
      ...(speeds[i] > 0.01 ? [drops(`${id}-d${i}`, [[x, gy - 0.1, front + 0.03], [x, TOP + 0.02, front + 0.28]], t, { n: Math.max(2, Math.round(2 + 10 * speeds[i])), speed: 0.5 + 1.5 * speeds[i], r: 0.018 + 0.03 * speeds[i], float: 'water running from under the gate', ...sh(o) })] : []),
    ]),
    { id: `${id}-bar`, kind: 'bar', material: 'iron', channel: 1, a: [TANK.XS[0] - 0.1, yb, front], b: short, thick: 0.03, g: 40, float: 'the link bar lifting all three gates', ...sh(o) },
    { id: `${id}-pivot`, kind: 'bar', material: 'wood', channel: 1, a: [TANK.PX, TOP, front - 0.05], b: [TANK.PX, PY, front - 0.05], thick: 0.05, g: 16, ...sh(o) },
    { id: `${id}-lever`, kind: 'bar', material: 'iron', channel: 1, a: short, b: hand, thick: 0.035, g: 30, float: 'the lever turning on its post', ...sh(o) },
    { id: `${id}-knob`, kind: 'spheres', material: 'brass', channel: 1, points: [hand], radius: 0.06, g: 10, float: 'the lever\'s knob', ...sh(o) },
  ];
}

// ---- the footpath ----------------------------------------------------------------------------------------------------------
export const PATH = Object.freeze({ X0: -5.0, U: 1.6, Z: 0.35 });
export const pathX = (p) => PATH.X0 + p * PATH.U;
export function footpath(id, P, o = {}) {
  const z = PATH.Z;
  return [
    { id: `${id}-earth`, kind: 'slab', material: 'earth', channel: 1, pos: [pathX(1), TOP + 0.02, z], size: [PATH.U * 2 + 1.1, 0.04, 0.5], g: 120, ...sh(o) },
    ...[0, 1, 2].map((k) => ({ id: `${id}-mile${k}`, kind: 'lathe', material: 'stone', channel: 1, tint: '#9a9184', pos: [pathX(k), TOP + 0.04, z - 0.38], profile: [[0, 0], [0.12, 0], [0.12, 0.32], [0.08, 0.4], [0, 0.42]], g: 24, ...sh(o) })),
    ...[0, 1, 2].map((k) => txt(`${id}-mw${k}`, String(k), [pathX(k), TOP + 0.62, z - 0.34], { h: 0.2, ink: 'chalk', ...sh(o) })),
    { id: `${id}-ball`, kind: 'spheres', material: 'brass', channel: 2, points: [[pathX(P), TOP + 0.04 + 0.13, z]], radius: 0.13, g: 90, ...sh(o) },
  ];
}

// ---- the cisterns ---------------------------------------------------------------------------------------------------------
export const CIS = Object.freeze({ XS: [-4.7, -2.75], R: 0.46, H: 1.15, Z: 0.1 });
/** Two leaking stone cisterns with levels (0..1 of `full`), pours on (booleans), a lantern lit by `lit` (0..1). */
export function cisterns(id, levels, pours, lit, t, o = {}) {
  const z = CIS.Z; const xs = o.xs ?? CIS.XS;
  return [
    ...xs.flatMap((x, i) => {
      const lv = clamp01(levels[i]); const hl = (CIS.H - 0.1) * lv; const wy = TOP + 0.05 + hl; const spX = x + CIS.R + 0.3;
      return [
        // an open cistern: a turned stone basin low round its foot, the water standing as a column the eye can read
        { id: `${id}-c${i}`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, TOP, z], profile: [[0, 0], [CIS.R + 0.1, 0], [CIS.R + 0.12, 0.06], [CIS.R + 0.08, 0.2], [CIS.R + 0.02, 0.2], [CIS.R + 0.02, 0.05], [0, 0.05]], g: 60, ...sh(o) },
        { id: `${id}-c${i}rod`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.15, z - CIS.R - 0.04], b: [x, TOP + CIS.H, z - CIS.R - 0.04], thick: 0.014, g: 10, ...sh(o) },
        { id: `${id}-c${i}rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + CIS.H, z], rot: [Math.PI / 2, 0, 0], radius: CIS.R + 0.02, thick: 0.014, g: 10, ...sh(o) },
        ...(hl > 0.008 ? [
          { id: `${id}-f${i}`, kind: 'lathe', material: 'glass', channel: 2, tint: WATER, pos: [x, TOP + 0.05, z], profile: [[0, 0], [CIS.R, 0], [CIS.R, hl], [0, hl]], g: 40, ...sh(o) },
          { id: `${id}-w${i}`, kind: 'water', material: 'water', channel: 2, pos: [x, wy, z], radius: CIS.R, ripples: 1 + (pours[i] ? 4 : 0), g: 40, ...sh(o) }] : []),
        { id: `${id}-leak${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.12, z + CIS.R], b: [x, TOP + 0.12, z + CIS.R + 0.22], thick: 0.03, g: 10, ...sh(o) },
        ...(lv > 0.03 ? [drops(`${id}-lk${i}`, [[x, TOP + 0.1, z + CIS.R + 0.24], [x, TOP + 0.02, z + CIS.R + 0.36]], t, { n: Math.max(2, Math.round(1 + 6 * lv)), speed: 0.3 + 1.2 * lv, r: 0.02 + 0.02 * lv, float: 'water leaking from the spout', ...sh(o) })] : []),
        { id: `${id}-pp${i}`, kind: 'bar', material: 'wood', channel: 1, a: [spX, TOP, z - 0.3], b: [spX, TOP + CIS.H + 0.6, z - 0.3], thick: 0.04, g: 16, ...sh(o) },
        { id: `${id}-pipe${i}`, kind: 'bar', material: 'brass', channel: 1, a: [spX, TOP + CIS.H + 0.55, z - 0.3], b: [x + 0.12, TOP + CIS.H + 0.55, z - 0.3], thick: 0.03, g: 16, ...sh(o) },
        ...(pours[i] ? [drops(`${id}-po${i}`, [[x + 0.12, TOP + CIS.H + 0.52, z - 0.3], [x + 0.08, wy + 0.02, z - 0.15]], t, { n: 6, speed: 1.4, r: 0.03, float: 'water poured from the pipe', ...sh(o) })] : []),
      ];
    }),
    ...(() => {
      const lx = (xs[0] + xs[1]) / 2; const lt = lantern(`${id}-lamp`, { foot: [lx, TOP, z - 0.2], height: 0.8, ...sh(o) }); const fl = lt.at.flame;
      return [...lt.pieces, ...(lit > 0.02 ? [{ id: `${id}-flame`, kind: 'cloud', material: 'fire', body: false, g: Math.round(30 + 240 * lit), points: (j) => { const u = ((j * 0.618) % 1); const a = j * 2.4; const h = 0.04 + 0.4 * lit * u; const rr = 0.05 * (1 - u) * (0.5 + lit); return [fl[0] + rr * Math.cos(a), fl[1] + h, fl[2] + rr * Math.sin(a)]; }, ...sh(o) }] : [])];
    })(),
  ];
}

// ---- the paper strip, the stamp, the ink pad ---------------------------------------------------------------------------------
export const STRIP = Object.freeze({ X0: -5.25, CELL: 0.46, Z_IN: -0.2, Z_OUT: 0.42 });
export const cellX = (i) => STRIP.X0 + (i + 0.5) * STRIP.CELL;
const INK = '#1c1c22'; const RED = '#b8453a'; const PAPER = '#e4dcc6';
/**
 * The paper strip with a printed input (dark blocks of height s·hs on the back row) and the output printed so far (front
 * row: dark blocks up for positive values, red blocks for negative ones), each with its value beside it.
 */
export function strip(id, s, out, shown, o = {}) {
  const n = s.length; const W = n * STRIP.CELL; const hs = o.hs ?? 0.3; const ho = o.ho ?? 0.3;
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'wax', channel: 1, tint: PAPER, pos: [STRIP.X0 + W / 2, TOP + 0.01, (STRIP.Z_IN + STRIP.Z_OUT) / 2], size: [W + 0.1, 0.02, STRIP.Z_OUT - STRIP.Z_IN + 0.45], g: 80, ...sh(o) },
    ...s.map((v, i) => (v > 0 ? { id: `${id}-in${i}`, kind: 'slab', material: 'stone', channel: 1, tint: INK, pos: [cellX(i), TOP + 0.02 + (v * hs) / 2, STRIP.Z_IN], size: [STRIP.CELL * 0.8, v * hs, 0.14], g: 16, ...sh(o) } : null)).filter(Boolean),
    ...out.map((v, i) => (i < shown && Math.abs(v) > 1e-9 ? { id: `${id}-out${i}`, kind: 'slab', material: v > 0 ? 'stone' : 'wax', channel: 2, tint: v > 0 ? INK : RED, pos: [cellX(i), TOP + 0.02 + (Math.abs(v) * ho) / 2, STRIP.Z_OUT], size: [STRIP.CELL * 0.8, Math.abs(v) * ho, 0.14], g: 16, ...sh(o) } : null)).filter(Boolean),
    ...(o.values ?? []).map((t, i) => (i < shown ? txt(`${id}-v${i}`, t, [cellX(i), TOP + 0.08, STRIP.Z_OUT + 0.32], { h: o.h ?? 0.14, ink: (o.lit ?? []).includes(i) ? 'gold' : 'chalk', ...sh(o) }) : null)).filter(Boolean),
  ];
}
/** The stamp centred over cell c (fractional while it rolls), three pads with weights shown beside the handle. */
export function stamp(id, c, k, say, o = {}) {
  const x = STRIP.X0 + (c + 0.5) * STRIP.CELL; const y = TOP + (o.lift ?? 0.55); const z = (STRIP.Z_IN + STRIP.Z_OUT) / 2; const w = STRIP.CELL * 3;
  return [
    { id: `${id}-block`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y + 0.13, z], size: [w, 0.16, 0.5], g: 50, float: 'a stamp held over the paper', ...sh(o) },
    ...k.map((v, j) => ({ id: `${id}-pad${j}`, kind: 'slab', material: 'wax', channel: 1, tint: v > 0 ? INK : '#d8cfb6', pos: [x + (j - 1) * STRIP.CELL, y + 0.025, z], size: [STRIP.CELL * 0.86, 0.06, 0.42], g: 20, float: 'a pad on the stamp', ...sh(o) })),
    { id: `${id}-handle`, kind: 'lathe', material: 'wood', channel: 1, pos: [x, y + 0.21, z], profile: [[0.09, 0], [0.06, 0.1], [0.05, 0.28], [0.11, 0.36], [0.1, 0.44], [0, 0.46]], g: 30, float: 'the stamp\'s handle', ...sh(o) },
    txt(`${id}-k`, say, [x, y + 0.86, z + 0.1], { h: o.h ?? 0.18, ink: 'gold', ...sh(o) }),
  ];
}
/** An ink pad: a shallow wooden tray of ink on the floor. */
export const inkPad = (id, x, z, o = {}) => [
  { id: `${id}-tray`, kind: 'lathe', material: 'wood', channel: 1, pos: [x, TOP, z], profile: [[0, 0], [0.36, 0], [0.38, 0.1], [0.33, 0.1], [0.32, 0.03], [0, 0.03]], g: 30, ...sh(o) },
  { id: `${id}-ink`, kind: 'water', material: 'ink', channel: 2, pos: [x, TOP + 0.07, z], radius: 0.31, ripples: 1, g: 30, ...sh(o) },
];
/** Two wooden boxes of width u (world units for 1), one fixed with its left side at x0, one with its left side at x0 + d; the overlap in gold. */
export function boxes(id, x0, d, u, o = {}) {
  const h = 0.55; const ov = Math.max(0, Math.min(x0 + u, x0 + d + u) - Math.max(x0, x0 + d)); const ox = Math.max(x0, x0 + d);
  return [
    { id: `${id}-a`, kind: 'slab', material: 'wood', channel: 1, pos: [x0 + u / 2, TOP + h / 2, -0.15], size: [u, h, 0.25], g: 60, ...sh(o) },
    { id: `${id}-b`, kind: 'slab', material: 'glass', channel: 1, tint: '#9fc8e0', pos: [x0 + d + u / 2, TOP + h / 2, 0.2], size: [u, h, 0.25], g: 60, ...sh(o) },
    ...(ov > 0.01 ? [{ id: `${id}-ov`, kind: 'slab', material: 'gold', channel: 2, pos: [ox + ov / 2, TOP + 0.03, 0.55], size: [ov, 0.05, 0.25], g: 30, ...sh(o) }] : []),
  ];
}
