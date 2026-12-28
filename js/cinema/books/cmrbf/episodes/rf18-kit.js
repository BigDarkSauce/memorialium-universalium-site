/**
 * Station rf18 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf17's kits (read only:
 * floor, text, slates, the upright board and its plots, rf03's supply basin, rf06's mercury columns and tray). New here, each
 * built as the real thing is (sources in the films' credits):
 * - a cistern: a turned stone foot, a hollow glass wall (up the outside, back down the inside) so the water shows, a stone
 *   coping ring at the brim with a pale plaster lining, the water inside with its surface, a wooden gauge post with chalk ticks;
 * - a tap fed from a stone basin on a column, its brass pipe and key; a drain: a brass pipe from the cistern's foot rising to
 *   a mouth at a set height, a valve wheel on it, a stone catch basin on the floor; a feed from a raised basin whose surface
 *   stands at a set height, its brass pipe over the brim to a spout;
 * - a sheet of glass standing between two heaps of salt, a film of grains on its two faces;
 * - a glass tray on a brass hinge with a brass partition and a gate, glass marbles on its two halves, a pointer on a chalk arc;
 * - a brass bar hung on iron springs from brass brackets on wooden posts, a pointer reading a chalk scale;
 * - a stone trough of small cisterns in a row (a dendrite), hewn and lined, with drains and a tap where the scene puts them.
 * Every level, tilt and height is a computed value from the scene's own conductances, concentrations or inputs.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, mercuryColumn, jarLevelY } from './rf17-kit.js';
import { drops } from './rf01-kit.js';
import { supply } from './rf03-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, board, BZ, FL, PL, pP, plotBoard, bars, curve, baseLine, PB, bP, hash, mercuryColumn, jarLevelY, drops };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const WATER = '#4aa3e0';

// ---- the cistern -----------------------------------------------------------------------------------------------------------------
export const CS = Object.freeze({ X: -3.9, Z: 0.15, R: 0.42, H: 1.7, FOOT: 0.12 });
/** The water's top at depth `lev` (world units above the cistern's floor). */
export const surfY = (lev, o = {}) => TOP + (o.foot ?? CS.FOOT) + 0.02 + Math.max(0, Math.min((o.H ?? CS.H) - 0.08, lev));
/**
 * A cistern at x holding water `lev` deep: stone foot, hollow glass wall, stone coping with a pale lining, the water and its
 * surface. ticks [{ lev, say, ink, dy }] (dy moves the word off its mark) on a wooden gauge post to its right (o.gx moves it). o.R, o.H, o.z.
 */
