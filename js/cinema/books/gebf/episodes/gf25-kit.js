/**
 * Station gf25 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is a body
 * spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand on the floor through
 * parts that touch (tools/scene-check.mjs). Reuses gf24's kit (and through it the slate, plaques, the floor), read-only.
 *   the labyrinth: sixty-four stone rooms in an eight-by-eight block on the floor, low stone walls between them, a glass lamp in each
 *     room, amber while the room is still possible and smoked once an answer rules it out; six stone gateways along its front, each
 *     with an iron leaf swung to the 0 side or the 1 side once its question is answered and the answer cut in its lintel.
 *   the code board: an upright dark stone board in a wooden frame on two legs (gf24's tapestry): the code table, the bits in brass
 *     cells, the readings as brass brackets with their symbols.
 *   the jukebox: a wooden cabinet with an arched top and a glass window, a gramophone record (dark wax) on a stand before it.
 *   the chute: on the same upright board, a brass hopper at the top and iron chutes that fork in two at every level (a tiered riffle
 *     splitter drawn in one plane: each fork sends half the sand each way); a brass cup at the end of each code word, as wide as its
 *     share, holding a heap of sand (earth tinted as sand) as high as its share; loose sand streams down the chutes as grains.
 *   the weights: brass weights standing where the cups are, tied pairwise by brass yokes into Huffman's tree.
 *   the gauge: a stone plate standing on two feet with a brass rod marked in bits, a stone ledge at the entropy (the floor) and
 *     pointers at the averages.
 *   the bell board: the same upright board with three brass rings drawn on it, overlapping, seven glass beads in their seven regions
 *     (gold for 1, smoked for 0), and three glass bells hung from an iron beam above it that glow when their ring holds an odd count.
 *   the press: a hand press of iron (two cheeks, a head, a screw, a platen, a bed on a wooden table); the forme stands upright on a
 *     stone stand beside it (the program), the printed sheet hangs from a line (the output).
 * Words stand beside the things on plaques, the slate or the board's face, never on another object.
 */
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh, TAP, SIGN_Y, raised, tapestry, AMBER, SMOKE, IRON } from './gf24-kit.js';
import { chain } from '../../../../core/cinema/props.js';
import { wordNode, treeNodes } from '../../../../core/gebf/gf25-cinema.js';

export { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, GROUND, textWidth, lerp, plaque, range, SLATE, sh, TAP, SIGN_Y, raised, tapestry, AMBER, SMOKE, IRON };
export const SAND_T = '#d8b878'; export const INK_DARK = '#3e1a0f'; export const BRASS_T = '#d8a95c';
/** The board's face (its front, past the bevel) and where letters on it stand. */
export const FACE = TAP.z + 0.03 + 0.05; export const ON = FACE + 0.02;
/** A point on the board's face, (u, v) from its centre. */
export const onBoard = (u, v, dz = 0) => [TAP.x + u, TAP.y + v, ON + dz];
/** Letters lying on the board's face. */
export const write = (id, text, u, v, o = {}) => txt(id, text, onBoard(u, v), { h: o.h ?? 0.2, ink: o.ink ?? 'chalk', ...(o.align ? { align: o.align } : {}), ...sh(o) });

