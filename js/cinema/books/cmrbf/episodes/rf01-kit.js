/**
 * Station rf01 (book cmrbf): the things its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Pure: every piece is a body spec plus the kit's fields (from, to, alpha, g, k). Built objects are named `${object}-${part}`
 * and stand on the floor through parts that touch (tools/scene-check.mjs). The writing slate on its easel and the stone
 * column come from js/core/cinema/props.js; the jar shelf from cmrb's c09 kit. New here, each built as the real thing is:
 * a stone basin (a turned stone bowl holding water), a wooden tub (staves turned as one wall, an iron hoop), a stone canal
 * (a U-channel cut from one block, laid on the floor) with drops running in it, stepping stones (low turned stones) carrying
 * heaps of sand, a measuring chain, an overflow cistern with its stone weir lip, a sluice gate (an iron plate rising in a
 * wooden frame, lifted by a chain over a brass pulley from a float), a wooden pail, a graph on a slate (chalk curves along
 * computed points) and dunes of sand. Water drops, sand and dunes keep their nature: drops are water spheres, sand stays
 * grains.
 */
import { textWidth } from '../../../dive-kit.js';
import { board as easel, column, jar as glassJar, chain as chainProp, funnel as funnelProp } from '../../../../core/cinema/props.js';
import { shelf as c09shelf } from '../../cmrb/episodes/c09-kit.js';
import { win, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';

export { win, lab, set, clamp01, ease, textWidth };

export const FLOOR_Y = -1.92;
export const TOP = FLOOR_Y + 0.03; // the floor's top face
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
export const lerp = (a, b, u) => a + (b - a) * u;
export const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);
export const range = (n) => Array.from({ length: n }, (_, i) => i);
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** The width a line of letters takes: the shared cells of 0.6 em plus 0.4 em of padding. */
const lineWidth = (t, h) => textWidth(t, h) + 0.4 * h;

export const floor = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FLOOR_Y, 0], size: [13, 0.06, 4], g: 180, k: 0.35, ...o });

/** A string a viewer must read: a text body. */
export const txt = (id, text, pos, { h = 0.2, ink = 'chalk', align, from, to, alpha, font = 'mono' } = {}) => ({
  id, kind: 'text', text, pos, height: h, font, material: ink, channel: 3, g: Math.max(50, 11 * [...text].filter((c) => c.trim()).length),
  ...(align ? { align } : {}), ...sh({ from, to, alpha }),
});

/**
 * A slate on an easel (props.board) with lines of chalk; line i arrives with shot froms[i] and is inked gold while lit.
 * Its feet stand on the floor; the letters stand 0.17 in front of the slate (clear of the wooden frame).
 */
export function proof(id, pos, lines, o = {}) {
  const h = o.h ?? 0.17; const gap = o.gap ?? 1.6; const w = o.w ?? Math.max(1.6, ...lines.map((t) => lineWidth(t, h))) + 0.6;
  const H = lines.length * h * gap + 0.3; const b = easel(id, { pos, size: [w, H], floorY: FLOOR_Y, ...sh(o) });
  const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    ...b.pieces,
    ...lines.map((t, i) => (t ? txt(`${id}-l${i}`, t, [pos[0] - w / 2 + 0.3, top - i * h * gap, pos[2] + 0.19], { h, align: 'left', ink: (o.inks ?? [])[i] ?? 'chalk', from: (o.froms ?? [])[i] ?? o.from, to: o.to, alpha: (o.alphas ?? [])[i] ?? o.alpha }) : null)).filter(Boolean),
  ];
}
/** Inks for a proof whose line i is lit while litAt(l, times) === lights[i]. */
export const inksFor = (l, times, lights) => lights.map((k) => (k === litAt(l, times) ? 'gold' : 'chalk'));

/** A stone plate standing on the floor with words on its face. */
export function plate(id, x, words, o = {}) {
  const h = o.h ?? 0.18; const w = Math.max(...words.map((s) => lineWidth(s, h))) + 0.2; const H = words.length * h * 1.5 + 0.2; const z = o.z ?? 0.5;
  return [
    { id: `${id}-plate`, kind: 'slab', material: 'stone', channel: 1, tint: '#34312e', pos: [x, TOP + H / 2, z], size: [w, H, 0.06], g: 30, ...sh(o) },
    ...words.map((s, i) => txt(`${id}-w${i}`, s, [x, TOP + H / 2 + ((words.length - 1) / 2 - i) * h * 1.5, z + 0.03 + 0.13], { h, ink: (o.inks ?? [])[i] ?? o.ink ?? 'chalk', ...sh(o) })),
  ];
}

