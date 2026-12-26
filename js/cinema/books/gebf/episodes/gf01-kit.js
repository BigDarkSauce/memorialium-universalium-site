/**
 * Pieces station gf01's films draw again and again (pure): a stone slate whose lines arrive one shot at a time, a row of type
 * sorts (iron with gold faces), the brass type case, the water mill (iron wheel over a millrace), the dark wax tablet the mill
 * presses, and the ring of three stone cups with its pebble. Every piece is a body spec plus the dive kit's fields
 * (js/cinema/dive-kit.js), so the kit derives its grains and its solid body from it.
 */
import { textWidth } from '../../../dive-kit.js';
import { win, lab, set, clamp01, ease } from '../../../episodes/ep01-parts.js';

export { win, lab, set, clamp01, ease, textWidth };

const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const letters = (s) => [...s].filter((c) => c.trim()).length;

/** A string a viewer must read: a text body. */
export const txt = (text, pos, { h = 0.24, font = 'mono', ink = 'gold', align, from, to, alpha, g } = {}) => ({
  kind: 'text', text, pos, height: h, font, material: ink, channel: 3, g: g ?? Math.max(60, 12 * letters(text)),
  ...(align ? { align } : {}), ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}),
});

/** A slab with lines on its face, line k arriving with shot froms[k]; the letters stand 0.13 in front of the face. */
export function slate(pos, lines, { h = 0.24, gap = 1.6, w = null, mat = 'stone', ink = 'gold', depth = 0.14, from, to, froms = [], font = 'mono', inks = [], pad = 0.5, tint, alphas = [], align } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => textWidth(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g: 220, k: 0.45, ...(tint ? { tint } : {}), ...sh(from, to) },
    ...lines.map((t, i) => (t ? txt(t, [align === 'left' ? pos[0] - width / 2 + pad / 2 : pos[0], top - i * h * gap, pos[2] + depth / 2 + 0.13], { h, font, ink: inks[i] ?? ink, from: froms[i] ?? from, to, alpha: alphas[i], ...(align ? { align } : {}) }) : null)).filter(Boolean),
  ];
}

/** Sorts: one iron block per letter, its letter in gold on the face; centred on pos (x of the row's middle). */
export function sorts(pos, s, { size = 0.42, gapX = 0.05, mat = 'iron', ink = 'gold', from, to, alpha, lit = [], litInk = 'chalk' } = {}) {
  const n = s.length; const step = size + gapX; const x0 = pos[0] - ((n - 1) * step) / 2;
  const a = alpha !== undefined ? { alpha } : {};
  return [...s].flatMap((ch, i) => [
    { kind: 'slab', material: mat, channel: 1, pos: [x0 + i * step, pos[1], pos[2]], size: [size, size, 0.16], g: 30, k: 0.5, ...sh(from, to), ...a },
    { kind: 'text', text: ch, pos: [x0 + i * step, pos[1], pos[2] + 0.08 + 0.13], height: size * 0.66, material: lit.includes(i) ? litInk : ink, channel: 3, g: 40, ...sh(from, to), ...a },
  ]);
}
export const sortsWidth = (n, size = 0.42, gapX = 0.05) => n * (size + gapX) - gapX;
/** x of sort i in a row of n centred at cx. */
export const sortX = (cx, n, i, size = 0.42, gapX = 0.05) => cx - ((n - 1) * (size + gapX)) / 2 + i * (size + gapX);

/** A brass frame (four bars) around a rectangle: a stencil's window, or a type case's compartment. */
export function frame(c, w, h, { mat = 'brass', thick = 0.03, from, to, z = 0, alpha } = {}) {
  const [x, y] = c; const zz = (c[2] ?? 0) + z; const a = alpha !== undefined ? { alpha } : {};
  const P = (dx, dy) => [x + dx * w / 2, y + dy * h / 2, zz];
  return [[P(-1, -1), P(1, -1)], [P(1, -1), P(1, 1)], [P(1, 1), P(-1, 1)], [P(-1, 1), P(-1, -1)]]
    .map(([p, q]) => ({ kind: 'bar', material: mat, channel: 2, a: p, b: q, thick, g: 24, ...sh(from, to), ...a }));
}

