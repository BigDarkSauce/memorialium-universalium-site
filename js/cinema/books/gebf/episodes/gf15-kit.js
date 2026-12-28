/**
 * Station gf15 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a
 * body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the
 * floor through parts that touch (tools/scene-check.mjs). Reuses gf14's kit (and through it gf06-gf13's) read-only.
 *   the tape rig: a paper tape held upright between two paper rolls, each roll turning on a wooden post, cells ruled in ink,
 *     one symbol in chalk on each cell; mist beyond both rolls (the tape is never used up). Above the tape an iron rail
 *     on two posts carries the reading head: a brass housing hanging from a carriage on the rail, a gear on its front that
 *     turns one tooth a step, and a brass pointer down to the scanned cell (as a paper-tape reader's head sits over one row
 *     of the tape and steps it). The symbol in the scanned cell is inked gold on the kraft tape: on a tape, gold always means "under the head".
 *   the music box: a brass case on a stone plinth, its lid open, a steel comb of teeth along the top (a music box plucks a
 *     comb of tuned teeth), and a punched card standing in a slot on the case (a book organ reads holes in punched card
 *     with key levers that rise where a hole passes): one row of holes per rule, a hole for each 1 of the code.
 *   the springs and the sea: five stone hills each with a spring, a river of water from each (a flat glass channel with
 *     water running along it) down to one sea (a water surface), its shore marked by chalk dashes; a name on a post by each.
 *   the loom: two wooden uprights, a breast beam and a top beam, warp threads between them and woven rows of weft
 *     (a loom raises warp threads and passes the weft through: each woven row is one pass).
 *   the abacus: a wooden frame, iron rods, stone beads that slide (a bead at the left is a 1).
 *   the dam: wooden stakes driven upright into the bank by the river, one for each 1 on the tape (beavers drive branches
 *     into the bed and pack them): the beaver itself drawn as a small earth-brown body that becomes a brass head.
 * Words stand beside the things on plaques, kerbs, boards or the slate, never on them.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, tray, range, SLATE } from './gf14-kit.js';
import { hourglass as glassTimer } from '../../../../core/cinema/props.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, kerb, boardFrame, board, tray, range, SLATE, glassTimer };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const PAPER = '#6e5a3e'; // a waxed kraft tape: chalk letters read on it, gold marks the scanned cell
export const WATER = '#4aa3e0';

// ---- the tape rig ---------------------------------------------------------------------------------------------------------
/** The rig's geometry: cell width, tape centre height, depth, the x of cell 0, and the first and last cells drawn. */
export const RIG = Object.freeze({ cell: 0.46, y: GROUND + 1.0, z: 0.3, h: 0.52, d: 0.03, x0: -3.75, lo: -2, hi: 8 });
export const cellX = (i, R = RIG) => R.x0 + i * R.cell;
export const symZ = (R = RIG) => R.z + R.d / 2 + 0.075;
/** What a symbol looks like on the tape: blanks are left empty, the mark 2 is written X. */
export const glyph = (s, blank) => (s === blank ? '' : s === 2 ? 'X' : String(s));
/**
 * The tape: the paper strip, the ruled cells, the two rolls on their posts, mist beyond. symbols(i) gives cell i's symbol;
 * `at` is the scanned cell (inked rust). Rolls turn with `turn` (radians).
 */
