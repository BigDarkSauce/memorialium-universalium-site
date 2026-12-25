// Things that stand for a number or a message (critic round 2, item 10): axis-frame, packet, queue-lane.

import { part, box, cylinder, sphere, lathe, extrude, tube, decal, roundRect, scaleAbout, shift, clamp01 } from './_h.js';

const with_ = (q, o) => ({ ...q, ...o });
const word = (text, max) => String(text ?? '').replace(/[^A-Za-z0-9 .+-]/g, '').trim().toUpperCase().slice(0, max);

// ---------------------------------------------------------------- axis-frame

/**
 * A standing chart: a framed card with a ticked, numbered axis and up to three bars, each with a
 * caption. The bars are driven by `height`, `length` and `count`, in that order, each on 0..1.
 * p.label "IN|WORK|OUT" names the bars (and sets how many there are); otherwise p.count does (1..3).
 * p.spans { channel: [lo, hi] } (set by the world from the quantities shown on it) numbers the axis: the bars share
 * one scale, so the top of the axis reads the largest `hi`; with no span it reads 0 to 100.
 */
export function axisNumbers(spans) {
  const tops = Object.values(spans ?? {}).filter((sp) => Array.isArray(sp) && Number.isFinite(sp[1])).map((sp) => sp[1]);
  const top = tops.length > 0 ? Math.max(...tops) : 100;
  const show = (x) => { const a = Math.abs(x); const t = a >= 10000 ? `${+(x / 1000).toFixed(1)}K` : a >= 100 ? String(Math.round(x)) : a >= 10 ? String(+x.toFixed(1)) : String(+x.toFixed(2)); return t.replace(/^0\./, '.'); };
  return ['0', show(top / 2), show(top)];
}
export const axisFrame = {
  family: 'argument',
  variants: ['xy', 'bar', 'number-line'],
  build(p) {
    const [W, H, Z, Y] = [1.16, 0.92, 0.05, 0.05];
    const id = (stem, i) => (i === 0 ? stem : `${stem}${i + 1}`); // bar, bar2, bar3
    const names = String(p.label ?? '').split(/[|,;/]/).map((s) => word(s, 6)).filter(Boolean);
    const n = names.length > 1 ? Math.min(3, names.length) : Math.max(1, Math.min(3, Math.round(p.count ?? 3)));
    const foot = extrude(roundRect(W + 0.18, 0.34, 0.03), Z, 0.012);
    const card = box(W, 0.03, H + 0.08, { over: 0 }).at(0, Y + 0.035, Z);
    const rails = [box(W + 0.07, 0.05, 0.035).at(0, Y + 0.035, Z + H + 0.08), ...[-1, 1].map((s) => box(0.035, 0.05, H + 0.08).at(s * (W / 2 + 0.0175), Y + 0.035, Z))];
    const RISE = 0.6; // the height of a full bar
    const [X0, X1, B, T] = [-W / 2 + 0.24, W / 2 - 0.06, Z + 0.22, Z + 0.22 + RISE];
    const numbers = axisNumbers(p.spans);
    const axes = decal((pen) => {
      pen.line([[X0, T + 0.05], [X0, B], [X1, B]]);
      pen.line([[X0 - 0.02, T + 0.02], [X0, T + 0.06], [X0 + 0.02, T + 0.02]]);
      for (let i = 0; i <= 4; i += 1) { const y = B + (RISE * i) / 4; pen.line([[X0 - (i % 2 ? 0.025 : 0.045), y], [X0, y]]); if (i > 0) pen.line([[X0 + 0.02, y], [X1, y]].map(([x, yy]) => [x, yy])); }
      numbers.forEach((text, i) => pen.text(text, X0 - 0.055, B + (RISE * i) / 2, Math.min(0.045, 0.2 / Math.max(2, text.length)), 'right'));
    }).upright().at(0, Y + 0.018, 0);
    const slot = (X1 - X0) / n;
    const tones = ['a', 'c', 'd'];
    const bw = Math.min(0.2, slot * 0.6);
    const bars = Array.from({ length: n }, (_, i) => {
      const x = X0 + slot * (i + 0.5);
      const text = names.length > 1 ? names[i] : '';
      // the name stands on the card under its bar, well above the foot (round 2: it was half hidden behind the base)
      const cap = decal((pen) => { if (text) pen.text(text, x, B - 0.085, Math.min(0.062, (slot * 0.8) / Math.max(1, text.length))); pen.line([[x - bw / 2, B - 0.014], [x + bw / 2, B - 0.014]]); }).upright().at(0, Y + 0.018, 0);
      return { x, parts: [part(id('bar', i), 'cloth', i === 0 ? (p.tone ?? tones[0]) : tones[i], box(bw, 0.07, RISE, { over: 0.006 }).at(x, Y - 0.025, B)), part(id('top', i), 'ink', null, box(bw + 0.03, 0.085, 0.016, { over: 0 }).at(x, Y - 0.025, B + RISE)), part(id('name', i), 'ink', null, cap)] };
    });
    const drive = (i) => (m, v) => {
      if (i >= n) return;
      const k = Math.max(0.012, clamp01(v));
      m.pose(id('bar', i), scaleAbout([bars[i].x, 0, B], 1, 1, k));
      m.pose(id('top', i), shift(0, 0, -RISE * (1 - k)));
    };
    const ranges = { height: [0, 1, 0.72] };
    if (n > 1) ranges.length = [0, 1, 0.46];
    if (n > 2) ranges.count = [0, 1, 0.24];
    return {
      parts: [part('foot', 'wood', null, foot), part('card', 'paper', null, card), part('frame', 'wood', null, ...rails), part('axes', 'ink', null, axes), ...bars.flatMap((b) => b.parts)],
      anchors: { top: [0, Y, Z + H + 0.12], bar: [bars[0].x, Y - 0.07, B + 0.3], ...(n > 1 ? { bar2: [bars[1].x, Y - 0.07, B + 0.3] } : {}), ...(n > 2 ? { bar3: [bars[2].x, Y - 0.07, B + 0.3] } : {}), face: [0, Y, Z + 0.5] },
      sockets: {},
      channels: { height: drive(0), length: drive(1), count: drive(2) },
      ranges,
      footprint: { w: W + 0.18, d: 0.34 }, eye: [0, -0.3, Z + 0.45],
    };
  },
};