// ---- the labyrinth ------------------------------------------------------------------------------------------------------------------
export const MZ = Object.freeze({ x: -2.3, z: -0.25, n: 8, p: 0.3, base: 0.06 });
const MZW = MZ.n * MZ.p; const MZTOP = GROUND + MZ.base;
export const MZ_BOX = Object.freeze({ x0: MZ.x - MZW / 2, x1: MZ.x + MZW / 2, z0: MZ.z - MZW / 2, z1: MZ.z + MZW / 2, top: MZTOP });
/** Room r (0..63): row r >> 3 runs from the back, column r & 7 from the left. */
export const roomAt = (r, h = 0) => [MZ_BOX.x0 + ((r & 7) + 0.5) * MZ.p, MZTOP + h, MZ_BOX.z0 + ((r >> 3) + 0.5) * MZ.p];
export const LAMP_R = 0.075;
export function labyrinth(id, lit, o = {}) {
  const s = sh(o); const { x0, x1, z0, z1 } = MZ_BOX; const y = MZTOP + 0.035;
  const wall = (id2, pos, size) => ({ id: `${id}-${id2}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos, size, g: 10, ...s });
  const on = new Set(lit); const rooms = o.only ?? range(64); const lamps = rooms.filter((r) => on.has(r)); const dark = rooms.filter((r) => !on.has(r));
  return [
    { id: `${id}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [MZ.x, GROUND + MZ.base / 2, MZ.z], size: [MZW + 0.08, MZ.base, MZW + 0.08], g: 200, ...s },
    ...range(MZ.n + 1).map((k) => wall(`wx${k}`, [x0 + k * MZ.p, y, MZ.z], [0.035, 0.07, MZW + 0.035])),
    ...range(MZ.n + 1).map((k) => wall(`wz${k}`, [MZ.x, y, z0 + k * MZ.p], [MZW + 0.035, 0.07, 0.035])),
    ...(lamps.length ? [{ id: `${id}-lit`, kind: 'spheres', material: 'glass', channel: 2, tint: AMBER, points: lamps.map((r) => roomAt(r, LAMP_R)), radius: LAMP_R, g: Math.max(60, 6 * lamps.length), float: 'lamps standing in their rooms', ...s }] : []),
    ...(dark.length ? [{ id: `${id}-dark`, kind: 'spheres', material: 'stone', channel: 2, tint: '#3c3f45', points: dark.map((r) => roomAt(r, LAMP_R)), radius: LAMP_R, g: Math.max(60, 3 * dark.length), float: 'lamps standing in their rooms', ...s }] : []),
  ];
}
/** The six gateways along the front edge; answers[k] is 0, 1 or null (not yet asked). */
export const GATE_X = (k) => MZ_BOX.x0 + 0.2 + k * ((MZW - 0.4) / 5);
export const GATE = Object.freeze({ z: MZ_BOX.z1 + 0.45, w: 0.22, h: 0.3 });
export function gates(id, answers, o = {}) {
  const s = sh(o); const out = [];
  answers.forEach((a, k) => {
    const x = GATE_X(k); const z = GATE.z; const hw = GATE.w / 2;
    out.push(
      { id: `${id}${k}-postL`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [x - hw, GROUND + GATE.h / 2, z], size: [0.07, GATE.h, 0.09], g: 16, ...s },
      { id: `${id}${k}-postR`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [x + hw, GROUND + GATE.h / 2, z], size: [0.07, GATE.h, 0.09], g: 16, ...s },
      { id: `${id}${k}-lintel`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d665e', pos: [x, GROUND + GATE.h + 0.13, z], size: [GATE.w + 0.12, 0.26, 0.1], g: 20, ...s },
    );
    // the leaf hangs from the post on its answer's side and swings out toward the viewer; closed, it spans the gateway
    const ang = a === null ? 0 : 1.15; const side = a === 1 ? 1 : -1; const hinge = [x + (a === null ? -hw : side * hw), GROUND + 0.08, z];
    const tip = a === null ? [x + hw - 0.03, GROUND + 0.08, z] : [hinge[0] - side * (GATE.w - 0.06) * Math.cos(ang), GROUND + 0.08, z + (GATE.w - 0.06) * Math.sin(ang)];
    out.push({ id: `${id}${k}-leaf`, kind: 'tubes', material: 'iron', channel: 1, tint: IRON, straight: true, paths: [[hinge, tip, [tip[0], GROUND + 0.26, tip[2]], [hinge[0], GROUND + 0.26, hinge[2]], hinge]], thick: 0.022, g: 20, float: 'a gate leaf hung on its post', ...s });
    if (a !== null) out.push(txt(`${id}${k}-bit`, String(a), [x, GROUND + GATE.h + 0.13, z + 0.05 + 0.05 + 0.015], { h: 0.23, ink: 'gold', ...s }));
  });
  return out;
}

// ---- the code board -----------------------------------------------------------------------------------------------------------------
export const CELL = 0.46;
/** The cells of a bit string on the board, centred at u0, row v. */
export const cellU = (n, i, u0 = 0) => u0 + (i - (n - 1) / 2) * CELL;
export function bitCells(id, bits, v, o = {}) {
  const n = bits.length; const half = CELL * 0.42; const z = ON + 0.005;
  const paths = range(n).map((i) => { const u = cellU(n, i, o.u0 ?? 0); const [x, y] = onBoard(u, v); return [[x - half, y - half, z], [x + half, y - half, z], [x + half, y + half, z], [x - half, y + half, z], [x - half, y - half, z]]; });
  return [
    { id: `${id}-cells`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths, thick: 0.016, g: 40 + 10 * n, float: 'cells drawn on the board', ...sh(o) },
    ...[...bits].map((b, i) => write(`${id}-b${i}`, b, cellU(n, i, o.u0 ?? 0), v - 0.02, { h: 0.3, ink: o.ink ?? 'gold', ...o })),
  ];
}
/** A reading: a brass bracket under (or over, dir 1) cells from..to − 1 and its symbol beside the bracket. */
export function bracket(id, n, from, to, sym, v, o = {}) {
  const dir = o.dir ?? -1; const u0 = cellU(n, from, o.u0 ?? 0) - CELL * 0.4; const u1 = cellU(n, to - 1, o.u0 ?? 0) + CELL * 0.4; const z = ON + 0.005;
  const a = onBoard(u0, v - dir * 0.08); const b = onBoard(u0, v); const c = onBoard(u1, v); const d = onBoard(u1, v - dir * 0.08);
  return [
    { id: `${id}-br`, kind: 'tubes', material: 'brass', channel: 3, straight: true, paths: [[[a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], [d[0], d[1], z]]], thick: 0.02, g: 30, float: 'a bracket drawn on the board', ...sh(o) },
    write(`${id}-sym`, sym, (u0 + u1) / 2, v + dir * 0.2, { h: 0.24, ink: o.ink ?? 'gold', ...o }),
  ];
}

// ---- the jukebox and the record -------------------------------------------------------------------------------------------------
export const JB = Object.freeze({ x: -3.6, z: -0.6, w: 1.2, h: 1.75, d: 0.6 });
export function jukebox(id, o = {}) {
  const s = sh(o); const { x, z, w, h, d } = JB; const half = w / 2;
  const outline = [[-half, 0], [half, 0], [half, h * 0.72], [half * 0.78, h * 0.9], [half * 0.42, h * 0.98], [0, h], [-half * 0.42, h * 0.98], [-half * 0.78, h * 0.9], [-half, h * 0.72]];
  return [
    { id: `${id}-case`, kind: 'extrude', material: 'wood', channel: 1, tint: '#8a5a32', pos: [x, GROUND, z], outline, depth: d, bevel: 0.03, g: 160, ...s },
    { id: `${id}-window`, kind: 'slab', material: 'glass', channel: 2, tint: '#cfe6ee', pos: [x, GROUND + h * 0.62, z + d / 2 + 0.015], size: [w * 0.62, h * 0.3, 0.02], g: 50, float: 'a pane set in the cabinet', ...s },
    { id: `${id}-grille`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(5).map((k) => [[x - w * 0.3, GROUND + 0.2 + k * 0.09, z + d / 2 + 0.012], [x + w * 0.3, GROUND + 0.2 + k * 0.09, z + d / 2 + 0.012]]), thick: 0.016, g: 30, float: 'a grille fixed to the cabinet', ...s },
  ];
}
export const REC = Object.freeze({ x: -2.1, y: GROUND + 0.62, z: -0.1, r: 0.46 });
export function record(id, o = {}) {
  const s = sh(o); const { x, y, z, r } = REC;
  return [
    { id: `${id}-disc`, kind: 'disc', material: 'wax', channel: 2, tint: '#1f1c1a', pos: [x, y, z], radius: r, thick: 0.02, rot: [-0.12, 0, 0], g: 120, float: 'a record leaning on its stand', ...s },
    { id: `${id}-label`, kind: 'disc', material: 'wax', channel: 2, tint: '#b8402a', pos: [x, y, z + 0.016], radius: r * 0.3, thick: 0.012, rot: [-0.12, 0, 0], g: 30, float: 'a paper label on the record', ...s },
    { id: `${id}-stand`, kind: 'slab', material: 'wood', channel: 1, pos: [x, GROUND + 0.06, z - 0.02], size: [r * 1.4, 0.12, 0.22], g: 20, ...s },
    { id: `${id}-prop`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND + 0.1, z - 0.12], b: [x, y - 0.05, z - 0.06], thick: 0.03, g: 10, ...s },
  ];
}

