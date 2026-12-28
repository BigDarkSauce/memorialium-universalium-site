/**
 * Film w10 (book gw): the things it draws, on w01's kit (read only). Built as the real things are (sources in the film's credit):
 * - canals in flat land: a blue strip of water between two low banks of pale stone; the banks open where two canals share their water;
 * - an aqueduct: an iron trough on tall, tapering piers of masonry, so that one waterway passes over another;
 * - a spring in a round stone basin; when a canal starts high, the basin stands on a round stone tower;
 * - a lamp on the shore: a small turned tower with a glass lantern under a cap, bright when a wave comes in;
 * - a second floor: iron troughs lying along on stone pillars, canals lying across below them, a glass shaft at every crossing (as a board of
 *   circuits keeps one direction of wire on each of two levels and joins them by holes);
 * - a cell that stands: trunk, body, fibre down; and one with six pairs of branches whose leaves are the surface that signals land on.
 * A wave is a crest of foam that runs at one speed. A signal needs no slope; the film says where our water behaves better than water.
 */
import { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof } from './w01-kit.js';
import { along, lengthOf } from '../../../../core/gw/sheet.js';
import * as V from './w10-values.js';

export { set, lab, win, ease, clamp01, floor, txt, range, TOP, lerp, hash, bar, proof, along, lengthOf };
const { PI, sin, cos, hypot, max, min } = Math;
export const TINT = Object.freeze({ land: '#8d8a5e', sea: '#1c5a86', stone: '#8f867a', pale: '#cbbfa8', dark: '#5f5850', water: '#2378bd', teal: '#2fa084', foam: '#f2fbff', iron: '#69727c', wood: '#8a6239', red: '#c9452f', lit: '#ffd873', dull: '#54606a', cell: '#c98f6a', gold: '#f0b03c' });
const ex = (id, material, tint, pos, outline, depth, o = {}) => ({ id, kind: 'extrude', material, channel: 1, tint, pos, outline, depth, bevel: 0.008, g: 40, ...o });
const box = (w, h) => [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
export const W = 0.17;

// ---- land, sea, board ------------------------------------------------------------------------------------------------------------------
export const land = (id) => [floor(id, { size: [5.3, 0.06, 5.1], pos: [0, TOP - 0.065, -0.42], tint: TINT.land }), { id: `${id}-sea`, kind: 'extrude', material: 'wax', channel: 2, tint: TINT.sea, pos: [0, TOP - 0.09, 2.72], rot: [-PI / 2, 0, 0], outline: box(5.3, 1.1).map(([x, y]) => [x, y - 0.55]), depth: 0.05, bevel: 0.005, g: 60 }];
const LEAN = 0.62;
/** A slate leaning back at the far edge of the land; rows of letters, each lit for a moment after it came. rows: [[{ port, age }]] */
export function tally(id, rows, { n = 8, h = 0.36, z = -3.2, y = 0.34, inks = [] } = {}) {
  const gap = 0.5; const w = max(n * gap, 1.7) + 0.2; const H = rows.length * h * 1.45 + 0.16; const at = (x, v, off) => [x, TOP + y + H / 2 + v * cos(LEAN) + off * sin(LEAN), z - v * sin(LEAN) + off * cos(LEAN)];
  return [
    { id: `${id}-slate`, kind: 'slab', material: 'stone', channel: 1, tint: '#23272e', pos: at(0, 0, 0), size: [w, H, 0.06], rot: [-LEAN, 0, 0], g: 90 },
    ...[-1, 1].map((s) => bar(`${id}-leg${s < 0 ? 'a' : 'b'}`, [s * w * 0.42, TOP - 0.02, z - 0.1], at(s * w * 0.42, 0, -0.03), 'wood', 0.045, { tint: TINT.wood, g: 14 })),
    ...rows.flatMap((r, k) => r.map((c, i) => ({ ...txt(`${id}-c${k}x${i}`, c.port, at((i - (n - 1) / 2) * gap, ((rows.length - 1) / 2 - k) * h * 1.45, 0.05), { h, ink: inks[k] ?? (c.age < 0.9 ? 'gold' : 'chalk') }), rot: [-LEAN, 0, 0] }))),
  ];
}

// ---- lamps ---------------------------------------------------------------------------------------------------------------------------------
/** The lamp beside the mouth of port p; ages: seconds since each wave that came in. */
export function lamp(id, p, ages = [], { dx = 0.36, letter = true } = {}) {
  const [x, z] = V.PORTS[p]; const since = min(99, ...ages.filter((a) => a >= 0)); const once = since < 99; const on = since < 0.55; const X = x + (x < 0 ? -dx : dx); const y = TOP;
  return [
    { id: `${id}-tower${p}`, kind: 'lathe', material: 'stone', channel: 1, tint: '#d8d0c2', pos: [X, y, z], g: 50, profile: [[0, 0], [0.17, 0], [0.17, 0.05], [0.13, 0.08], [0.095, 0.5], [0.15, 0.53], [0.15, 0.57], [0, 0.57]] },
    { id: `${id}-glass${p}`, kind: 'lathe', material: 'glass', channel: 3, tint: on ? TINT.lit : once ? '#c98f35' : TINT.dull, pos: [X, y + 0.57, z], g: 30, profile: [[0, 0], [0.1, 0], [0.12, 0.1], [0.1, 0.2], [0, 0.2]] },
    { id: `${id}-cap${p}`, kind: 'lathe', material: 'iron', channel: 1, tint: '#4a525b', pos: [X, y + 0.77, z], g: 20, profile: [[0, 0], [0.14, 0], [0.02, 0.12], [0, 0.14]] },
    ...(on ? [0, 1].map((k) => ({ id: `${id}-glow${p}${k}`, kind: 'ring', material: 'brass', channel: 3, tint: TINT.lit, pos: [X, y + 0.67, z], rot: [PI / 2, 0, 0], radius: 0.2 + 0.1 * k + 0.25 * since, thick: 0.014, g: 16, float: 'a ring of light in the air' })) : []),
    ...(letter ? [{ ...txt(`${id}-name${p}`, p, [x, y + 0.13, z + 0.44], { h: 0.4, ink: on ? 'gold' : 'chalk' }), rot: [-LEAN, 0, 0] }] : []),
  ];
}
export const lamps = (id, calls, t) => ['J', 'K', 'M'].flatMap((p) => lamp(id, p, calls.filter((c) => c.port === p).map((c) => t - c.at)));
export const heard = (calls, t) => calls.filter((c) => c.at <= t).map((c) => ({ port: c.port, age: t - c.at }));

// ---- canals --------------------------------------------------------------------------------------------------------------------------------
const flatWay = (a, b) => hypot(b[0] - a[0], b[2] - a[2]);
export const planLength = (line) => line.slice(1).reduce((s, p, i) => s + flatWay(line[i], p), 0);
/** The point at way s counted on the plan, whatever the height. */
export function planAt(line, s) { let left = max(0, s); for (let i = 1; i < line.length; i += 1) { const L = flatWay(line[i - 1], line[i]); if (left <= L && L) { const u = left / L; return line[i - 1].map((v, d) => lerp(v, line[i][d], u)); } left -= L; } return [...line.at(-1)]; }
/** A line cut off at way s (of its plan). */
export function upTo(line, s) { const out = [line[0]]; let way = 0; for (let i = 1; i < line.length; i += 1) { const L = flatWay(line[i - 1], line[i]); if (way + L >= s) { out.push(planAt(line, s)); break; } way += L; out.push(line[i]); } return out; }
const nearest = (p, line) => { let best = [9, 9]; for (let i = 1; i < line.length; i += 1) { const [a, b] = [line[i - 1], line[i]]; const dx = b[0] - a[0]; const dz = b[2] - a[2]; const u = clamp01(((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / (dx * dx + dz * dz || 1)); const d = hypot(p[0] - a[0] - dx * u, p[2] - a[2] - dz * u); if (d < best[0]) best = [d, Math.abs(p[1] - lerp(a[1], b[1], u))]; } return best; };
const memo = new Map();
/** The banks of canal i among all: two lines beside it, open wherever another canal runs at the same height. */
function banks(lines, i, w) {
  const key = JSON.stringify([lines, i, w], (k, v) => (typeof v === 'number' ? Math.round(v * 500) / 500 : v)); if (memo.has(key)) return memo.get(key);
  const L = planLength(lines[i]); const n = max(6, Math.round(L / 0.05)); const out = [];
  for (const s of [-1, 1]) { let run = []; const close = () => { if (run.length > 2) out.push(run); run = []; };
    for (let k = 0; k <= n; k += 1) { const u = (L * k) / n; const p = planAt(lines[i], u); const q = planAt(lines[i], min(L, u + 0.02)); const o = planAt(lines[i], max(0, u - 0.02)); const T = [q[0] - o[0], q[2] - o[2]]; const h = hypot(...T) || 1; const e = [p[0] - (T[1] / h) * s * (w / 2 + 0.02), p[1] + 0.03, p[2] + (T[0] / h) * s * (w / 2 + 0.02)];
      if (lines.some((l, j) => { if (j === i) return false; const [d, dy] = nearest(e, l); return d < w / 2 + 0.012 && dy < 0.2; })) close(); else run.push(e); }
    close(); }
  if (memo.size > 400) memo.clear(); memo.set(key, out); return out;
}
/** canals: [{ id, line, tint, iron, of }] (of: it belongs to the object its name begins with); iron ones are troughs on piers where they stand high. */
export function net(id, canals, { w = W } = {}) {
  const lines = canals.map((c) => c.line);
  return canals.flatMap((c, i) => {
    if (planLength(c.line) < 0.12) return []; const b = banks(lines, i, w); const name = `${id}-${c.id}${c.of ? '' : '-'}`; const lift = (dy) => c.line.map(([x, y, z]) => [x, y + dy, z]);
    return [
      { id: `${name}water`, kind: 'band', material: 'wax', channel: 2, tint: c.tint ?? TINT.water, flat: true, path: lift(0.03 + 0.0015 * i), width: w, g: 60 },
      ...(b.length ? [{ id: `${name}bank`, kind: 'tubes', material: c.iron ? 'iron' : 'chalk', channel: 1, tint: c.iron ? TINT.iron : TINT.pale, smooth: 'banks follow the bends of the canal', paths: b, thick: c.iron ? 0.045 : 0.034, g: 70 }] : []),
      ...(c.iron && c.line.filter((q) => q[1] > TOP + 0.08).length > 1 ? [{ id: `${name}bed`, kind: 'band', material: 'iron', channel: 1, tint: '#444c55', flat: true, path: lift(-0.015).filter((q) => q[1] > TOP + 0.05), width: w + 0.1, g: 40 }, ...piers(name.replace(/-$/, ''), c.line, lines.filter((_, j) => j !== i))] : []),
    ];
  });
}
/** Masonry piers under the high part of a line, each clear of the canals below. */
export function piers(id, line, below, step = 0.42) {
  const L = planLength(line); return range(Math.floor((L - 0.3) / step)).flatMap((k) => { const s = 0.4 + k * step; const p = planAt(line, s); const h = p[1] - TOP - 0.02; if (h < 0.2 || below.some((l) => { const [d, dy] = nearest([p[0], TOP, p[2]], l.map((q) => [q[0], TOP, q[2]])); return d < 0.24 && dy < 1; })) return [];
    const a = planAt(line, s + 0.03); const o = planAt(line, s - 0.03); const turn = Math.atan2(a[0] - o[0], a[2] - o[2]);
    return [ex(`${id}-pier${k}`, 'stone', TINT.stone, [p[0], TOP, p[2]], [[-0.12, 0], [0.12, 0], [0.085, h], [-0.085, h]], 0.13, { rot: [0, turn, 0] })]; });
}
/** The spring's basin at [x, z]; h: the height it stands at. */
export const well = (id, [x, z], { h = 0, r = 0.24, tint = '#7ccaff' } = {}) => [
  { id: `${id}-basin`, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.pale, pos: [x, TOP, z], g: 60, profile: h > 0.05 ? [[0, 0], [r * 1.05, 0], [r * 0.85, h * 0.85], [r * 1.08, h], [r * 1.08, h + 0.07], [r * 0.86, h + 0.07], [r * 0.84, h + 0.035], [0, h + 0.035]] : [[0, 0], [r * 1.08, 0], [r * 1.08, 0.07], [r * 0.86, 0.07], [r * 0.84, 0.035], [0, 0.035]] },
  { id: `${id}-pool`, kind: 'water', material: 'water', channel: 2, tint, pos: [x, TOP + h + 0.052, z], radius: r * 0.86, g: 30 },
];
/** Crests of foam: each { line, s } on the plan, or { p, dir } given whole. One body for all of them. */
export function crests(id, list, t = 0, { w = W } = {}) {
  const pts = list.flatMap(({ line, s, p, dir }) => { const c = p ?? planAt(line, s); let d = dir; if (!d) { const a = planAt(line, s + 0.03); const b = planAt(line, max(0, s - 0.03)); const L = hypot(a[0] - b[0], a[2] - b[2]) || 1; d = [(a[0] - b[0]) / L, (a[2] - b[2]) / L]; }
    return [[0, 7, 0.075], [-0.07, 6, 0.06], [-0.15, 5, 0.045], [-0.24, 4, 0.035]].flatMap(([back, n, up], r) => range(n).map((j) => { const q = ((j + 0.5) / n - 0.5) * (w + 0.03); const b = back - 1.6 * q * q + 0.012 * sin(9 * t + j + r); return [c[0] + d[0] * b - d[1] * q, c[1] + up + 0.012 * sin(11 * t + 2 * j), c[2] + d[1] * b + d[0] * q]; })); });
  return pts.length ? [{ id: `${id}-foam`, kind: 'spheres', material: 'water', channel: 3, tint: TINT.foam, points: pts, radius: 0.036, g: 60, float: 'foam on the crest of a wave' }] : [];
}
/** The crests of a run of edges at time t (in ways of the scene): V.RUNS against V.LINES. */
export const crestsOf = (runs, lines, t) => runs.filter((r) => t >= r.from * V.K && t < r.to * V.K).map((r) => ({ line: lines[r.edge], s: t - r.from * V.K }));

// ---- pegboard ------------------------------------------------------------------------------------------------------------------------------
export function pegs(id, gold, shown = 100) {
  const S = 0.34; const y0 = TOP + 0.55; return [
    ex(`${id}-panel`, 'wood', '#5b4028', [0, TOP + 0.24, -0.06], box(3.7, 3.7), 0.09, { g: 200 }), ...[-1, 1].map((s) => bar(`${id}-foot${s < 0 ? 'a' : 'b'}`, [s * 1.4, TOP + 0.02, 0.55], [s * 1.4, TOP + 0.02, -0.75], 'wood', 0.06, { tint: TINT.wood })), ...[-1, 1].map((s) => bar(`${id}-stay${s < 0 ? 'a' : 'b'}`, [s * 1.4, TOP + 0.02, -0.7], [s * 1.4, TOP + 2.4, -0.12], 'wood', 0.045, { tint: TINT.wood })), ...[-1, 1].map((s) => bar(`${id}-post${s < 0 ? 'a' : 'b'}`, [s * 1.4, TOP, -0.06], [s * 1.4, TOP + 0.4, -0.06], 'wood', 0.06, { tint: TINT.wood })),
    ...[false, true].map((on) => ({ id: `${id}-${on ? 'gold' : 'grey'}`, kind: 'spheres', material: on ? 'gold' : 'stone', channel: 3, tint: on ? TINT.lit : '#7f8791', radius: 0.115, g: 200, points: range(shown).filter((i) => (i < gold) === on).map((i) => [(i % 10 - 4.5) * S, y0 + (9 - Math.floor(i / 10)) * S, 0.05]) })).filter((b) => b.points.length)];
}

// ---- the floor -----------------------------------------------------------------------------------------------------------------------------
const F = V.FLOOR; export const ROW_TINT = Object.freeze(['#2378bd', '#2fa084', '#8d6bd1']);
export const rowLine = (r) => range(23).map((i) => [-1.95 + (3.9 * i) / 22, TOP + F.up, F.rows[r]]);
export const columnLine = (p) => range(15).map((i) => [F.columns[p], TOP, lerp(F.z0, 2, i / 14)]);
/** grow: 0 nothing, 1 the lower canals, 2 the upper ones too, 3 the shafts too. */
export function storeys(id, grow = 3) {
  const up = clamp01(grow - 1); return [
    ...net(`${id}-low`, ['J', 'K', 'M'].map((p) => ({ id: p, line: columnLine(p) }))),
    ...(up > 0.02 ? range(3).flatMap((r) => { const y = TOP + F.up; const line = rowLine(r); return [
      ...net(`${id}-row${r}`, [{ id: 'up', of: true, line, tint: ROW_TINT[r], iron: true }]).filter((p) => !/pier/.test(p.id)),
      ...[-1.95, -0.85, 0.85, 1.95].map((x, k) => ex(`${id}-pillar${r}${k}`, 'stone', TINT.stone, [x, TOP, F.rows[r]], [[-0.07, 0], [0.07, 0], [0.055, F.up - 0.02], [-0.055, F.up - 0.02]], 0.12, { g: 30 })),
      { id: `${id}-row${r}-src`, kind: 'lathe', material: 'stone', channel: 1, tint: TINT.pale, pos: [F.sources[r], y - 0.02, F.rows[r]], g: 40, profile: [[0.17, 0], [0.2, 0.1], [0.17, 0.1], [0.14, 0.05], [0, 0.05]] },
      { id: `${id}-row${r}-eye`, kind: 'water', material: 'water', channel: 2, tint: '#a8dcff', pos: [F.sources[r], y + 0.055, F.rows[r]], radius: 0.145, g: 20 },
    ]; }) : []),
    ...(grow > 2.02 ? range(3).flatMap((r) => ['J', 'K', 'M'].map((p) => ({ id: `${id}-shaft${r}${p}`, kind: 'lathe', material: 'glass', channel: 2, tint: '#9ecbe6', pos: [F.columns[p], TOP + 0.03, F.rows[r]], g: 24, profile: [[0.06, 0], [0.06, F.up - 0.04], [0.045, F.up - 0.04], [0.045, 0]] }))) : []),
  ];
}
/** The way of the wave of row r to port p, whole: along, down, out. */
export const floorWay = (r, p) => [[F.sources[r], TOP + F.up, F.rows[r]], [F.columns[p], TOP + F.up, F.rows[r]], [F.columns[p], TOP, F.rows[r]], [F.columns[p], TOP, 2]];
export function floorCrests(r, t) {
  const seen = new Set(); return ['J', 'K', 'M'].flatMap((p) => { const way = floorWay(r, p); if (t < 0 || t > lengthOf(way)) return []; const a = Math.abs(F.columns[p] - F.sources[r]); const at = along(way, t);
    if (t < a) { const d = Math.sign(F.columns[p] - F.sources[r]); if (seen.has(d)) return []; seen.add(d); return [{ p: at, dir: [d, 0] }]; } return [{ p: at, dir: [0, 1] }]; });
}

// ---- cells ---------------------------------------------------------------------------------------------------------------------------------
export const CE = Object.freeze({ top: 2.75, low: 1.15, xs: Object.freeze([-1.35, 0, 1.35]), names: Object.freeze(['J', 'K', 'M']), from: -0.35, v: 1.0 });
/** Two layers of a sheet seen from the side: fibres that lie in the upper one, three cells that stand through both. now: the wave's way. */
export function sheetOfCells(id, now = -1) {
  const Y = (v) => TOP + v; const bead = [];
  if (now >= 0) for (const d of [-1, 1]) if (now < 1.75) bead.push([CE.from + d * now, Y(CE.top), 0.02]);
  CE.xs.forEach((x) => { const u = now - Math.abs(x - CE.from); if (u >= 0 && u < CE.top - 0.3) bead.push([x, Y(CE.top - u), 0.16]); });
  const lying = [-0.34, -0.17, 0, 0.17, 0.34].map((z, k) => range(12).map((i) => [-2.1 + (4.2 * i) / 11, Y(CE.top + 0.03 * sin(i * 1.3 + k * 2)), z]));
  return [
    ...[[CE.top - 0.16, '#3d6f88', 'up'], [CE.low - 0.24, '#6a5f8c', 'low']].map(([y, tint, n]) => ({ id: `${id}-layer${n}`, kind: 'slab', material: 'stone', channel: 2, tint, pos: [0, Y(y), -0.05], size: [4.5, 0.05, 1.1], g: 80 })),
    ...[-2.2, 2.2].map((x, k) => bar(`${id}-prop${k}`, [x, TOP, -0.5], [x, Y(CE.top - 0.16), -0.5], 'iron', 0.03, { tint: TINT.iron, g: 16 })),
    { id: `${id}-lying`, kind: 'tubes', material: 'root', channel: 1, tint: '#e0b25a', smooth: 'fibres run in soft waves', paths: lying, thick: 0.022, g: 100 },
    { id: `${id}-trunks`, kind: 'tubes', material: 'root', channel: 1, tint: TINT.cell, smooth: 'fibres grow in soft bends', thick: 0.05, g: 90, paths: CE.xs.map((x, k) => range(9).map((i) => [x + 0.03 * sin(i + k), Y(lerp(0.05, CE.top - 0.05, i / 8)), 0.1])) },
    { id: `${id}-tufts`, kind: 'tubes', material: 'root', channel: 1, tint: TINT.cell, smooth: 'branches grow in soft bends', thick: 0.026, g: 90, paths: CE.xs.flatMap((x) => range(6).map((j) => { const a = (2 * PI * j) / 6 + 0.4; return range(5).map((i) => { const u = i / 4; return [x + 0.34 * u * cos(a), Y(CE.top - 0.3 + 0.42 * u - 0.1 * u * u), 0.1 + 0.28 * u * sin(a)]; }); })) },
    ...CE.xs.map((x, k) => ({ id: `${id}-body${k}`, kind: 'lathe', material: 'wax', channel: 1, tint: '#d9a07c', pos: [x, Y(CE.low - 0.2), 0.1], g: 40, profile: [[0, 0], [0.12, 0.03], [0.2, 0.14], [0.17, 0.27], [0.07, 0.44], [0, 0.46]] })),
    ...(bead.length ? [{ id: `${id}-beads`, kind: 'spheres', material: 'glass', channel: 3, tint: '#fff2b8', radius: 0.085, g: 50, points: bead, float: 'a signal running in a fibre' }] : []),
  ];
}
/** When cell k's signal is at the foot. */
export const cellAt = (k) => Math.abs(CE.xs[k] - CE.from) + CE.top - 0.3;

export const FN = Object.freeze({ x: -1.15, y0: 0.62, gap: 0.46, bar: 2.3, x0: 0.1 });
/** A long cell with six pairs of branches; grown 0 (all alike) to 1 (surface as the loss). A bar at each height: what arrives at the body. */
export function longCell(id, grown = 0, show = 1) {
  const rows = V.EVEN.map((e, i) => { const surface = lerp(e.surface, V.GROWN[i].surface, grown); return { D: e.D, surface, arrives: (surface * e.arrives) / e.surface }; }); const Y = (D) => TOP + FN.y0 + D * FN.gap;
  const leaf = (r) => { const a = 0.135 * Math.sqrt(r); return range(28).map((i) => { const t = (2 * PI * i) / 28; return [a * cos(t) * 1.5, a * sin(t) * 0.8]; }); };
  return [
    { id: `${id}-trunk`, kind: 'tubes', material: 'root', channel: 1, tint: TINT.cell, straight: true, thick: 0.05, g: 60, paths: [[[FN.x, TOP + 0.02, 0], [FN.x, Y(6) + 0.12, 0]]] },
    { id: `${id}-body`, kind: 'lathe', material: 'wax', channel: 1, tint: '#d9a07c', pos: [FN.x, TOP + 0.24, 0], g: 60, profile: [[0, 0], [0.16, 0.04], [0.28, 0.18], [0.24, 0.34], [0.08, 0.56], [0, 0.58]] },
    { id: `${id}-twigs`, kind: 'tubes', material: 'root', channel: 1, tint: TINT.cell, straight: true, thick: 0.024, g: 60, paths: rows.flatMap((r) => [-1, 1].map((s) => [[FN.x, Y(r.D) - 0.1, 0], [FN.x + s * 0.42, Y(r.D), 0]])) },
    ...rows.flatMap((r) => [-1, 1].map((s) => ex(`${id}-leaf${r.D}${s < 0 ? 'a' : 'b'}`, 'leaf', '#5f9e52', [FN.x + s * 0.47, Y(r.D), 0.02], leaf(r.surface), 0.05, { channel: 2, g: 24 }))),
    ...(show > 0.02 ? rows.map((r) => ({ id: `${id}-bar${r.D}`, kind: 'bar', material: 'gold', channel: 3, tint: TINT.gold, a: [FN.x0, Y(r.D), 0], b: [FN.x0 + max(0.03, FN.bar * r.arrives * show), Y(r.D), 0], thick: 0.085, g: 30, float: 'a measure drawn beside the branch' })) : []),
    bar(`${id}-rule`, [FN.x0, TOP, 0], [FN.x0, Y(6) + 0.2, 0], 'iron', 0.02, { tint: '#9aa3ad', g: 14 }),
  ];
}
/** A rope hung between two posts: where this board began. */
export function rope(id, { x = 1.15, z = 3.1, h = 0.4 } = {}) {
  return [...[-1, 1].map((s) => ({ id: `${id}-post${s < 0 ? 'a' : 'b'}`, kind: 'lathe', material: 'wood', channel: 1, tint: TINT.wood, pos: [s * x, TOP - 0.04, z], g: 30, profile: [[0, 0], [0.07, 0], [0.06, h], [0.09, h + 0.03], [0.09, h + 0.08], [0, h + 0.12]] })),
    { id: `${id}-rope`, kind: 'tubes', material: 'thread', channel: 2, tint: '#d9b67a', smooth: 'a hanging rope sags in a curve', thick: 0.03, g: 60, paths: [range(15).map((i) => { const u = (2 * i) / 14 - 1; return [u * x, TOP + h - 0.26 * (1 - u * u), z]; })] }];
}
