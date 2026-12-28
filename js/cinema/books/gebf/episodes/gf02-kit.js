/**
 * Station gf02 (book gebf): the pieces its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Pure: every piece is a body spec plus the kit's fields (from, to, alpha, g, k). A slate of lines (gold or chalk letters
 * 0.12 in front of dark stone, 03-BUILDER), a strike bar, stones of a cairn, a domino that topples about its front foot, a
 * wax nesting doll that opens, a glass hourglass whose sand is grains, a stone staircase, a well shaft of water.
 */
import { textWidth, rotate } from '../../../dive-kit.js';
import { brokenLinks, chain } from '../../../../core/gebf/gf02-cinema.js';

export const FLOOR_Y = -1.92;
export const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
const sh = (o) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

export const floor = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FLOOR_Y, 0], size: [13, 0.06, 4], g: 180, k: 0.35, ...o });

/**
 * A slate: one dark stone slab and its lines. A line is { text, ink?, from?, to?, alpha?, h? }; lines without their own
 * window share the slate's. `lit` (index) inks that line gold and the rest chalk.
 */
export function slate(id, pos, lines, o = {}) {
  const { h = 0.24, gap = 1.55, font = 'mono', w = null, depth = 0.12, lit = -1, ink = 'gold', tint = '#26252b' } = o;
  const width = w ?? Math.max(1.4, ...lines.map((l) => textWidth(l.text, l.h ?? h, font))) + 0.6;
  const height = lines.length * h * gap + 0.4; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { id: `${id}-slab`, kind: 'slab', material: 'stone', channel: 1, tint, pos, size: [width, height, depth], g: 160, k: 0.45, ...sh(o) },
    ...lines.map((l, i) => ({
      id: `${id}-l${i}`, kind: 'text', text: l.text, pos: [pos[0] + (l.dx ?? 0), top - i * h * gap, pos[2] + depth / 2 + 0.12], height: l.h ?? h, font,
      material: l.ink ?? (lit < 0 ? ink : i === lit ? 'gold' : 'chalk'), channel: 3, ...sh({ ...o, ...l }),
    })),
  ];
}

/** Why a slate of words may hang in the air: it is the scene's caption of formulas, not furniture in the room. */
export const WORDS_WHY = 'a board of words: the formulas the scene is about, not furniture';
/**
 * A slate of words that hangs on purpose (tools/scene-check.mjs lets it be) and enters with its first line: the slab takes
 * the first line's window when the slate has none of its own, so it is never empty in view.
 */
export function wordSlate(id, pos, lines, o = {}) {
  const ps = slate(id, pos, lines, o); const l0 = lines[0] ?? {};
  const own = { ...(o.from === undefined && l0.from !== undefined ? { from: l0.from } : {}), ...(o.alpha === undefined && l0.alpha !== undefined ? { alpha: l0.alpha } : {}) };
  return ps.map((p, i) => ({ ...p, ...(i === 0 ? own : {}), float: WORDS_WHY }));
}

/** A rust bar struck through text of height h centred at pos. */
export const strike = (id, pos, text, h, o = {}) => { const half = textWidth(text, h) / 2 + 0.1; return { id, kind: 'bar', material: 'rust', channel: 2, a: [pos[0] - half, pos[1] + 0.06, pos[2] + 0.05], b: [pos[0] + half, pos[1] - 0.06, pos[2] + 0.05], thick: 0.02, g: 80, strikes: 'a rust stroke that crosses the word out; the word stays readable under it', ...o }; };

/** Where stone i of a cairn stands (a column with a slight lean), base on the floor at x. */
export const STONE_R = 0.22;
export const stoneAt = (x, i, z = 0) => [x + (i % 2 ? 0.05 : -0.05), FLOOR_Y + STONE_R + i * STONE_R * 1.72, z];

/** One stone (spheres of stone). */
export const stone = (id, p, o = {}) => ({ id, kind: 'spheres', material: 'stone', channel: o.channel ?? 2, points: [p], radius: o.r ?? STONE_R, g: 60, tint: o.tint ?? '#e8dccb', ...sh(o) });

/**
 * A domino standing on the floor with its centre at x, toppled by `angle` (radians, toward +x, about its front foot), a
 * chalk numeral on its face. Size [w, h, d].
 */
