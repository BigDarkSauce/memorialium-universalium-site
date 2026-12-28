/**
 * Station gf17 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf16's kit (and through it gf15's tape and loom, gf09's
 * boards and gf11's kerbs) read-only.
 *   the mirror: a tall glass in a wooden frame on two feet, a second glass facing it from the left; in the tall one the
 *     frames of the regress, one inside the next, drawn on the glass (as many as the attempt is deep).
 *   the hand press: two wooden cheeks, the head across their top and the winter across their middle; on the winter the
 *     stone bed with the brass forme of type on it; an iron screw from the head down to the iron platen, turned by the bar
 *     (a common press: the bar turns the screw, the screw drives the platen onto the sheet on the forme, the bed rolls out).
 *     Beside it two dark boards: the setting (the template) above and the printed sheet below, letters in mono cells.
 *   program cards: cream cards standing in wooden feet, a row of punched holes along the top, the program's text below the
 *     holes; a lamp row: brass cups on an iron rail, a lamp lit gold where two programs give the same answer.
 *   the ledger board: six rows, each with its ink stripe, its flip, and a wax seal (a fixed point) or a red cross.
 *   gear blocks: brass housings on a stone bench, a gear on the front of each, iron shafts in and out; a crank.
 *   the weathervane: an iron post with an arrow that turns on top and the four arms of the compass below it.
 * Words stand beside the things on boards, cards, kerbs or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb as lowKerb, boardFrame, board, range, SLATE } from './gf16-kit.js';
import { loom, punchCard, PAPER } from './gf15-kit.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, boardFrame, board, range, SLATE, loom, punchCard, PAPER };

/** gf11's kerb, half a unit tall: its words stand clear of the caption in a close view. */
export const kerb = (id, x0, x1, z, words, o = {}) => lowKerb(id, x0, x1, z, words, { H: 0.5, ...o });
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
export const ICE = '#bfe6f2'; export const CREAM = '#e9d9a8'; export const RED = '#b8402a'; export const GOLD_LAMP = '#f0c860'; export const DIM_LAMP = '#3a3632';

// ---- letters in mono cells ----------------------------------------------------------------------------------------------
/**
 * One line of mono letters starting at pos (its left edge), split into runs of ink: runs = [[from, to, ink], ...] in letter
 * places; letters outside every run are chalk. Each run is its own text body, shifted by its first place (0.6 em a letter).
 */
export function inkLine(id, text, pos, h, runs = [], o = {}) {
  const chars = [...text]; const ink = chars.map(() => 'chalk');
  for (const [a, b, k] of runs) for (let i = Math.max(0, a); i < Math.min(chars.length, b); i += 1) ink[i] = k;
  const out = []; let i = 0;
  while (i < chars.length) {
    let j = i; while (j + 1 < chars.length && ink[j + 1] === ink[i]) j += 1;
    const piece = chars.slice(i, j + 1).join('');
    if (piece.trim()) { const lead = piece.length - piece.trimStart().length; out.push(txt(`${id}-${i}`, piece.trim(), [pos[0] + (i + lead) * 0.6 * h, pos[1], pos[2]], { h, align: 'left', ink: ink[i], ...sh(o) })); }
    i = j + 1;
  }
  return out;
}
/** Lines of a longer text cut at `width` letters, with runs given in places of the whole text. */
export function inkLines(id, lines, pos, h, runs = [], o = {}) {
  let at = 0; const gap = o.gap ?? 1.55;
  return lines.flatMap((t, r) => { const out = inkLine(`${id}${r}`, t, [pos[0], pos[1] - r * h * gap, pos[2]], h, runs.map(([a, b, k]) => [a - at, b - at, k]), o); at += t.length; return out; });
}

// ---- a dark board of lines ---------------------------------------------------------------------------------------------
/** A board (gf09's: a dark face in a wooden frame on two legs) sized to its lines; returns { B, pieces, at(r) }. */
export function textBoard(id, x, y, z, lines, o = {}) {
  const h = o.h ?? 0.15; const gap = o.gap ?? 1.55; const n = Math.max(1, o.rows ?? lines.length); const width = o.w ?? Math.max(1.2, ...lines.map((t) => 0.6 * h * [...t].length)) + 0.5;
  const H = o.H ?? n * h * gap + 0.32; const B = boardFrame([x, y, z], width, H);
  const left = x - width / 2 + 0.25; const top = y + ((n - 1) / 2) * h * gap;
  const at = (r) => [left, top - r * h * gap, B.at(0, 0, 0.012)[2]];
  return { B, at, h, gap, pieces: board(id, B, sh(o)), left, top };
}

