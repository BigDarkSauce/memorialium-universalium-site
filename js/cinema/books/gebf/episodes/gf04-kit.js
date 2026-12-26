/**
 * Station gf04 (book gebf): the pieces its films draw again and again, for the shared dive kit (js/cinema/dive-kit.js).
 * Pure: every piece is a body spec plus the kit's fields (from, to, alpha, g, k). From gf01 it takes the slate, the type of
 * letters and the water mill (the mill of rules returns); from gf02 the stone floor and the strike bar. New here: the iron
 * template plate framed in brass, the wax derivation tablet with a glass lamp per line, the press, the glass diving bell on
 * its chain over a pool, the glass funnel with brass pipes and bowls of water, the switchboard (iron plate, brass switches,
 * a glass lamp), the glass jar, the iron chain over a pulley, keys, doors and tally sticks.
 */
import { textWidth } from '../../../dive-kit.js';
import { txt, slate, frame, mill, clamp01, ease, win, lab, set } from './gf01-kit.js';
import { floor, strike, FLOOR_Y } from './gf02-kit.js';

export { txt, slate, frame, mill, clamp01, ease, win, lab, set, floor, strike, FLOOR_Y, textWidth };

const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}), ...(o.grains !== undefined ? { grains: o.grains } : {}) });
const tag = (pieces, id) => pieces.map((p, k) => ({ ...p, id: `${id}${k}` }));
export const pad = (lines) => { const w = Math.max(...lines.map((s) => s.length)); return lines.map((s) => s.padEnd(w)); };
export const litAt = (l, times) => times.reduce((k, t, i) => (l >= t ? i : k), -1);
export const GREEN = '#86e08f'; export const RED = '#d0573a'; export const DARK = '#3a3f46'; export const CLEAR = '#8fe0ff'; export const MUD = '#8a5222';

/** An iron template plate framed in brass: its name and its schema in gold. */
export function plate(id, pos, name, schema, o = {}) {
  const h = o.h ?? 0.2; const w = o.w ?? textWidth(schema, h) + 1.2; const H = o.H ?? 0.75; const [x, y, z] = pos;
  return tag([
    { kind: 'slab', material: 'iron', channel: 1, pos, size: [w, H, 0.12], g: 160, k: 0.4, tint: o.lit ? '#59636e' : '#3b4148', ...sh(o) },
    ...frame([x, y, z + 0.08], w + 0.06, H + 0.06, { thick: 0.035, ...sh(o) }),
    txt(name, [x - w / 2 + 0.36, y, z + 0.2], { h: h * 1.5, ink: 'brass', ...sh(o) }),
    txt(schema, [x + 0.25, y, z + 0.2], { h, ink: 'gold', ...sh(o) }),
  ], id);
}

/**
 * A wax derivation tablet: rows { n, f, by } left-aligned, each with a glass lamp at its right that lights green when the
 * row is checked (`checked(i)` true), rust-red when the checker refuses it (`bad(i)`), dark otherwise. `shown(i)` 0..1.
 */
export function tablet(id, pos, rows, o = {}) {
  const h = o.h ?? 0.19; const gap = o.gap ?? 1.62; const fw = Math.max(...rows.map((r) => r.f.length)); const bw = Math.max(...rows.map((r) => r.by.length));
  const lines = rows.map((r) => `${String(r.n).padStart(2)}  ${r.f.padEnd(fw)}  ${r.by.padEnd(bw)}`);
  const w = o.w ?? textWidth(lines[0], h) + 1.0; const H = rows.length * h * gap + 0.45; const [x, y, z] = pos; const top = y + ((rows.length - 1) / 2) * h * gap;
  const shown = o.shown ?? (() => 1); const checked = o.checked ?? (() => false); const bad = o.bad ?? (() => false); const lit = o.lit ?? (() => false);
  const out = [{ kind: 'slab', material: 'wax', channel: 1, tint: '#5e4a31', pos, size: [w, H, 0.12], g: 220, k: 0.4, ...sh(o) }];
  const fromOf = o.froms ?? (() => o.from);
  rows.forEach((r, i) => {
    const a = shown(i); const yy = top - i * h * gap; const from = fromOf(i);
    out.push(txt(lines[i], [x - w / 2 + 0.3, yy, z + 0.19], { h, align: 'left', ink: bad(i) ? 'rust' : lit(i) ? 'gold' : 'chalk', alpha: a, from, to: o.to }));
    out.push({ kind: 'spheres', material: 'glass', channel: 2, points: [[x + w / 2 - 0.2, yy, z + 0.14]], radius: h * 0.36, g: 30, tint: bad(i) ? RED : checked(i) ? GREEN : DARK, alpha: a, ...sh({ from, to: o.to }) });
  });
  return tag(out, id);
}
export const tabletWidth = (rows, h = 0.19) => { const fw = Math.max(...rows.map((r) => r.f.length)); const bw = Math.max(...rows.map((r) => r.by.length)); return textWidth(`${'00'}  ${''.padEnd(fw)}  ${''.padEnd(bw)}`, h) + 1.0; };

