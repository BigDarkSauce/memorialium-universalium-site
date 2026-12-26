/**
 * Station gf06 (book gebf): the things its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js). Pure:
 * every piece is a body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${object}-${part}` and
 * stand on the floor through parts that touch (tools/scene-check.mjs): a theatre seat is two cast brass side standards
 * bolted to the stalls floor with a wooden pan and back between them and a stone number plate at its foot; a proof is
 * chalk on a slate framed in wood on an easel (js/core/cinema/props.js board); the ledger is a chalk page on a wooden board
 * on legs, with an inkwell of real ink on a stone column beside it. Light (guests), sand, starlight and ink stay grains.
 */
import { textWidth } from '../../../dive-kit.js';
import { board as easel, column, balance, lantern, jar as glassJar } from '../../../../core/cinema/props.js';
import { win, lab, set, clamp01, ease } from './gf01-kit.js';
import { floor, strike, FLOOR_Y } from './gf02-kit.js';

export { win, lab, set, clamp01, ease, floor, strike, FLOOR_Y, textWidth, column, balance, lantern, glassJar };

const TOP = FLOOR_Y + 0.03; // the floor's top face
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const lerp = (a, b, u) => a + (b - a) * u;
/** The width a text body really takes: the canvas measures symbols outside ASCII (↦, ℕ, ∎) in a wider fallback font. */
export const wide = (t, h) => h * ([...t].reduce((s, c) => s + (c.charCodeAt(0) < 128 ? 0.6 : 1.0), 0) + 0.4);
export const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);

/** A string a viewer must read: a text body (letters stand in front of the face they belong to). */
export const txt = (id, text, pos, { h = 0.2, ink = 'chalk', align, from, to, alpha, font = 'mono' } = {}) => ({
  id, kind: 'text', text, pos, height: h, font, material: ink, channel: 3, g: Math.max(50, 11 * [...text].filter((c) => c.trim()).length),
  ...(align ? { align } : {}), ...sh({ from, to, alpha }),
});