// ---- water: basins, tubs, canals and running drops --------------------------------------------------------------------
/** A turned stone basin on the floor, its water at `level` (0..1 of its depth); returns the pieces and the rim. */
export function basin(id, x, z, o = {}) {
  const r = o.r ?? 0.36; const H = o.H ?? 0.32; const lv = clamp01(o.level ?? 0.75);
  const prof = [[0, 0], [r * 0.85, 0], [r, 0.05], [r * 1.02, H * 0.92], [r * 1.08, H], [r * 0.92, H], [r * 0.88, H * 0.3], [0, H * 0.25]];
  return [
    { id: `${id}-bowl`, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#8a8378', pos: [x, TOP, z], profile: prof, g: 60, ...sh(o) },
    ...(lv > 0 ? [{ id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, TOP + H * (0.25 + 0.67 * lv), z], radius: r * 0.88 * (0.92 + 0.08 * lv), ripples: 1, g: 60, ...sh(o) }] : []),
  ];
}
/** A wooden tub: staves turned as one wall with a foot, an iron hoop round its waist, water at `level` (0..1). */
export function tub(id, x, z, o = {}) {
  const r = o.r ?? 0.32; const H = o.H ?? 0.42; const lv = clamp01(o.level ?? 0);
  const prof = [[0, 0.02], [r * 0.86, 0], [r * 0.9, 0.04], [r, H], [r * 0.93, H], [r * 0.82, 0.07], [0, 0.07]];
  return [
    { id: `${id}-staves`, kind: 'lathe', material: 'wood', channel: 1, pos: [x, TOP, z], profile: prof, g: 60, ...sh(o) },
    { id: `${id}-hoop`, kind: 'ring', material: 'iron', channel: 1, pos: [x, TOP + H * 0.62, z], rot: [Math.PI / 2, 0, 0], radius: r * 0.965, thick: 0.018, g: 16, ...sh(o) },
    ...(lv > 0.01 ? [{ id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, TOP + 0.07 + (H - 0.1) * lv, z], radius: r * (0.84 + 0.12 * lv), ripples: 1, g: 60, ...sh(o) }] : []),
  ];
}
/** A stone canal laid on the floor from a to b ([x, z] pairs): a U-channel cut from one block (an extrude along its length). */
export function canal(id, a, b, o = {}) {
  const dx = b[0] - a[0]; const dz = b[1] - a[1]; const L = Math.hypot(dx, dz); const yaw = Math.atan2(-dz, dx);
  const w = o.w ?? 0.16; const hh = 0.07;
  const outline = [[-w / 2, 0], [w / 2, 0], [w / 2, hh], [w / 2 - 0.035, hh], [w / 2 - 0.035, 0.025], [-w / 2 + 0.035, 0.025], [-w / 2 + 0.035, hh], [-w / 2, hh]];
  return { id: `${id}-bed`, kind: 'extrude', material: 'stone', channel: 1, tint: o.tint ?? '#77706a', pos: [(a[0] + b[0]) / 2, TOP, (a[1] + b[1]) / 2], rot: [0, yaw + Math.PI / 2, 0], outline, depth: L, bevel: 0.006, g: 50, ...sh(o) };
}
/** Water drops running along a path (closed form in time: drop j is a fraction (j/n + speed·t) mod 1 along it). */
export function drops(id, path, t, o = {}) {
  const n = o.n ?? 6; const sp = o.speed ?? 0.35; const len = [0];
  for (let i = 1; i < path.length; i += 1) len.push(len[i - 1] + Math.hypot(...path[i].map((v, d) => v - path[i - 1][d])));
  const at = (s) => { const want = s * len.at(-1); let i = 1; while (i < len.length - 1 && len[i] < want) i += 1; const u = (want - len[i - 1]) / Math.max(1e-9, len[i] - len[i - 1]); return path[i - 1].map((v, d) => v + (path[i][d] - v) * clamp01(u)); };
  const pts = range(n).map((j) => at(((j / n + sp * t) % 1 + 1) % 1));
  return { id, kind: 'spheres', material: 'water', channel: 2, points: pts, radius: o.r ?? 0.045, g: 40, ...(o.float ? { float: o.float } : {}), ...sh(o) };
}
/** The path water takes from a basin at (x0, z0) along a floor canal to a tub at (x1, z1): over the rim, down, along, up, in. */
export const runPath = (x0, z0, x1, z1, rimA = 0.3, rimB = 0.42) => [
  [x0, TOP + rimA, z0], [x0 + 0.4 * Math.sign(x1 - x0), TOP + 0.06, z0 + 0.1 * (z1 - z0)], [x1 - 0.38 * Math.sign(x1 - x0), TOP + 0.06, z1 - 0.1 * (z1 - z0)], [x1, TOP + rimB, z1],
];

