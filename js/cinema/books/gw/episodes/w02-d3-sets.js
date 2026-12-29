/**
 * Dive w02d3: a pole tent as big ones are pitched: tall poles stand still, and the canvas is laced to rings that slide on them, so the roof rises and
 * sinks with its rings; short side poles, guy ropes and pegs hold the edge. Four poles carry blue rings: the height of ring k is y_k, the share that
 * sender k's memory gives this one cell; the gold ring on the middle pole is X, the cell's share of activity; the red cord at the height theta is its
 * share in the picture. Heights are to scale from 0 to 1. Two pale cords mark the highest and the lowest of all. Only the rings' and cords' heights
 * are computed; how the cloth hangs between them is a drawing.
 */
import { set, room, say, from, note, clamp01, range, TOP, lerp, ease, T5, T6 } from './w01-dkit.js';
import * as V from './w02-d3-values.js';

const { PI } = Math;
export const G = Object.freeze({ xs: [-1.84, -0.94, 0.94, 1.84], low: 0.36, tall: 1.5, top: 2.13, wide: 0.8, eave: 0.26, end: 2.66 });
export const height = (v) => TOP + G.low + G.tall * v;
const OAK = '#8a6238'; const DARK = '#1b1611'; const BLUE = '#8cc4f2'; const GOLD = '#ffcf5a'; const CLOTH = '#ece0c4';
const bar = (id, a, b, thick, material, tint, channel = 1) => ({ id, kind: 'bar', material, channel, tint, a, b, thick, g: 12 }); const slab = (id, material, tint, pos, size, g = 20, channel = 1) => ({ id, kind: 'slab', material, channel, tint, pos, size, g });
const cord = (id, y, z, tint, thick) => ({ id, kind: 'tubes', straight: true, material: 'thread', channel: 3, tint, thick, g: 40, paths: [[[-2.92, y, z], [2.92, y, z]]] });

/** The line of the roof over x: through the rings, sagging between them, down to the edge. It must not start steeper than 64 degrees: a flat band
 * that does is laid on edge by the renderer (the outer poles stand far enough in; tested). */