// ---- the chute (a prefix tree in one plane) -------------------------------------------------------------------------------------
export const CH = Object.freeze({ u0: -1.95, W: 3.9, vTop: 0.62, depth: 3 });
/** The vertical step between levels for a tree of `depth` levels (deeper trees are squeezed onto the same board). */
export const stepFor = (depth) => Math.min(0.3, 1.25 / Math.max(3, depth));
/** A node's point on the board: the centre of its share, at its depth. */
export function nodeAt(word, dy = stepFor(CH.depth)) {
  const n = wordNode(word); return { u: CH.u0 + CH.W * (n.lo + n.hi) / 2, v: CH.vTop - n.depth * dy, share: n.hi - n.lo, depth: n.depth };
}
const pt = (u, v, dz) => onBoard(u, v, dz);
/** The hopper at the top and the iron chutes from every node to its children among `words`' prefixes. */
export function chute(id, words, o = {}) {
  const s = sh(o); const dy = o.dy ?? stepFor(Math.max(CH.depth, ...words.map((w) => w.length))); const nodes = treeNodes(words).filter(Boolean);
  const paths = nodes.map((w) => { const a = nodeAt(w.slice(0, -1), dy); const b = nodeAt(w, dy); return [pt(a.u, a.v, 0.06), pt(b.u, b.v, 0.06)]; });
  const r = nodeAt('', dy);
  return [
    { id: `${id}-hopper`, kind: 'lathe', material: 'brass', channel: 1, pos: pt(r.u, r.v + 0.02, 0.2), profile: [[0.04, 0], [0.05, 0], [0.26, 0.3], [0.27, 0.34], [0.25, 0.34], [0.035, 0.03]], g: 60, float: 'a hopper fixed to the board', ...s },
    ...(paths.length ? [{ id: `${id}-chutes`, kind: 'tubes', material: 'iron', channel: 1, tint: IRON, straight: true, paths, thick: 0.035, g: 30 + 14 * paths.length, float: 'chutes fixed to the board', ...s }] : []),
  ];
}
/** A cup's radius for a word: as wide as its share allows. */
export const cupR = (word) => Math.min(0.2, 0.42 * CH.W * 2 ** -word.length);
export const CUP_H = 0.16;
/** The cups at the words' ends, with heaps as high as their share times `fill` (0..1). Heaps are earth tinted as sand. */
export function cups(id, words, fill = 1, o = {}) {
  const s = sh(o); const dy = o.dy ?? stepFor(Math.max(CH.depth, ...words.map((w) => w.length))); const out = [];
  words.forEach((w, i) => {
    const n = nodeAt(w, dy); const r = cupR(w); const z = r + 0.05; const base = pt(n.u, n.v - 0.04 - CUP_H, z); const h = CUP_H;
    out.push({ id: `${id}-cup${i}`, kind: 'lathe', material: 'brass', channel: 1, pos: base, profile: [[0, 0], [r * 0.7, 0], [r, h * 0.2], [r, h], [r * 0.9, h], [r * 0.9, h * 0.25], [r * 0.6, h * 0.08], [0, h * 0.08]], g: 30, float: 'a cup held at the chute\'s mouth', ...s });
    const k = Math.min(1.25, clamp01(fill) * (o.blockedSet?.has(w) ? 0 : 1) * n.share * 4); // ¼ of the sand fills a cup to its brim
    if (k > 0.02) out.push({ id: `${id}-heap${i}`, kind: 'lathe', material: 'earth', channel: 3, tint: SAND_T, pos: [base[0], base[1] + h * 0.08, base[2]], profile: [[0, 0], [r * 0.88, 0], [r * 0.8, h * 0.8 * k * 0.5], [r * 0.4, h * 0.8 * k * 0.9], [0, h * 0.8 * k]], g: 40, float: 'sand heaped in its cup', ...s });
  });
  return out;
}
/** Sand streaming down the chutes to each word's cup (grains only), grains to each path in proportion to its share. */
export function sandStreams(id, words, o = {}) {
  const dy = o.dy ?? stepFor(Math.max(CH.depth, ...words.map((w) => w.length))); const stop = o.blockedSet ?? new Set();
  const routes = words.map((w) => { const pts = []; for (let k = 0; k <= w.length; k += 1) { const n = nodeAt(w.slice(0, k), dy); pts.push(pt(n.u, n.v, 0.12)); } const n = nodeAt(w, dy); pts.push(pt(n.u, n.v - 0.06, cupR(w) + 0.05)); return { pts, share: 2 ** -w.length, stop: stop.has(w) }; }).filter((r) => !r.stop);
  const tot = routes.reduce((a, r) => a + r.share, 0); if (!routes.length) return [];
  const cum = []; let c = 0; for (const r of routes) { c += r.share / tot; cum.push(c); }
  return [{ id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 900, k: 1.0, points: (j, count) => {
    const u = ((j * 0.618034) % 1); const k = cum.findIndex((x) => u <= x + 1e-12); const p = routes[Math.max(0, k)].pts;
    const v = (j * 0.7548777) % 1; const seg = v * (p.length - 1); const i = Math.min(p.length - 2, Math.floor(seg)); const w = seg - i;
    const a = p[i]; const b = p[i + 1]; const jit = ((j * 0.5698403) % 1 - 0.5) * 0.04;
    return [a[0] + (b[0] - a[0]) * w + jit, a[1] + (b[1] - a[1]) * w + 0.02, a[2] + (b[2] - a[2]) * w];
  }, ...sh(o) }];
}
/** Each cup's word (and its share) written on the board under it. */
export function cupWords(id, words, o = {}) {
  const dy = o.dy ?? stepFor(Math.max(CH.depth, ...words.map((w) => w.length)));
  return words.flatMap((w, i) => { const n = nodeAt(w, dy); const v = n.v - 0.04 - CUP_H - 0.32; const ink = o.inks?.[i] ?? 'gold';
    return [write(`${id}-w${i}`, w, n.u, v, { h: 0.19, ink, ...sh(o) }), ...(o.shares ? [write(`${id}-s${i}`, `1/${2 ** w.length}`, n.u, v - 0.27, { h: 0.17, ink: 'chalk', ...sh(o) })] : [])]; });
}

