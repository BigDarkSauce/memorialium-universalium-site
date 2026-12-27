/**
 * Station gf03 (book gebf): the pieces its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Pure: every piece is a body spec plus the kit's fields (from, to, alpha, g, k).
 *   slate      dark stone slab with gold or chalk lines 0.12 in front of its face (03-BUILDER: gold on stone reads)
 *   sorts      a composing stick of iron type sorts, one gold letter on each face
 *   typeCase   a brass tray of compartments with loose sorts
 *   treeParts  a parse tree: root branches, stone knots, gold labels
 *   switchboard, miniBoard   an iron panel in a brass frame, brass levers for the atoms, glass lamps that light gold
 *   lamp       a glass bulb; lit, a gold core takes its place
 *   glow       light grains around a lit lamp (granular: grains only)
 */
import { textWidth } from '../../../dive-kit.js';

export const FLOOR_Y = -1.92;
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const sh = (o) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: clamp01(o.alpha) } : {}) });
const add = (a, b) => a.map((x, d) => x + b[d]);

export const floor = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FLOOR_Y, 0], size: [14, 0.06, 4], g: 180, k: 0.35, ...o });
export const pad = (lines) => { const w = Math.max(...lines.map((s) => [...s].length)); return lines.map((s) => s + ' '.repeat(w - [...s].length)); };
export const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);

/**
 * A slate: one dark stone slab and its lines. A line is { text, ink?, from?, to?, alpha?, h? }. `lit` (index) inks that
 * line gold and the rest chalk.
 */
export function slate(id, pos, lines, o = {}) {
  const { h = 0.24, gap = 1.55, font = 'mono', w = null, depth = 0.12, lit = -1, ink = 'gold', tint = '#26252b', g = 160 } = o;
  const width = w ?? Math.max(1.4, ...lines.map((l) => textWidth(l.text, l.h ?? h, font))) + 0.6;
  const height = lines.length * h * gap + 0.4; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { id: `${id}-slab`, kind: 'slab', material: 'stone', channel: 1, tint, pos, size: [width, height, depth], g, k: 0.45, ...sh(o) },
    ...lines.map((l, i) => (l.alpha === 0 || l.hidden ? null : {
      id: `${id}-l${i}`, kind: 'text', text: l.text, pos: [pos[0] + (l.dx ?? 0), top - i * h * gap, pos[2] + depth / 2 + 0.12], height: l.h ?? h, font,
      material: l.ink ?? (lit < 0 ? ink : i === lit ? 'gold' : 'chalk'), channel: 3, ...sh({ ...o, ...l }),
    })).filter(Boolean),
  ];
}
/** Why a slate of words may hang in the air: it is the scene's caption of formulas, not furniture in the room. */
export const WORDS_WHY = 'a board of words: the formulas the scene is about, not furniture';
/** Mark pieces as hanging on purpose, with the reason (tools/scene-check.mjs lets them be). */
export const afloat = (pieces, why = WORDS_WHY) => pieces.map((p) => ({ ...p, float: why }));
/** A slate of words that hangs on purpose and enters with its first line (the slab takes that line's window). */
export function wordSlate(id, pos, lines, o = {}) {
  const ps = slate(id, pos, lines, o); const l0 = lines[0] ?? {};
  const own = { ...(o.from === undefined && l0.from !== undefined ? { from: l0.from } : {}), ...(o.alpha === undefined && l0.alpha !== undefined ? { alpha: clamp01(l0.alpha) } : {}) };
  return ps.map((p, i) => ({ ...p, ...(i === 0 ? own : {}), float: WORDS_WHY }));
}
/** Why a parse tree may hang: it is a drawing of a formula's structure, not a thing. */
export const TREE_WHY = 'a parse tree: a drawing of the formula\'s structure';
/**
 * A stone wall standing on the floor behind a group of panels (pieces whose id passes `isPanel`): the panels' backs touch its
 * face, so the boards hang on it. It spans the panels with a margin and rises `over` above the highest.
 */
