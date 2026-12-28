/**
 * Station gf08 (book gebf): the things its films draw, for the shared dive kit (js/cinema/dive-kit.js). Pure: every piece is
 * a body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${scene}${thing}-${part}` and stand
 * on the floor through parts that touch (tools/scene-check.mjs).
 *   the type case: two shallow wooden drawers of ten compartments each (names above, claims below) set on a wooden cabinet,
 *     an iron sort with a gold face in every compartment; two brass stamps, ∀ and ∃, with turned knobs on the cabinet top.
 *   the peg board: a dark board on two legs with a formula in chalk; brass pegs (the quantifiers) on the board above it;
 *     threads from each peg to the letters it binds, loose ends hanging from free letters.
 *   the village: stone houses (walls, a gabled roof, a door, a glass window lit amber or dark), a number on a stone plate at
 *     each house's foot; brass arrows arching from house to house (a relation), a ring over a house that points at itself.
 *   the corridor: iron padlocks on wooden posts, brass keys on a key ring at its entrance.
 *   the net: two posts, a head rope with cork floats, a mesh of knotted twine, a foot rope weighted with stones; silvered glass fish.
 * Words stand beside the things on easels, plates or tags, never on them.
 */
import { set, lab, win, ease, clamp01, floor, strike, FLOOR_Y, textWidth, proof, inksFor, txt, plate, litAt, lerp, GROUND, stick, bench, lamp } from './gf07-kit.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_THREAD = 'a thread pinned from peg to letter sags';

export { set, lab, win, ease, clamp01, floor, strike, FLOOR_Y, textWidth, proof, inksFor, txt, plate, litAt, lerp, GROUND, stick, bench, lamp };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const range = (n) => Array.from({ length: n }, (_, i) => i);
export const AMBER = '#ffb347'; export const DARK = '#262a31';

// ---- the type case -------------------------------------------------------------------------------------------------------
const CELL_W = 0.42; const CELL_H = 0.42;
/** One drawer: a wooden tray of 5 x 2 compartments with an iron sort (gold face) in each; centre [x, y, z]. */
function drawer(id, [x, y, z], chars, o = {}) {
  const w = 5 * CELL_W + 0.12; const h = 2 * CELL_H + 0.12; const s = sh(o);
  return [
    { id: `${id}-back`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y, z - 0.1], size: [w, h, 0.06], g: 70, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-rail${k < 0 ? 'B' : 'T'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y + k * (h / 2 - 0.03), z], size: [w, 0.06, 0.14], g: 20, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-side${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + k * (w / 2 - 0.03), y, z], size: [0.06, h, 0.14], g: 16, ...s })),
    { id: `${id}-mid`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y, z - 0.01], size: [w - 0.1, 0.03, 0.14], g: 12, ...s },
    ...range(4).map((j) => ({ id: `${id}-div${j}`, kind: 'slab', material: 'wood', channel: 1, pos: [x - w / 2 + 0.06 + (j + 1) * CELL_W, y, z - 0.01], size: [0.03, h - 0.1, 0.14], g: 8, ...s })),
    ...chars.flatMap((ch, i) => {
      const c = [x - 2 * CELL_W + (i % 5) * CELL_W, y + (i < 5 ? 0.5 : -0.5) * CELL_H, z];
      return [
        { id: `${id}-sort${i}`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f47', pos: [c[0], c[1], c[2] - 0.02], size: [0.28, 0.28, 0.1], g: 14, ...s },
        txt(`${id}-ch${i}`, ch, [c[0], c[1] + 0.01, c[2] + 0.16], { h: 0.2, ink: (o.lit ?? []).includes(ch) ? 'gold' : 'chalk', ...s }),
      ];
    }),
  ];
}
export const CASE_W = 5 * CELL_W + 0.12;
/** The type case: names drawer above, claims drawer below, on a cabinet; the ∀ and ∃ stamps on the cabinet top at its side. */
export function typeCase(id, x, names, claims, o = {}) {
  const top = GROUND + 0.9; const s = sh(o); const z = o.z ?? 0;
  const yClaims = top + 0.06 + CELL_H + 0.06 + 0.02; const yNames = yClaims + 2 * CELL_H + 0.12 + 0.06;
  return [
    { id: `${id}cab-body`, kind: 'slab', material: 'wood', channel: 1, tint: '#5a3d26', pos: [x, (GROUND + top) / 2, z - 0.1], size: [CASE_W + 1.3, top - GROUND, 0.6], g: 90, k: 0.45, ...s },
    ...drawer(`${id}names`, [x - 0.55, yNames, z], names, o),
    ...drawer(`${id}claims`, [x - 0.55, yClaims, z], claims, o),
    { id: `${id}names-prop`, kind: 'slab', material: 'wood', channel: 1, pos: [x - 0.55, (top + yNames) / 2, z - 0.2], size: [0.1, yNames - top, 0.06], g: 10, ...s },
    ...stamps(`${id}st`, x + CASE_W / 2 - 0.3, top, z + 0.05, o),
  ];
}
/** Two brass stamps (block, neck, turned knob) standing on a surface at height y; their letters on the block faces. */
export function stamps(id, x, y, z, o = {}) {
  const s = sh(o);
  return ['∀', '∃'].flatMap((q, k) => {
    const cx = x + k * 0.42; const knob = [[0, 0], [0.05, 0], [0.05, 0.12], [0.09, 0.16], [0.1, 0.22], [0.07, 0.27], [0, 0.28]];
    return [
      { id: `${id}${k}-block`, kind: 'slab', material: 'brass', channel: 1, pos: [cx, y + 0.11, z], size: [0.34, 0.22, 0.3], g: 30, ...s },
      { id: `${id}${k}-knob`, kind: 'lathe', material: 'wood', channel: 1, pos: [cx, y + 0.22, z], profile: knob, g: 30, ...s },
      txt(`${id}${k}-q`, q, [cx, y + 0.13, z + 0.15 + 0.07], { h: 0.2, ink: o.qInk?.[k] ?? 'gold', ...s }),
    ];
  });
}

