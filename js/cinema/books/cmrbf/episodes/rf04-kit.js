/**
 * Station rf04 (book cmrbf): the things its films draw, for the shared dive kit, on top of rf01's to rf03's kits (read only:
 * floor, slates, graphs, drops, text, the open water column `cup`, the stone supply basin). New here, each built as the
 * real thing is (sources in the films' credits):
 * - a cistern with a tap and a leak: an open water column on a turned stone foot under a brass rim, fed by a brass tap from
 *   a stone supply basin on a column, leaking through a brass spout near its foot, a wooden gauge post with chalk ticks;
 * - a float stylus and a wax strip: a brass float on the water lifts a brass rod whose arm carries an iron point against a
 *   pale wax strip standing on two wooden posts; the strip is pulled past at constant speed, so the scratch is the level's
 *   history (a kymograph's way of recording);
 * - a small theatre: stone tiers of five seats each, wooden figures in the occupied seats, wooden door frames with the
 *   crowd queueing outside;
 * - an undershot water wheel fed from a store: a cistern refilled slowly by a tap, an iron sluice plate lifting in a wooden
 *   frame at its outlet, a wooden flume to the wheel, the wheel (two iron rims, iron spokes, wooden paddles) on an axle
 *   between two wooden posts;
 * - a cup, a cistern and a lake behind a stone dam on one supply, a wooden sieve over the lake's inlet with sand on it;
 * - a row of graded cisterns.
 * Every level is a computed value: a cistern holds x(t), the stylus writes x at every past moment, a seat is filled while
 * its index is below the computed occupancy, the wheel turns by the integral of the gated output S y.
 */
import { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, drops, cup, supply } from './rf03-kit.js';

export { set, lab, win, ease, clamp01, floor, txt, graph, range, TOP, lerp, drops, cup };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- the cistern with a tap and a leak ----------------------------------------------------------------------------------------
export const CIS = Object.freeze({ X: -3.7, Z: 0.1, R: 0.48, H: 1.6 });
/**
 * A cistern at x holding water `lev` world units deep, a tap pouring at `flow` (0..1), a leak running at `leak` (0..1),
 * gauge ticks [{ lev, say, ink }] on a post to its right, a brass ring at `ring` (world height) if given, and a float if
 * o.float. Returns { pieces, surf } (the water's top).
 */