/** The press: two iron posts, a cross beam and an iron head that comes down by `down` (0..1); a strip below. */
export function press(id, pos, down, o = {}) {
  const [x, y, z] = pos; const w = o.w ?? 2.2; const hh = o.hh ?? 1.6; const head = y + hh - 0.35 - 0.55 * ease(down);
  return tag([
    { kind: 'bar', material: 'iron', channel: 1, a: [x - w / 2, y, z], b: [x - w / 2, y + hh, z], thick: 0.07, g: 40, ...sh(o) },
    { kind: 'bar', material: 'iron', channel: 1, a: [x + w / 2, y, z], b: [x + w / 2, y + hh, z], thick: 0.07, g: 40, ...sh(o) },
    { kind: 'bar', material: 'iron', channel: 1, a: [x - w / 2 - 0.1, y + hh, z], b: [x + w / 2 + 0.1, y + hh, z], thick: 0.09, g: 40, ...sh(o) },
    { kind: 'bar', material: 'iron', channel: 1, a: [x, y + hh, z], b: [x, head, z], thick: 0.05, g: 20, ...sh(o) },
    { kind: 'slab', material: 'iron', channel: 1, pos: [x, head - 0.1, z], size: [w * 0.7, 0.2, 0.5], g: 60, k: 0.5, ...sh(o) },
  ], id);
}

/** A strip of wax with one formula in gold on it (a line the press takes or stamps). */
export function strip(id, pos, text, o = {}) {
  const h = o.h ?? 0.2; const w = textWidth(text, h) + 0.4;
  return tag([
    { kind: 'slab', material: 'wax', channel: 1, tint: o.tint ?? '#5e4a31', pos, size: [w, h * 2.2, 0.08], g: 50, k: 0.4, ...sh(o) },
    { ...txt(text, [pos[0], pos[1], pos[2] + 0.17], { h, ink: o.ink ?? 'gold', ...sh(o) }), ...(o.grains !== undefined ? { grains: o.grains } : {}) },
  ], id);
}

/** A still pool (water) with a stone rim. */
export const pool = (id, pos, r, o = {}) => tag([
  { kind: 'water', material: 'water', channel: 2, pos, radius: r, ripples: 3, g: 360, tint: o.tint, ...sh(o) },
  { kind: 'disc', material: 'stone', channel: 1, pos: [pos[0], pos[1] - 0.08, pos[2]], radius: r + 0.15, thick: 0.14, rot: [Math.PI / 2, 0, 0], g: 120, k: 0.4, tint: '#5c5650', ...sh(o) },
], id);

/** A glass diving bell whose rim is at height y, hung from an iron chain to `top`, a brass rim and cap. */
export function bell(id, x, y, top, o = {}) {
  const r = o.r ?? 0.75; const z = o.z ?? 0;
  return tag([
    { kind: 'lens', material: 'glass', channel: 2, pos: [x, y + r * 0.62, z], radius: r, thick: r * 1.25, rot: [Math.PI / 2, 0, 0], g: 220, ...sh(o) },
    { kind: 'disc', material: 'brass', channel: 1, pos: [x, y, z], radius: r * 0.98, thick: 0.08, rot: [Math.PI / 2, 0, 0], g: 60, ...sh(o) },
    { kind: 'disc', material: 'brass', channel: 1, pos: [x, y + r * 1.52, z], radius: r * 0.28, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 30, ...sh(o) },
    { kind: 'bar', material: 'iron', channel: 1, a: [x, y + r * 1.55, z], b: [x, top, z], thick: 0.035, g: 40, ...sh(o) },
  ], id);
}