export function backWall(id, pieces, o = {}) {
  const isPanel = o.isPanel ?? ((p) => p.kind === 'slab' && /-p(anel)?$/.test(p.id));
  const ps = pieces.filter(isPanel); if (!ps.length) return [];
  const lo = Math.min(...ps.map((p) => p.pos[0] - p.size[0] / 2)); const hi = Math.max(...ps.map((p) => p.pos[0] + p.size[0] / 2));
  const top = Math.max(...ps.map((p) => p.pos[1] + p.size[1] / 2)) + (o.over ?? 0.25); const back = Math.min(...ps.map((p) => p.pos[2] - p.size[2] / 2));
  const d = o.d ?? 0.14; const m = o.margin ?? 0.25;
  return [{ id, kind: 'slab', material: 'stone', channel: 1, tint: o.tint ?? '#3a3632', pos: [(lo + hi) / 2, (top + FLOOR_Y) / 2, back - 0.004 - d / 2], size: [hi - lo + 2 * m, top - FLOOR_Y, d], g: o.g ?? 220, k: 0.4, ...sh(o) }];
}
/** The y of line i of a slate centred at y with n lines. */
export const lineY = (y, n, i, h = 0.24, gap = 1.55) => y + ((n - 1) / 2) * h * gap - i * h * gap;

/** A rust bar struck through text of height h centred at pos. */
export const strike = (id, pos, text, h, o = {}) => { const half = textWidth(text, h) / 2 + 0.1; return { id, kind: 'bar', material: 'rust', channel: 2, a: [pos[0] - half, pos[1] + 0.06, pos[2] + 0.06], b: [pos[0] + half, pos[1] - 0.06, pos[2] + 0.06], thick: 0.02, g: 80, ...sh(o) }; };

/** A composing stick: a brass rail and one iron sort per non-space character, gold letter on each face; centred on pos. */
export function sorts(id, pos, text, o = {}) {
  const { size = 0.42, gap = 0.05, ink = 'gold', rail = true } = o;
  const chars = [...text]; const step = size + gap; const x0 = pos[0] - ((chars.length - 1) * step) / 2;
  const out = [];
  if (rail) out.push({ id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [x0 - size, pos[1] - size * 0.62, pos[2]], b: [x0 + (chars.length - 1) * step + size, pos[1] - size * 0.62, pos[2]], thick: 0.05, g: 60, ...sh(o) });
  chars.forEach((ch, i) => {
    if (!ch.trim()) return;
    const x = x0 + i * step;
    out.push({ id: `${id}-s${i}`, kind: 'slab', material: 'iron', channel: 1, tint: o.tints?.[i] ?? '#3a3f47', pos: [x, pos[1], pos[2]], size: [size, size, 0.14], g: 24, k: 0.55, ...sh(o) });
    out.push({ id: `${id}-t${i}`, kind: 'text', text: ch, pos: [x, pos[1], pos[2] + 0.07 + 0.12], height: size * 0.62, material: o.inks?.[i] ?? ink, channel: 3, g: 26, ...sh(o) });
  });
  return out;
}
export const sortsWidth = (text, size = 0.42, gap = 0.05) => [...text].length * (size + gap);

/** A brass type case: a tray, a grid of compartments, and a sort in each with its letter. */
export function typeCase(id, pos, letters, o = {}) {
  const cols = o.cols ?? 3; const cell = o.cell ?? 0.62; const rows = Math.ceil(letters.length / cols);
  const w = cols * cell; const h = rows * cell; const [x0, y0, z] = [pos[0] - w / 2, pos[1] + h / 2, pos[2]];
  const out = [
    { id: `${id}-tray`, kind: 'slab', material: 'brass', channel: 1, tint: '#9a7a44', pos: [pos[0], pos[1], z - 0.08], size: [w + 0.2, h + 0.2, 0.1], g: 120, k: 0.5, ...sh(o) },
    { id: `${id}-grid`, kind: 'grid', material: 'brass', channel: 1, pos: [x0, y0 - h, z], xs: Array.from({ length: cols + 1 }, (_, i) => i * cell), ys: Array.from({ length: rows + 1 }, (_, j) => j * cell), z: 0.02, thick: 0.035, g: 120, ...sh(o) },
  ];
  letters.forEach((ch, i) => {
    const c = i % cols; const r = Math.floor(i / cols); const p = [x0 + (c + 0.5) * cell, y0 - (r + 0.5) * cell, z + 0.04];
    out.push({ id: `${id}-c${i}`, kind: 'slab', material: 'iron', channel: 1, tint: '#3a3f47', pos: p, size: [cell * 0.6, cell * 0.6, 0.1], g: 16, k: 0.5, ...sh(o) });
    out.push({ id: `${id}-l${i}`, kind: 'text', text: ch, pos: [p[0], p[1], p[2] + 0.05 + 0.12], height: cell * 0.4, material: 'gold', channel: 3, g: 20, ...sh(o) });
  });
  return out;
}

/**
 * A parse tree (gf03-cinema.js treeOf): root branches between nodes, a stone knot at each node, its label in gold in front.
 * `shown(i)` in 0..1 grows node i in; origin is the root's place, leaves spread dx apart, levels dy apart.
 */