// ---------------------------------------------------------------- packet

/** A message on its way: an envelope with a coloured header strip, a stamp and a seal; `count` sends up to three. */
export const envelope = {
  family: 'computing',
  build(p) {
    const [W, H, T] = [0.56, 0.36, 0.035];
    const one = (i) => {
      const lay = (s) => s.rot(-0.3, 0, 0).at(-0.5 * i, 0.16 * i, 0.012);
      const body = lay(extrude(roundRect(W, H, 0.02, 2), T, 0.006).upright().at(0, 0, H / 2));
      const strip = lay(box(0.07, T + 0.012, H - 0.02, { over: 0 }).at(-W / 2 + 0.05, -T / 2, 0.01));
      const flap = lay(decal((pen) => {
        pen.line([[-W / 2 + 0.09, H - 0.015], [0.045, H * 0.42], [W / 2 - 0.012, H - 0.015]]);
        pen.line([[-W / 2 + 0.09, 0.015], [-0.06, H * 0.36]]).line([[W / 2 - 0.012, 0.015], [0.13, H * 0.36]]);
        for (const [y, w] of [[0.12, 0.2], [0.085, 0.14]]) pen.line([[-0.08, y], [-0.08 + w, y]]);
      }).upright().at(0, -T - 0.002, 0));
      const seal = lay(cylinder(0.04, 0.012, { seg: 12 }).upright().at(0.045, -T, H * 0.42));
      const stamp = lay(box(0.075, 0.008, 0.09, { over: 0.004 }).at(W / 2 - 0.07, -T - 0.004, H - 0.125));
      const streaks = [0.08, 0.17, 0.26].map((z, k) => [[-0.5 * i - W / 2 - 0.06, 0.16 * i + 0.1 - z * 0.3, z], [-0.5 * i - W / 2 - 0.2 - 0.05 * (k % 2), 0.16 * i + 0.1 - z * 0.3, z]]);
      const paper = part(`m${i}-body`, 'paper', null, body);
      paper.strokes.push(...streaks);
      return [paper, part(`m${i}-header`, 'cloth', p.tone ?? 'b', strip), part(`m${i}-lines`, 'ink', null, flap), part(`m${i}-seal`, 'cloth', 'a', seal), part(`m${i}-stamp`, 'cloth', 'd', stamp)];
    };
    return {
      parts: [0, 1, 2].flatMap(one),
      anchors: { top: [0, 0.05, H + 0.02], front: [0, -0.1, H / 2], head: [W / 2, 0, H / 2] },
      sockets: { out: { at: [W / 2 + 0.05, 0, H / 2], dir: [1, 0, 0] } },
      channels: { count: (m, v) => [0, 1, 2].forEach((i) => m.show(m.ids(`m${i}-`), i < Math.max(1, Math.round(v)))) },
      ranges: { count: [1, 3, 1] },
      footprint: { w: W + 0.24, d: 0.3 }, eye: [0, -0.1, H / 2],
    };
  },
};

// ---------------------------------------------------------------- queue-lane