// ---- the theatre seat ---------------------------------------------------------------------------------------------------
export const SEAT = Object.freeze({ w: 0.66, pan: TOP + 0.45, guest: TOP + 0.66 });
// a cast side standard seen from the side: foot on the floor, the arm at 0.55, the back post leaning back (forward, up)
const STANDARD = [[-0.25, 0], [0.25, 0], [0.22, 0.06], [0.08, 0.1], [0.05, 0.5], [0.26, 0.52], [0.26, 0.6], [-0.1, 0.6], [-0.24, 1.05], [-0.31, 1.05], [-0.15, 0.55], [-0.12, 0.1], [-0.22, 0.06]];
/** One theatre seat at x (its number on a stone plate at its foot); `lit` tints the plate gold-lit (an empty seat that matters). */
export function seat(id, x, num, o = {}) {
  const z = o.z ?? 0; const half = SEAT.w / 2; const s = sh(o);
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-std${k < 0 ? 'L' : 'R'}`, kind: 'extrude', material: 'brass', channel: 1, pos: [x + k * (half + 0.025), TOP, z], rot: [0, Math.PI / 2, 0], outline: STANDARD.map(([f, u]) => [-f, u]), depth: 0.05, bevel: 0.008, g: 40, ...s })),
    { id: `${id}-pan`, kind: 'slab', material: 'wood', channel: 1, pos: [x, SEAT.pan, z + 0.02], size: [SEAT.w, 0.06, 0.42], g: 30, ...s },
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TOP + 0.8, z - 0.23], size: [SEAT.w, 0.46, 0.05], rot: [-0.18, 0, 0], g: 30, ...s },
    ...(num === null || num === undefined ? [] : [
      { id: `${id}-plq`, kind: 'slab', material: 'stone', channel: 1, tint: o.lit ? '#6b5a2e' : '#3a3734', pos: [x, TOP + 0.15, z + 0.46], size: [0.44, 0.3, 0.05], g: 20, ...s },
      txt(`${id}-num`, String(num), [x, TOP + 0.15, z + 0.46 + 0.025 + 0.13], { h: 0.19, ink: o.lit ? 'gold' : 'chalk', ...o }),
    ]),
  ];
}
/** A guest: a little cloud of light on a seat pan (light stays grains: the kit draws no body for it). */
export const guests = (id, xs, o = {}) => (xs.length ? { id, kind: 'spheres', material: o.material ?? 'light', body: false, points: xs.map((x) => [x, SEAT.guest, (o.z ?? 0) + 0.02]), radius: 0.15, g: 70 * xs.length, ...sh(o) } : null);

// ---- the proof board ----------------------------------------------------------------------------------------------------
/**
 * A slate on an easel (props.board) with lines of chalk; line i arrives with shot froms[i] and is inked gold while lit.
 * Its feet stand on the floor; the letters stand 0.17 in front of the slate (clear of the wooden frame).
 */
export function proof(id, pos, lines, o = {}) {
  const h = o.h ?? 0.17; const gap = o.gap ?? 1.6; const w = o.w ?? Math.max(1.6, ...lines.map((t) => wide(t, h))) + 0.6;
  const H = lines.length * h * gap + 0.3; const b = easel(id, { pos, size: [w, H], floorY: FLOOR_Y, ...sh(o) });
  const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    ...b.pieces,
    ...lines.map((t, i) => (t ? txt(`${id}-l${i}`, t, [pos[0] - w / 2 + 0.3, top - i * h * gap, pos[2] + 0.19], { h, align: 'left', ink: (o.inks ?? [])[i] ?? 'chalk', from: (o.froms ?? [])[i] ?? o.from, to: o.to, alpha: (o.alphas ?? [])[i] ?? o.alpha }) : null)).filter(Boolean),
  ];
}
/** Inks for a proof whose line i is lit while litAt(l, times) === lights[i]. */
export const inksFor = (l, times, lights) => lights.map((k) => (k === litAt(l, times) ? 'gold' : 'chalk'));

// ---- the ledger ---------------------------------------------------------------------------------------------------------
export const CELL = 0.42;
/**
 * The ledger: a dark page (chalk digits read on it) on a wooden board on two legs. `rows` are lists of digits (shown as text bodies, row labels
 * at the left); cellAt(r, c) gives the centre of digit c of row r. extra rows (the new row) sit below a ruled gap.
 */
export function ledgerFrame(pos, nRows, nCols) {
  const [x, y0, z] = pos; const w = 0.9 + (nCols + 1) * CELL; const H = (nRows + 0.4) * CELL * 1.12 + 0.3;
  const y = Math.max(y0, TOP + 0.3 + H / 2); const top = y + H / 2 - 0.35; const left = x - w / 2 + 0.75;
  const cellAt = (r, c) => [left + c * CELL, top - r * CELL * 1.12, z + 0.05 + 0.13];
  return { w, H, cellAt, x, y, z };
}
export function ledger(id, frame, o = {}) {
  const { w, H, x, y, z } = frame; const s = sh(o);
  return [
    { id: `${id}-cover`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y, z - 0.05], size: [w + 0.2, H + 0.2, 0.06], g: 80, ...s },
    { id: `${id}-page`, kind: 'slab', material: 'stone', tint: '#24262b', channel: 1, pos: [x, y, z + 0.005], size: [w, H, 0.04], g: 120, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.36, y - H / 2 + 0.05, z - 0.1], b: [x + k * w * 0.44, TOP, z - 0.1 + 0.3], thick: 0.04, g: 16, ...s })),
  ];
}
/** Digits of a row as text bodies (one per cell), label at the left; inks[c] overrides a digit's ink. */
export function row(id, frame, r, label, digits, o = {}) {
  const out = [];
  if (label) out.push(txt(`${id}-lab`, label, [frame.cellAt(r, 0)[0] - 0.55, frame.cellAt(r, 0)[1], frame.cellAt(r, 0)[2]], { h: 0.2, ink: o.labelInk ?? 'chalk', ...o }));
  digits.forEach((d, c) => out.push(txt(`${id}-c${c}`, String(d), frame.cellAt(r, c), { h: o.h ?? 0.26, ink: (o.inks ?? [])[c] ?? o.ink ?? 'chalk', ...sh(o) })));
  return out;
}
/** The ink stripe: a little pool of ink grains round each striped cell (ink stays grains on the page). */
export const stripe = (id, frame, cells, o = {}) => (cells.length ? { id, kind: 'spheres', material: 'ink', body: false, points: cells.map(([r, c]) => { const p = frame.cellAt(r, c); return [p[0], p[1], p[2] - 0.09]; }), radius: 0.13, g: 40 * cells.length, ...sh(o) } : null);
/** A stone column with a glass inkwell on it holding a pool of ink (the ink body). */
export function inkwell(id, foot, o = {}) {
  const c = column(`${id}`, { foot, height: o.height ?? 1.05, radius: 0.13, ...sh(o) }); const t = c.at.top;
  return [
    ...c.pieces,
    { id: `${id}-well`, kind: 'lathe', material: 'glass', channel: 2, pos: t, profile: [[0, 0], [0.15, 0], [0.16, 0.03], [0.16, 0.12], [0.12, 0.16], [0.06, 0.17], [0.06, 0.2], [0.05, 0.2], [0.05, 0.16], [0.13, 0.12], [0.13, 0.03], [0, 0.02]], g: 40, ...sh(o) },
    { id: `${id}-ink`, kind: 'water', material: 'ink', channel: 2, pos: [t[0], t[1] + 0.11, t[2]], radius: 0.12, ripples: 1, g: 60, ...sh(o) },
  ];
}

// ---- sand, starlight, tags ----------------------------------------------------------------------------------------------
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** A conical heap of sand of height h on the floor at x (grains only: sand is granular). */
export const heap = (id, x, h, o = {}) => ({
  id, kind: 'cloud', material: 'sand', body: false, g: o.g ?? Math.round(160 + 500 * h), ...sh(o),
  points: (j) => { const u = Math.sqrt(hash(j, 1)); const a = hash(j, 2) * 2 * Math.PI; const r = (o.r ?? 0.55) * u; return [x + r * Math.cos(a), TOP + h * (1 - u) * (0.85 + 0.15 * hash(j, 3)), (o.z ?? 0) + r * Math.sin(a) * 0.6]; },
});
/** A dome of starlight behind the scene (grains only: light has no body). */
export const sky = (id, o = {}) => ({
  id, kind: 'cloud', material: 'starlight', body: false, g: o.g ?? 1600, ...sh(o),
  points: (j) => { const a = (hash(j, 4) - 0.5) * 2.6; const b = 0.08 + hash(j, 5) * 1.2; const R = 7.5; return [R * Math.sin(a) * Math.cos(b), -0.6 + R * 0.5 * Math.sin(b), -4.2 - R * 0.35 * Math.cos(a) * Math.cos(b)]; },
});
/** The line the tags hang from: a wooden rail across the sky on two tall posts standing on the floor. */
export const RAIL_Y = 2.45;
export function tagLine(id, x0, x1, z, o = {}) {
  return [
    ...[x0, x1].map((x, k) => ({ id: `${id}-post${k ? 'R' : 'L'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, z], b: [x, RAIL_Y + 0.05, z], thick: 0.05, g: 30, ...sh(o) })),
    { id: `${id}-rail`, kind: 'bar', material: 'wood', channel: 1, a: [x0, RAIL_Y, z], b: [x1, RAIL_Y, z], thick: 0.04, g: 60, ...sh(o) },
  ];
}
/** A wooden name tag hanging on a cord from the rail: chalk words on a small dark board. */
export function tag(id, pos, words, o = {}) {
  const h = o.h ?? 0.2; const w = textWidth(words, h) + 0.24;
  return [
    { id: `${id}-tag`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3524', pos, size: [w, h + 0.2, 0.04], g: 24, ...sh(o) },
    { id: `${id}-cord`, kind: 'tubes', material: 'thread', channel: 1, paths: [[[pos[0], pos[1] + h / 2 + 0.1, pos[2]], [pos[0], RAIL_Y - 0.05, pos[2]]]], thick: 0.008, g: 10, ...sh(o) },
    txt(`${id}-w`, words, [pos[0], pos[1], pos[2] + 0.02 + 0.13], { h, ink: 'chalk', ...o }),
  ];
}
/** A stone plate standing on the floor with words on its face. */
export function plate(id, x, words, o = {}) {
  const h = o.h ?? 0.18; const w = Math.max(...words.map((s) => wide(s, h))) + 0.2; const H = words.length * h * 1.5 + 0.2; const z = o.z ?? 0.5;
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, TOP + H / 2, z], size: [w, H, 0.06], g: 30, ...sh(o) },
    ...words.map((s, i) => txt(`${id}-w${i}`, s, [x, TOP + H / 2 + ((words.length - 1) / 2 - i) * h * 1.5, z + 0.03 + 0.13], { h, ink: (o.inks ?? [])[i] ?? o.ink ?? 'chalk', ...sh(o) })),
  ];
}
/** A brass clock on a wooden post: both hands at twelve (the move takes no time). */
export function clock(id, x, o = {}) {
  const y = -0.35; const z = o.z ?? 0;
  return [
    { id: `${id}-base`, kind: 'slab', material: 'wood', channel: 1, pos: [x, TOP + 0.04, z], size: [0.5, 0.08, 0.4], g: 16, ...sh(o) },
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP + 0.08, z], b: [x, y - 0.42, z], thick: 0.05, g: 16, ...sh(o) },
    { id: `${id}-face`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y, z], radius: 0.45, thick: 0.08, g: 60, ...sh(o) },
    { id: `${id}-hands`, kind: 'bar', material: 'iron', channel: 1, a: [x, y, z + 0.06], b: [x, y + 0.34, z + 0.06], thick: 0.025, g: 10, ...sh(o) },
  ];
}
/** A row of stepping stones on the floor (one stone body). */
export const stones = (id, pts, o = {}) => ({ id, kind: 'spheres', material: 'stone', channel: 2, points: pts, radius: o.r ?? 0.16, g: Math.max(20, 14 * pts.length), tint: o.tint ?? '#cfc6b8', ...sh(o) });
export const GROUND = TOP;
