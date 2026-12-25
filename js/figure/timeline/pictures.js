/**
 * Figure type timeline, the pictures and the focus (docs/research/43, R4b). Pure.
 *
 *   eventPicture(e)          -> a picture from the numbers the event's label quotes, or null (reported as a gap)
 *   withPictures(data, size) -> data whose events carry `pic` and `picW` (wide sheet only: text 13 and up)
 *   focalOf(data)            -> the id of the one focal event: the latest that starts in the question's last year
 *   ringD(cx, cy, r)         -> a circle path (the engine reads no arcs)
 *   capsuleD(xa, xb, y, r)   -> a ring round a range: as deep as a point's ring, however long the range
 *
 * Quoted numbers first: a range with a percent sign ("+300–400%") as a span from zero, two counts joined by "to"
 * ("20 to 288") as two bars to scale. Then what the model states about the event (`e.bind`, from the pattern): the
 * document about it at the year it was made, or a person's stated life with the event's year on it. Every other event
 * has no honest picture and says so; nothing is decorated.
 */
import { span, twoCounts } from '../_core/instruments/quoted.js';
import { lifeBar, sourceAge } from '../_core/instruments/chrono.js';

/** A picture's height on the wide sheet: about 23 px at 1440, where the sheet is drawn a little over 1:1. */
export const PIC_H = 22;
const r2 = (n) => Math.round(n * 100) / 100 + 0;
// The year an event's label leads with ("1914–17 ", "1870s ") is the axis's, not a quoted quantity.
const YEAR = /^\s*\d{4}(?:s|–\d{2,4})?\s+/u;

export function eventPicture(e) {
  const words = String(e?.label ?? '').replace(YEAR, '');
  const range = words.match(/(\d+)\s*[–-]\s*(\d+)\s*%/u);
  if (range) { const [a, b] = [Number(range[1]), Number(range[2])]; return span({ lo: 0, hi: b, from: a, to: b, quote: e.label }); }
  const two = words.match(/(\d+)\s+(?:to|до)\s+(\d+)/u);
  if (two) return twoCounts({ a: Number(two[1]), b: Number(two[2]), quote: e.label });
  // What the model states about the event (B1 figure-pictures.js `bindOf`): the document about it, then a person's life.
  const b = e?.bind;
  if (b?.source && b.span) return sourceAge({ id: b.source.id, at: e.from, made: b.source.made, lo: b.span.from, hi: b.span.to });
  if (b?.life) return lifeBar({ id: b.life.id, name: b.life.name, born: b.life.born, died: b.life.died, at: e.from });
  return null;
}

export function withPictures(data, size) {
  if (size < 13 || data.picturesDone) return data;
  const events = (data.events ?? []).map((e) => {
    const pic = e.label ? eventPicture(e) : null;
    return pic ? { ...e, pic, picW: r2((pic.w * PIC_H) / pic.h + 8) } : e;
  });
  return { ...data, events, picturesDone: true };
}

export function focalOf(data) {
  const cols = data.columns ?? [];
  if (!cols.length) return null;
  const year = Math.max(...cols.map((c) => c.at));
  const here = (data.events ?? []).filter((e) => e.label && Math.floor(e.from) === year);
  return here.sort((a, b) => b.from - a.from || (a.id < b.id ? -1 : 1))[0]?.id ?? null;
}

/**
 * A ring round a range: a capsule from xa to xb whose ends are half circles of radius r, so it stands no deeper than
 * a point's ring however long the range (a circle round a long range would reach down through the years).
 */
export function capsuleD(xa, xb, y, r) {
  if (xb - xa < 0.5) return ringD((xa + xb) / 2, y, r);
  const k = r * 0.5523;
  return `M${r2(xa)} ${r2(y - r)}L${r2(xb)} ${r2(y - r)}C${r2(xb + k)} ${r2(y - r)} ${r2(xb + r)} ${r2(y - k)} ${r2(xb + r)} ${r2(y)}C${r2(xb + r)} ${r2(y + k)} ${r2(xb + k)} ${r2(y + r)} ${r2(xb)} ${r2(y + r)}L${r2(xa)} ${r2(y + r)}C${r2(xa - k)} ${r2(y + r)} ${r2(xa - r)} ${r2(y + k)} ${r2(xa - r)} ${r2(y)}C${r2(xa - r)} ${r2(y - k)} ${r2(xa - k)} ${r2(y - r)} ${r2(xa)} ${r2(y - r)}Z`;
}

export function ringD(x, y, r) {
  const k = r * 0.5523;
  return `M${r2(x + r)} ${r2(y)}C${r2(x + r)} ${r2(y + k)} ${r2(x + k)} ${r2(y + r)} ${r2(x)} ${r2(y + r)}C${r2(x - k)} ${r2(y + r)} ${r2(x - r)} ${r2(y + k)} ${r2(x - r)} ${r2(y)}C${r2(x - r)} ${r2(y - k)} ${r2(x - k)} ${r2(y - r)} ${r2(x)} ${r2(y - r)}C${r2(x + k)} ${r2(y - r)} ${r2(x + r)} ${r2(y - k)} ${r2(x + r)} ${r2(y)}Z`;
}