export function lawCistern(id, x, lev, o = {}) {
  const z = o.z ?? CIS.Z; const R = o.R ?? CIS.R; const H = o.H ?? CIS.H; const t = o.t ?? 0;
  const surf = TOP + 0.05 + Math.min(H - 0.06, Math.max(0, lev));
  const s = o.noSupply ? { out: [x, TOP + H + 0.5, z], pieces: [] } : supply(`${id}-sup`, x - R - 0.85, z, H + 0.55, sh(o)); const tapX = x - R * 0.35; const py = s.out[1];
  const flow = clamp01(o.flow ?? 0); const leak = clamp01(o.leak ?? 0); const gx = x + R + 0.3;
  const ticks = o.ticks ?? [];
  return {
    surf,
    pieces: [
      ...cup(id, x, z, R, H, lev, { ...sh(o), g: 70 }),
      ...s.pieces,
      ...(o.noSupply ? [] : [{ id: `${id}-pipe`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.05, py, z], b: [tapX, py, z], thick: 0.035, g: 30, ...sh(o) },
      { id: `${id}-tap`, kind: 'bar', material: 'brass', channel: 1, a: [tapX, py, z], b: [tapX, py - 0.22, z], thick: 0.035, g: 12, ...sh(o) },
      { id: `${id}-key`, kind: 'bar', material: 'brass', channel: 1, a: [tapX, py + 0.02, z], b: [tapX + 0.2 * Math.cos(1.57 * (1 - flow)), py + 0.02 + 0.2 * Math.sin(1.57 * (1 - flow)), z], thick: 0.02, g: 10, ...sh(o) }]),
      ...(flow > 0.02 && !o.noSupply ? [drops(`${id}-run`, [[tapX, py - 0.24, z], [tapX, surf, z]], t, { n: Math.max(2, Math.round(2 + 8 * flow)), speed: 0.4 + 1.1 * flow, r: 0.02 + 0.025 * flow, float: 'water falling from the tap', ...sh(o) })] : []),
      { id: `${id}-spout`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.13, z + R * 0.9], b: [x, TOP + 0.13, z + R + 0.24], thick: 0.03, g: 10, ...sh(o) },
      ...(leak > 0.02 ? [drops(`${id}-leak`, [[x, TOP + 0.11, z + R + 0.26], [x, TOP + 0.02, z + R + 0.4]], t, { n: Math.max(2, Math.round(1 + 7 * leak)), speed: 0.3 + 1.3 * leak, r: 0.018 + 0.022 * leak, float: 'water leaking from the spout', ...sh(o) })] : []),
      ...(ticks.length ? [
        { id: `${id}-gauge`, kind: 'bar', material: 'wood', channel: 1, a: [gx, TOP, z], b: [gx, TOP + H + 0.15, z], thick: 0.035, g: 24, ...sh(o) },
        { id: `${id}-marks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: ticks.map((k) => [[gx + 0.02, TOP + 0.05 + k.lev, z + 0.03], [gx + 0.12, TOP + 0.05 + k.lev, z + 0.03]]), g: 14, ...sh(o) },
        ...ticks.map((k, i) => txt(`${id}-tk${i}`, k.say, [gx + 0.17, TOP + 0.05 + Math.max(k.lev, 0.08), z + 0.06], { h: o.h ?? 0.17, ink: k.ink ?? 'chalk', align: 'left', ...sh(o) })),
      ] : []),
      ...(o.ring !== undefined ? [{ id: `${id}-bal`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + 0.05 + o.ring, z], rot: [Math.PI / 2, 0, 0], radius: R + 0.03, thick: 0.014, g: 12, float: 'a brass ring round the column at the balance level', ...sh(o) }] : []),
      ...(o.float ? [{ id: `${id}-float`, kind: 'disc', material: 'brass', channel: 1, pos: [x, surf + 0.03, z], rot: [Math.PI / 2, 0, 0], radius: R * 0.6, thick: 0.05, g: 30, float: 'a float riding on the water', ...sh(o) }] : []),
    ],
  };
}

// ---- the float stylus and the wax strip -------------------------------------------------------------------------------------
export const WAX = Object.freeze({ X0: -2.85, LEN: 3.0, Z: -0.32, Y0: TOP + 1.15, H: 1.25, V: 1.2, ROD: 1.2 });
/**
 * The strip and the scratch: `hist(s)` is the level (world units) at model time s; the stylus writes at the strip's left
 * end, the strip moves right at V per model time unit, so the point written at s stands at X0 + V (now − s). The float
 * of the cistern at cx carries the rod, the arm and the point.
 */
export function waxRecord(id, cx, now, hist, o = {}) {
  const { X0, LEN, Z, Y0, H, V, ROD } = WAX; const yOf = (lev) => TOP + 0.05 + lev + ROD;
  const n = 90; const back = Math.min(now, LEN / V); const pts = range(n + 1).map((k) => { const s = now - (back * k) / n; return [X0 + V * (now - s), yOf(hist(s)), Z + 0.14]; });
  const tip = [X0, yOf(hist(now)), Z + 0.14]; const top = yOf(hist(now)) + 0.08;
  return [
    { id: `${id}-strip`, kind: 'slab', material: 'wax', channel: 1, tint: '#e6d9a8', pos: [X0 + LEN / 2, Y0 + H / 2, Z], size: [LEN, H, 0.05], g: 160, ...sh(o) },
    ...[X0 + 0.1, X0 + LEN - 0.1].map((x, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, Z - 0.05], b: [x, Y0 + 0.02, Z - 0.05], thick: 0.04, g: 16, ...sh(o) })),
    ...(back > 0.02 ? [{ id: `${id}-scratch`, kind: 'tubes', material: 'iron', channel: 1, paths: [pts], thick: 0.018, g: 120, float: 'the scratch cut into the wax', ...sh(o) }] : []),
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [cx + 0.12, top - ROD + 0.0, CIS.Z], b: [cx + 0.12, top, CIS.Z], thick: 0.02, g: 14, float: 'the rod standing on the float', ...sh(o) },
    { id: `${id}-arm`, kind: 'bar', material: 'brass', channel: 1, a: [cx + 0.12, top, CIS.Z], b: [tip[0], top, tip[2] + 0.02], thick: 0.02, g: 20, float: 'the arm carried by the float\'s rod', ...sh(o) },
    { id: `${id}-point`, kind: 'bar', material: 'iron', channel: 1, a: [tip[0], top, tip[2] + 0.02], b: tip, thick: 0.016, g: 8, float: 'the stylus point on the wax', ...sh(o) },
  ];
}

// ---- the theatre ----------------------------------------------------------------------------------------------------------------
export const TH = Object.freeze({ XC: -3.0, ROWS: 4, COLS: 5, DX: 0.44, STEP: 0.2, DEPTH: 0.32, Z0: 0.45 });
export const SEATS = TH.ROWS * TH.COLS;
const pawn = [[0, 0], [0.085, 0], [0.085, 0.03], [0.05, 0.08], [0.04, 0.17], [0.07, 0.2], [0.075, 0.25], [0.05, 0.3], [0, 0.31]];
/** A wooden figure standing (or seated) at p. */
export const figure = (id, p, o = {}) => ({ id, kind: 'lathe', material: 'wood', channel: 2, pos: p, profile: pawn, g: 30, ...sh(o) });
/**
 * The theatre: stone tiers rising to the back, five seats a row, a figure in each seat while its index (front row first)
 * is below fill × SEATS (the last partly faded), and doors with crowds of figures queueing: doors [{ x, crowd }].
 */
export function theatre(id, fill, doors, o = {}) {
  const W = TH.COLS * TH.DX + 0.3; const seatsShown = fill * SEATS; const out = [];
  for (let k = 0; k < TH.ROWS; k += 1) {
    const hgt = (k + 1) * TH.STEP; const z = TH.Z0 - k * TH.DEPTH;
    out.push({ id: `${id}-tier${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8f877b', pos: [TH.XC, TOP + hgt / 2, z], size: [W, hgt, TH.DEPTH], g: 80, ...sh(o) });
    for (let j = 0; j < TH.COLS; j += 1) {
      const s = k * TH.COLS + j; const a = clamp01(seatsShown - s);
      if (a > 0.02) out.push(figure(`${id}-p${s}`, [TH.XC + (j - (TH.COLS - 1) / 2) * TH.DX, TOP + hgt, z], { ...sh(o), alpha: (o.alpha ?? 1) * a }));
    }
  }
  doors.forEach((d, i) => {
    const side = d.x < TH.XC ? -1 : 1; const hd = 0.95;
    out.push(
      { id: `${id}-d${i}a`, kind: 'bar', material: 'wood', channel: 1, a: [d.x - 0.22, TOP, TH.Z0 + 0.1], b: [d.x - 0.22, TOP + hd, TH.Z0 + 0.1], thick: 0.05, g: 14, ...sh(o) },
      { id: `${id}-d${i}b`, kind: 'bar', material: 'wood', channel: 1, a: [d.x + 0.22, TOP, TH.Z0 + 0.1], b: [d.x + 0.22, TOP + hd, TH.Z0 + 0.1], thick: 0.05, g: 14, ...sh(o) },
      { id: `${id}-d${i}c`, kind: 'bar', material: 'wood', channel: 1, a: [d.x - 0.26, TOP + hd, TH.Z0 + 0.1], b: [d.x + 0.26, TOP + hd, TH.Z0 + 0.1], thick: 0.05, g: 14, ...sh(o) },
      ...range(d.crowd).map((q) => figure(`${id}-q${i}_${q}`, [d.x + side * (0.42 + 0.2 * q), TOP, TH.Z0 + 0.3 + 0.12 * (q % 2)], sh(o))),
    );
  });
  return out;
}

// ---- the store, the sluice, the flume and the wheel ----------------------------------------------------------------------------
export const WH = Object.freeze({ CX: -4.55, R: 0.45, H: 1.35, SY: 1.1, Z: 0.1, WX: -2.15, WY: TOP + 0.72, WR: 0.6 });
/**
 * The gate scene: the store holds y (0..1 of B, B at SY world units, a brass ring there), refilled by a tap at `refill`
 * (0..1), drained through a sluice opened by the signal S (lift S × 0.09) into a flume to the wheel, which has turned by
 * `turn` radians; water runs along the flume in proportion to the output `out` (= S y).
 */
export function gateWheel(id, y, S, turn, out, t, o = {}) {
  const z = WH.Z; const R = WH.R; const lev = y * WH.SY;
  const c = lawCistern(`${id}-c`, WH.CX, lev, { ...o, R, H: WH.H, flow: o.refill ?? 0.3, ring: WH.SY, t, ticks: [] });
  const ox = WH.CX + R + 0.02; const oy = TOP + 0.3; const gx = ox + 0.32; const lift = Math.min(0.32, 0.09 * S);
  const fx0 = gx + 0.12; const fx1 = WH.WX - 0.15; const fy0 = oy - 0.12; const fy1 = WH.WY - WH.WR + 0.02;
  const spokes = range(8).map((k) => { const a = turn + (k * Math.PI) / 4; return [Math.cos(a), Math.sin(a)]; });
  const paddles = range(12).map((k) => { const a = turn + (k * Math.PI) / 6; return [Math.cos(a), Math.sin(a)]; });
  const P = (u, r, dz) => [WH.WX + r * u[0], WH.WY + r * u[1], z + dz];
  return [
    ...c.pieces,
    { id: `${id}-out`, kind: 'bar', material: 'brass', channel: 1, a: [WH.CX + R * 0.95, oy, z], b: [gx, oy, z], thick: 0.06, g: 20, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-fr${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [gx, TOP, z + k * 0.1], b: [gx, TOP + 0.85, z + k * 0.1], thick: 0.035, g: 12, ...sh(o) })),
    { id: `${id}-sluice`, kind: 'slab', material: 'iron', channel: 1, pos: [gx, oy + 0.02 + lift, z], size: [0.05, 0.2, 0.16], g: 24, float: 'a sluice plate sliding in its frame', ...sh(o) },
    { id: `${id}-flume`, kind: 'bar', material: 'wood', channel: 1, a: [fx0, fy0, z], b: [fx1, fy1, z], thick: 0.07, g: 40, ...sh(o) },
    { id: `${id}-fpost`, kind: 'bar', material: 'wood', channel: 1, a: [fx0 + 0.05, TOP, z], b: [fx0 + 0.05, fy0 - 0.03, z], thick: 0.035, g: 10, ...sh(o) },
    ...(out > 0.02 ? [drops(`${id}-run`, [[gx + 0.05, oy - 0.04, z], [fx0, fy0 + 0.06, z], [fx1, fy1 + 0.06, z]], t, { n: Math.max(2, Math.round(2 + 5 * out)), speed: 0.4 + 0.6 * out, r: 0.02 + 0.02 * Math.min(1.5, out), float: 'water running down the flume', ...sh(o) })] : []),
    ...[-1, 1].map((k) => ({ id: `${id}-rim${k < 0 ? 'B' : 'F'}`, kind: 'ring', material: 'iron', channel: 1, pos: [WH.WX, WH.WY, z + k * 0.12], radius: WH.WR, thick: 0.025, g: 40, ...sh(o) })),
    ...spokes.map((u, k) => ({ id: `${id}-spoke${k}`, kind: 'bar', material: 'iron', channel: 1, a: P(u, 0.04, 0), b: P(u, WH.WR, 0), thick: 0.025, g: 10, ...sh(o) })),
    ...paddles.map((u, k) => ({ id: `${id}-pad${k}`, kind: 'bar', material: 'wood', channel: 1, a: P(u, WH.WR - 0.02, -0.12), b: P(u, WH.WR - 0.02, 0.12), thick: 0.07, g: 8, ...sh(o) })),
    { id: `${id}-axle`, kind: 'bar', material: 'iron', channel: 1, a: [WH.WX, WH.WY, z - 0.3], b: [WH.WX, WH.WY, z + 0.3], thick: 0.05, g: 12, ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-wp${k < 0 ? 'B' : 'F'}`, kind: 'bar', material: 'wood', channel: 1, a: [WH.WX, TOP, z + k * 0.3], b: [WH.WX, WH.WY, z + k * 0.3], thick: 0.06, g: 16, ...sh(o) })),
  ];
}

// ---- the cup, the cistern and the dam on one supply; the sieve ----------------------------------------------------------------
export const VS = Object.freeze({ SUP: -5.45, CUP: -4.6, CIS: -3.6, LAKE: -1.9, Z: 0.1, PY: TOP + 1.95 });
/**
 * levels: [cup, cistern, lake] each 0..1 of its own full height; flows: [cup, cistern, lake] pouring (booleans);
 * sieve: 0..1 open (sand falls through while open).
 */
export function threeVessels(id, levels, flows, sieve, t, o = {}) {
  const z = VS.Z; const s = supply(`${id}-sup`, VS.SUP, z, 2.2, sh(o)); const py = s.out[1];
  const spots = [[VS.CUP, 0.2, 0.55], [VS.CIS, 0.42, 1.25]];
  const lakeW = 1.5; const lakeH = 0.85; const lk = clamp01(levels[2]) * (lakeH - 0.08);
  const sv = [VS.LAKE, TOP + lakeH + 0.42, z];
  return [
    ...s.pieces,
    { id: `${id}-main`, kind: 'bar', material: 'brass', channel: 1, a: [s.out[0] - 0.05, py, z], b: [VS.LAKE, py, z], thick: 0.035, g: 50, ...sh(o) },
    { id: `${id}-mpost`, kind: 'bar', material: 'wood', channel: 1, a: [VS.LAKE + 0.35, TOP + lakeH, z - 0.5], b: [VS.LAKE + 0.35, py - 0.02, z - 0.5], thick: 0.04, g: 16, ...sh(o) },
    { id: `${id}-mbr`, kind: 'bar', material: 'brass', channel: 1, a: [VS.LAKE, py, z], b: [VS.LAKE + 0.35, py, z - 0.5], thick: 0.03, g: 10, ...sh(o) },
    ...spots.flatMap(([x, r, H], i) => {
      const lev = clamp01(levels[i]) * (H - 0.08); const top = TOP + 0.05 + lev;
      return [
        ...cup(`${id}-v${i}`, x, z, r, H, lev, { ...sh(o), g: 40 }),
        { id: `${id}-br${i}`, kind: 'bar', material: 'brass', channel: 1, a: [x, py, z], b: [x, py - 0.18, z], thick: 0.03, g: 10, ...sh(o) },
        ...(flows[i] ? [drops(`${id}-f${i}`, [[x, py - 0.2, z], [x, top, z]], t, { n: 5, speed: 1.2, r: 0.025, float: 'water falling from the branch', ...sh(o) })] : []),
      ];
    }),
    // the dam closes the valley's right end (a battered stone wall); a low stone curb in front lets the eye see the water
    { id: `${id}-dam`, kind: 'extrude', material: 'stone', channel: 1, tint: '#9a9184', pos: [VS.LAKE + lakeW / 2 + 0.08, TOP, z + 0.42], rot: [0, Math.PI / 2, 0], outline: [[0, 0], [0.84, 0], [0.84, lakeH], [0, lakeH]], depth: 0.2, bevel: 0.01, g: 80, ...sh(o) },
    { id: `${id}-curb`, kind: 'slab', material: 'stone', channel: 1, tint: '#857d71', pos: [VS.LAKE, TOP + 0.06, z + 0.42], size: [lakeW + 0.1, 0.12, 0.1], g: 30, ...sh(o) },
    { id: `${id}-bank`, kind: 'slab', material: 'stone', channel: 1, tint: '#7d766c', pos: [VS.LAKE, TOP + lakeH / 2, z - 0.42], size: [lakeW + 0.2, lakeH, 0.12], g: 60, ...sh(o) },
    ...(lk > 0.01 ? [{ id: `${id}-lake`, kind: 'slab', material: 'glass', channel: 2, tint: '#4aa3e0', pos: [VS.LAKE, TOP + 0.02 + lk / 2, z], size: [lakeW, lk, 0.72], g: 80, ...sh(o) }] : []),
    { id: `${id}-sieve`, kind: 'ring', material: 'wood', channel: 1, pos: sv, rot: [Math.PI / 2, 0, 0], radius: 0.28, thick: 0.035, g: 24, float: 'a sieve held over the lake\'s inlet', ...sh(o) },
    { id: `${id}-mesh`, kind: 'tubes', material: 'brass', channel: 1, straight: true, thick: 0.006, paths: [-0.15, 0, 0.15].flatMap((d) => [[[sv[0] - 0.24, sv[1], sv[2] + d], [sv[0] + 0.24, sv[1], sv[2] + d]], [[sv[0] + d, sv[1], sv[2] - 0.24], [sv[0] + d, sv[1], sv[2] + 0.24]]]), g: 30, float: 'the sieve\'s mesh', ...sh(o) },
    { id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: 260, points: (j) => { const a = j * 2.39996; const rr = 0.24 * Math.sqrt(((j * 0.618) % 1)); return [sv[0] + rr * Math.cos(a), sv[1] + 0.02 + 0.04 * ((j * 0.37) % 1), sv[2] + rr * Math.sin(a)]; }, ...sh(o) },
    ...(sieve > 0.05 ? [drops(`${id}-fall`, [[sv[0], sv[1] - 0.04, z], [sv[0], TOP + 0.05 + lk, z]], t, { n: Math.round(2 + 5 * sieve), speed: 0.8, r: 0.02, float: 'water falling through the open sieve', ...sh(o) })] : []),
    { id: `${id}-in`, kind: 'bar', material: 'brass', channel: 1, a: [VS.LAKE, py, z], b: [VS.LAKE, sv[1] + 0.12, z], thick: 0.03, g: 10, ...sh(o) },
  ];
}

/** A row of n graded cisterns between x0 and x1, levels 0..1 of H, each with its leak spout. */
export function cisternRow(id, x0, x1, levels, o = {}) {
  const n = levels.length; const z = o.z ?? 0.1; const H = o.H ?? 1.0; const r = Math.min(0.16, (0.4 * (x1 - x0)) / n);
  return levels.flatMap((v, i) => {
    const x = n === 1 ? x0 : x0 + ((x1 - x0) * i) / (n - 1);
    const hl = clamp01(v) * (H - 0.08); // an open column without a rippling surface: fifteen of those cost the GPU too much
    return [
      { id: `${id}${i}-foot`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, TOP, z], profile: [[0, 0], [r * 1.12, 0], [r * 1.16, 0.025], [r * 1.05, 0.05], [0, 0.05]], g: 12, ...sh(o) },
      { id: `${id}${i}-rim`, kind: 'ring', material: 'brass', channel: 1, pos: [x, TOP + H, z], rot: [Math.PI / 2, 0, 0], radius: r, thick: 0.01, g: 8, ...sh(o) },
      { id: `${id}${i}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.04, z - r * 1.02], b: [x, TOP + H, z - r * 1.02], thick: 0.008, g: 8, ...sh(o) },
      ...(hl > 0.008 ? [{ id: `${id}${i}-fill`, kind: 'lathe', material: 'glass', channel: 2, tint: '#4aa3e0', pos: [x, TOP + 0.05, z], profile: [[0, 0], [r * 0.9, 0], [r * 0.9, hl], [0, hl]], g: 14, ...sh(o) }] : []),
      { id: `${id}${i}-sp`, kind: 'bar', material: 'brass', channel: 1, a: [x, TOP + 0.1, z + r * 0.9], b: [x, TOP + 0.1, z + r + 0.1], thick: 0.014, g: 6, ...sh(o) },
    ];
  });
}
