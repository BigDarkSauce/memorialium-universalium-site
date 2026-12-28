/**
 * Film c04 (book cmrb): the pieces its scenes draw again and again, for the shared dive kit (js/cinema/dive-kit.js): a
 * stone cistern with a water surface at a computed level and a brass water line, an iron wheel, a slate of derivation
 * lines (each line arriving with its own shot, gold letters on dark stone, set 0.12 in front of the face), a strike bar
 * that crosses a printed slip, a string of beads tracing a computed curve, and a model-time clock over a run. Pure.
 */
import { textWidth } from '../../../dive-kit.js';
import { sampleAt } from '../../../../core/cmrb/gate.js';
import { jar } from '../../../../core/cinema/props.js';
import { path } from '../../../camera.js';

export const FLOOR_Y = -1.92;
export const floor = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#2e2b28', pos: [0, FLOOR_Y, 0], size: [12, 0.06, 4], g: 180, k: 0.35, ...o });

/** A stone cistern standing on the floor at x (front glass, water at level 0..1 of its depth, a brass water line). */
export function cistern(id, c, level, { w = 1.3, h = 1.4, d = 1.0, from, to, alpha, front = true } = {}) {
  const [x, yb, z] = c; const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) };
  const yl = yb + 0.12 + Math.min(1, Math.max(0, level)) * (h - 0.24);
  return [
    { id: `${id}-back`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x, yb + h / 2, z - d / 2], size: [w, h, 0.1], g: 90, k: 0.5, ...sh },
    { id: `${id}-l`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x - w / 2, yb + h / 2, z], size: [0.1, h, d], g: 60, k: 0.5, ...sh },
    { id: `${id}-r`, kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [x + w / 2, yb + h / 2, z], size: [0.1, h, d], g: 60, k: 0.5, ...sh },
    { id: `${id}-base`, kind: 'slab', material: 'stone', channel: 1, tint: '#5f5852', pos: [x, yb + 0.05, z], size: [w, 0.1, d], g: 50, k: 0.5, ...sh },
    ...(front ? [{ id: `${id}-glass`, kind: 'slab', material: 'glass', channel: 3, pos: [x, yb + h / 2, z + d / 2], size: [w, h, 0.04], g: 60, k: 0.4, ...sh }] : []),
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [x, yl, z], radius: Math.min(w, d) / 2 - 0.06, ripples: 2, g: 160, k: 0.9, ...sh },
    { id: `${id}-line`, kind: 'bar', material: 'brass', channel: 1, a: [x - w / 2, yl, z + d / 2 + 0.04], b: [x + w / 2, yl, z + d / 2 + 0.04], thick: 0.025, g: 30, ...sh },
  ];
}

/**
 * A cistern as a real glass jar (js/core/cinema/props.js jar) standing on the floor at foot: the liquid fills level 0..1 of
 * it (the same computed level the stone cistern took), with a water surface on top. Returns { pieces, at } (at: surface, rim).
 */
export function cask(id, foot, level, { radius = 0.6, height = 1.4, from, to, alpha } = {}) {
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) };
  const j = jar(`${id}-jar`, { foot, height, radius, level, liquid: 'water', ...sh });
  return { at: j.at, pieces: [...j.pieces, { id: `${id}-jar-water`, kind: 'water', material: 'water', channel: 2, pos: j.at.surface, radius: radius * 0.86, ripples: 2, g: 140, k: 0.9, ...sh }] };
}

/** An iron water wheel. */
export const wheel = (id, pos, angle, { radius = 0.5, from, to, alpha } = {}) => ({ id, kind: 'gear', material: 'iron', channel: 2, pos, radius, teeth: 12, angle, thick: 0.22, g: 200, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) });

/**
 * A slate of lines: one stone slab and its lines, line i living from shots[i] (to its `until`, exclusive). Gold letters
 * sit 0.12 in front of the face (03-BUILDER: nearer, the bevel covers them).
 */