export function cistern(id, x, lev, o = {}) {
  const z = o.z ?? CS.Z; const R = o.R ?? CS.R; const H = o.H ?? CS.H; const ft = o.foot ?? CS.FOOT; const y0 = TOP + ft; const w = 0.025;
  const top = surfY(lev, o); const hl = top - y0 - 0.02; const gx = x + (o.gx ?? R + 0.28); const gz = z + (o.gz ?? 0); const ticks = o.ticks ?? [];
  return [
    { id: `${id}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, TOP, z], profile: [[0, 0], [R + 0.1, 0], [R + 0.12, ft * 0.5], [R + 0.08, ft], [0, ft]], g: 40, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-rod${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'brass', channel: 1, a: [x + k * (R + 0.01) * 0.7, y0, z - (R + 0.01) * 0.7], b: [x + k * (R + 0.01) * 0.7, y0 + H, z - (R + 0.01) * 0.7], thick: 0.014, g: 14, ...sh(o) })),
    { id: `${id}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y0 + H, z], rot: [Math.PI / 2, 0, 0], radius: R + 0.01, thick: 0.018, g: 24, ...sh(o) },
    ...(hl > 0.01 ? [
      { id: `${id}-fill`, kind: 'lathe', material: 'glass', channel: 2, tint: WATER, pos: [x, y0 + 0.01, z], profile: [[0, 0], [R - 0.01, 0], [R - 0.01, hl], [0, hl]], g: Math.round(30 + 40 * hl), ...sh(o) },
      { id: `${id}-surf`, kind: 'water', material: 'water', channel: 2, pos: [x, top, z], radius: R - 0.01, ripples: o.ripples ?? 1, g: 30, ...sh(o) },
    ] : []),
    ...(ticks.length ? [
      { id: `${id}-gauge`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [gx, TOP, gz], b: [gx, y0 + H + 0.1, gz], thick: 0.035, g: 24, ...sh(o) },
      { id: `${id}-marks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: ticks.map((k) => [[gx - 0.06, surfY(k.lev, o), gz + 0.03], [gx + 0.06, surfY(k.lev, o), gz + 0.03]]), g: 8 * ticks.length, ...sh(o) },
      ...ticks.filter((k) => k.say).map((k, i) => txt(`${id}-tk${i}`, k.say, [gx + (o.gleft ? -0.12 : 0.14), surfY(k.lev, o) - 0.05 + (k.dy ?? 0), gz + 0.05], { h: o.th ?? 0.15, ink: k.ink ?? 'chalk', align: o.gleft ? 'right' : 'left', ...sh(o) })),
    ] : []),
  ];
}

/** A tap from a stone basin on a column at sx: brass pipe over to xT above the cistern, a key opened by `flow`, drops to `toY`. */
export function tap(id, sx, xT, z, height, flow, toY, t, o = {}) {
  const s = supply(`${id}-sup`, sx, z, height, sh(o)); const py = s.out[1]; const f = clamp01(flow);
  return [
    ...s.pieces,
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.05, py, z], b: [xT, py, z], thick: 0.035, g: 30, ...sh(o) },
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [xT, py, z], b: [xT, py - 0.2, z], thick: 0.035, g: 12, ...sh(o) },
    { id: `${id}-key`, kind: 'bar', material: 'brass', channel: 1, a: [xT - 0.25, py + 0.02, z], b: [xT - 0.25 + 0.18 * Math.cos(1.57 * (1 - f)), py + 0.02 + 0.18 * Math.sin(1.57 * (1 - f)), z], thick: 0.02, g: 10, ...sh(o) },
    ...(f > 0.02 ? [drops(`${id}-run`, [[xT, py - 0.22, z], [xT, toY, z]], t, { n: Math.max(2, Math.round(2 + 8 * f)), speed: 0.4 + 1.1 * f, r: 0.02 + 0.025 * f, float: 'water falling from the tap', ...sh(o) })] : []),
  ];
}

/**
 * A branch of the cistern held at height Ey: a drain (o.feed false) is a brass pipe from the cistern's foot out along the floor
 * and up to an open mouth at Ey; water leaves while the level stands above it, at a rate g times the height above. A feed
 * (o.feed true) is a raised stone basin whose surface stands at Ey, its pipe over the brim to a spout; it pours while its
 * surface stands above the level. `side` −1 left, +1 right; dx how far out; a valve wheel on the pipe shows g (0..gmax).
 */
export function branch(id, x, side, Ey, g, Vy, t, o = {}) {
  const z = o.z ?? CS.Z; const R = o.R ?? CS.R; const dx = o.dx ?? 0.75; const bx = x + side * (R + dx); const gm = o.gmax ?? 4; const k = clamp01(g / gm);
  const lowY = TOP + 0.08; const wheel = (wx, wy) => [
    { id: `${id}-wheel`, kind: 'ring', material: 'iron', channel: 1, tint: '#6a6058', pos: [wx, wy + 0.12, z + 0.0], rot: [0, 0, 0], radius: 0.07 + 0.08 * k, thick: 0.018, g: 12, ...sh(o) },
    { id: `${id}-stem`, kind: 'bar', material: 'iron', channel: 1, tint: '#6a6058', a: [wx, wy, z], b: [wx, wy + 0.12, z], thick: 0.014, g: 6, ...sh(o) },
  ];
  if (o.feed) {
    const s = supply(`${id}-sup`, bx, z, Math.max(0.3, Ey - TOP - 0.25), sh(o)); const p0 = s.out[1]; const py = p0 + 0.22; const sx = x + side * (R * 0.4);
    const run = Math.max(0, Ey - Vy) * g;
    return [
      ...s.pieces,
      { id: `${id}-riser`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - side * 0.05 - (side < 0 ? 0 : 0.6), p0 - 0.05, z], b: [s.out[0] - side * 0.05 - (side < 0 ? 0 : 0.6), py, z], thick: 0.03, g: 10, ...sh(o) },
      { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - side * 0.05 - (side < 0 ? 0 : 0.6), py, z], b: [sx, py, z], thick: 0.03, g: 24, ...sh(o) },
      { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [sx, py, z], b: [sx, py - 0.1, z], thick: 0.03, g: 10, ...sh(o) },
      ...wheel((bx + sx) / 2, py),
      ...(run > 0.004 ? [drops(`${id}-run`, [[sx, py - 0.12, z], [sx, Vy, z]], t, { n: Math.max(2, Math.min(10, Math.round(2 + 14 * run))), speed: 0.5 + 2 * Math.min(0.5, run), r: 0.024, float: 'water falling from the spout', ...sh(o) })] : []),
    ];
  }
  const out = Math.max(0, Vy - Ey) * g; const mouth = [bx + side * 0.12, Ey, z];
  return [
    { id: `${id}-run`, kind: 'bar', material: 'brass', channel: 1, a: [x + side * (R - 0.02), lowY, z], b: [bx, lowY, z], thick: 0.05, g: 20, ...sh(o) },
    { id: `${id}-rise`, kind: 'bar', material: 'brass', channel: 1, a: [bx, lowY, z], b: [bx, Ey, z], thick: 0.05, g: Math.round(8 + 14 * Math.abs(Ey - lowY)), ...sh(o) },
    { id: `${id}-lip`, kind: 'bar', material: 'brass', channel: 1, a: [bx, Ey, z], b: mouth, thick: 0.05, g: 8, ...sh(o) },
    ...wheel((x + side * R + bx) / 2, lowY),
    { id: `${id}-catch`, kind: 'lathe', material: 'stone', channel: 1, tint: '#7d766c', pos: [mouth[0] + side * 0.05, TOP, z], profile: [[0, 0], [0.14, 0], [0.16, 0.08], [0.13, 0.08], [0.12, 0.02], [0, 0.02]], g: 16, ...sh(o) },
    ...(out > 0.004 ? [drops(`${id}-out`, [[mouth[0] + side * 0.02, Ey - 0.02, z], [mouth[0] + side * 0.05, TOP + 0.06, z]], t, { n: Math.max(2, Math.min(10, Math.round(2 + 14 * out))), speed: 0.5 + 2 * Math.min(0.5, out), r: 0.022, float: 'water leaving by the drain', ...sh(o) })] : []),
  ];
}

/** A brass spout on the cistern's front at height Ey; drops fall while the water stands above it, as many as the head. */
export function leakSpout(id, x, Ey, head, t, o = {}) {
  const z = (o.z ?? CS.Z) + (o.R ?? CS.R); const h = Math.max(0, head);
  return [
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x, Ey, z - 0.03], b: [x, Ey, z + 0.2], thick: 0.03, g: 10, ...sh(o) },
    ...(h > 0.01 ? [drops(`${id}-drip`, [[x, Ey - 0.02, z + 0.22], [x, TOP + 0.03, z + 0.34]], t, { n: Math.max(2, Math.min(9, Math.round(2 + 7 * h))), speed: 0.4 + 1.2 * Math.min(1, h), r: 0.018 + 0.012 * Math.min(1, h), float: 'water leaking from the spout', ...sh(o) })] : []),
  ];
}

// ---- the sheet of glass between two heaps of salt ----------------------------------------------------------------------------
/** Two heaps of salt grains at x ± d, a thin glass sheet between them in a stone sill, films of grains on its two faces (0..1). */
export function sheet(id, x, z, film, o = {}) {
  const d = o.d ?? 0.75; const h = o.h ?? 1.2; const heap = (k, cx) => { const q = k === 'L' ? 0 : 10; return { id: `${id}-heap${k}`, kind: 'cloud', material: 'salt', body: false, g: 700, k: 0.9, points: (j) => { const a = 6.283 * hash(j, 3 + q); const r = 0.42 * Math.sqrt(hash(j, 5 + q)); const y = TOP + 0.05 + 0.5 * (1 - r / 0.42) * hash(j, 7 + q); return [cx + r * Math.cos(a), y, z + 0.6 * r * Math.sin(a)]; }, ...sh(o) }; };
  const f = clamp01(film); const fn = Math.round(40 + 200 * f);
  return [
    heap('L', x - d), heap('R', x + d),
    { id: `${id}-sill`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [x, TOP + 0.05, z], size: [0.2, 0.1, 0.9], g: 20, ...sh(o) },
    { id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 1, tint: '#d8ecf4', pos: [x, TOP + 0.1 + h / 2, z], size: [0.03, h, 0.8], g: 60, ...sh(o) },
    ...(f > 0.02 ? [
      { id: `${id}-plus`, kind: 'cloud', material: 'light', body: false, g: fn, k: 0.6, points: (j) => [x - 0.035, TOP + 0.15 + (h - 0.1) * hash(j, 11), z - 0.38 + 0.76 * hash(j, 13)], ...sh(o) },
      { id: `${id}-minus`, kind: 'cloud', material: 'starlight', body: false, g: fn, k: 0.6, points: (j) => [x + 0.035, TOP + 0.15 + (h - 0.1) * hash(j, 17), z - 0.38 + 0.76 * hash(j, 19)], ...sh(o) },
    ] : []),
  ];
}

// ---- the marble tray ----------------------------------------------------------------------------------------------------------
export const MT = Object.freeze({ X: -3.9, Z: 0.2, Y: TOP + 0.8, L: 2.5, D: 0.62, MAX: 0.33 });
/** The world point of tray coordinates (u along, −1..1; v above the glass) tilted by angle a about the hinge. */
const onTray = (u, v, a, c = MT) => [c.X + (u * c.L) / 2 * Math.cos(a) - v * Math.sin(a), c.Y + (u * c.L) / 2 * Math.sin(a) + v * Math.cos(a), c.Z];
/**
 * A glass tray on a brass hinge, tilted by a (radians, positive raises the right end); a brass partition with a gate in the
 * middle; nL marbles on the left half and nR on the right (glass, or o.heavy brass-tinted); a pointer down from the hinge
 * over a chalk arc with ticks [{ a, say }].
 */
export function marbleTray(id, a, nL, nR, o = {}) {
  const c = { ...MT, ...(o.at ?? {}) }; const r = o.heavy ? 0.07 : 0.055; const pts = [];
  const place = (n, side, s) => { for (let i = 0; i < n; i += 1) { const col = i % 7; const row = Math.floor(i / 7); const u = side * (0.12 + (col + 0.5) * 0.12); const zz = c.Z - 0.22 + (row % 4) * 0.15 + (row >= 4 ? 0.07 : 0); const p = onTray(u, r + 0.03 + (row >= 4 ? 2 * r * 0.85 : 0), a, c); pts.push([p[0], p[1], zz + 0.01 * hash(i, s)]); } };
  place(nL, -1, 1); place(nR, 1, 2);
  const mid = onTray(0, 0, a, c);
  return [
    { id: `${id}-stand`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [c.X, TOP, c.Z], profile: [[0, 0], [0.3, 0], [0.3, 0.06], [0.07, 0.12], [0.06, c.Y - TOP - 0.05], [0, c.Y - TOP - 0.05]], g: 40, ...sh(o) },
    { id: `${id}-hinge`, kind: 'bar', material: 'brass', channel: 1, a: [c.X, c.Y - 0.03, c.Z - c.D / 2 - 0.04], b: [c.X, c.Y - 0.03, c.Z + c.D / 2 + 0.04], thick: 0.04, g: 14, ...sh(o) },
    { id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 1, tint: '#d6eaf2', pos: [mid[0], mid[1] + 0.01, c.Z], rot: [0, 0, a], size: [c.L, 0.03, c.D], g: 90, ...sh(o) },
    ...[-1, 1].map((s) => { const p = onTray(s, 0.07, a, c); return { id: `${id}-end${s < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'brass', channel: 1, pos: p, rot: [0, 0, a], size: [0.03, 0.12, c.D], g: 14, ...sh(o) }; }),
    ...[-1, 1].map((s) => { const p = onTray(0, 0.09, a, c); return { id: `${id}-wall${s < 0 ? 'B' : 'F'}`, kind: 'slab', material: 'brass', channel: 1, pos: [p[0], p[1], c.Z + s * (c.D / 4 + 0.05)], rot: [0, 0, a], size: [0.03, 0.16, c.D / 2 - 0.12], g: 14, ...sh(o) }; }),
    ...(pts.length ? [{ id: `${id}-marbles`, kind: 'spheres', material: 'glass', channel: 2, tint: o.heavy ? '#e0b070' : '#bfe8ff', points: pts, radius: r, g: Math.max(60, 12 * pts.length), float: 'marbles resting on the glass tray', ...sh(o) }] : []),
    { id: `${id}-pointer`, kind: 'bar', material: 'brass', channel: 1, a: [c.X, c.Y + 0.02, c.Z + c.D / 2 + 0.06], b: [c.X - 1.15 * Math.sin(a), c.Y + 0.02 + 1.15 * Math.cos(a), c.Z + c.D / 2 + 0.06], thick: 0.02, g: 10, ...sh(o) },
    ...(o.ticks?.length ? [
      { id: `${id}-arc`, kind: 'tubes', material: 'chalk', channel: 1, paths: [range(25).map((i) => { const q = -c.MAX * 1.2 + (2.4 * c.MAX * i) / 24; return [c.X - 1.22 * Math.sin(q), c.Y + 0.02 + 1.22 * Math.cos(q), c.Z + c.D / 2 + 0.07]; })], thick: 0.008, g: 30, ...sh(o) },
      ...o.ticks.map((k, i) => txt(`${id}-tk${i}`, k.say, [c.X - 1.42 * Math.sin(k.a) - 0.16, c.Y + 0.02 + 1.3 * Math.cos(k.a), c.Z + c.D / 2 + 0.1], { h: 0.15, ink: k.ink ?? 'chalk', align: 'left', ...sh(o) })),
    ] : []),
  ];
}