/** A glass funnel of stacked rings: mouth radius r at height y, narrowing to a neck 1.3 below. */
export function funnel(id, pos, r, o = {}) {
  const [x, y, z] = pos; const n = 6; const out = [];
  for (let i = 0; i < n; i += 1) {
    const u = i / (n - 1); const rr = r * (1 - u * 0.82); const yy = y - u * 1.3; const path = Array.from({ length: 25 }, (_, k) => [x + rr * Math.cos((k / 24) * 2 * Math.PI), yy, z + rr * Math.sin((k / 24) * 2 * Math.PI)]);
    out.push({ kind: 'band', material: 'glass', channel: 2, path, width: 0.26, closed: true, g: 60, ...sh(o) });
  }
  return tag(out, id);
}

/** A brass bowl with water in it; tint the water clear or muddy. */
export const bowl = (id, pos, o = {}) => tag([
  { kind: 'bowl', material: 'brass', channel: 1, pos, radius: o.r ?? 0.6, depth: 0.32, g: 90, ...sh(o) },
  { kind: 'water', material: 'water', channel: 2, pos: [pos[0], pos[1] - 0.04, pos[2]], radius: (o.r ?? 0.6) * 0.93, ripples: 2, g: 80, tint: o.tint ?? CLEAR, ...sh(o) },
], id);

/**
 * A switchboard: an iron plate in a brass frame, one brass switch per atom (up for T, down for F) with its letter in chalk,
 * and a glass lamp that is gold when `lit`. Returns pieces; `values` is [[name, bool], ...].
 */
export function board(id, pos, values, lit, o = {}) {
  const [x, y, z] = pos; const w = o.w ?? 0.5 + values.length * 0.55 + 0.5; const H = o.H ?? 1.0; const rot = o.rot;
  const out = [
    { kind: 'slab', material: 'iron', channel: 1, tint: '#3d434b', pos, size: [w, H, 0.1], g: 90, k: 0.4, ...(rot ? { rot } : {}), ...sh(o) },
    ...(rot ? [] : frame([x, y, z + 0.06], w + 0.05, H + 0.05, { thick: 0.03, ...sh(o) })),
  ];
  values.forEach(([name, v], i) => {
    const sx = x - w / 2 + 0.45 + i * 0.55;
    out.push({ kind: 'bar', material: 'brass', channel: 2, a: [sx, y - 0.05, z + 0.08], b: [sx, y + (v ? 0.25 : -0.35), z + 0.2], thick: 0.04, g: 20, ...sh(o) });
    out.push(txt(name, [sx, y + 0.32, z + 0.19], { h: 0.18, ink: 'chalk', ...sh(o) }));
    out.push(txt(v ? 'T' : 'F', [sx, y - 0.32, z + 0.19], { h: 0.16, ink: v ? 'gold' : 'chalk', ...sh(o) }));
  });
  out.push({ kind: 'spheres', material: 'glass', channel: 2, points: [[x + w / 2 - 0.3, y, z + 0.14]], radius: 0.13, g: 30, tint: lit ? '#ffd36b' : DARK, ...sh(o) });
  return tag(out, id);
}

/** A glass jar of stacked rings on a stone foot: foot at pos, radius r, height H. */
export function jar(id, pos, r, H, o = {}) {
  const [x, y, z] = pos; const n = Math.max(3, Math.round(H / 0.26)); const out = [
    { kind: 'disc', material: 'stone', channel: 1, pos: [x, y - 0.05, z], radius: r + 0.08, thick: 0.1, rot: [Math.PI / 2, 0, 0], g: 60, tint: '#6a645c', ...sh(o) },
  ];
  for (let i = 0; i < n; i += 1) {
    const yy = y + 0.13 + i * 0.26; const path = Array.from({ length: 25 }, (_, k) => [x + r * Math.cos((k / 24) * 2 * Math.PI), yy, z + r * Math.sin((k / 24) * 2 * Math.PI)]);
    out.push({ kind: 'band', material: 'glass', channel: 2, path, width: 0.26, closed: true, g: 40, ...sh(o) });
  }
  return tag(out, id);
}