export function tape(id, symbols, at, o = {}) {
  const R = { ...RIG, ...(o.rig ?? {}) }; const s = sh(o); const x0 = cellX(R.lo, R) - R.cell / 2; const x1 = cellX(R.hi, R) + R.cell / 2; const top = R.y + R.h / 2;
  const roll = (k, x) => [
    { id: `${id}-post${k}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, R.z], b: [x, R.y - 0.36, R.z], thick: 0.06, g: 16, ...s },
    { id: `${id}-roll${k}`, kind: 'lathe', material: 'stone', channel: 1, tint: PAPER, pos: [x, R.y - 0.36, R.z], profile: [[0, 0], [0.2, 0], [0.2, 0.72], [0, 0.72]], g: 60, float: 'a roll of tape turning on its post', ...s },
    { id: `${id}-core${k}`, kind: 'ring', material: 'wood', channel: 1, pos: [x, R.y + 0.385, R.z], rot: [Math.PI / 2, 0, (o.turn ?? 0) * (k ? 1 : -1)], radius: 0.08, thick: 0.03, g: 12, float: 'the wooden core at the top of the roll', ...s },
  ];
  const rules = range(R.hi - R.lo + 2).map((k) => { const x = x0 + k * R.cell; return [[x, R.y - R.h / 2 + 0.02, R.z + R.d / 2 + 0.056], [x, top - 0.02, R.z + R.d / 2 + 0.056]]; });
  const cells = range(R.hi - R.lo + 1).map((k) => R.lo + k);
  return [
    { id: `${id}-paper`, kind: 'slab', material: 'stone', channel: 1, tint: PAPER, pos: [(x0 + x1) / 2, R.y, R.z], size: [x1 - x0, R.h, R.d], g: 160, k: 0.9, float: 'the tape held taut between its rolls', ...s },
    { id: `${id}-ink`, kind: 'tubes', material: 'iron', channel: 1, tint: '#1e1a16', straight: true, paths: rules, thick: 0.01, g: 6 * rules.length, float: 'ruled lines on the tape', ...s },
    ...roll(0, x0 - 0.22), ...roll(1, x1 + 0.22),
    ...(o.mist === false ? [] : [mist(`${id}-mistL`, x0 - 0.9, x0 - 0.3, R, o), mist(`${id}-mistR`, x1 + 0.3, x1 + 0.9, R, o)]),
    ...cells.map((i) => { const t = glyph(symbols(i), o.blank ?? 0); return t ? txt(`${id}-c${i}`, t, [cellX(i, R), R.y, symZ(R)], { h: 0.28, ink: i === at ? 'gold' : 'chalk', ...s }) : null; }).filter(Boolean),
  ];
}
const mist = (id, x0, x1, R, o) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: o.mistG ?? 260, ...sh(o), points: (j) => [x0 + hash(j, 1) * (x1 - x0), R.y - 0.5 + hash(j, 2) * 1.1, R.z - 0.3 + hash(j, 3) * 0.6] });

/** The rail over the tape and the reading head at cell `at` (gear turned by `turn`). */
export function head(id, at, turn, o = {}) {
  const R = { ...RIG, ...(o.rig ?? {}) }; const s = sh(o); const x = cellX(at, R); const rail = R.y + R.h / 2 + 0.78; const zr = R.z - 0.16;
  const x0 = cellX(R.lo, R) - R.cell / 2; const x1 = cellX(R.hi, R) + R.cell / 2; const hy = rail - 0.36; const hz = R.z + 0.02;
  return [
    ...(o.rail === false ? [] : [
      { id: `${id}-rail`, kind: 'bar', material: 'iron', channel: 1, a: [x0, rail, zr], b: [x1, rail, zr], thick: 0.05, g: 30, float: 'the rail resting on its posts', ...s },
      ...[x0, x1].map((px, k) => ({ id: `${id}-stand${k}`, kind: 'bar', material: 'iron', channel: 1, a: [px, GROUND, zr], b: [px, rail, zr], thick: 0.05, g: 20, ...s })),
    ]),
    { id: `${id}-carriage`, kind: 'slab', material: 'iron', channel: 1, tint: '#3c4048', pos: [x, rail - 0.09, zr], size: [0.3, 0.12, 0.14], g: 20, float: 'the carriage riding on the rail', ...s },
    { id: `${id}-housing`, kind: 'slab', material: 'brass', channel: 1, pos: [x, hy, hz], size: [0.38, 0.4, 0.3], g: 70, float: 'the head hanging from its carriage', ...s },
    { id: `${id}-gear`, kind: 'gear', material: 'brass', channel: 1, pos: [x, hy + 0.02, hz + 0.15 + 0.05 + 0.03], radius: 0.13, teeth: 10, angle: turn, thick: 0.04, g: 50, float: 'a gear on the front of the head', ...s },
    { id: `${id}-pointer`, kind: 'bar', material: 'brass', channel: 1, a: [x, hy - 0.2, hz + 0.08], b: [x, R.y + R.h / 2 - 0.03, R.z + R.d / 2 + 0.07], thick: 0.035, g: 14, float: 'the pointer reaching down to the scanned cell', ...s },
  ];
}
/** One tooth of the head's gear per step. */
export const gearTurn = (step) => (-2 * Math.PI * step) / 10;

// ---- the music box --------------------------------------------------------------------------------------------------------
export const BOX = Object.freeze({ x: -3.75, z: 0.2, w: 1.5, h: 0.45, d: 0.9, plinth: 0.12 });
export const boxTop = (B = BOX) => GROUND + B.plinth + B.h;
/**
 * The music box: a stone plinth, a brass case, its lid open back on the hinge, a steel comb of graded teeth across the top with a
 * brass pinned cylinder behind it, a winding key on the left side, and a slot in the right side where the card goes in.
 */
export function musicBox(id, o = {}) {
  const s = sh(o); const B = { ...BOX, ...(o.box ?? {}) }; const { x, z, w, h, d, plinth } = B; const y = GROUND + plinth + h / 2; const top = GROUND + plinth + h;
  const n = 15; const teeth = range(n).map((k) => { const tx = x - w / 2 + 0.2 + ((w - 0.4) * k) / (n - 1); return [[tx, top + 0.035, z + 0.36], [tx, top + 0.035, z + 0.36 - (0.3 - 0.012 * k)]]; });
  const pins = []; range(n).forEach((k) => range(5).forEach((q) => { if ((k * 3 + q * 5) % 4 === 0) { const a = (q * 2 * Math.PI) / 5 + k * 0.7; pins.push([x - w / 2 + 0.2 + ((w - 0.4) * k) / (n - 1), top + 0.12 + 0.1 * Math.sin(a), z - 0.12 + 0.1 * Math.cos(a)]); } }));
  return [
    { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [x, GROUND + plinth / 2, z], size: [w + 0.3, plinth, d + 0.3], g: 40, ...s },
    { id: `${id}-case`, kind: 'slab', material: 'brass', channel: 1, tint: '#8a6a2a', pos: [x, y, z], size: [w, h, d], g: 120, ...s },
    { id: `${id}-lid`, kind: 'slab', material: 'brass', channel: 1, tint: '#a07a30', pos: [x, top + 0.42, z - d / 2 - 0.12], size: [w, 0.85, 0.05], rot: [-0.25, 0, 0], g: 60, float: 'the lid open on its hinge', ...s },
    { id: `${id}-cylinder`, kind: 'bar', material: 'brass', channel: 1, a: [x - w / 2 + 0.12, top + 0.12, z - 0.12], b: [x + w / 2 - 0.12, top + 0.12, z - 0.12], thick: 0.1, g: 40, float: 'the pinned cylinder on its bearings', ...s },
    { id: `${id}-pins`, kind: 'spheres', material: 'brass', channel: 1, tint: '#e0c070', points: pins, radius: 0.018, g: Math.max(30, 3 * pins.length), float: 'pins set in the cylinder', ...s },
    { id: `${id}-comb`, kind: 'tubes', material: 'iron', channel: 1, tint: '#c8ccd2', straight: true, paths: teeth, thick: 0.02, g: 80, float: 'the steel comb screwed to the case', ...s },
    { id: `${id}-key`, kind: 'bar', material: 'brass', channel: 1, a: [x - w / 2, y, z], b: [x - w / 2 - 0.2, y, z], thick: 0.04, g: 8, float: 'the winding key in the side of the case', ...s },
  ];
}
/** The punched card standing in a wooden guide beside the case, its left edge in the slot: one row of holes per rule. */
export const CARD = Object.freeze({ w: 1.5, h: 0.95, pitch: 0.085, row: 0.165 });
export const cardX = (B = BOX) => B.x + B.w / 2 + CARD.w / 2 + 0.005;
export function punchCard(id, rows, o = {}) {
  const s = sh(o); const B = { ...BOX, ...(o.box ?? {}) }; const x = o.x ?? cardX(B); const y0 = GROUND + 0.14 + CARD.h / 2; const z = o.z ?? B.z + 0.1;
  const holes = []; rows.forEach((r, i) => [...r].forEach((c, k) => { if (c === '1') holes.push([x - CARD.w / 2 + 0.12 + k * CARD.pitch, y0 + CARD.h / 2 - 0.15 - i * CARD.row, z + 0.01 + 0.05 + 0.01]); }));
  return [
    { id: `${id}-guide`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x + 0.15, GROUND + 0.07, z], size: [CARD.w - 0.4, 0.14, 0.16], g: 30, ...s },
    { id: `${id}-card`, kind: 'slab', material: 'wax', channel: 2, tint: '#e9d9a8', pos: [x, y0, z], size: [CARD.w, CARD.h, 0.02], g: 120, float: 'the card standing in its guide', ...s },
    ...(holes.length ? [{ id: `${id}-holes`, kind: 'spheres', material: 'stone', channel: 2, tint: '#2a2622', points: holes, radius: 0.024, g: Math.max(40, 6 * holes.length), float: 'holes punched through the card', ...s }] : []),
  ];
}

// ---- the springs and the sea ------------------------------------------------------------------------------------------------
export const SEA = Object.freeze({ x: -2.3, z: 1.0, r: 0.95 });
export const SPRINGS = Object.freeze([-4.55, -3.45, -2.35, -1.25, -0.15].map((x, i) => Object.freeze({ x, z: -0.95 + (i % 2) * 0.12 })));
/** The water's top on the table: the floor's face (drawn 0.05 above its stated top) and a little more. */
export const WATER_Y = GROUND + 0.056;
const HILL_R = 0.5;
/** Channel i's centre line: straight from the foot of its hill toward the basin's centre, ending 0.15 inside the basin. */
export function riverPath(i) {
  const sp = SPRINGS[i]; const dx = SEA.x - sp.x; const dz = SEA.z - sp.z; const L = Math.hypot(dx, dz); const ux = dx / L; const uz = dz / L;
  return [[sp.x + ux * (HILL_R + 0.02), WATER_Y, sp.z + uz * (HILL_R + 0.02)], [SEA.x - ux * (SEA.r - 0.15), WATER_Y, SEA.z - uz * (SEA.r - 0.15)]];
}
/** The angle (in the x, z plane, from the basin's centre) at which channel i enters. */
const entry = (i) => { const sp = SPRINGS[i]; return Math.atan2(sp.z - SEA.z, sp.x - SEA.x); };
const nearEntry = (a, gap) => range(SPRINGS.length).some((i) => { let d = Math.abs(a - entry(i)); d = Math.min(d, 2 * Math.PI - d); return d < gap; });
export const LIT_TINT = '#a8dcff'; export const DIM_TINT = '#2e5f80';
/**
 * The springs: a stone hill for each, a straight channel cut from its foot to the basin: two low stone walls and a solid strip of
 * water lying on the table between them (lit, a brighter blue, when `lit` holds its index). No loose drops.
 */
export function springs(id, l, o = {}) {
  const s = sh(o); const lit = o.lit ?? new Set();
  return SPRINGS.flatMap((sp, i) => {
    const [a, b] = riverPath(i); const dx = b[0] - a[0]; const dz = b[2] - a[2]; const L = Math.hypot(dx, dz); const nx = (-dz / L) * 0.1; const nz = (dx / L) * 0.1;
    const wallEnd = [SEA.x - (dx / L) * (SEA.r + 0.06), SEA.z - (dz / L) * (SEA.r + 0.06)];
    return [
      { id: `${id}${i}-hill`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8070', pos: [sp.x, GROUND, sp.z], profile: [[HILL_R, 0], [0.44, 0.15], [0.26, 0.4], [0.1, 0.5], [0, 0.52]], g: 60, ...s },
      ...[1, -1].map((k) => ({ id: `${id}${i}-wall${k > 0 ? 'L' : 'R'}`, kind: 'bar', material: 'stone', channel: 1, tint: '#6a6258', a: [a[0] + k * nx, GROUND + 0.075, a[2] + k * nz], b: [wallEnd[0] + k * nx, GROUND + 0.075, wallEnd[1] + k * nz], thick: 0.035, g: 14, ...s })),
      { id: `${id}${i}-river`, kind: 'band', material: 'glass', channel: 2, tint: lit.has(i) ? LIT_TINT : DIM_TINT, path: [a, b], width: 0.14, flat: true, g: 50, float: 'water lying in its channel on the table', ...s },
    ];
  });
}
/** The basin: a ring of stone kerbs with a gap where each channel enters, its water surface, and the dashed chalk shore outside it. */
export function sea(id, o = {}) {
  const s = sh(o); const n = 20; const R = SEA.r + 0.04;
  const kerbs = range(n).filter((k) => !nearEntry((2 * Math.PI * (k + 0.5)) / n, 0.2)).map((k) => { const a0 = (2 * Math.PI * k) / n; const a1 = (2 * Math.PI * (k + 1)) / n; return [[SEA.x + R * Math.cos(a0), GROUND + 0.08, SEA.z + R * Math.sin(a0)], [SEA.x + R * Math.cos(a1), GROUND + 0.08, SEA.z + R * Math.sin(a1)]]; });
  const D = SEA.r + 0.2; const dashes = range(40).filter((k) => k % 2 === 0 && !nearEntry((2 * Math.PI * (k + 0.5)) / 40, 0.2)).map((k) => { const a0 = (2 * Math.PI * k) / 40; const a1 = (2 * Math.PI * (k + 1)) / 40; return [[SEA.x + D * Math.cos(a0), WATER_Y + 0.01, SEA.z + D * Math.sin(a0)], [SEA.x + D * Math.cos(a1), WATER_Y + 0.01, SEA.z + D * Math.sin(a1)]]; });
  return [
    ...kerbs.map(([a, b], k) => ({ id: `${id}-kerb${k}`, kind: 'bar', material: 'stone', channel: 1, tint: '#6a6258', a, b, thick: 0.05, g: 8, ...s })),
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [SEA.x, WATER_Y + 0.004, SEA.z], radius: SEA.r, ripples: 2, g: 200, k: 0.9, float: 'the sea standing in its basin', ...s },
    ...(o.shore === false ? [] : [{ id: `${id}-shore`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: dashes, thick: 0.02, g: 8 * dashes.length, float: 'chalk dashes drawn round the basin', ...s }]),
  ];
}
/** A name on a small sign on a post beside spring i. */
export function springSign(id, i, words, o = {}) {
  const sp = SPRINGS[i]; const y = GROUND + 0.95 + (i % 2) * 0.72;
  return [
    { id: `${id}-pole`, kind: 'bar', material: 'wood', channel: 1, a: [sp.x, GROUND + 0.53, sp.z], b: [sp.x, y - 0.12, sp.z], thick: 0.035, g: 10, ...sh(o) },
    ...plaque(`${id}-sign`, sp.x, words, { z: sp.z, y: y + 0.08 + (words.length - 1) * 0.12, h: o.h ?? 0.16, float: 'a sign on its pole', ...sh(o), inks: o.inks }),
  ];
}

// ---- the loom -------------------------------------------------------------------------------------------------------------------
/** A loom at x: `rows` rows of weft woven (each row a pass), in colours `colours` (one per row). */
export function loom(id, x, z, rows, colours, o = {}) {
  const s = sh(o); const w = o.w ?? 1.1; const H = o.H ?? 1.7; const y0 = GROUND + 0.35; const y1 = GROUND + H; const n = 9;
  const warp = range(n).map((k) => { const wx = x - w / 2 + 0.08 + ((w - 0.16) * k) / (n - 1); return [[wx, y0 + 0.04, z], [wx, y1 - 0.04, z]]; });
  const weft = rows ? range(rows).map((r) => [[x - w / 2 + 0.05, y0 + 0.1 + r * 0.075, z + 0.03], [x + w / 2 - 0.05, y0 + 0.1 + r * 0.075, z + 0.03]]) : [];
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-up${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w / 2, GROUND, z - 0.05], b: [x + k * w / 2, y1 + 0.06, z - 0.05], thick: 0.06, g: 20, ...s })),
    { id: `${id}-breast`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, y0, z - 0.05], b: [x + w / 2, y0, z - 0.05], thick: 0.06, g: 16, ...s },
    { id: `${id}-beam`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, y1, z - 0.05], b: [x + w / 2, y1, z - 0.05], thick: 0.06, g: 16, ...s },
    { id: `${id}-warp`, kind: 'tubes', material: 'thread', channel: 2, tint: '#d8cfb8', straight: true, paths: warp, thick: 0.01, g: 90, float: 'warp threads stretched between the beams', ...s },
    ...weft.map((p, r) => ({ id: `${id}-weft${r}`, kind: 'tubes', material: 'thread', channel: 2, tint: colours[r % colours.length], straight: true, paths: [p], thick: 0.03, g: 30, float: 'a woven row held by the warp', ...s })),
  ];
}

// ---- the abacus -------------------------------------------------------------------------------------------------------------------
export const ABACUS = Object.freeze({ n: 7, pitch: 0.36, row: 0.46 });
const abW = () => ABACUS.n * ABACUS.pitch + 0.5;
/** The x of binary place q on a rod (q = 0 the highest place at the left, n - 1 the units at the right). */
export const abacusDigitX = (x, q) => x - abW() / 2 + 0.25 + (q + 0.5) * ABACUS.pitch;
export const abacusRodY = (y, r, rows = 2) => y + ((rows - 1) / 2 - r) * ABACUS.row;
/**
 * An abacus at [x, y, z] that holds numbers in binary: one rod per number, an iron mark under each place, and a bead on a place
 * exactly when that binary digit is 1 (units at the right). bits: strings of 0/1, right-aligned to the n places.
 */
export function abacus(id, x, y, z, bits, o = {}) {
  const s = sh(o); const { n } = ABACUS; const w = abW(); const rows = bits.length; const H = rows * ABACUS.row + 0.3;
  const beads = []; const marks = [];
  bits.forEach((b, r) => { const pad = b.padStart(n, '0').slice(-n); const ry = abacusRodY(y, r, rows); [...pad].forEach((c, q) => { const bx = abacusDigitX(x, q); marks.push([[bx, ry - 0.14, z + 0.02], [bx, ry - 0.2, z + 0.02]]); if (c === '1') beads.push([bx, ry, z]); }); });
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-side${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w / 2, GROUND, z], b: [x + k * w / 2, y + H / 2, z], thick: 0.06, g: 20, ...s })),
    { id: `${id}-top`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, y + H / 2, z], b: [x + w / 2, y + H / 2, z], thick: 0.06, g: 16, ...s },
    { id: `${id}-foot`, kind: 'bar', material: 'wood', channel: 1, a: [x - w / 2, y - H / 2, z], b: [x + w / 2, y - H / 2, z], thick: 0.06, g: 16, ...s },
    { id: `${id}-rods`, kind: 'tubes', material: 'iron', channel: 1, straight: true, paths: range(rows).map((r) => [[x - w / 2, abacusRodY(y, r, rows), z], [x + w / 2, abacusRodY(y, r, rows), z]]), thick: 0.015, g: 30, float: 'rods set in the frame', ...s },
    { id: `${id}-marks`, kind: 'tubes', material: 'iron', channel: 1, tint: '#9aa0a8', straight: true, paths: marks, thick: 0.012, g: 4 * marks.length, float: 'place marks scribed under the rods', ...s },
    ...(beads.length ? [{ id: `${id}-beads`, kind: 'spheres', material: 'stone', channel: 2, tint: '#e0b878', points: beads, radius: 0.12, g: Math.max(40, 10 * beads.length), float: 'beads threaded on the rods', ...s }] : []),
  ];
}

// ---- the river bank and the dam --------------------------------------------------------------------------------------------------
export const BANK = Object.freeze({ z: -0.35, y: GROUND + 0.18 });
/** The bank behind the tape: a strip of earth with the river beyond it (a flat glass channel with water running). */
export function bank(id, x0, x1, l, o = {}) {
  const s = sh(o);
  return [
    { id: `${id}-earth`, kind: 'slab', material: 'earth', channel: 1, tint: '#5a4630', pos: [(x0 + x1) / 2, GROUND + 0.09, BANK.z], size: [x1 - x0, 0.18, 0.5], g: 80, ...s },
    { id: `${id}-river`, kind: 'band', material: 'glass', channel: 2, tint: WATER, path: [[x0, GROUND + 0.012, BANK.z - 0.55], [x1, GROUND + 0.012, BANK.z - 0.55]], width: 0.5, flat: true, g: 80, ...s },
    { id: `${id}-flow`, kind: 'cloud', material: 'water', body: false, g: o.g ?? 160, ...s, points: (j) => [x0 + ((hash(j, 21) + l * 0.06) % 1) * (x1 - x0), GROUND + 0.03, BANK.z - 0.55 + (hash(j, 22) - 0.5) * 0.4] },
  ];
}
/** A stake driven into the bank behind cell i (one 1 on the tape), as tall as `hgt`. */
export const stake = (id, x, o = {}) => ({ id: `${id}-stake`, kind: 'bar', material: o.material ?? 'root', channel: 1, tint: o.tint ?? '#b08a5a', a: [x, BANK.y, BANK.z], b: [x, BANK.y + (o.h ?? 0.75), BANK.z], thick: 0.09, g: 24, ...sh(o) });
/** The beaver: a rounded body, a head and a flat tail, standing on the bank at x. */
export function beaver(id, x, o = {}) {
  const s = sh(o); const y = BANK.y; const z = BANK.z + 0.05;
  return [
    { id: `${id}-body`, kind: 'lathe', material: 'earth', channel: 2, tint: '#7a5634', pos: [x, y, z], profile: [[0.12, 0], [0.17, 0.08], [0.16, 0.2], [0.1, 0.3], [0, 0.32]], g: 50, ...s },
    { id: `${id}-head`, kind: 'spheres', material: 'earth', channel: 2, tint: '#6b4a2c', points: [[x + 0.13, y + 0.3, z + 0.05]], radius: 0.08, g: 20, float: 'the head held on the body', ...s },
    { id: `${id}-tail`, kind: 'slab', material: 'earth', channel: 2, tint: '#3a2a1a', pos: [x - 0.2, y + 0.03, z], size: [0.2, 0.04, 0.14], g: 16, float: 'the flat tail resting on the bank', ...s },
  ];
}