// ---- sand and stones ------------------------------------------------------------------------------------------------
/** A low turned stepping stone on the floor at x; its top is TOP + 0.16. */
export const STONE_TOP = TOP + 0.16;
export const stone = (id, x, z = 0, o = {}) => ({ id: `${id}-stone`, kind: 'lathe', material: 'stone', channel: 1, tint: o.tint ?? '#9a9184', pos: [x, TOP, z], profile: [[0, 0], [0.3, 0], [0.33, 0.05], [0.31, 0.13], [0.24, 0.16], [0, 0.165]].map(([a, b]) => [a * (o.s ?? 1), b]), g: 50, ...sh(o) });
/** A conical heap of sand of height h standing on y (grains only: sand is granular). */
export const heap = (id, x, y, h, o = {}) => ({
  id, kind: 'cloud', material: 'sand', body: false, g: o.g ?? Math.round(90 + 260 * Math.min(3, h)), ...sh(o),
  points: (j) => { const u = Math.sqrt(hash(j, 1)); const a = hash(j, 2) * 2 * Math.PI; const r = (o.r ?? 0.24) * u; return [x + r * Math.cos(a), y + Math.max(0.01, h) * (1 - u) * (0.85 + 0.15 * hash(j, 3)), (o.z ?? 0) + r * Math.sin(a) * 0.7]; },
});
/** A measuring chain lying on the floor from x0 to x1 (a brass chain of real links). */
export const groundChain = (id, x0, x1, z, o = {}) => chainProp(`${id}-chain`, [x0, TOP + 0.02, z], [x1, TOP + 0.02, z], { link: 0.12, thick: 0.022, material: 'brass', channel: 1, ...sh(o) });
/** A sand dune: grains filling the profile y <= h·prof(x) over [x0, x1], across a depth (sand stays grains). */
export const dune = (id, prof, x0, x1, y, o = {}) => ({
  id, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 900, ...sh(o),
  points: (j) => { const x = x0 + (x1 - x0) * hash(j, 5); const top = Math.max(0, prof(x)); return [x, y + top * Math.sqrt(hash(j, 6)), (o.z ?? 0) + (hash(j, 7) - 0.5) * (o.d ?? 0.7) * (0.4 + 0.6 * Math.min(1, top * 2))]; },
});

// ---- graphs on a slate ----------------------------------------------------------------------------------------------
/**
 * A graph on a slate on an easel: axes and curves in chalk along computed points. curves: [{ fn, upto?, ink? }]; xr, yr the
 * ranges; dots: [{ x, y, tint? }] gold beads standing on the curve. map(x, y) gives the face point of a value.
 */
export function graph(id, pos, size, xr, yr, curves, o = {}) {
  const [W, H] = size; const b = easel(id, { pos, size: [W + 0.5, H + 0.5], floorY: FLOOR_Y, ...sh(o) }); const z = pos[2] + 0.07;
  const map = (x, y) => [pos[0] - W / 2 + ((x - xr[0]) / (xr[1] - xr[0])) * W, pos[1] - H / 2 + ((Math.min(yr[1], Math.max(yr[0], y)) - yr[0]) / (yr[1] - yr[0])) * H, z];
  const axes = [[map(xr[0], yr[1]), map(xr[0], yr[0]), map(xr[1], yr[0])]];
  const paths = curves.filter((c) => (c.upto ?? xr[1]) > xr[0]).map((c) => range(41).map((k) => { const x = xr[0] + ((Math.min(c.upto ?? xr[1], xr[1]) - xr[0]) * k) / 40; return map(x, c.fn(x)); }));
  return {
    map,
    pieces: [
      ...b.pieces,
      { id: `${id}-axes`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: axes, thick: 0.012, g: 30, ...sh(o) },
      ...(paths.length ? [{ id: `${id}-curves`, kind: 'tubes', material: 'chalk', channel: 1, paths, thick: 0.016, g: 30 * paths.length, ...sh(o) }] : []),
      ...(o.dots?.length ? [{ id: `${id}-dots`, kind: 'spheres', material: 'gold', channel: 2, points: o.dots.map((d) => map(d.x, d.y)).map((p) => [p[0], p[1], p[2] + 0.02]), radius: 0.055, g: Math.max(70, 24 * o.dots.length), ...sh(o) }] : []),
    ],
  };
}

