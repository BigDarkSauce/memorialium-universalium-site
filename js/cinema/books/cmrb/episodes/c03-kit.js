/**
 * Pieces station c03's films draw again and again (pure): a slab carrying lines of algebra that arrive one shot at a time, a
 * glass jar holding a column of mercury beads, a theatre of seats filled through two doors, and a plotted curve. Every piece is a
 * body spec plus the shared dive kit's fields (js/cinema/dive-kit.js), so the kit derives its grains and its solid body from it.
 */
import { textWidth } from '../../../dive-kit.js';
import { win, at, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { win, at, lab, set, clamp01, ease, textWidth };

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const letters = (s) => [...s].filter((c) => c.trim()).length;
/** A shown number: the model's value rounded half up (js/core/cmrb/round.js). */
export const f = (v, d = 3) => fmt(v, d);

/** A string a viewer must read: a text body (gold on stone reads best), with few grains so long lines leave grains to the rest. */
export const txt = (text, pos, { h = 0.24, font = 'mono', ink = 'gold', align, from, to, alpha, g } = {}) => ({
  kind: 'text', text, pos, height: h, font, material: ink, channel: 3, g: g ?? Math.max(60, 12 * letters(text)),
  ...(align ? { align } : {}), ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}),
});

/**
 * A slab with lines of text on its face; line k arrives with shot froms[k] (default: all with the slab). The text stands 0.13 in
 * front of the face, so the slab's bevel never covers it.
 */
export function slate(pos, lines, { h = 0.24, gap = 1.6, w = null, mat = 'stone', ink = 'gold', depth = 0.14, from, to, froms = [], font = 'mono', inks = [], pad = 0.5 } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g: 220, k: 0.45, ...sh(from, to) },
    ...lines.map((t, i) => (t ? txt(t, [pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.13], { h, font, ink: inks[i] ?? ink, from: froms[i] ?? from, to }) : null)).filter(Boolean),
  ];
}

/** Bead centres of a mercury column: n beads from the floor of a jar at y0 up to height y0 + h (they merge when h is small). */
export function column(x, y0, h, z, n = 9, r = 0.1) {
  const top = Math.max(y0 + r, y0 + h - r);
  return Array.from({ length: n }, (_, k) => [x, y0 + r + ((top - y0 - r) * k) / (n - 1), z]);
}

/** A glass jar (an open tall box) standing on y0. */
export const jar = (x, y0, H, z, { w = 0.3, from, to, g = 70 } = {}) => ({ kind: 'slab', material: 'glass', channel: 2, pos: [x, y0 + H / 2, z], size: [w, H, w], g, k: 0.5, ...sh(from, to) });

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

/** Where guest j of row i stands when a fraction u (0..1) of the way from the front-door queue to seat j. */
function guestAt(i, j, u) {
  const q = [FRONT_X + 0.28 + 0.17 * (j % 4), rowY(i) + 0.12 + 0.17 * Math.floor(j / 4), rowZ(i)];
  const s = [seatX(j), rowY(i) + 0.22, rowZ(i)];
  const e = ease(u); return q.map((v, d) => v + (s[d] - v) * e);
}

/**
 * The theatre: three rows of SEATS stone seats, a front door per row (iron), optionally a back door (iron), and guests (gold
 * beads) seated in proportion to each row's occupancy x_i/B (occ, a function of scene time), the rest queued at the front door.
 */
export function theatre(occ, { back = false, from, to } = {}) {
  const out = [];
  for (let i = 0; i < ROWS; i += 1) {
    out.push({ kind: 'slab', material: 'stone', channel: 1, tint: '#6d655c', pos: [(seatX(0) + FRONT_X) / 2 - 0.1, rowY(i) - 0.12, rowZ(i)], size: [FRONT_X - seatX(0) + 0.5, 0.08, 0.42], g: 60, k: 0.4, ...sh(from, to) });
    for (let j = 0; j < SEATS; j += 1) out.push({ kind: 'slab', material: 'stone', channel: 1, pos: [seatX(j), rowY(i) + 0.02, rowZ(i) - 0.1], size: [0.28, 0.2, 0.22], g: 22, k: 0.5, ...sh(from, to) });
    out.push({ kind: 'slab', material: 'iron', channel: 2, pos: [FRONT_X, rowY(i) + 0.2, rowZ(i)], size: [0.07, 0.56, 0.36], g: 40, ...sh(from, to) });
    if (back) out.push({ kind: 'slab', material: 'iron', channel: 2, tint: '#b8592e', pos: [BACK_X, rowY(i) + 0.2, rowZ(i)], size: [0.07, 0.56, 0.36], g: 40, ...sh(from, to) });
  }
  const pts = [];
  for (let i = 0; i < ROWS; i += 1) { const o = clamp01(occ[i]) * SEATS; for (let j = 0; j < SEATS; j += 1) pts.push(guestAt(i, j, clamp01(o - j))); }
  out.push({ kind: 'spheres', material: 'gold', channel: 2, radius: 0.075, points: pts, g: 300, ...sh(from, to) });
  return out;
}

/** Interpolate a value on a log scale between a and b by u in 0..1 (crowds grow tenfold, a hundredfold). */
export const logLerp = (a, b, u) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * clamp01(u));

/** A small deterministic tremble (our picture of internal noise, not a computed quantity). */
export const tremble = (t, i, amp) => amp * (0.55 * Math.sin(7.3 * t + 2.1 * i) + 0.45 * Math.sin(12.9 * t + 5.7 * i * i));