export const DOM = Object.freeze({ w: 0.16, h: 1.0, d: 0.5 });
export function domino(id, x, angle, label, o = {}) {
  const { w, h, d } = { ...DOM, ...(o.size ?? {}) }; const pivot = [x + w / 2, FLOOR_Y + 0.03, 0];
  const rot = [0, 0, -angle];
  const c = rotate([-w / 2, h / 2, 0], rot).map((v, k) => v + pivot[k]);
  const face = rotate([0, h * 0.16, d / 2 + 0.12], rot).map((v, k) => v + c[k]);
  return [
    { id: `${id}-b`, kind: 'slab', material: o.material ?? 'stone', channel: 1, tint: o.tint ?? '#d8d0c2', pos: c, size: [w, h, d], rot, g: 40, k: 0.6, ...sh(o) },
    ...(label !== null && label !== undefined ? [{ id: `${id}-t`, kind: 'text', text: String(label), pos: face, height: 0.2, rot: [0, 0, -angle + Math.PI / 2], material: o.ink ?? 'iron', channel: 3, g: 30, ...sh(o) }] : []),
  ];
}
/** The angle at which a domino of the row (centres `step` apart) comes to rest on the next one. */
export const restAngle = (step, { w, h } = DOM) => Math.asin(clamp01((step - w) / h));

/**
 * A wax nesting doll: body cylinder, lid (lifted by `open` times its height) and head, standing at its foot point. `s` scales
 * it; tint paints it.
 */
export function doll(id, foot, s, open, o = {}) {
  const r = 0.28 * s; const hb = 0.34 * s; const tint = o.tint ?? '#b8423a';
  const lift = open * 0.55 * s;
  return [
    { id: `${id}-b`, kind: 'disc', material: 'wax', channel: 1, tint, pos: [foot[0], foot[1] + hb / 2, foot[2]], radius: r, thick: hb, rot: [Math.PI / 2, 0, 0], g: 50, k: 0.7, ...sh(o) },
    { id: `${id}-l`, kind: 'disc', material: 'wax', channel: 1, tint, pos: [foot[0], foot[1] + hb * 1.5 + lift, foot[2]], radius: r * 0.92, thick: hb, rot: [Math.PI / 2, 0, 0], g: 50, k: 0.7, ...sh(o) },
    { id: `${id}-h`, kind: 'disc', material: 'wax', channel: 1, tint: o.face ?? '#e8d2b0', pos: [foot[0], foot[1] + hb * 2 + 0.16 * s + lift, foot[2]], radius: r * 0.62, thick: 0.3 * s, rot: [Math.PI / 2, 0, 0], g: 40, k: 0.7, ...sh(o) },
  ];
}

/**
 * An hourglass at its foot point: two glass bulbs and a brass frame; `fill` in 0..1 is the share of sand still above. The
 * sand is grains only (granular), heaped in the bulbs by low-discrepancy points.
 */
export function hourglass(id, foot, fill, o = {}) {
  const s = o.s ?? 1; const [x, y, z] = foot; const R = 0.42 * s; const H = 1.7 * s;
  const yb = y + 0.08 + R; const yt = y + H - R - 0.08; const top = clamp01(fill);
  const sand = (j, n, upper) => {
    const u = ((j * 0.618034) % 1); const v = ((j * 0.7548777) % 1); const q = ((j * 0.5698403) % 1) * Math.PI * 2;
    const k = upper ? top : 1 - top; const depth = R * 1.6 * Math.max(0.04, k);
    const yy = upper ? yt - R * 0.8 + v * depth : yb - R * 0.85 + v * depth; const rr = R * 0.8 * Math.sqrt(u) * (upper ? 1 - v * 0.4 : 1 - v * 0.5);
    return [x + rr * Math.cos(q), yy, z + rr * Math.sin(q)];
  };
  const gU = Math.round((o.g ?? 500) * top); const gL = (o.g ?? 500) - gU;
  return [
    { id: `${id}-bt`, kind: 'lens', material: 'glass', channel: 2, pos: [x, yt, z], radius: R, thick: R, g: 60, ...sh(o) },
    { id: `${id}-bb`, kind: 'lens', material: 'glass', channel: 2, pos: [x, yb, z], radius: R, thick: R, g: 60, ...sh(o) },
    { id: `${id}-cap`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y + H - 0.04, z], radius: R * 1.15, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 40, ...sh(o) },
    { id: `${id}-base`, kind: 'disc', material: 'brass', channel: 1, pos: [x, y + 0.04, z], radius: R * 1.15, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 40, ...sh(o) },
    { id: `${id}-p1`, kind: 'bar', material: 'brass', channel: 1, a: [x - R * 1.05, y, z], b: [x - R * 1.05, y + H, z], thick: 0.025, g: 20, ...sh(o) },
    { id: `${id}-p2`, kind: 'bar', material: 'brass', channel: 1, a: [x + R * 1.05, y, z], b: [x + R * 1.05, y + H, z], thick: 0.025, g: 20, ...sh(o) },
    ...(gU > 8 ? [{ id: `${id}-su`, kind: 'cloud', material: 'sand', body: false, g: gU, k: 1.1, points: (j, n) => sand(j, n, true), ...sh(o) }] : []),
    ...(gL > 8 ? [{ id: `${id}-sl`, kind: 'cloud', material: 'sand', body: false, g: gL, k: 1.1, points: (j, n) => sand(j, n, false), ...sh(o) }] : []),
  ];
}