export function treeParts(id, tr, origin, o = {}) {
  const { dx = 0.7, dy = 0.62, shown = () => 1, r = 0.2, hot = () => false } = o;
  const mid = (tr.leaves - 1) / 2; const at = (nd) => [origin[0] + (nd.x - mid) * dx, origin[1] - nd.depth * dy, origin[2]];
  const out = [];
  const edges = tr.nodes.filter((nd) => nd.parent >= 0);
  if (edges.length) out.push({ id: `${id}-br`, kind: 'tubes', material: 'root', channel: 2, paths: edges.map((nd) => [at(tr.nodes[nd.parent]), at(nd)]), thick: 0.03, g: 160, ...sh(o) });
  tr.nodes.forEach((nd, i) => {
    const p = at(nd); const a = (o.alpha ?? 1) * shown(i);
    if (!(a > 0)) return;
    out.push({ id: `${id}-k${i}`, kind: 'disc', material: 'stone', channel: 1, tint: hot(i) ? '#6a5a3a' : '#3b3833', pos: p, radius: r, thick: 0.1, g: 30, k: 0.5, ...sh({ ...o, alpha: a }) });
    out.push({ id: `${id}-n${i}`, kind: 'text', text: nd.label, pos: [p[0], p[1] - 0.01, p[2] + 0.05 + 0.12], height: r * 1.25, material: 'gold', channel: 3, g: 20, ...sh({ ...o, alpha: a }) });
  });
  return out;
}
export const treeNodeAt = (tr, i, origin, dx = 0.7, dy = 0.62) => { const nd = tr.nodes[i]; return [origin[0] + (nd.x - (tr.leaves - 1) / 2) * dx, origin[1] - nd.depth * dy, origin[2]]; };

/** A glass lamp at p; `on` in 0..1 brings a gold core in as the glass bulb gives way. */
export function lamp(id, p, on, o = {}) {
  const r = o.r ?? 0.17; const a = o.alpha ?? 1; const u = clamp01(on);
  return [
    { id: `${id}-g`, kind: 'spheres', material: 'glass', channel: 2, points: [p], radius: r, g: 40, ...sh({ ...o, alpha: a * (1 - 0.85 * u) }) },
    { id: `${id}-c`, kind: 'spheres', material: 'gold', channel: 2, points: [p], radius: r * 1.04, grains: false, ...sh({ ...o, alpha: a * u }) },
  ];
}
/** Light grains in a halo round a lit lamp (light is granular: grains only). */
export const glow = (id, p, r = 0.3, o = {}) => ({ id, kind: 'cloud', material: 'light', body: false, g: o.g ?? 80, k: 1.4, ...sh(o),
  points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const q = (j * 0.5698403) % 1; const rr = r * (0.55 + 0.45 * u); const a = v * Math.PI * 2; const z = q * 2 - 1; const s = Math.sqrt(1 - z * z); return [p[0] + rr * s * Math.cos(a), p[1] + rr * z, p[2] + rr * s * Math.sin(a)]; } });

/** A brass lever on a disc at p: up (on = 1) for T, down for F. */
export function lever(id, p, on, o = {}) {
  const L = o.L ?? 0.34; const ang = (-0.9 + 1.8 * clamp01(on)); const tip = [p[0] + L * 0.25, p[1] + L * Math.sin(ang), p[2] + 0.12 + L * 0.5 * Math.cos(ang)];
  return [
    { id: `${id}-d`, kind: 'disc', material: 'brass', channel: 1, pos: [p[0], p[1], p[2] + 0.03], radius: o.r ?? 0.1, thick: 0.06, g: 20, ...sh(o) },
    { id: `${id}-b`, kind: 'bar', material: 'brass', channel: 1, a: [p[0], p[1], p[2] + 0.06], b: tip, thick: o.thick ?? 0.03, g: 20, ...sh(o) },
  ];
}

/**
 * A switchboard: an iron panel in a straight brass frame; levers for the atoms down its left side with their names; glass
 * lamps on the right with their formulas beside them; brass wires from the levers to the first lamp and lamp to lamp.
 *   atoms: [{ name, on }]   lamps: [{ text, on }] (the last is the root)
 */