function roof(X, y) {
  const at = [[-G.end, TOP + G.eave], [G.xs[0], height(y[0])], [G.xs[1], height(y[1])], [0, height(X)], [G.xs[2], height(y[2])], [G.xs[3], height(y[3])], [G.end, TOP + G.eave]];
  return at.slice(1).flatMap((b, i) => { const a = at[i]; const n = 6; const sag = 0.05 * Math.abs(b[0] - a[0]); return range(i === at.length - 2 ? n + 1 : n).map((k) => { const u = k / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u)]; }); });
}
function tent(q, { X, y, lit = true, band = null, names = true }) {
  const line = roof(X, y); const w = G.wide / 2; const poles = [...G.xs, 0]; const at = [...y, X]; const red = lit ? '#ff5a45' : '#7b6f6a';
  const ring = (x, v, k) => { const id = `${q}-ring${k === 4 ? 'X' : k + 1}`; const tint = k === 4 ? GOLD : BLUE; const h = height(v); return [{ id: `${id}-hoop`, kind: 'ring', material: k === 4 ? 'gold' : 'iron', channel: 2, tint, pos: [x, h + 0.05, 0], rot: [PI / 2, 0, 0], radius: 0.13, thick: 0.034, g: 20 }, bar(`${id}-arm`, [x, h + 0.05, 0.1], [x, h + 0.07, 0.68], 0.014, 'iron', '#30343a', 2), slab(`${id}-tag`, 'wood', DARK, [x, h + 0.17, 0.68], [0.2, 0.22, 0.02], 16, 2), ...(names ? [{ id: `${id}-name`, kind: 'text', material: 'chalk', channel: 3, tint, text: k === 4 ? 'X' : String(k + 1), pos: [x, h + 0.17, 0.78], height: 0.23, font: 'mono', align: 'center', g: 14 }] : [])]; };
  return [
    ...poles.map((x, k) => ({ id: `${q}-tent-pole${k + 1}`, kind: 'lathe', material: 'wood', channel: 1, tint: k === 4 ? '#a87a48' : OAK, pos: [x, TOP, 0], profile: [[0, 0], [0.07, 0], [0.07, 0.04], [0.04, 0.05], [0.036, G.top - 0.05], [0.05, G.top - 0.04], [0, G.top]], g: 40 })),
    { id: `${q}-tent-canvas`, kind: 'band', flat: true, material: 'thread', channel: 2, tint: CLOTH, path: line.map(([x, h]) => [x, h, 0]), width: G.wide, g: 300, float: 'the canvas is laced to the rings' },
    { id: `${q}-tent-valance`, kind: 'extrude', material: 'wax', channel: 2, tint: '#c4553f', pos: [0, 0, w], outline: [...line.map(([x, h]) => [x, h + 0.012]), ...line.toReversed().map(([x, h], i) => [x, h - (i % 2 ? 0.13 : 0.085)])], depth: 0.02, bevel: 0, g: 80, float: 'sewn to the canvas' },
    ...[-1, 1].flatMap((s) => [-1, 1].flatMap((d) => { const id = `${q}-tent-edge${s < 0 ? 'L' : 'R'}${d < 0 ? 'b' : 'f'}`; return [bar(`${id}-pole`, [s * G.end, TOP, d * (w - 0.04)], [s * G.end, TOP + G.eave, d * (w - 0.04)], 0.024, 'wood', OAK), { id: `${id}-guy`, kind: 'tubes', straight: true, material: 'thread', channel: 1, tint: '#efe6d2', thick: 0.012, g: 8, paths: [[[s * G.end, TOP + G.eave, d * (w - 0.04)], [s * 2.95, TOP + 0.07, d * w]]] }, bar(`${id}-peg`, [s * 2.99, TOP + 0.1, d * w], [s * 2.93, TOP + 0.01, d * w], 0.02, 'wood', '#c9a878')]; })),
    ...[-1, 1].map((s) => bar(`${q}-line-gauge${s < 0 ? 'L' : 'R'}`, [s * 2.92, TOP, 0.56], [s * 2.92, TOP + G.low + G.tall + 0.02, 0.56], 0.026, 'wood', '#d8cdb8')), cord(`${q}-line-red`, height(V.LINE), 0.58, red, 0.022), ...(band ? [cord(`${q}-line-high`, height(band[1]), 0.56, '#ffffff', 0.015), cord(`${q}-line-low`, height(band[0]), 0.56, '#ffffff', 0.015)] : []),
    ...poles.flatMap((x, k) => ring(x, at[k], k)),
  ];
}
const field = (q) => room(q, { wall: '#5f6570', joint: '#434852', bed: '#43512f' });
/** Stretches { at, r, path: [[film second after at, time of the run], ...] }: the run's time goes straight from point to point; before a stretch the rings slide over. */
const SLIDE = 0.4;
export function stage(list, l) {
  const time = (p, v) => { const pts = p.path; const i = pts.findLastIndex(([s]) => v - p.at >= s); if (i < 0) return pts[0][1]; if (i === pts.length - 1) return pts[i][1]; const [a, b] = [pts[i], pts[i + 1]]; return lerp(a[1], b[1], (v - p.at - a[0]) / (b[0] - a[0])); };
  const i = Math.max(0, list.findLastIndex((p) => l >= p.at)); const p = list[i]; const n = list[i + 1]; const t = time(p, l); const s = p.r().at(t); const k = n ? ease(clamp01((l - n.at + SLIDE) / SLIDE)) : 0; if (!k) return { ...s, t, p, k }; const to = n.r().at(n.path[0][1]);
  return { X: lerp(s.X, to.X, k), y: s.y.map((v, j) => lerp(v, to.y[j], k)), t, p, k };
}
const reach = (m) => { const all = [m.X, ...m.y, V.LINE]; return [Math.min(...all), Math.max(...all)]; };

// ---- the law, without a receiver's index -------------------------------------------------------------------------------------------------------------
export const LAWS = [{ at: 0, r: V.RUN.all, path: [[T5[2], 0], [T5[4] - 0.5, 1.6]] }, { at: T5[4] + 0.3, r: V.RUN.skew, path: [[0, 0], [0.6, 60]] }];
const lawsSet = set('ta', (l) => { const q = 'ta'; const m = stage(LAWS, l);
  return [...field(q), ...tent(q, m), ...from(l, 0, say(`${q}-w-1`, '1 2 3 4  memory shares of four senders', 0, { ink: 'ice' })), ...from(l, T5[1], say(`${q}-w-2`, `X        its activity    red ${V.N.line}`, 1, { ink: 'gold' })), ...(l > T5[2] ? from(l, T5[2], [say(`${q}-w-3`, 'x_i\'  = A x_i + sum B_k z_ki + theta_i C', 2), say(`${q}-w-4`, 'z_ki\' = D_k z_ki + E_k x_i', 3)]) : []), ...(l > T5[4] ? from(l, T5[4], say(`${q}-w-5`, `A_i for this cell: X ends at ${V.N.skew}`, 4, { ink: 'rose' })) : l > T5[3] ? from(l, T5[3], say(`${q}-w-6`, 'no i on A, B, C, D, E', 4, { ink: 'gold' })) : [])]; },
  (l) => [note(l < T5[2] ? 'ours: the height of a ring on its pole is a share, from 0 to 1' : l < T5[4] ? 'thresholds, lags and pauses may sit in A, B, D and E; signals and learning not below nought' : 'our run: this cell alone loses 0.7 more of itself in each unit', l)]);