// ---- the peg board -------------------------------------------------------------------------------------------------------
/** Centre x of character i of a left-aligned mono text body starting at x0 with height h. */
export const charX = (x0, i, h) => x0 + (i + 0.5) * 0.6 * h;
export function pegBoardFrame(pos, text, h = 0.3, o = {}) {
  const w = Math.max(o.w ?? 0, textWidth(text, h) + 0.9); const H = o.H ?? 1.9; const [x, y, z] = pos;
  const x0 = x - textWidth(text, h) / 2; const ty = y - H / 2 + 0.45; const pegY = y + H / 2 - 0.4;
  return { x, y, z, w, H, x0, ty, pegY, h, at: (i) => charX(x0, i, h) };
}
export function pegBoard(id, P, o = {}) {
  const { x, y, z, w, H } = P; const s = sh(o);
  return [
    { id: `${id}-face`, kind: 'slab', material: 'stone', channel: 1, tint: '#23272e', pos: [x, y, z], size: [w, H, 0.05], g: 90, k: 0.45, ...s },
    ...[-1, 1].map((k) => ({ id: `${id}-edge${k < 0 ? 'B' : 'T'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, y + k * (H / 2 + 0.03), z], size: [w + 0.12, 0.06, 0.09], g: 16, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-edge${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x + k * (w / 2 + 0.03), y, z], size: [0.06, H, 0.09], g: 16, ...s })),
    ...[-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [x + k * w * 0.36, y + H / 2, z - 0.06], b: [x + k * w * 0.46, GROUND, z - 0.2], thick: 0.035, g: 16, ...s })),
  ];
}
/** A brass peg on the board at x (a disc facing the viewer with a short stem into the board). */
export const peg = (id, P, xp, o = {}) => [
  { id: `${id}-head`, kind: 'disc', material: 'brass', channel: 1, pos: [xp, P.pegY, P.z + 0.1], radius: 0.13, thick: 0.06, g: 40, ...sh(o) },
  { id: `${id}-stem`, kind: 'bar', material: 'brass', channel: 1, a: [xp, P.pegY, P.z + 0.02], b: [xp, P.pegY, P.z + 0.08], thick: 0.04, g: 8, ...sh(o) },
];
/** A thread from a peg at xp down to the top of character i (a slight sag), or a loose end hanging from character i. */
export const threadTo = (P, xp, i) => { const a = [xp, P.pegY - 0.17, P.z + 0.12]; const b = [P.at(i), P.ty + P.h * 0.5, P.z + 0.12]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.08, P.z + 0.14], b]; };
export const looseEnd = (P, i, swing = 0) => { const b = [P.at(i), P.ty + P.h * 0.5, P.z + 0.12]; return [b, [b[0] + 0.06 + swing, b[1] + 0.25, b[2] + 0.02], [b[0] + 0.02 + swing * 1.5, b[1] + 0.5, b[2] + 0.04]]; };
export const threads = (id, paths, tint, o = {}) => (paths.length ? { id, kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 2, tint, paths, thick: 0.028, g: 90 * paths.length, float: 'threads pinned from a peg to a letter', ...sh(o) } : null);

// ---- the village ---------------------------------------------------------------------------------------------------------
/**
 * A stone house of scale s standing on the floor at [x, z]: walls, a gabled roof (an extruded gable), a door and a window,
 * lit amber (a lit window: the claim holds there) or dark. Returns pieces and its points (peak, window, front).
 */
export function house(id, x, z, s, lit, o = {}) {
  const w = 0.8 * s; const h = 0.62 * s; const d = 0.6 * s; const r = 0.36 * s; const S = sh(o);
  const front = z + d / 2;
  return {
    peak: [x, GROUND + h + r, z], window: [x + 0.18 * s, GROUND + h * 0.58, front + 0.02], foot: [x, GROUND, front], top: GROUND + h + r,
    pieces: [
      { id: `${id}-walls`, kind: 'slab', material: 'stone', channel: 1, tint: '#a39888', pos: [x, GROUND + h / 2, z], size: [w, h, d], g: 70, k: 0.7, ...S },
      { id: `${id}-roof`, kind: 'extrude', material: 'wood', channel: 1, tint: '#6b3f2a', pos: [x, GROUND + h, z - d / 2 - 0.04], outline: [[-w / 2 - 0.08, 0], [w / 2 + 0.08, 0], [0, r]], depth: d + 0.08, bevel: 0.01, g: 50, ...S },
      { id: `${id}-door`, kind: 'slab', material: 'wood', channel: 1, tint: '#4a3020', pos: [x - 0.17 * s, GROUND + 0.18 * s, front + 0.01], size: [0.18 * s, 0.36 * s, 0.03], g: 10, ...S },
      { id: `${id}-window`, kind: 'slab', material: 'glass', channel: 2, tint: lit ? AMBER : DARK, k: lit ? 1.6 : 0.5, pos: [x + 0.17 * s, GROUND + h * 0.56, front + 0.012], size: [0.26 * s, 0.24 * s, 0.03], g: 40, ...S },
    ],
  };
}
/** A number (or name) on a small stone plate standing on the floor in front of a house. */
export function housePlate(id, x, z, words, o = {}) {
  const h = o.h ?? 0.2; const w = textWidth(words, h) + 0.24; const S = sh(o);
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, GROUND + 0.17, z], size: [w, 0.34, 0.05], g: 14, ...S },
    txt(`${id}-w`, words, [x, GROUND + 0.175, z + 0.025 + 0.07], { h, ink: o.ink ?? 'chalk', ...S }),
  ];
}
/** An arrow from point a to point b arching up by lift (in the x-y plane at a's depth), with a brass head at b. */
export function arrow(id, a, b, lift, o = {}) {
  const n = 9; const pts = range(n).map((k) => { const u = k / (n - 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + lift * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });
  const p = pts[n - 2]; const q = pts[n - 1]; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); const S = sh(o);
  return [
    { id: `${id}-shaft`, kind: 'tubes', material: 'brass', channel: 1, tint: o.tint, paths: [pts.slice(0, n - 1).concat([[q[0] - 0.1 * Math.cos(ang), q[1] - 0.1 * Math.sin(ang), q[2]]])], thick: 0.022, g: 40, float: 'an arrow drawn between houses', ...S },
    { id: `${id}-head`, kind: 'extrude', material: 'brass', channel: 1, tint: o.tint, pos: q, rot: [0, 0, ang], outline: [[0, 0], [-0.16, 0.07], [-0.16, -0.07]], depth: 0.04, bevel: 0.005, g: 16, float: 'an arrow drawn between houses', ...S },
  ];
}
/** A ring hovering over a house's roof peak: the house points at itself. */
export const selfLoop = (id, peak, o = {}) => [
  { id: `${id}-loop`, kind: 'ring', material: 'brass', channel: 1, tint: o.tint, pos: [peak[0], peak[1] + 0.26, peak[2]], radius: 0.15, thick: 0.022, g: 30, float: 'a ring drawn over a house that points at itself', ...sh(o) },
];
/** Arrows for a relation's pairs over houses (peaks): forward arrows arch over the roofs, backward ones in front, loops on top. */
export function relationArrows(id, pairs, peaks, o = {}) {
  return pairs.flatMap(([a, b], k) => {
    if (a === b) return selfLoop(`${id}${k}`, peaks[a], o);
    const pa = peaks[a]; const pb = peaks[b]; const fwd = b > a;
    const y = fwd ? 0.12 : -0.22; const z = fwd ? 0 : 0.45;
    return arrow(`${id}${k}`, [pa[0] + (fwd ? 0.08 : -0.08), pa[1] + y, pa[2] + z], [pb[0] + (fwd ? -0.08 : 0.08), pb[1] + y, pb[2] + z], (fwd ? 0.35 : -0.25) + 0.12 * Math.abs(b - a) * (fwd ? 1 : -1), o);
  });
}

// ---- the corridor --------------------------------------------------------------------------------------------------------
/** An iron padlock hanging on a wooden post at [x, z] (top of the post at y): body, shackle (open lifts it), keyhole. */
export function padlock(id, x, z, y, open = 0, o = {}) {
  const S = sh(o); const lift = 0.12 * clamp01(open); const by = y - 0.42;
  const sh2 = range(9).map((k) => { const a = Math.PI * (k / 8); return [x + 0.12 * Math.cos(a), by + 0.14 + lift + 0.12 * Math.sin(a), z + 0.08]; });
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z], b: [x, y, z], thick: 0.05, g: 20, ...S },
    { id: `${id}-hook`, kind: 'bar', material: 'iron', channel: 1, a: [x, y - 0.1, z + 0.04], b: [x, y - 0.1, z + 0.08], thick: 0.02, g: 6, ...S },
    { id: `${id}-shackle`, kind: 'tubes', material: 'iron', channel: 1, paths: [[[x - 0.12, by + 0.08, z + 0.08], ...sh2.slice().reverse(), [x + 0.12, by + 0.08 + lift, z + 0.08]]], thick: 0.025, g: 30, ...S },
    { id: `${id}-body`, kind: 'extrude', material: 'iron', channel: 1, pos: [x, by, z + 0.04], outline: [[-0.17, -0.18], [0.17, -0.18], [0.19, -0.12], [0.19, 0.08], [0.17, 0.12], [-0.17, 0.12], [-0.19, 0.08], [-0.19, -0.12]], depth: 0.1, bevel: 0.012, g: 40, ...S },
  ];
}
/** A brass key in the x-y plane, bow at pos, pointing right (or hanging straight down with o.down). */
export function key(id, pos, o = {}) {
  const S = { ...sh(o), ...(o.float ? { float: o.float } : {}) }; const [x, y, z] = pos;
  if (o.down) return [
    { id: `${id}-bow`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y, z], radius: 0.07, thick: 0.02, g: 16, ...S },
    { id: `${id}-shank`, kind: 'bar', material: 'brass', channel: 1, a: [x, y - 0.08, z], b: [x, y - 0.34, z], thick: 0.018, g: 12, ...S },
    { id: `${id}-bit`, kind: 'slab', material: 'brass', channel: 1, pos: [x + 0.045, y - 0.3, z], size: [0.07, 0.06, 0.02], g: 6, ...S },
  ];
  return [
    { id: `${id}-bow`, kind: 'ring', material: 'brass', channel: 1, pos: [x, y, z], radius: 0.07, thick: 0.02, g: 16, ...S },
    { id: `${id}-shank`, kind: 'bar', material: 'brass', channel: 1, a: [x + 0.08, y, z], b: [x + 0.34, y, z], thick: 0.018, g: 12, ...S },
    { id: `${id}-bit`, kind: 'slab', material: 'brass', channel: 1, pos: [x + 0.3, y - 0.045, z], size: [0.06, 0.07, 0.02], g: 6, ...S },
  ];
}

// ---- the net -------------------------------------------------------------------------------------------------------------
/**
 * A hanging net between two posts: a head rope with cork floats, a mesh of twine (cols x rows), a foot rope with stone
 * sinkers. Returns pieces and the mesh's corners.
 */
export function net(id, x0, x1, top, bot, z, o = {}) {
  const S = sh(o); const cols = o.cols ?? 10; const rows = o.rows ?? 5; const sag = (u) => 0.08 * Math.sin(Math.PI * u);
  const head = range(cols + 1).map((k) => { const u = k / cols; return [lerp(x0, x1, u), top - sag(u), z]; });
  const foot = range(cols + 1).map((k) => { const u = k / cols; return [lerp(x0, x1, u), bot - sag(u) * 0.5, z]; });
  const vert = range(cols + 1).map((k) => [head[k], foot[k]]);
  const horiz = range(rows - 1).map((r) => { const v = (r + 1) / rows; return range(cols + 1).map((k) => [head[k][0], lerp(head[k][1], foot[k][1], v), z]); });
  return { pieces: [
    ...[x0 - 0.15, x1 + 0.15].map((x, k) => ({ id: `${id}-post${k ? 'R' : 'L'}`, kind: 'bar', material: 'wood', channel: 1, a: [x, GROUND, z], b: [x, top + 0.25, z], thick: 0.06, g: 30, ...S })),
    { id: `${id}-headrope`, kind: 'tubes', material: 'thread', channel: 1, tint: '#c8b48a', paths: [[[x0 - 0.15, top + 0.05, z], ...head.map((p) => [p[0], p[1] + 0.02, p[2]]), [x1 + 0.15, top + 0.05, z]]], thick: 0.025, g: 60, ...S },
    { id: `${id}-mesh`, kind: 'tubes', material: 'thread', channel: 2, tint: '#d8cfb8', paths: [...vert, ...horiz], thick: 0.009, g: 30 * (cols + rows), ...S },
    { id: `${id}-footrope`, kind: 'tubes', material: 'thread', channel: 1, tint: '#a08a62', paths: [foot], thick: 0.022, g: 40, float: 'a foot rope hanging under the net', ...S },
    ...head.filter((_, k) => k % 2 === 1).map((p, k) => ({ id: `${id}-cork${k}`, kind: 'lathe', material: 'wood', channel: 1, tint: '#c9a46a', pos: [p[0], p[1] - 0.03, p[2] + 0.02], profile: [[0, 0], [0.06, 0], [0.075, 0.03], [0.075, 0.09], [0.06, 0.12], [0, 0.12]], g: 12, float: 'a cork float tied on the head rope', ...S })),
    { id: `${id}-sinkers`, kind: 'spheres', material: 'stone', channel: 1, tint: '#6f6a62', points: foot.filter((_, k) => k % 2 === 0).map((p) => [p[0], p[1] - 0.06, p[2] + 0.02]), radius: 0.06, g: 60, float: 'stone sinkers tied along the foot rope', ...S },
  ], head, foot };
}
/** A silvered glass fish (an extruded body with a tail), nose at pos pointing left or right. */
export function fish(id, pos, s = 1, o = {}) {
  const dir = o.right ? 1 : -1; const L = 0.34 * s;
  const outline = [[0, 0], [0.1, 0.07], [0.22, 0.07], [0.3, 0.02], [0.4, 0.07], [0.4, -0.07], [0.3, -0.02], [0.22, -0.07], [0.1, -0.07]].map(([u, v]) => [dir * -u * (L / 0.4), v * s]);
  return { id: `${id}-body`, kind: 'extrude', material: 'glass', channel: 3, tint: '#dfe6ee', k: 1.4, pos, outline, depth: 0.05 * s, bevel: 0.008, g: 20, float: 'a fish swimming', ...sh(o) };
}

// ---- stones for numbers ----------------------------------------------------------------------------------------------------
/** A ledge (wooden shelf on legs) with a stone for each number 0..n-1; lit ones gold. Numbers stand on a strip below. */
export function numberLedge(id, x0, y, n, lit, o = {}) {
  const S = sh(o); const dx = o.dx ?? 0.34; const z = o.z ?? 0; const x1 = x0 + (n - 1) * dx;
  const on = range(n).filter((k) => lit.includes(k)); const off = range(n).filter((k) => !lit.includes(k));
  const at = (k) => [x0 + k * dx, y + 0.13, z];
  return [
    { id: `${id}-shelf`, kind: 'slab', material: 'wood', channel: 1, pos: [(x0 + x1) / 2, y - 0.03, z], size: [x1 - x0 + 0.5, 0.06, 0.45], g: 60, ...S },
    ...[x0 - 0.1, x1 + 0.1].map((x, k) => ({ id: `${id}-leg${k ? 'R' : 'L'}`, kind: 'slab', material: 'wood', channel: 1, pos: [x, (GROUND + y - 0.06) / 2, z - 0.1], size: [0.08, y - 0.06 - GROUND, 0.08], g: 14, ...S })),
    on.length ? { id: `${id}-lit`, kind: 'spheres', material: 'gold', channel: 2, points: on.map(at), radius: 0.12, g: 14 * on.length, ...S } : null,
    off.length ? { id: `${id}-dim`, kind: 'spheres', material: 'stone', channel: 2, tint: '#5c5853', points: off.map(at), radius: 0.12, g: 12 * off.length, ...S } : null,
    ...range(n).map((k) => txt(`${id}-n${k}`, String(k), [x0 + k * dx, y - 0.24, z + 0.25], { h: 0.13, ink: lit.includes(k) ? 'gold' : 'chalk', ...S })),
  ].filter(Boolean);
}