// ---- the weights (Huffman) ---------------------------------------------------------------------------------------------------------
/** A brass weight standing at a leaf: a turned body as heavy-looking as its probability, its value written under it. */
export function weight(id, word, p, o = {}) {
  const n = nodeAt(word, o.dy); const r = 0.07 + 0.17 * Math.sqrt(p); const H = 0.1 + 0.2 * Math.sqrt(p); const base = pt(n.u, n.v - 0.04 - H - 0.06, r + 0.05);
  return [
    { id: `${id}-wt`, kind: 'lathe', material: 'brass', channel: 1, pos: base, profile: [[0, 0], [r, 0], [r, H * 0.75], [r * 0.6, H * 0.9], [r * 0.22, H * 0.92], [r * 0.22, H], [0, H]], g: 40, float: 'a weight hung at the chute\'s mouth', ...sh(o) },
    { id: `${id}-hook`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[base[0], base[1] + H, base[2]], [base[0], n.v + TAP.y, base[2]], pt(n.u, n.v, 0.06)]], thick: 0.012, g: 10, float: 'a hook from the node', ...sh(o) },
  ];
}

// ---- the gauge -------------------------------------------------------------------------------------------------------------------------
export const GA = Object.freeze({ x: 1.15, z: -0.5, w: 2.3, h: 2.4, y0: GROUND + 0.35, per: 0.55 });
/** The height of a number of bits on the gauge. */
export const gaugeY = (bits) => GA.y0 + 0.12 + bits * GA.per;
const GFACE = GA.z + 0.03 + 0.05;
export const GROD = GA.x - GA.w / 2 + 0.3; const GROD0 = GROD;
export function gauge(id, o = {}) {
  const s = sh(o); const cy = GA.y0 + GA.h / 2; const dx = o.dx ?? 0; const GROD = GROD0 + dx;
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2c30', pos: [GA.x + dx, cy, GA.z], size: [GA.w, GA.h, 0.06], g: 100, float: 'a plate held on its feet', ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-foot${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'stone', channel: 1, tint: '#2a2c30', pos: [GA.x + dx + k * GA.w * 0.35, (GROUND + GA.y0) / 2, GA.z], size: [0.12, GA.y0 - GROUND, 0.3], g: 14, ...s })),
    { id: `${id}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [GROD, gaugeY(0), GFACE + 0.03], b: [GROD, gaugeY(4), GFACE + 0.03], thick: 0.025, g: 30, float: 'a rod fixed to the plate', ...s },
    { id: `${id}-ticks`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: range(5).map((b) => [[GROD - 0.08, gaugeY(b), GFACE + 0.03], [GROD + 0.08, gaugeY(b), GFACE + 0.03]]), thick: 0.012, g: 20, float: 'ticks cut on the rod', ...s },
    ...range(5).map((b) => txt(`${id}-n${b}`, String(b), [GROD - 0.2, gaugeY(b), GFACE + 0.02], { h: 0.17, ink: 'chalk', ...s })),
  ];
}
/** A mark on the gauge at `bits`: a stone ledge (the floor) or a brass pointer, with its words beside it. */
export function mark(id, bits, words, o = {}) {
  const y = gaugeY(bits); const s = sh(o); const ledge = o.ledge; const GROD = GROD0 + (o.dx ?? 0);
  return [
    ledge ? { id: `${id}-ledge`, kind: 'slab', material: 'stone', channel: 1, tint: '#7a746c', pos: [GROD + 0.24, y - 0.02, GFACE + 0.07], size: [0.34, 0.04, 0.12], g: 20, float: 'a ledge fixed to the plate', ...s }
      : { id: `${id}-ptr`, kind: 'extrude', material: o.material ?? 'brass', channel: 1, pos: [GROD + 0.05, y, GFACE + 0.05], outline: [[0, 0], [0.18, 0.03], [0.18, -0.03]], depth: 0.04, bevel: 0.005, g: 14, float: 'a pointer fixed to the rod', ...s },
    txt(`${id}-t`, words, [GROD + 0.46, y + (o.dy ?? 0), GFACE + 0.02], { h: 0.17, ink: o.ink ?? 'gold', align: 'left', ...s }),
  ];
}

// ---- the bell board (Hamming's three checks) ------------------------------------------------------------------------------------------
/** The three rings (checks 1, 2, 4) and the region of each position 1..7 on the board, in board units. */
export const RING = Object.freeze({ 1: [-0.42, 0.34], 2: [0.42, 0.34], 4: [0, -0.38], r: 0.75 });
/** The middle of each position's region (the point farthest from every ring line, found by a grid search, clearance about 0.25). */
const REGION = Object.freeze({ 1: [-0.72, 0.52], 2: [0.72, 0.52], 3: [0, 0.62], 4: [0, -0.73], 5: [-0.45, -0.16], 6: [0.45, -0.16], 7: [0, 0.1] });
/** Each bead sits a little left of its region's middle, its number a little right, both clear of the ring lines. */
export const BEAD_UV = Object.freeze(Object.fromEntries(Object.entries(REGION).map(([i, [u, v]]) => [i, Object.freeze([u - 0.1, v])])));
export const NUM_UV = Object.freeze(Object.fromEntries(Object.entries(REGION).map(([i, [u, v]]) => [i, Object.freeze([u + 0.13, v])])));
export const BEAD_R = 0.1;
/** How far a board point lies from the nearest ring line (board units). */
export const ringClearance = ([u, v]) => Math.min(...[1, 2, 4].map((c) => Math.abs(Math.hypot(u - RING[c][0], v - RING[c][1]) - RING.r)));
export const RING_TAG = Object.freeze({ 1: [-1.45, 1.0], 2: [1.45, 1.0], 4: [-1.05, -0.9] });
export function rings(id, o = {}) {
  const s = sh(o);
  return [...[1, 2, 4].map((c) => write(`${id}-tag${c}`, `check ${c}`, ...RING_TAG[c], { h: 0.17, ink: o.lit?.includes(c) ? 'gold' : 'chalk', ...s })), ...[1, 2, 4].map((c) => ({ id: `${id}-ring${c}`, kind: 'ring', material: 'brass', channel: 3, tint: o.lit?.includes(c) ? '#ffd36b' : BRASS_T, pos: onBoard(...RING[c], 0.0), radius: RING.r, thick: 0.018, g: 50, float: 'a ring drawn on the board', ...s }))];
}
/** Seven beads (positions 1..7) in their regions: gold for 1, smoked for 0; `flipped` positions get a red ring. */
export function beads(id, word, o = {}) {
  const s = sh(o); const at = (i) => onBoard(...BEAD_UV[i], 0.08); const one = []; const zero = [];
  word.forEach((b, k) => (b ? one : zero).push(at(k + 1)));
  return [
    ...(one.length ? [{ id: `${id}-one`, kind: 'spheres', material: 'glass', channel: 2, tint: '#f2c75c', points: one, radius: BEAD_R, g: 30 + 8 * one.length, float: 'beads set in the board', ...s }] : []),
    ...(zero.length ? [{ id: `${id}-zero`, kind: 'spheres', material: 'glass', channel: 2, tint: SMOKE, points: zero, radius: BEAD_R, g: 30 + 8 * zero.length, float: 'beads set in the board', ...s }] : []),
    ...(o.flipped ?? []).map((i) => ({ id: `${id}-flip${i}`, kind: 'ring', material: 'iron', channel: 3, tint: '#b8402a', pos: onBoard(...BEAD_UV[i], 0.08), radius: BEAD_R + 0.035, thick: 0.014, g: 16, float: 'a red ring round a flipped bead', ...s })),
    ...(o.numbers === false ? [] : range(7).map((k) => write(`${id}-n${k + 1}`, String(k + 1), NUM_UV[k + 1][0], NUM_UV[k + 1][1] - 0.02, { h: 0.17, ink: 'chalk', ...s }))),
  ];
}
/** The beam over the board and three glass bells, one per check, glowing when `ringing` holds its check. */
export const BELL_U = Object.freeze({ 1: -1.2, 2: 0, 4: 1.2 });
export function bells(id, ringing, o = {}) {
  const s = sh(o); const yB = TAP.y + TAP.h / 2 + 0.75; const z = FACE + 0.35; const X = (c) => TAP.x + BELL_U[c];
  const out = [
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [TAP.x + k * 2.05, GROUND, z], b: [TAP.x + k * 2.05, yB + 0.05, z], thick: 0.045, g: 20, ...s })),
    { id: `${id}-beam`, kind: 'bar', material: 'iron', channel: 1, tint: IRON, a: [TAP.x - 2.1, yB, z], b: [TAP.x + 2.1, yB, z], thick: 0.05, g: 30, ...s },
  ];
  for (const c of [1, 2, 4]) {
    const on = ringing.includes(c); const top = yB - 0.04; const H = 0.36; const r = 0.2;
    const prof = [[r, 0], [r * 1.05, 0.03], [r * 0.95, 0.1], [r * 0.68, 0.32], [r * 0.6, 0.6], [r * 0.5, 0.82], [r * 0.25, 0.95], [0, 0.97], [0, 0.9], [r * 0.45, 0.78], [r * 0.54, 0.58], [r * 0.62, 0.32], [r * 0.88, 0.1], [r * 0.94, 0]].map(([a, b]) => [a, b * H]);
    out.push({ id: `${id}-bell${c}`, kind: 'lathe', material: 'glass', channel: 2, tint: on ? '#ffc25a' : '#cfe6ee', pos: [X(c), top - H, z], profile: prof, g: 70, float: 'a bell hung from the beam', ...s });
    out.push({ id: `${id}-tag${c}`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [X(c) + 0.42, top - 0.2, z], size: [0.34, 0.26, 0.04], g: 14, float: 'a tag hung from the beam', ...s });
    out.push(txt(`${id}-c${c}`, String(c), [X(c) + 0.42, top - 0.2, z + 0.02 + 0.05 + 0.015], { h: 0.18, ink: on ? 'gold' : 'chalk', ...s }));
  }
  return out;
}

// ---- the press -------------------------------------------------------------------------------------------------------------------------
export const PR = Object.freeze({ x: -4.65, z: -0.4, w: 1.2, h: 2.2, table: GROUND + 0.8 });
export function press(id, o = {}) {
  const s = sh(o); const { z, w, h, table } = PR; const x = o.x ?? PR.x; const half = w / 2; const top = GROUND + h; const tint = o.tint ?? '#4a4f57';
  return [
    ...[-1, 1].map((k) => ({ id: `${id}-cheek${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'iron', channel: 1, tint, pos: [x + k * half, GROUND + h / 2, z], size: [0.14, h, 0.36], g: 50, ...s })),
    { id: `${id}-head`, kind: 'slab', material: 'iron', channel: 1, tint, pos: [x, top - 0.12, z], size: [w + 0.14, 0.24, 0.4], g: 40, ...s },
    { id: `${id}-screw`, kind: 'bar', material: 'iron', channel: 1, tint: '#93a0ad', a: [x, top - 0.24, z], b: [x, table + 0.52, z], thick: 0.06, g: 20, ...s },
    { id: `${id}-lever`, kind: 'bar', material: 'iron', channel: 1, tint: '#93a0ad', a: [x, table + 0.72, z], b: [x - 0.75, table + 0.78, z + 0.35], thick: 0.035, g: 14, ...s },
    { id: `${id}-platen`, kind: 'slab', material: 'iron', channel: 1, tint: '#5a5f68', pos: [x, table + 0.47, z], size: [w - 0.2, 0.1, 0.5], g: 30, ...s },
    { id: `${id}-table`, kind: 'slab', material: 'wood', channel: 1, pos: [x, table - 0.04, z], size: [w - 0.16, 0.08, 0.7], g: 40, ...s },
    { id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#6d665e', pos: [x, table + 0.03, z], size: [w - 0.3, 0.06, 0.5], g: 20, ...s },
  ];
}
/**
 * The forme standing upright on a stone stand: a chase of iron round lines of type (the program); `n` its length in letters says
 * how wide it is.
 */
