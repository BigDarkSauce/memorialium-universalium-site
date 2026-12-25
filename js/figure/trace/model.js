/**
 * Trace: one count against time, drawn while the mechanism runs. Pure.
 * Only the last window of time is shown, so the line is something happening now, not a replay.
 */
import { niceCeiling, numberText, line, circle, text, polyline } from '../_core/model.js';

export const MODEL = Object.freeze({
  w: 320, h: 200,
  plot: Object.freeze({ x: 40, y: 34, w: 256, h: 124 }),
  windowS: 30,
});

/** For a 320 by 300 rail or a phone sheet, where two figures share the height. */
export const COMPACT = Object.freeze({
  w: 320, h: 140,
  plot: Object.freeze({ x: 40, y: 30, w: 256, h: 88 }),
  windowS: 30,
});

/**
 * @param {typeof MODEL} model
 * @param {{ trace?: { label?: string, points: { t: number, v: number }[], faultAt: number|null } }|null} data
 * @returns {object[]} primitives, in paint order
 */
export function frameAt(model, data) {
  const { plot, windowS } = model;
  const trace = data?.trace ?? { points: [], faultAt: null };
  const all = Array.isArray(trace.points) ? trace.points.filter((p) => Number.isFinite(p?.t) && Number.isFinite(p?.v)) : [];
  const end = all.length ? all[all.length - 1].t : 0;
  const start = Math.max(all.length ? all[0].t : 0, end - windowS);
  const shown = all.filter((p) => p.t >= start - 1e-9);
  const top = niceCeiling(Math.max(0, ...shown.map((p) => p.v)));
  const base = plot.y + plot.h;
  const xOf = (t) => plot.x + (Math.min(windowS, Math.max(0, t - start)) / windowS) * plot.w;
  const yOf = (v) => base - Math.max(0, Math.min(1, v / top)) * plot.h;
  const out = [
    text('title', plot.x, 18, [trace.label, data?.words?.time ?? 'over time'].filter(Boolean).join(', '), { fill: 'ink-3', size: 12, weight: 600 }),
    text('scale', plot.x - 6, plot.y + 4, numberText(top), { fill: 'ink-4', size: 10, anchor: 'end' }),
    text('zero', plot.x - 6, base + 4, '0', { fill: 'ink-4', size: 10, anchor: 'end' }),
    line('axis-y', plot.x, plot.y, plot.x, base, { stroke: 'ink', width: 1.25 }),
    line('axis-x', plot.x, base, plot.x + plot.w, base, { stroke: 'ink', width: 1.25 }),
  ];
  const inWindow = trace.faultAt !== null && Number.isFinite(trace.faultAt) && trace.faultAt >= start - 1e-9 && trace.faultAt <= end + 1e-9;
  if (inWindow) {
    const x = xOf(trace.faultAt);
    out.push(line('fault', x, plot.y, x, base, { stroke: 'ink-3', width: 1, dash: '4 3' }));
  }
  if (!shown.length) return out;
  const points = shown.map((p) => [xOf(p.t), yOf(p.v)]);
  const last = points[points.length - 1];
  out.push(
    polyline('line', points, { stroke: 'accent', width: 2 }),
    circle('now', last[0], last[1], 4, { fill: 'accent' }),
    text('now-value', Math.min(last[0] + 8, plot.x + plot.w - 2), last[1] - 8, numberText(shown[shown.length - 1].v), { fill: 'ink', size: 14, weight: 600, anchor: last[0] + 30 > plot.x + plot.w ? 'end' : 'start' }),
  );
  return out;
}