// ---- the mirror tunnel ---------------------------------------------------------------------------------------------------
export const MIR = Object.freeze({ x: -2.7, y: GROUND + 1.95, z: -0.5, w: 2.8, h: 2.6 });
const rect = (cx, cy, z, w, h) => [[cx - w / 2, cy - h / 2, z], [cx + w / 2, cy - h / 2, z], [cx + w / 2, cy + h / 2, z], [cx - w / 2, cy + h / 2, z], [cx - w / 2, cy - h / 2, z]];
/** The tall mirror with `depth` frames of the regress on its glass, and the second glass facing it from the left. */
export function mirrors(id, depth, o = {}) {
  const s = sh(o); const { x, y, z, w, h } = MIR; const face = z + 0.03 + 0.05 + 0.012;
  const frames = range(depth).map((k) => { const f = 0.8 ** (k + 1); return rect(x, y + 0.05 * k, face, w * f, h * f); });
  return [
    { id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 1, tint: '#9fb8c8', pos: [x, y, z], size: [w, h, 0.06], g: 160, float: 'the glass set in its frame', ...s },
    { id: `${id}-frame`, kind: 'tubes', material: 'wood', channel: 1, tint: '#6b4a2c', straight: true, paths: [rect(x, y, z, w + 0.1, h + 0.1)], thick: 0.06, g: 60, float: 'the frame round the glass', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + k * (w / 2 - 0.2), GROUND, z + 0.25], b: [x + k * (w / 2 - 0.2), y - h / 2 - 0.05, z], thick: 0.06, g: 16, ...s })),
    ...(frames.length ? [{ id: `${id}-echo`, kind: 'tubes', material: 'chalk', channel: 2, straight: true, paths: frames, thick: 0.016, g: 30 * frames.length, float: 'reflections seen in the glass', ...s }] : []),
    { id: `${id}-glass2`, kind: 'slab', material: 'glass', channel: 1, tint: '#9fb8c8', pos: [x - 2.15, GROUND + 1.15, z + 0.9], size: [1.2, 1.9, 0.05], rot: [0, 1.15, 0], g: 80, float: 'the facing glass in its stand', ...s },
    { id: `${id}-stand2`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x - 2.15, GROUND, z + 0.9], b: [x - 2.15, GROUND + 0.2, z + 0.9], thick: 0.07, g: 10, ...s },
  ];
}

// ---- the hand press ----------------------------------------------------------------------------------------------------------
export const PRESS = Object.freeze({ x: -4.05, z: 0.0, half: 0.7, head: GROUND + 2.8, winter: GROUND + 0.95, bed: GROUND + 1.08 });
/** The press with the platen lowered by `down` (0 up, 1 on the forme). */
export function press(id, down, o = {}) {
  const s = sh(o); const { x, z, half, head, winter, bed } = PRESS; const d = clamp01(down);
  const formeTop = bed + 0.08 + 0.05; const platenY = formeTop + 0.06 + 0.55 * (1 - d); const turn = d * 1.2;
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-cheek${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x + k * half, (GROUND + head + 0.15) / 2, z], size: [0.16, head + 0.15 - GROUND, 0.5], g: 60, ...s })),
    { id: `${id}-head`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, head, z], size: [2 * half - 0.16, 0.3, 0.44], g: 40, ...s },
    { id: `${id}-winter`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2c', pos: [x, winter, z], size: [2 * half - 0.16, 0.16, 0.5], g: 40, ...s },
    { id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, bed + 0.04 - 0.04, z], size: [2 * half - 0.3, 0.08, 0.6], g: 40, float: 'the bed lying on the winter', ...s },
    { id: `${id}-forme`, kind: 'slab', material: 'brass', channel: 1, pos: [x, bed + 0.08 + 0.02, z], size: [0.9, 0.05, 0.42], g: 50, float: 'the forme of type locked on the bed', ...s },
    { id: `${id}-screw`, kind: 'bar', material: 'iron', channel: 1, a: [x, head - 0.15, z], b: [x, platenY + 0.05, z], thick: 0.06, g: 20, float: 'the screw turning in the head', ...s },
    { id: `${id}-platen`, kind: 'slab', material: 'iron', channel: 1, tint: '#3c4048', pos: [x, platenY, z], size: [0.95, 0.08, 0.46], g: 40, float: 'the platen hanging from the screw', ...s },
    { id: `${id}-bar`, kind: 'bar', material: 'iron', channel: 1, a: [x, platenY + 0.45, z], b: [x - 0.6 * Math.sin(turn), platenY + 0.45, z + 0.6 * Math.cos(turn)], thick: 0.035, g: 14, float: 'the bar fixed in the screw', ...s },
  ];
}

// ---- program cards and lamps ------------------------------------------------------------------------------------------------
/**
 * A program card standing at [x, z], centre height y: a cream card in two wooden feet, a row of punched holes along its top
 * edge, `lines` of the program in iron letters below the holes. Returns pieces; the card is w wide.
 */