/** The type case: a wooden tray of three compartments framed in brass, each holding a little stack of its letter's sorts. */
export function typeCase(pos, { from, to, w = 3.6, h = 1.1 } = {}) {
  const [x, y, z] = pos; const cw = w / 3; const out = [
    { kind: 'slab', material: 'wood', channel: 1, pos: [x, y, z - 0.12], size: [w + 0.25, h + 0.25, 0.14], g: 160, k: 0.4, ...sh(from, to) },
    ...frame([x, y, z], w + 0.1, h + 0.1, { thick: 0.045, from, to }),
  ];
  'MIU'.split('').forEach((ch, i) => {
    const cx = x - w / 2 + cw * (i + 0.5);
    if (i > 0) out.push({ kind: 'bar', material: 'brass', channel: 2, a: [x - w / 2 + cw * i, y - h / 2, z], b: [x - w / 2 + cw * i, y + h / 2, z], thick: 0.04, g: 20, ...sh(from, to) });
    for (let k = 0; k < 3; k += 1) out.push({ kind: 'slab', material: 'iron', channel: 1, pos: [cx - 0.36 + k * 0.36, y - 0.12, z + 0.02], size: [0.3, 0.3, 0.12], g: 16, ...sh(from, to) });
    out.push(txt(ch, [cx, y + 0.28, z + 0.2], { h: 0.36, from, to }));
  });
  return out;
}

/** The water mill: an iron wheel turning over a millrace (water), its angle a closed form of time. */
export function mill(pos, l, { from, to, r = 1.0, speed = 0.6 } = {}) {
  const [x, y, z] = pos;
  return [
    { kind: 'water', material: 'water', channel: 2, pos: [x, y - r - 0.08, z], radius: r * 1.25, ripples: 3, g: 300, ...sh(from, to) },
    { kind: 'gear', material: 'iron', channel: 1, pos: [x, y, z], radius: r, teeth: 12, angle: -speed * l, thick: 0.3, g: 260, ...sh(from, to) },
    { kind: 'bar', material: 'wood', channel: 1, a: [x, y, z - 0.3], b: [x, y, z + 0.4], thick: 0.06, g: 30, ...sh(from, to) },
  ];
}

/** A dark wax tablet (Roman tablets were black wax) with gold lines pressed on it, line k arriving with shot froms[k]. */
export const tablet = (pos, lines, o = {}) => slate(pos, lines, { mat: 'wax', tint: '#6e5638', ...o });

/** Three stone cups 0, 1, 2 on a ring, with their chalk numerals; centres returned too. */
export const CUP_R = 0.95;
export function cupCentre(c, k, R = CUP_R) {
  const a = Math.PI / 2 + (k * 2 * Math.PI) / 3; return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a) * 0.9, c[2]];
}
export function cups(c, { from, to, R = CUP_R, shade = [], alpha } = {}) {
  const out = []; const a = alpha !== undefined ? { alpha } : {};
  for (let k = 0; k < 3; k += 1) {
    const p = cupCentre(c, k, R);
    out.push({ kind: 'disc', material: 'stone', channel: 1, pos: p, radius: 0.36, thick: 0.22, rot: [-1.05, 0, 0], g: 120, k: 0.5, ...(shade.includes(k) ? { tint: '#6e665d' } : {}), ...sh(from, to), ...a });
    out.push(txt(String(k), [p[0], p[1] - 0.42, p[2] + 0.45], { h: 0.26, ink: 'chalk', from, to, alpha }));
  }
  return out;
}

/** The pebble at a moment: hopping on an arc from cup a to cup b over u in 0..1. */
export function pebbleAt(c, a, b, u, R = CUP_R) {
  const p = cupCentre(c, a, R); const q = cupCentre(c, b, R); const e = ease(u);
  const hop = a === b ? 0.12 * Math.sin(Math.PI * clamp01(u)) : 0.7 * Math.sin(Math.PI * e);
  return [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e + hop + 0.1, p[2] + 0.12];
}
export const pebble = (pt, { from, to, alpha } = {}) => ({ kind: 'spheres', material: 'stone', channel: 2, radius: 0.17, points: [pt], g: 80, tint: '#d8d2c6', ...sh(from, to), ...(alpha !== undefined ? { alpha } : {}) });