/** Links of an iron chain along a polyline of centres: alternating ellipses, as one tubes body. */
export function chainLinks(centres, o = {}) {
  const a = o.a ?? 0.2; const b = o.b ?? 0.11;
  const paths = centres.map((c, i) => {
    const nx = centres[Math.min(centres.length - 1, i + 1)]; const pv = centres[Math.max(0, i - 1)];
    const d = [nx[0] - pv[0], nx[1] - pv[1]]; const L = Math.hypot(...d) || 1; const u = [d[0] / L, d[1] / L];
    return Array.from({ length: 13 }, (_, k) => {
      const t = (k / 12) * 2 * Math.PI; const along = a * Math.cos(t); const side = b * Math.sin(t);
      return i % 2 ? [c[0] + u[0] * along, c[1] + u[1] * along, c[2] + side] : [c[0] + u[0] * along - u[1] * side, c[1] + u[1] * along + u[0] * side, c[2]];
    });
  });
  return { kind: 'tubes', material: 'iron', paths, thick: o.thick ?? 0.03, channel: o.channel ?? 2, g: o.g ?? 260, ...sh(o) };
}

/** A key: a gold bow (disc), shaft (bar) and bit (two bars), lying along +x from pos; `turn` rotates the bit. */
export function key(id, pos, o = {}) {
  const [x, y, z] = pos; const L = o.L ?? 0.9; const m = o.material ?? 'gold';
  return tag([
    { kind: 'disc', material: m, channel: 1, pos: [x, y, z], radius: 0.16, thick: 0.05, g: 40, tint: o.tint, ...sh(o) },
    { kind: 'bar', material: m, channel: 1, a: [x + 0.15, y, z], b: [x + L, y, z], thick: 0.03, g: 30, tint: o.tint, ...sh(o) },
    { kind: 'bar', material: m, channel: 1, a: [x + L - 0.05, y, z], b: [x + L - 0.05, y - 0.16, z], thick: 0.03, g: 12, tint: o.tint, ...sh(o) },
    { kind: 'bar', material: m, channel: 1, a: [x + L - 0.2, y, z], b: [x + L - 0.2, y - 0.11, z], thick: 0.03, g: 12, tint: o.tint, ...sh(o) },
  ], id);
}

/** A wooden door in a stone frame, opened by `open` (0..1, about its left edge), a stone plaque with gold words above it. */
export function door(id, pos, words, open, o = {}) {
  const [x, y, z] = pos; const w = o.w ?? 1.3; const H = o.H ?? 2.2; const ang = -1.25 * ease(open);
  const hx = x - w / 2; const c = [hx + (w / 2) * Math.cos(ang), y + H / 2, z - (w / 2) * Math.sin(ang)];
  const ph = o.ph ?? 0.17; const pw = Math.max(w + 0.4, ...words.map((s) => textWidth(s, ph) + 0.4));
  return tag([
    { kind: 'slab', material: 'wood', channel: 1, pos: c, size: [w, H, 0.1], rot: [0, ang, 0], g: 140, k: 0.45, tint: o.tint, ...sh(o) },
    { kind: 'slab', material: 'stone', channel: 1, tint: '#3a3734', pos: [x, y + H + 0.08 + words.length * ph * 0.8, z], size: [pw, words.length * ph * 1.6 + 0.24, 0.1], g: 80, k: 0.4, ...sh(o) },
    ...words.map((s, i) => txt(s, [x, y + H + 0.08 + words.length * ph * 0.8 + ((words.length - 1) / 2 - i) * ph * 1.6, z + 0.18], { h: ph, ink: o.ink ?? 'gold', ...sh(o) })),
  ], id);
}

/** A wooden tally stick (a bar) from x0 of length L at height y, with its count in chalk above its end. */
export function tally(id, x0, y, L, count, o = {}) {
  const z = o.z ?? 0; const notch = [];
  const marks = Math.min(40, Math.round(L / 0.12));
  for (let i = 1; i < marks; i += 1) notch.push([[x0 + (i * L) / marks, y - 0.06, z + 0.06], [x0 + (i * L) / marks, y + 0.06, z + 0.06]]);
  return tag([
    { kind: 'bar', material: 'wood', channel: 1, a: [x0, y, z], b: [x0 + L, y, z], thick: 0.07, g: 60, ...sh(o) },
    ...(notch.length ? [{ kind: 'tubes', material: 'chalk', channel: 2, paths: notch, thick: 0.01, g: 40, straight: true, ...sh(o) }] : []),
    txt(String(count), [x0 + L + 0.35, y, z + 0.1], { h: 0.24, ink: 'chalk', ...sh(o) }),
  ], id);
}