// ---- the weir and the sluice gate -------------------------------------------------------------------------------------
/**
 * An overflow cistern: a turned stone tank whose rim is the crest Γ, with a stone weir lip on its front; water at level w
 * (in units where the crest is at `crest`); spill drops fall over the lip when w is above the crest.
 */
export function cistern(id, x, z, w, t, o = {}) {
  const r = o.r ?? 0.62; const crest = o.crest ?? 0.5; const scale = o.scale ?? 1.4; const Hc = crest * scale; const lvl = Math.min(w, crest + 0.06) * scale;
  const wall = [[0, 0], [r + 0.08, 0], [r + 0.08, Hc + 0.04], [r, Hc + 0.04], [r, 0.06], [0, 0.06]];
  const lip = [[-0.24, 0], [0.24, 0], [0.24, 0.05], [0.12, 0.09], [-0.12, 0.09], [-0.24, 0.05]];
  const spill = Math.max(0, w - crest);
  return [
    { id: `${id}-tank`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, TOP, z], profile: wall, g: 90, ...sh(o) },
    { id: `${id}-lip`, kind: 'extrude', material: 'stone', channel: 1, tint: '#a39a8c', pos: [x, TOP + Hc + 0.04, z + r + 0.04], outline: lip, depth: 0.2, bevel: 0.01, g: 30, ...sh(o) },
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, TOP + 0.06 + lvl, z], radius: r - 0.02, ripples: 1 + spill * 6, g: 60, ...sh(o) },
    ...(spill > 0.002 ? [drops(`${id}-spill`, [[x, TOP + Hc + 0.12, z + r + 0.12], [x, TOP + Hc * 0.55, z + r + 0.32], [x, TOP + 0.04, z + r + 0.42]], t, { n: Math.max(2, Math.round(3 + spill * 30)), speed: 0.6, r: 0.03 + spill * 0.05, float: 'water falling over the weir', ...sh(o) })] : []),
  ];
}
/** A wooden gauge post beside a tank: ticks at the given levels (chalk words beside it), its foot on the floor. */
export function gauge(id, x, z, ticks, scale, o = {}) {
  const top = TOP + Math.max(...ticks.map((k) => k.v)) * scale + 0.25;
  return [
    { id: `${id}-post`, kind: 'bar', material: 'wood', channel: 1, a: [x, TOP, z], b: [x, top, z], thick: 0.035, g: 30, ...sh(o) },
    { id: `${id}-ticks`, kind: 'tubes', material: 'chalk', channel: 1, straight: true, thick: 0.01, paths: ticks.map((k) => [[x, TOP + k.v * scale, z + 0.03], [x - 0.16, TOP + k.v * scale, z + 0.03]]), g: 20, ...sh(o) },
    ...ticks.map((k, i) => txt(`${id}-t${i}`, k.say, [x - 0.24, TOP + k.v * scale, z + 0.05], { h: o.h ?? 0.15, align: 'right', ink: k.ink ?? 'chalk', ...sh(o) })),
  ];
}
/**
 * A sluice gate: an iron plate that rises in a wooden frame by `open` (0..1) of its travel, lifted by a brass chain that runs
 * from a brass float in a glass tank over a pulley on the frame's head. level: the tank's water, 0..1.
 */