export function switchboard(id, pos, atoms, lamps, o = {}) {
  const { w = 4.6, h = 2.4, lh = 0.24 } = o; const [cx, cy, cz] = pos; const face = cz + 0.06;
  const L = cx - w / 2 + 0.55; const fz = face + 0.035; const out = [
    { id: `${id}-panel`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a30', pos, size: [w, h, 0.12], g: 160, k: 0.4, ...sh(o) },
    { id: `${id}-frame`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[cx - w / 2, cy - h / 2, fz], [cx + w / 2, cy - h / 2, fz], [cx + w / 2, cy + h / 2, fz], [cx - w / 2, cy + h / 2, fz], [cx - w / 2, cy - h / 2, fz]]], thick: 0.04, g: 120, ...sh(o) },
  ];
  const ay = (i) => cy + ((atoms.length - 1) / 2 - i) * 0.8;
  atoms.forEach((a, i) => {
    const p = [L, ay(i), face];
    out.push(...lever(`${id}-v${i}`, p, a.on, o));
    out.push({ id: `${id}-an${i}`, kind: 'text', text: a.name, pos: [L - 0.32, ay(i), face + 0.12], height: lh * 1.2, material: 'gold', channel: 3, g: 20, ...sh(o) });
    out.push({ id: `${id}-av${i}`, kind: 'text', text: a.on > 0.5 ? 'T' : 'F', pos: [L + 0.36, ay(i), face + 0.12], height: lh, material: 'chalk', channel: 3, g: 20, ...sh(o) });
  });
  const lx = cx + 0.1; const ly = (i) => cy + ((lamps.length - 1) / 2 - i) * 0.8;
  const paths = [];
  lamps.forEach((lp, i) => {
    const p = [lx, ly(i), face + 0.12];
    out.push(...lamp(`${id}-L${i}`, p, lp.on, { ...o, r: 0.17 }));
    out.push({ id: `${id}-lt${i}`, kind: 'text', text: lp.text, pos: [lx + 0.3, ly(i), face + 0.12], height: lh, material: i === lamps.length - 1 ? 'gold' : 'chalk', channel: 3, align: 'left', g: 20, ...sh(o) });
    if (i > 0) paths.push([[lx, ly(i - 1) - 0.18, fz], [lx, ly(i) + 0.18, fz]]);
  });
  atoms.forEach((_, i) => { const k = Math.min(i, lamps.length - 1); const xx = lx - 0.45 - 0.18 * i; paths.push([[L + 0.6, ay(i), fz], [xx, ay(i), fz], [xx, ly(k), fz], [lx - 0.18, ly(k), fz]]); });
  out.push({ id: `${id}-wires`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths, thick: 0.018, g: 100, ...sh(o) });
  return out;
}

/**
 * A small board of the wall: an iron panel, a brass lever per atom (with T or F under it) and one or more lamps above.
 * lamps: [on 0..1]. Returns pieces; `lampAt(k)` positions come from boardLampAt.
 */
export const boardLampAt = (pos, k, n, s = 1) => [pos[0] + (k - (n - 1) / 2) * 0.36 * s, pos[1] + 0.36 * s, pos[2] + 0.06 + 0.14];
export function miniBoard(id, pos, values, lampsOn, o = {}) {
  const s = o.s ?? 1; const w = o.w ?? 0.95 * s; const h = 1.3 * s; const face = pos[2] + 0.06; const fz = face + 0.025;
  const out = [
    { id: `${id}-p`, kind: 'slab', material: 'iron', channel: 1, tint: '#262a30', pos, size: [w, h, 0.12], g: o.g ?? 50, k: 0.4, ...sh(o) },
    { id: `${id}-f`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[pos[0] - w / 2, pos[1] - h / 2, fz], [pos[0] + w / 2, pos[1] - h / 2, fz], [pos[0] + w / 2, pos[1] + h / 2, fz], [pos[0] - w / 2, pos[1] + h / 2, fz], [pos[0] - w / 2, pos[1] - h / 2, fz]]], thick: 0.025, g: 30, ...sh(o) },
  ];
  const n = values.length; const vx = (i) => pos[0] + (i - (n - 1) / 2) * (w / (n + 0.4));
  values.forEach((v, i) => {
    out.push({ id: `${id}-v${i}`, kind: 'bar', material: 'brass', channel: 1, a: [vx(i), pos[1] - 0.22 * s, face + 0.02], b: [vx(i) + 0.04, pos[1] - 0.22 * s + (v ? 0.2 : -0.2) * s, face + 0.1], thick: 0.025, g: 10, ...sh(o) });
    out.push({ id: `${id}-t${i}`, kind: 'text', text: v ? 'T' : 'F', pos: [vx(i), pos[1] - 0.5 * s, face + 0.12], height: 0.17 * s, material: v ? 'gold' : 'chalk', channel: 3, g: 10, ...sh(o) });
  });
  lampsOn.forEach((on, k) => out.push(...lamp(`${id}-L${k}`, boardLampAt(pos, k, lampsOn.length, s), on, { ...o, r: (o.r ?? 0.14) * s })));
  return out;
}
export { add };