export function slate(id, pos, lines, { h = 0.22, gap = 1.55, font = 'mono', ink = 'gold', w = null, from = 0, to, depth = 0.12 } = {}) {
  const width = w ?? Math.max(1.4, ...lines.map((l) => textWidth(l.text, l.h ?? h, font))) + 0.6;
  const height = lines.length * h * gap + 0.4; const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const sh = (a, b) => ({ ...(a !== undefined ? { from: a } : {}), ...(b !== undefined ? { to: b } : {}) });
  return [
    { id: `${id}-slab`, kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos, size: [width, height, depth], g: 160, k: 0.45, ...sh(from, to) },
    ...lines.map((l, i) => ({ id: `${id}-l${i}`, kind: 'text', text: l.text, pos: [pos[0] + (l.dx ?? 0), top - i * h * gap, pos[2] + depth / 2 + 0.12], height: l.h ?? h, font, material: l.ink ?? ink, channel: 3, ...sh(l.from ?? from, l.to ?? to) })),
  ];
}

/** A rust bar struck through a line of text centred at pos. */
export const strike = (id, pos, text, h, o = {}) => { const half = textWidth(text, h) / 2 + 0.1; return { id, kind: 'bar', material: 'rust', channel: 2, a: [pos[0] - half, pos[1] + 0.05, pos[2] + 0.04], b: [pos[0] + half, pos[1] - 0.05, pos[2] + 0.04], thick: 0.012, g: 40, strikes: 'a thin rust line strikes the printed claim out; its words stay readable under it', ...o }; };

/** A run's series integrated over time (for a wheel's angle: it turns by its gated output). */
export function integral(run, key) {
  const s = run[key]; const out = new Float64Array(s.length);
  for (let i = 1; i < s.length; i += 1) out[i] = out[i - 1] + 0.5 * (s[i] + s[i - 1]) * run.dt;
  return Object.freeze({ dt: run.dt, cum: out });
}
export const at = (run, key, t) => sampleAt(run, key, t);

/** Beads tracing y(x) over [x0, x1], drawn only up to xNow (the rest wait at the tip). */
export function trace(id, fn, { x0, x1, xNow = x1, n = 48, map, material = 'gold', radius = 0.04, channel = 3, from, to, alpha }) {
  const stop = Math.min(Math.max(xNow, x0), x1);
  const points = Array.from({ length: n }, (_, i) => { const x = Math.min(stop, x0 + ((x1 - x0) * i) / (n - 1)); return map(x, fn(x)); });
  return { id, kind: 'spheres', material, channel, radius, points, g: 120, ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) };
}

/** A curve as an iron, brass or chalk tube through samples of y(x). */
export function curve(id, fn, { x0, x1, n = 40, map, material = 'chalk', thick = 0.03, channel = 2, from, to, alpha, tint }) {
  const path = Array.from({ length: n }, (_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return map(x, fn(x)); });
  return { id, kind: 'tubes', material, channel, paths: [path], thick, g: 160, ...(tint ? { tint } : {}), ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) };
}

/**
 * Camera keys (each { at, pos, look, span }) with what a phone shows (docs/MAKING-OBJECTS.md "On a phone"): frames are
 * [t, look, span], each held from its t until the next begins. New keys sit on the desktop flight at those moments (one 0.8 s
 * before a change, so a framing holds until its caption moves on, and one at the change); every key carries the phone frame
 * active at its time. Desktop ignores `phone`.
 */
export function phonedAt(keys, frames) {
  const fly = path(keys.map((k) => ({ t: k.at, pos: k.pos, look: k.look })));
  const spanAt = (t) => { const i = keys.findIndex((k) => k.at > t); if (i <= 0) return (i === 0 ? keys[0] : keys.at(-1)).span; const a = keys[i - 1]; const b = keys[i]; return a.span + ((b.span - a.span) * (t - a.at)) / (b.at - a.at); };
  const times = new Set(keys.map((k) => k.at));
  frames.forEach(([t], i) => { if (i === 0) return; times.add(t); if (t - 0.8 > frames[i - 1][0]) times.add(Math.round((t - 0.8) * 100) / 100); });
  const active = (t) => frames.filter(([s]) => s <= t + 1e-9).at(-1) ?? frames[0];
  const r3 = (v) => v.map((x) => Math.round(x * 1000) / 1000);
  return [...times].sort((a, b) => a - b).map((t) => {
    const own = keys.find((k) => k.at === t); const c = fly(t);
    const [, look, span] = active(t);
    return { ...(own ?? { at: t, pos: r3(c.pos), look: r3(c.look), span: Math.round(spanAt(t) * 100) / 100 }), phone: { look, span } };
  });
}