export function sluice(id, x, z, level, open, o = {}) {
  const tank = jarRow(id, x - 1.0, TOP, z, [level], { H: 1.6, r: 0.36, ...sh(o) });
  const fx = x - 1.0; const fy = TOP + 0.06 + 1.6 * 0.8 * clamp01(level) + 0.1; const headY = TOP + 2.2; const gx = x + 0.15; const gw = 0.62; const gh = 0.7; const travel = 0.9;
  const gy = TOP + 0.05 + gh / 2 + open * travel; const px = x - 0.42;
  return [
    ...tank,
    { id: `${id}-float`, kind: 'spheres', material: 'brass', channel: 2, points: [[fx, fy, z]], radius: 0.1, g: 14, float: 'a float rides on the water', ...sh(o) },
    ...[-1, 1].map((k) => ({ id: `${id}-post${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'wood', channel: 1, pos: [gx + k * (gw / 2 + 0.06), (TOP + headY) / 2, z], size: [0.1, headY - TOP, 0.16], g: 30, ...sh(o) })),
    { id: `${id}-head`, kind: 'slab', material: 'wood', channel: 1, pos: [gx - 0.25, headY + 0.05, z], size: [gw + 0.72, 0.1, 0.18], g: 30, ...sh(o) },
    { id: `${id}-stop`, kind: 'slab', material: 'brass', channel: 1, pos: [gx, TOP + 0.05 + gh + travel + 0.05, z], size: [gw + 0.04, 0.06, 0.12], g: 14, ...sh(o) },
    { id: `${id}-plate`, kind: 'slab', material: 'iron', channel: 1, pos: [gx, gy, z], size: [gw, gh, 0.06], g: 60, ...sh(o) },
    { id: `${id}-pulley`, kind: 'ring', material: 'brass', channel: 1, pos: [px, headY - 0.1, z], radius: 0.09, thick: 0.025, g: 12, ...sh(o) },
    chainProp(`${id}-chainA`, [fx, fy + 0.1, z], [px - 0.09, headY - 0.1, z], { link: 0.06, thick: 0.008, channel: 1, ...sh(o) }),
    chainProp(`${id}-chainB`, [px + 0.09, headY - 0.1, z], [gx, gy + gh / 2, z], { link: 0.06, thick: 0.008, channel: 1, ...sh(o) }),
  ];
}
/** A wooden pail on the floor holding water at `level` (0..1), with an iron bail. */
export function pail(id, x, z, level, o = {}) {
  const r = 0.34 * (o.s ?? 1); const H = 0.62 * (o.s ?? 1); const lv = clamp01(level);
  return [
    { id: `${id}-staves`, kind: 'lathe', material: 'wood', channel: 1, pos: [x, TOP, z], profile: [[0, 0.02], [r * 0.82, 0], [r * 0.85, 0.05], [r, H], [r * 0.94, H], [r * 0.78, 0.07], [0, 0.07]], g: 60, ...sh(o) },
    { id: `${id}-hoop`, kind: 'ring', material: 'iron', channel: 1, pos: [x, TOP + H * 0.3, z], rot: [Math.PI / 2, 0, 0], radius: r * 0.88, thick: 0.016, g: 12, ...sh(o) },
    ...(lv > 0.01 ? [{ id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, TOP + 0.07 + (H - 0.1) * lv, z], radius: r * (0.8 + 0.16 * lv), ripples: 1, g: 60, ...sh(o) }] : []),
  ];
}

// ---- jars of the loop -------------------------------------------------------------------------------------------------
/**
 * Five pools on a ledge whose upper face is y: each a turned stone cup holding a standing column of water whose height is the
 * activity (0..1 of B = 1 is 0..0.8 H), its lit surface on top, and a brass ring on a brass rod marking the ceiling B. (Glass
 * jars hid their levels under this light; open columns show them.) The ring and its rod are the jar's rim, kept.
 */
export function jarRow(id, x0, y, z, levels, o = {}) {
  const gap = o.gap ?? 0.42; const H = o.H ?? 0.62; const r = o.r ?? 0.15;
  return levels.flatMap((v, i) => {
    const x = x0 + i * gap; const lv = clamp01(v); const base = y + 0.06; const top = base + H * 0.8 * lv; const ceil = base + H * 0.8; const rr = r * 0.85;
        return [
      { id: `${id}${i}-cup`, kind: 'lathe', material: 'stone', channel: 1, tint: '#8a8378', pos: [x, y, z], profile: [[0, 0], [r * 1.25, 0], [r * 1.3, 0.03], [r * 1.15, 0.07], [0, 0.07]], g: 20, ...sh(o) },
      { id: `${id}${i}-rod`, kind: 'bar', material: 'brass', channel: 1, a: [x + r * 1.1, y + 0.05, z - 0.04], b: [x + r * 1.1, ceil, z - 0.04], thick: 0.01, g: 8, ...sh(o) },
      { id: `${id}${i}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [x, ceil, z], rot: [Math.PI / 2, 0, 0], radius: r * 1.1, thick: 0.01, g: 8, ...sh(o) },
      ...(lv > 0.004 ? [
        // the water column, drawn as props.jar draws a liquid: a turned body of the clear family, tinted
        { id: `${id}${i}-water`, kind: 'lathe', material: 'glass', channel: 2, tint: '#4aa3e0', pos: [x, base, z], profile: [[0, 0], [rr, 0], [rr, top - base], [0, top - base]], g: 30, ...sh(o) },
        { id: `${id}${i}-surface`, kind: 'water', material: 'water', channel: 2, pos: [x, top, z], radius: rr, ripples: 1, g: 20, ...sh(o) }] : []),
    ];
  });
}
/** The shelf the jar rows stand on (cmrb c09's wall shelf: ledges on two posts). */
export const jarShelf = (id, x0, x1, ys, z, top, o = {}) => c09shelf(id, { x: [x0, x1], ys, z, d: 0.3, top, floorY: TOP, ...sh(o) });

export { column, funnelProp, glassJar };
