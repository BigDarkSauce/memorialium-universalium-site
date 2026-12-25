/**
 * Bar ledger: one quantity on each side of a barrier. Pure.
 * The bars and the stage's crowds are drawn from the same run, so they cannot disagree. Where the two
 * sides differ in volume a bar's height is crowding (count over volume) and the count is written under it.
 * No sum is drawn unless the data gives one: two sides seldom add up to a conserved quantity.
 */
import { niceCeiling, numberText, rect, line, text } from '../_core/model.js';

export const MODEL = Object.freeze({
  w: 320, h: 200,
  plot: Object.freeze({ x: 40, y: 44, w: 240, h: 104 }),
  barWidth: 64,
});

/** For a 320 by 300 rail or a phone sheet, where two figures share the height. */
export const COMPACT = Object.freeze({
  w: 320, h: 140,
  plot: Object.freeze({ x: 40, y: 36, w: 240, h: 62 }),
  barWidth: 56,
});

const TITLE_Y = 18;
const VALUE_SIZE = 16;

/** The crowded side takes the accent; the other its wash. Identity is also carried by position and label. */
const TONE = Object.freeze({ high: 'accent', low: 'accent-wash-2' });

/**
 * @param {typeof MODEL} model
 * @param {{ bars: { id: string, label: string, value: number, count?: number, ids: string[], tone: string }[],
 *   total?: { value: number, label: string }|null, tokenName?: string, density?: boolean, words?: object }|null} data
 * @returns {object[]} primitives, in paint order
 */
export function frameAt(model, data) {
  const bars = Array.isArray(data?.bars) ? data.bars : [];
  if (!bars.length) return [];
  const { plot, barWidth } = model;
  const top = niceCeiling(Math.max(...bars.map((b) => b.value)));
  const base = plot.y + plot.h;
  const slot = plot.w / bars.length;
  const out = [
    text('title', plot.x, TITLE_Y, [data.tokenName, data.words?.each ?? 'on each side'].filter(Boolean).join(': '), { fill: 'ink-3', size: 12, weight: 600 }),
    text('scale', plot.x - 6, plot.y + 4, numberText(top), { fill: 'ink-4', size: 10, anchor: 'end' }),
    line('scale-line', plot.x, plot.y, plot.x + plot.w, plot.y, { stroke: 'rule-soft', width: 1, dash: '2 4' }),
  ];
  // The right-hand corner says what a bar's height is when it is not a plain count; a sum only when one is given.
  const corner = data.total && typeof data.total.value === 'number' && typeof data.total.label === 'string' ? `${data.total.label}: ${numberText(data.total.value)}` : data.density ? (data.words?.note ?? '') : '';
  if (corner) out.push(text('note', plot.x + plot.w, 18, corner, { fill: 'ink-3', size: 11, anchor: 'end' }));
  bars.forEach((bar, i) => {
    const h = Math.max(0, Math.min(1, bar.value / top)) * plot.h;
    const x = plot.x + slot * i + (slot - barWidth) / 2;
    out.push(
      rect(`bar:${bar.id}`, x, base - h, barWidth, h, { fill: TONE[bar.tone] ?? 'ink-3', ids: bar.ids ?? [] }),
      // The number stands over its bar, but never up in the title's line: a bar that reaches the top of the
      // scale keeps its number just under that line (it then overlaps the bar's own top, which is its own).
      text(`value:${bar.id}`, x + barWidth / 2, Math.max(base - h - 6, TITLE_Y + 5 + VALUE_SIZE * 0.8), numberText(bar.value), { fill: 'ink', size: VALUE_SIZE, weight: 600, anchor: 'middle' }),
      text(`label:${bar.id}`, x + barWidth / 2, base + 16, bar.label, { fill: 'ink-2', size: 12, anchor: 'middle' }),
    );
    if (data.density && typeof bar.count === 'number') {
      out.push(text(`count:${bar.id}`, x + barWidth / 2, base + 31, `${data.words?.count ?? 'count'} ${numberText(bar.count)}`, { fill: 'ink-3', size: 11, anchor: 'middle' }));
    }
  });
  out.push(line('base', plot.x, base, plot.x + plot.w, base, { stroke: 'ink', width: 1.25 }));
  return out;
}