export function card(id, x, y, z, lines, o = {}) {
  const s = sh(o); const h = o.h ?? 0.13; const gap = 1.5; const w = o.w ?? Math.max(0.9, ...lines.map((t) => 0.6 * h * [...t].length)) + 0.36;
  const H = o.H ?? lines.length * h * gap + 0.42; const face = z + 0.01 + 0.05 + 0.012; const holes = range(Math.max(3, Math.floor((w - 0.2) / 0.16))).map((k) => [x - w / 2 + 0.14 + k * 0.16, y + H / 2 - 0.1, face]);
  const top = y + H / 2 - 0.28;
  return [
    { id: `${id}-card`, kind: 'slab', material: 'wax', channel: 1, tint: o.tint ?? PAPER, pos: [x, y, z], size: [w, H, 0.02], g: 80, float: 'the card standing in its feet', ...s },
    { id: `${id}-holes`, kind: 'spheres', material: 'stone', channel: 1, tint: '#2a2622', points: holes, radius: 0.028, tint: '#1a1612', g: Math.max(30, 4 * holes.length), float: 'holes punched through the card', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3d26', a: [x + k * (w / 2 - 0.12), GROUND, z], b: [x + k * (w / 2 - 0.12), y - H / 2 + 0.02, z], thick: 0.04, g: 12, ...s })),
    ...lines.map((t, i) => txt(`${id}-l${i}`, t, [x - w / 2 + 0.18, top - i * h * gap, face], { h, align: 'left', ink: o.ink ?? 'chalk', ...s })),
  ];
}
/** The lamp row: n brass cups on an iron rail at height y; lamp i is lit (gold, or `litTint`) when lit(i). */
export function lamps(id, x0, dx, y, z, n, lit, o = {}) {
  const s = sh(o); const xs = range(n).map((i) => x0 + i * dx); const on = xs.filter((_, i) => lit(i)); const off = xs.filter((_, i) => !lit(i));
  return [
    { id: `${id}-rail`, kind: 'bar', material: 'iron', channel: 1, a: [x0 - 0.15, y - 0.09, z], b: [xs.at(-1) + 0.15, y - 0.09, z], thick: 0.03, g: 30, float: 'the rail on its posts', ...s },
    ...[x0 - 0.15, xs.at(-1) + 0.15].map((px, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'iron', channel: 1, a: [px, GROUND, z], b: [px, y - 0.09, z], thick: 0.03, g: 12, ...s })),
    ...(on.length ? [{ id: `${id}-on`, kind: 'spheres', material: 'gold', channel: 2, tint: o.litTint ?? GOLD_LAMP, points: on.map((px) => [px, y, z]), radius: 0.07, g: Math.max(60, 6 * on.length), float: 'lamps sitting in their cups on the rail', ...s }] : []),
    ...(off.length ? [{ id: `${id}-off`, kind: 'spheres', material: 'stone', channel: 2, tint: DIM_LAMP, points: off.map((px) => [px, y, z]), radius: 0.07, g: Math.max(60, 6 * off.length), float: 'dark lamps sitting in their cups', ...s }] : []),
  ];
}
/** A paper strip of `len` world units standing on two posts at height y (a program's text, its length to scale). */
export const strip = (id, x0, len, y, z, o = {}) => [
  { id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: PAPER, pos: [x0 + len / 2, y, z], size: [Math.max(0.12, len), 0.24, 0.02], g: Math.max(20, Math.round(40 * len)), float: 'the strip held on its posts', ...sh(o) },
  ...[x0, x0 + Math.max(0.12, len)].map((px, k) => ({ id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [px, GROUND, z], b: [px, y - 0.12, z], thick: 0.025, g: 10, ...sh(o) })),
];

// ---- the ledger of six ------------------------------------------------------------------------------------------------------
export const STRIPES = Object.freeze(['#3d5bd0', '#2e8a6a', '#8a6a2a', '#6a3d9a', '#b06a1e', '#1e7a9a']);
/** A red cross (two iron strokes) or a wax seal at [x, y] on a board face z. */
export const cross = (id, x, y, z, o = {}) => ({ id: `${id}-x`, kind: 'tubes', material: 'iron', channel: 2, tint: RED, straight: true, paths: [[[x - 0.11, y - 0.11, z], [x + 0.11, y + 0.11, z]], [[x - 0.11, y + 0.11, z], [x + 0.11, y - 0.11, z]]], thick: 0.022, g: 20, float: 'two strokes drawn on the board', ...sh(o) });
export const seal = (id, x, y, z, o = {}) => ({ id: `${id}-seal`, kind: 'disc', material: 'wax', channel: 2, tint: RED, pos: [x, y, z + 0.02], radius: 0.12, thick: 0.04, g: 24, float: 'a wax seal pressed on the board', ...sh(o) });

