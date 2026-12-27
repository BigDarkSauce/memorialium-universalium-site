/**
 * Pieces station c03's films draw again and again (pure): a slab carrying lines of algebra that arrive one shot at a time, a
 * glass jar holding a column of mercury beads, a theatre of seats filled through two doors, and a plotted curve. Every piece is a
 * body spec plus the shared dive kit's fields (js/cinema/dive-kit.js), so the kit derives its grains and its solid body from it.
 */
import { textWidth } from '../../../dive-kit.js';
import { win, at, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';
import { fmt } from '../../../../core/cmrb/round.js';
import { floor as stoneFloor } from './c04-parts.js';
import { easel, FLOOR_TOP } from './c09-kit.js';
import { jar as glassJar, column as stoneColumn, board as propBoard } from '../../../../core/cinema/props.js';

export { win, at, lab, set, clamp01, ease, textWidth, FLOOR_TOP, easel };
export { phonedAt } from './c04-parts.js';
/** The floor slab every c03 set stands on (its upper face is FLOOR_TOP). */
export const floor = (id) => stoneFloor(`${id}-floor`, { size: [12, 0.06, 5] });
/** A glass jar of mercury (props jar) on foot, filled to level 0..1 of its ceiling: { pieces, at }. */
export const mercuryJar = (id, foot, level, { height = 2.6, radius = 0.15, from, to } = {}) => {
  const j = glassJar(id, { foot, height, radius, level, liquid: 'mercury', ...sh(from, to) });
  // the column's domed top (a meniscus of mercury beads) sits just inside the fill, where the level is read
  const top = [j.at.surface[0], j.at.surface[1] - radius * 0.35, j.at.surface[2]];
  return { at: j.at, pieces: [...j.pieces, { id: `${id}-fill-top`, kind: 'spheres', material: 'mercury', channel: 3, radius: radius * 0.55, points: [top], g: 40, ...sh(from, to) }] };
};
/** Where a props jar's liquid stands at level k (the ceiling B is k = 1). */
export const jarLevelY = (y0, height, k) => y0 + height * 0.05 + k * height * 0.8;
/** A stone column (props) from the floor up to topY: what a dish or a block stands on. */
export const pedestal = (id, x, z, topY, { radius = 0.2, from, to } = {}) => stoneColumn(id, { foot: [x, FLOOR_TOP, z], height: topY - FLOOR_TOP, radius, ...sh(from, to) }).pieces;
/** A framed chalk board (props) on two legs to the floor; things drawn on it sit at z + 0.04 and in front. */
export const chalkBoard = (id, pos, size, { chalk = false, ...o } = {}) => propBoard(id, { pos, size, floorY: FLOOR_TOP, ...o }).pieces
  .map((p) => (chalk && p.id === `${id}-slate` ? { ...p, material: 'chalk', tint: '#3a3d3a' } : p));

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const letters = (s) => [...s].filter((c) => c.trim()).length;
/** A shown number: the model's value rounded half up (js/core/cmrb/round.js). */
export const f = (v, d = 3) => fmt(v, d);
/** The same, with a true minus sign for a negative value (what c03's own labels show). */
export const fm = (v, d = 3) => fmt(v, d).replace(/^-/, '\u2212');

/** A string a viewer must read: a text body (gold on stone reads best), with few grains so long lines leave grains to the rest. */
export const txt = (text, pos, { h = 0.24, font = 'mono', ink = 'gold', align, from, to, alpha, g } = {}) => ({
  kind: 'text', text, pos, height: h, font, material: ink, channel: 3, g: g ?? Math.max(60, 12 * letters(text)),
  ...(align ? { align } : {}), ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}),
});

/**
 * A slab with lines of text on its face; line k arrives with shot froms[k] (default: all with the slab). The text stands 0.13 in
 * front of the face, so the slab's bevel never covers it. (Kept for the stations that draw with it; c03 uses standSlate.)
 */
export function slate(pos, lines, { h = 0.24, gap = 1.6, w = null, mat = 'stone', ink = 'gold', depth = 0.14, from, to, froms = [], font = 'mono', inks = [], pad = 0.5 } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g: 220, k: 0.45, ...sh(from, to) },
    ...lines.map((t, i) => (t ? txt(t, [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.13], { h, font, ink: inks[i] ?? ink, from: froms[i] ?? from, to }) : null)).filter(Boolean),
  ];
}

/**
 * The same slate as a standing object. The slab enters with its first line. id names it (`${id}-slate`);
 * stand puts it on station c09's easel (two posts to the floor and a ledge), unless it hangs on a wall (stand: false).
 */
export function standSlate(id, pos, lines, { h = 0.24, gap = 1.6, w = null, mat = 'stone', ink = 'gold', depth = 0.14, from, to, froms = [], font = 'mono', inks = [], pad = 0.5, stand = true } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const first = froms[0] ?? from;
  return [
    { id: `${id}-slate`, kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g: 220, k: 0.45, ...sh(first, to) },
    ...lines.map((t, i) => (t ? { id: `${id}-slate-l${i}`, ...txt(t, [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.13], { h, font, ink: inks[i] ?? ink, from: froms[i] ?? from, to }) } : null)).filter(Boolean),
    ...(stand ? easel(`${id}-ez`, { x: [pos[0] - width / 2, pos[0] + width / 2], y: [pos[1] - height / 2, pos[1] + height / 2], z: pos[2], d: depth, ...sh(first, to) }) : []),
  ];
}

