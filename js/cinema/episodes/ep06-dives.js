/**
 * Small helpers for episode 6's planned deep dives (ep06-d3 and on), on top of the shared dive kit (js/cinema/dive-kit.js):
 * a camera key, a scene set with stable piece ids, a proof runner over cases, and a few pieces the dives share (a board
 * of text lines, a row of notes as brass bars, a helix path). No kit of its own: grains and bodies come from dive-kit.
 */
export { makeDive, fade, part, P, indexOf, textWidth } from '../dive-kit.js';
export { span } from '../../core/cinema/timeline.js';

/** Run a test over cases; the first case that does not return true is the fault. */
export function every(cases, test) {
  for (const c of cases) { let r; try { r = test(c); } catch (e) { r = String(e.message ?? e); } if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c).slice(0, 120)}: ${r}` }; }
  return { ok: true, cases: cases.length };
}
export const at = (t, pos, look, span0 = 9.6) => ({ at: t, pos, look, span: span0 });
/** A scene set: every piece gets a stable id by its place in the list (the renderer keeps bodies by id). */
export const set = (name, layout, labels) => ({ layout: (l) => layout(l).map((p, i) => (p.id ? p : { ...p, id: `${name}${i}` })), ...(labels ? { labels } : {}) });
export const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });
/** Fade in at a over 0.8 s, out over 0.5 s after c. */
export const win = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const tw = (text, h, font) => [...text].length * h * (font === 'serif' ? 0.5 : 0.6);

/** A slab carrying lines of text on its face (light or gold letters on stone or iron). */
export function board(pos, lines, { h = 0.3, gap = 1.5, font = 'serif', mat = 'stone', ink = 'gold', pad = 0.6, depth = 0.14, g = 240, k = 0.5, from, to, w = null, align = 'center' } = {}) {
  const width = w ?? Math.max(1.2, ...lines.map((t) => tw(t, h, font))) + pad;
  const height = lines.length * h * gap + pad * 0.7;
  const top = pos[1] + ((lines.length - 1) / 2) * h * gap;
  const x = align === 'left' ? pos[0] - width / 2 + pad / 2 : pos[0];
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  return [
    { kind: 'slab', material: mat, channel: 1, pos, size: [width, height, depth], g, k, ...sh },
    ...lines.map((t, i) => ({ kind: 'text', text: t, pos: [x, top - i * h * gap, pos[2] + depth / 2 + 0.12], height: h, font, align, material: ink, channel: 3, ...sh })),
  ];
}
/** Notes as bars: onset to x, pitch to y. */
export function noteBars(notes, { x0, dx, y0, m0, dy, z = 0, mat = 'brass', thick = 0.045, g = 30, from, to, alpha } = {}) {
  const sh = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}), ...(alpha !== undefined ? { alpha } : {}) };
  return notes.map((n) => { const y = y0 + (n.midi - m0) * dy; return { kind: 'bar', material: mat, channel: 2, a: [x0 + n.at * dx + 0.02, y, z], b: [x0 + (n.at + n.beats) * dx - 0.02, y, z], thick, g, ...sh }; });
}
/** A helix about a vertical axis at c: radius r, from y0 rising `rise` per turn, `turns` turns. */
export const helix = (c, r, y0, rise, turns, per = 24, phase = 0) => Array.from({ length: Math.round(turns * per) + 1 }, (_, i) => { const a = phase + (i / per) * Math.PI * 2; return [c[0] + r * Math.cos(a), y0 + (i / per) * rise, c[2] + r * Math.sin(a)]; });