// ---- gear blocks (dive 1) ---------------------------------------------------------------------------------------------------
export const BENCH_TOP = GROUND + 0.7;
/** A stone bench at x (width w) on which the blocks stand. */
export const gbench = (id, x, w, o = {}) => ({ id: `${id}-bench`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, (GROUND + BENCH_TOP) / 2, 0.1], size: [w, BENCH_TOP - GROUND, 0.7], g: 60, ...sh(o) });
/** A gear block: a brass housing standing on the bench at x, a gear on its front turned by `angle`. */
export function gearBlock(id, x, angle, o = {}) {
  const s = sh(o); const y = BENCH_TOP + 0.3;
  return [
    { id: `${id}-box`, kind: 'slab', material: 'brass', channel: 1, tint: o.tint ?? '#8a6a2a', pos: [x, y, 0.1], size: [0.6, 0.6, 0.5], g: 60, ...s },
    { id: `${id}-gear`, kind: 'gear', material: 'brass', channel: 1, pos: [x, y, 0.1 + 0.25 + 0.05 + 0.03], radius: 0.22, teeth: 12, angle, thick: 0.05, g: 50, float: 'a gear on the front of the block', ...s },
  ];
}
/** A shaft (an iron rod) from a to b; crumbling to ash when `dropped`. */
export const shaft = (id, a, b, o = {}) => (o.dropped
  ? { id: `${id}-ash`, kind: 'cloud', material: 'ash', body: false, g: 60, ...sh(o), points: (j) => { const u = (Math.sin(j * 12.9898) * 43758.5453) % 1; const v = Math.abs(u); return [a[0] + (b[0] - a[0]) * v, BENCH_TOP + 0.02 + 0.03 * Math.abs(Math.sin(j)), a[2] + 0.2]; } }
  : { id: `${id}-shaft`, kind: 'bar', material: 'iron', channel: 1, a, b, thick: 0.04, g: 20, float: 'a shaft held in the blocks', ...sh(o) });
/** The crank: an iron disc on a post at x with a handle turned by angle. */
export function crank(id, x, angle, o = {}) {
  const s = sh(o); const y = BENCH_TOP + 0.3; const z = 0.1;
  return [
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [x, BENCH_TOP, z], b: [x, y, z], thick: 0.05, g: 12, ...s },
    { id: `${id}-disc`, kind: 'disc', material: 'iron', channel: 1, pos: [x, y, z + 0.06], radius: 0.2, thick: 0.05, g: 30, float: 'the crank disc on its axle', ...s },
    { id: `${id}-handle`, kind: 'bar', material: 'wood', channel: 1, a: [x + 0.16 * Math.cos(angle), y + 0.16 * Math.sin(angle), z + 0.1], b: [x + 0.16 * Math.cos(angle), y + 0.16 * Math.sin(angle), z + 0.32], thick: 0.035, g: 10, float: 'the handle on the crank disc', ...s },
  ];
}

// ---- the weathervane (dive 2) --------------------------------------------------------------------------------------------------
/** An iron weathervane at [x, z]: post, the four compass arms, the arrow turned to `angle` (radians about the post). */
export function vane(id, x, z, angle, o = {}) {
  const s = sh(o); const top = GROUND + 2.4; const arms = GROUND + 2.05;
  const dir = [Math.cos(angle), 0, Math.sin(angle)];
  return [
    { id: `${id}-base`, kind: 'lathe', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND, z], profile: [[0.3, 0], [0.26, 0.2], [0, 0.22]], g: 30, ...s },
    { id: `${id}-post`, kind: 'bar', material: 'iron', channel: 1, a: [x, GROUND + 0.2, z], b: [x, top + 0.05, z], thick: 0.04, g: 20, ...s },
    { id: `${id}-arms`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: [[[x - 0.45, arms, z], [x + 0.45, arms, z]], [[x, arms, z - 0.45], [x, arms, z + 0.45]]], thick: 0.025, g: 20, float: 'compass arms fixed to the post', ...s },
    { id: `${id}-arrow`, kind: 'bar', material: 'iron', channel: 2, tint: o.tint, a: [x - 0.55 * dir[0], top, z - 0.55 * dir[2]], b: [x + 0.55 * dir[0], top, z + 0.55 * dir[2]], thick: 0.035, g: 20, float: 'the arrow turning on the post', ...s },
    { id: `${id}-tail`, kind: 'slab', material: 'iron', channel: 2, tint: o.tint, pos: [x - 0.5 * dir[0], top + 0.07, z - 0.5 * dir[2]], size: [0.22, 0.18, 0.02], rot: [0, -angle, 0], g: 16, float: 'the tail fin on the arrow', ...s },
  ];
}