export function forme(id, x, lines, o = {}) {
  const h = o.h ?? 0.18; const w = Math.max(...lines.map((t) => textWidth(t, h))) + 0.4 * h + 0.3; const H = lines.length * h * 1.5 + 0.24;
  const z = o.z ?? -0.1; const y = o.y ?? GROUND + 0.75 + H / 2; const s = sh(o);
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'iron', channel: 1, tint: '#33373d', pos: [x, y, z], size: [w, H, 0.06], g: 40, float: 'a plaque fixed to the top of its post', ...s },
    { id: `${id}-stand`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a554e', pos: [x, (GROUND + y - H / 2) / 2, z - 0.02], size: [0.24, y - H / 2 - GROUND, 0.2], g: 20, ...s },
    ...lines.map((t, i) => txt(`${id}-l${i}`, t, [x, y + ((lines.length - 1) / 2 - i) * h * 1.5, z + 0.03 + 0.05 + 0.015], { h, ink: (o.inks ?? [])[i] ?? 'gold', ...s })),
  ];
}
/** A printed sheet hanging from a line between two posts: the output. */
export function sheet(id, x, lines, o = {}) {
  const h = o.h ?? 0.17; const w = Math.max(...lines.map((t) => textWidth(t, h))) + 0.4 * h + 0.24; const H = lines.length * h * 1.5 + 0.2;
  const z = o.z ?? -0.7; const yl = o.y ?? GROUND + 1.95; const y = yl - 0.04 - H / 2; const s = sh(o); const px = [x - w / 2 - 0.25, x + w / 2 + 0.25];
  return [
    ...px.map((xx, k) => ({ id: `${id}-pole${k ? 'R' : 'L'}`, kind: 'bar', material: 'wood', channel: 1, a: [xx, GROUND, z], b: [xx, yl + 0.05, z], thick: 0.04, g: 14, ...s })),
    { id: `${id}-line`, kind: 'tubes', material: 'thread', channel: 1, tint: '#e6dcc0', straight: true, paths: [[[px[0], yl, z], [px[1], yl, z]]], thick: 0.012, g: 14, float: 'a line strung between the poles', ...s },
    { id: `${id}-paper`, kind: 'slab', material: 'chalk', channel: 1, tint: '#ece4d2', pos: [x, y, z], size: [w, H, 0.01], g: 40, float: 'a sheet pegged to the line', ...s },
    ...lines.map((t, i) => ({ ...txt(`${id}-l${i}`, t, [x, y + ((lines.length - 1) / 2 - i) * h * 1.5, z + 0.005 + 0.05 + 0.015], { h, ink: (o.inks ?? [])[i] ?? 'rust', ...s }), tint: INK_DARK })),
  ];
}
export { chain };