// ---- the bar on springs ----------------------------------------------------------------------------------------------------------
export const SB = Object.freeze({ X0: -5.1, X1: -2.7, Z: 0.15, Y0: TOP + 0.15, H: 2.35 });
/** World height of a voltage V (mV) on the spring frame's scale, from −100 at its foot to +80 at its head. */
export const sbY = (V) => SB.Y0 + ((V + 100) / 180) * SB.H;
/** A coiled iron spring from point A to point B, radius r, its turns as many as its length allows. */
const coil = (id, A, Bp, r, o = {}) => {
  const ax = Bp.map((v, d) => v - A[d]); const L = Math.hypot(...ax) || 1e-9; const t = ax.map((v) => v / L);
  const u0 = Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; const dt = u0[0] * t[0] + u0[1] * t[1] + u0[2] * t[2];
  const u1 = u0.map((v, d) => v - dt * t[d]); const ul = Math.hypot(...u1); const u = u1.map((v) => v / ul); const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const n = Math.max(5, Math.min(10, Math.round(L / 0.06)));
  const pts = range(n * 12 + 1).map((i) => { const s = i / (n * 12); const q = 6.283 * n * s; const e = s < 0.04 || s > 0.96 ? 0 : 1; return A.map((v, d) => v + ax[d] * s + e * r * (Math.cos(q) * u[d] + Math.sin(q) * w[d])); });
  return { id, kind: 'tubes', material: 'iron', channel: 1, tint: '#9aa2ac', paths: [pts], thick: o.thick ?? 0.012, g: 90, ...sh(o) };
};
/**
 * Three posts at xs with brass brackets at the anchors' heights Es (mV); an iron spring from each bracket to a brass bar at the
 * weighted height V (mV), thick as its stiffness ks; the outer springs reach the bar slanted, 0.55 inward, so a short
 * vertical pull still shows a readable spring (only the vertical part of its pull moves the bar); a pointer from the bar's end over a chalk scale with ticks [{ V, say }].
 */