/** Bead centres of a mercury column: n beads from the floor of a jar at y0 up to height y0 + h (they merge when h is small). */
export function column(x, y0, h, z, n = 9, r = 0.1) {
  const top = Math.max(y0 + r, y0 + h - r);
  return Array.from({ length: n }, (_, k) => [x, y0 + r + ((top - y0 - r) * k) / (n - 1), z]);
}


/** A curve as a tube along computed points. */
export const curve = (pts, { mat = 'brass', thick = 0.03, pos, channel = 2, from, to, tint, g = 160 } = {}) => ({ kind: 'tubes', material: mat, channel, paths: [pts], thick, g, ...(pos ? { pos } : {}), ...(tint ? { tint } : {}), ...sh(from, to) });

// ---- the theatre of the derivation (c03 derive-1 .. derive-3) ------------------------------------------------------------------
export const SEATS = 10;
export const ROWS = 3;
const SEAT_DX = 0.36;
export const seatX = (j) => -4.7 + j * SEAT_DX;
export const rowY = (i) => -1.4 + i * 0.9;
export const rowZ = (i) => -0.45 * i;
export const FRONT_X = seatX(SEATS - 1) + 0.42;
export const BACK_X = seatX(0) - 0.42;

const TIER_X0 = BACK_X - 0.12; const TIER_X1 = FRONT_X + 1.0;
/** Where guest j of row i stands when a fraction u (0..1) of the way from the front-door queue (on the tier) to seat j. */
function guestAt(i, j, u) {
  const q = [FRONT_X + 0.28 + 0.17 * (j % 4), rowY(i) - 0.005 + 0.15 * Math.floor(j / 4), rowZ(i)];
  const s = [seatX(j), rowY(i) + 0.22, rowZ(i)];
  const e = ease(u); return q.map((v, d) => v + (s[d] - v) * e);
}

/**
 * The theatre: three stepped stone tiers standing on the floor, each carrying a row of SEATS stone seats, a front door (iron),
 * optionally a back door (iron), and guests (gold beads, one body per row) seated in proportion to the row's occupancy x_i/B
 * (occ, a function of scene time), the rest queued on the tier by the front door. id names the theatre.
 */
export function theatreOn(id, occ, { back = false, from, to } = {}) {
  const out = []; const t = sh(from, to);
  for (let i = 0; i < ROWS; i += 1) {
    const r = `${id}-row${i}`; const top = rowY(i) - 0.08;
    out.push({ id: `${r}-tier`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [(TIER_X0 + TIER_X1) / 2, (top + FLOOR_TOP) / 2, rowZ(i)], size: [TIER_X1 - TIER_X0, top - FLOOR_TOP, 0.42], g: 60, k: 0.4, ...t });
    for (let j = 0; j < SEATS; j += 1) out.push({ id: `${r}-seat${j}`, kind: 'slab', material: 'stone', channel: 1, pos: [seatX(j), rowY(i) + 0.02, rowZ(i) - 0.1], size: [0.28, 0.2, 0.22], g: 22, k: 0.5, ...t });
    out.push({ id: `${r}-door`, kind: 'slab', material: 'iron', channel: 2, pos: [FRONT_X, rowY(i) + 0.2, rowZ(i)], size: [0.07, 0.56, 0.36], g: 40, ...t });
    if (back) out.push({ id: `${r}-back`, kind: 'slab', material: 'iron', channel: 2, tint: '#b8592e', pos: [BACK_X, rowY(i) + 0.2, rowZ(i)], size: [0.07, 0.56, 0.36], g: 40, ...t });
  }
  for (let i = 0; i < ROWS; i += 1) {
    const o = clamp01(occ[i]) * SEATS; const pts = [];
    for (let j = 0; j < SEATS; j += 1) pts.push(guestAt(i, j, clamp01(o - j)));
    out.push({ id: `${id}-guests${i}`, kind: 'spheres', material: 'gold', channel: 2, radius: 0.075, points: pts, g: 100, ...t });
  }
  return out;
}

/** A glass jar (an open tall box) standing on y0 (kept for the stations that draw with it; c03 uses mercuryJar). */
export const jar = (x, y0, H, z, { w = 0.3, from, to, g = 70 } = {}) => ({ kind: 'slab', material: 'glass', channel: 2, pos: [x, y0 + H / 2, z], size: [w, H, w], g, k: 0.5, ...sh(from, to) });

/** Interpolate a value on a log scale between a and b by u in 0..1 (crowds grow tenfold, a hundredfold). */
export const logLerp = (a, b, u) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * clamp01(u));

/** A small deterministic tremble (our picture of internal noise, not a computed quantity). */
export const tremble = (t, i, amp) => amp * (0.55 * Math.sin(7.3 * t + 2.1 * i) + 0.45 * Math.sin(12.9 * t + 5.7 * i * i));