// ---- the highest and the lowest ----------------------------------------------------------------------------------------------------------------------
export const HIGH = [{ at: 0, r: V.RUN.all, path: [[1.4, 0], [T6[2], 0.25], [21, 4.5]] }];
const highSet = set('tb', (l) => { const q = 'tb'; const m = stage(HIGH, l); const band = l > T6[1] ? reach(m) : null;
  return [...field(q), ...tent(q, { ...m, band }), ...from(l, 0, [say(`${q}-w-1`, 'X\'   = sum F_k (y_k - X) + G (red - X)', 0, { ink: 'gold' }), say(`${q}-w-2`, 'y_k\' = H_k (X - y_k)', 1, { ink: 'ice' })]), ...from(l, T6[2], say(`${q}-w-3`, 'at the top every bracket is 0 or less', 2)), ...from(l, T6[3], say(`${q}-w-4`, 'so: highest down, lowest up', 3)), ...from(l, T6[5], say(`${q}-w-5`, 'needed: F, G, H not below nought', 4, { ink: 'gold' }))]; },
  (l) => [note(l < T6[2] ? 'F_k, G, H_k: what is left of B, C, E after dividing by the totals' : l < T6[4] ? 'proved for the class of laws of 1969; the white cords mark the highest and the lowest' : 'our check: 24 random laws with two to six senders', l)]);

// ---- what else must hold -----------------------------------------------------------------------------------------------------------------------------
const quick = (at, r, to = 60) => ({ at: at + 0.3, r, path: [[0, 0], [0.6, to]] });
export const COND = [{ at: 0, r: V.RUN.dark, path: [[0.8, 0], [T6[1] - 0.2, V.OUT], [T6[1] + 0.8, 60]] }, quick(T6[2], V.RUN.stops), quick(T6[3], V.RUN.old), quick(T6[4], V.RUN.all)];
const condSet = set('tc', (l) => { const q = 'tc'; const m = stage(COND, l); const lit = l < T6[1] - 0.2 || l > T6[2] - 0.1;
  return [...field(q), ...tent(q, { ...m, lit }), ...from(l, T6[1], say(`${q}-w-1`, `light ends:       all at ${V.N.dark}`, 0, { ink: 'rose' })), ...from(l, T6[2], say(`${q}-w-2`, `4 learns no more: 4 stays at ${V.N.stops}`, 1, { ink: 'rose' })), ...from(l, T6[3], say(`${q}-w-3`, `1 only speaks:    X ends at ${V.N.old}`, 2, { ink: 'rose' })), ...from(l, T6[4], say(`${q}-w-4`, `all kept up:      all at ${V.N.line}`, 3, { ink: 'gold' })), ...from(l, T6[5], say(`${q}-w-5`, '1972: endless in sum, however rare', 4))]; },
  (l) => [note(l < T6[2] ? 'our run; the light goes out after 0.6 units, the senders go on' : l < T6[3] ? 'our run; ring 4 neither speaks nor learns, so it harms nobody' : l < T6[4] ? 'such a run, with other numbers, is in the chapter of 1972 as a proposition' : 'the paper of 1969 proves it for light that never thins out for long', l)]);

// ---- the open place ----------------------------------------------------------------------------------------------------------------------------------
export const GAP = [{ at: 0, r: V.RUN.lead, path: [[0.9, 0], [2.4, V.SWAP], [T5[1], V.SWAP + 0.35], [17.6, V.SWAP + 5]] }];
const gapSet = set('td', (l) => { const q = 'td'; const m = stage(GAP, l); const y = m.y; const first = y.indexOf(Math.max(...y));
  return [...field(q), ...tent(q, { ...m, band: reach(m) }), ...from(l, 0, say(`${q}-w-1`, `highest now: ring ${first + 1}`, 0, { ink: 'ice' })), ...from(l, T5[2], say(`${q}-w-2`, 'drop in a stretch: at least a part R', 1)), ...from(l, T5[2], say(`${q}-w-3`, 'one leader:  the parts sum without end', 2)), ...from(l, T5[3], say(`${q}-w-4`, 'new leader inside a stretch:  ?', 3, { ink: 'rose' })), ...from(l, T5[4], say(`${q}-w-5`, 'steady light: proved without this step', 4, { ink: 'gold' }))]; },
  (l) => [note(l < T5[2] ? 'our run: ring 1 learns more than four times as fast as ring 2' : l < T5[4] ? 'the chapter of 1972, its second theorem; the page is damaged in our copy' : 'the case is open for us: we have neither a proof nor a counterexample', l)]);

export const SETS = Object.freeze({ laws: lawsSet, high: highSet, cond: condSet, gap: gapSet });