export function springBar(id, Es, ks, V, o = {}) {
  const xs = o.xs ?? [-4.7, -3.9, -3.1]; const z = SB.Z; const yb = sbY(V); const kmax = Math.max(...ks, 1e-9); const sx = SB.X1 + 0.15;
  return [
    { id: `${id}-base`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3c22', pos: [(xs[0] + xs.at(-1)) / 2, TOP + 0.04, z], size: [xs.at(-1) - xs[0] + 0.7, 0.08, 0.5], g: 30, ...sh(o) },
    ...xs.map((x, i) => ({ id: `${id}-post${i}`, kind: 'bar', material: 'wood', channel: 1, tint: '#4a3018', a: [x, TOP + 0.08, z - 0.16], b: [x, SB.Y0 + SB.H + 0.05, z - 0.16], thick: 0.05, g: 20, ...sh(o) })),
    ...xs.map((x, i) => ({ id: `${id}-bracket${i}`, kind: 'slab', material: 'brass', channel: 1, pos: [x, sbY(Es[i]), z - 0.06], size: [0.16, 0.04, 0.2], g: 10, ...sh(o) })),
    ...xs.flatMap((x, i) => { const off = (o.offs ?? [0.55, 0, -0.55])[i]; const A = [x, sbY(Es[i]), z]; const Bp = [x + off, yb, z]; return ks[i] > 1e-6 && Math.hypot(off, sbY(Es[i]) - yb) > 0.06 ? [coil(`${id}-spring${i}`, A, Bp, 0.07, { thick: 0.012 + 0.016 * Math.sqrt(ks[i] / kmax), ...sh(o) })] : []; }),
    { id: `${id}-bar`, kind: 'bar', material: 'brass', channel: 1, a: [xs[0] - 0.2, yb, z], b: [sx, yb, z], thick: 0.05, g: 40, float: 'hung on its springs', ...sh(o) },
    { id: `${id}-scale`, kind: 'slab', material: 'wood', channel: 1, tint: '#3e2c1c', pos: [sx + 0.12, SB.Y0 + SB.H / 2, z - 0.05], size: [0.06, SB.H + 0.1, 0.06], g: 30, ...sh(o) },
    { id: `${id}-scalefoot`, kind: 'bar', material: 'wood', channel: 1, tint: '#3e2c1c', a: [sx + 0.12, TOP, z - 0.05], b: [sx + 0.12, SB.Y0 - 0.05, z - 0.05], thick: 0.05, g: 8, ...sh(o) },
    ...(o.ticks?.length ? [
      { id: `${id}-marks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.009, paths: o.ticks.map((k) => [[sx + 0.15, sbY(k.V), z], [sx + 0.26, sbY(k.V), z]]), g: 8 * o.ticks.length, ...sh(o) },
      ...o.ticks.map((k, i) => txt(`${id}-tk${i}`, k.say, [sx + 0.3, sbY(k.V) - 0.05, z + 0.02], { h: 0.14, ink: k.ink ?? 'chalk', align: 'left', ...sh(o) })),
    ] : []),
  ];
}

// ---- the trough of cisterns (a dendrite) -----------------------------------------------------------------------------------------
export const TG = Object.freeze({ X0: -5.35, X1: -2.85, Z: 0.15, r: 0.1, H: 1.25 });
export const tgX = (i, n) => TG.X0 + ((TG.X1 - TG.X0) * i) / (n - 1);
/** The water top of a small cistern holding level v (0..1 of its height). */
export const tgY = (v) => TOP + 0.14 + clamp01(v) * (TG.H - 0.1);
/** n small glass cisterns joined at the foot by a hewn stone trough; levels 0..1; the soma (index 0) wider. */
export function trough(id, levels, o = {}) {
  const n = levels.length; const z = TG.Z;
  return [
    { id: `${id}-trough`, kind: 'extrude', material: 'stone', channel: 1, tint: '#8a8378', pos: [(TG.X0 + TG.X1) / 2, TOP, z + 0.16], outline: [[-(TG.X1 - TG.X0) / 2 - 0.22, 0], [(TG.X1 - TG.X0) / 2 + 0.16, 0], [(TG.X1 - TG.X0) / 2 + 0.16, 0.12], [-(TG.X1 - TG.X0) / 2 - 0.22, 0.12]], depth: 0.32, bevel: 0.01, g: 60, ...sh(o) },
    { id: `${id}-lining`, kind: 'slab', material: 'chalk', channel: 1, tint: '#e8e0cc', pos: [(TG.X0 + TG.X1) / 2, TOP + 0.125, z], size: [TG.X1 - TG.X0 + 0.3, 0.01, 0.2], g: 20, ...sh(o) },
    ...levels.flatMap((v, i) => {
      const x = tgX(i, n); const r = i === 0 ? TG.r * 1.6 : TG.r; const hl = tgY(v) - TOP - 0.13; const w = 0;
      return [
        { id: `${id}-c${i}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.12, z - r - 0.01], b: [x, TOP + 0.12 + TG.H, z - r - 0.01], thick: 0.01, g: 8, ...sh(o) },
        { id: `${id}-c${i}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + 0.12 + TG.H, z], rot: [Math.PI / 2, 0, 0], radius: r + 0.005, thick: 0.016, g: 8, ...sh(o) },
        ...(hl > 0.01 ? [{ id: `${id}-c${i}-fill`, kind: 'lathe', material: 'glass', channel: 2, tint: WATER, pos: [x, TOP + 0.13, z], profile: [[0, 0], [r - w - 0.004, 0], [r - w - 0.004, hl], [0, hl]], g: 20, ...sh(o) }] : []),
      ];
    }),
    ...(o.surf ? [{ id: `${id}-surf`, kind: 'water', material: 'water', channel: 2, pos: [tgX(0, n), tgY(levels[0]), z], radius: TG.r * 1.6 - 0.02, ripples: 1, g: 20, ...sh(o) }] : []),
  ];
}
/** A drain spout on small cistern i of n (a brass elbow at its foot, front side), dripping while `on`. */
export function troughDrain(id, i, n, on, t, o = {}) {
  const x = tgX(i, n); const z = TG.Z + TG.r + 0.02; const y = TOP + 0.2;
  return [
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x, y, z], b: [x, y, z + 0.22], thick: 0.03, g: 10, ...sh(o) },
    { id: `${id}-key`, kind: 'ring', material: 'iron', channel: 1, tint: '#6a6058', pos: [x, y + 0.06, z + 0.1], rot: [0, 0, 0], radius: 0.045, thick: 0.012, g: 8, ...sh(o) },
    ...(on ? [drops(`${id}-drip`, [[x, y - 0.02, z + 0.24], [x, TOP + 0.02, z + 0.3]], t, { n: 4, speed: 1.0, r: 0.02, float: 'water leaving by the drain', ...sh(o) })] : []),
  ];
}
/** A tap over small cistern i of n, fed by a brass pipe from a stone basin at the trough's right end. */
export function troughTap(id, i, n, on, t, o = {}) {
  const x = tgX(i, n); const sx = TG.X1 + 0.55; const s = supply(`${id}-sup`, sx, TG.Z - 0.6, TG.H + 0.45, sh(o)); const py = s.out[1];
  return [
    ...s.pieces,
    { id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.6, py, TG.Z - 0.6], b: [x, py, TG.Z - 0.6], thick: 0.03, g: 24, ...sh(o) },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [x, py, TG.Z - 0.6], b: [x, py, TG.Z], thick: 0.03, g: 8, ...sh(o) },
    { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x, py, TG.Z], b: [x, py - 0.14, TG.Z], thick: 0.03, g: 8, ...sh(o) },
    ...(on ? [drops(`${id}-run`, [[x, py - 0.16, TG.Z], [x, TOP + 0.9, TG.Z]], t, { n: 5, speed: 1.2, r: 0.022, float: 'water falling from the tap', ...sh(o) })] : []),
  ];
}
void lerp; void ease; void win; void board; void BZ; void FL; void PL; void pP; void bP; void jarLevelY; void lab; void set; void floor; void bars; void curve; void baseLine; void PB; void plotBoard; void mercuryColumn;