/** A stone staircase: n steps from (x0, top) down to the floor, each `run` wide; returns the slabs and each step's tread point. */
export function staircase(id, x0, n, o = {}) {
  const run = o.run ?? 0.6; const rise = o.rise ?? 0.42; const z = o.z ?? 0; const d = o.d ?? 1.2;
  const pieces = []; const treads = [];
  for (let i = 0; i < n; i += 1) {
    const hgt = (n - i) * rise; const x = x0 + i * run;
    pieces.push({ id: `${id}-s${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8178', pos: [x, FLOOR_Y + hgt / 2, z], size: [run, hgt, d], g: 50, k: 0.5, ...sh(o) });
    treads.push([x, FLOOR_Y + hgt, z]);
  }
  treads.push([x0 + n * run, FLOOR_Y + 0.03, z]);
  return { pieces, treads };
}

/**
 * A row of dominoes n0..n1 for a claim: a wide gap stands after every n where claim(n) holds and claim(n+1) fails (the step
 * cannot reach), a domino whose claim is false is tinted rust, dominoes before the base are dim. From `start` the base is
 * pushed and the row falls as far as the computed chain (js/core/gebf/gf02-cinema.js chain): the film draws the same
 * function the proof checks. Returns { pieces, xs, run }.
 */
export function dominoRow(id, o) {
  const { claim, base, n0, n1, x0, step = 0.62, gapW = 0.9, start, l, per = 0.34, dur = 0.45, alpha = 1, from, to, falseTint = '#a0482e' } = o;
  const broken = brokenLinks(claim, n0, n1); const run = chain(claim, base, n1);
  const xs = []; const pieces = [];
  for (let k = n0; k <= n1; k += 1) {
    const x = x0 + (k - n0) * step + gapW * broken.filter((b) => b < k).length; xs.push(x);
    const fallen = run.baseHolds && k >= base && k <= run.stop;
    const u = fallen ? ease((l - (start + (k - base) * per)) / dur) : 0;
    const flat = k === run.stop; const angle = u * (flat ? 1.42 : restAngle(step));
    pieces.push(...domino(`${id}${k}`, x, angle, null, { tint: claim(k) ? '#d8d0c2' : falseTint, alpha: alpha * (k < base ? 0.4 : 1), from, to }));
  }
  return { pieces, xs, run, broken };
}

/** A walker: a small gold figure (a body, so it can move every frame), standing at a foot point. */
export const walker = (id, p, o = {}) => {
  const h = o.h ?? 0.7;
  return [
    { id: `${id}-b`, kind: 'bar', material: 'gold', channel: o.channel ?? 2, a: [p[0], p[1] + 0.04, p[2]], b: [p[0], p[1] + 0.62 * h, p[2]], thick: 0.09 * h / 0.7, g: 80, ...sh(o) },
    { id: `${id}-h`, kind: 'spheres', material: 'gold', channel: o.channel ?? 2, points: [[p[0], p[1] + 0.8 * h, p[2]]], radius: 0.11 * h / 0.7, g: 60, ...sh(o) },
  ];
};
