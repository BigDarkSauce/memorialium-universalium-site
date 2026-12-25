/**
 * Pattern A7: the spans of a picture under the pile (the measured spread, the ranges of one sample and of the
 * pile, the intervals of the coverage node) and the small helpers every part of the picture shares. Pure.
 * Split from figure-scene.js, which composes the picture from its parts.
 */
import { derive } from '../../core/fig/index.js';

export const INKS = Object.freeze({ population: 'd', sample: 'a', means: 'b', bias: 'c' });
export const round = (n) => Math.round(n * 100) / 100 + 0;
// One decimal, rounded as the lesson check rounds a card's number (half up): 29.45 is 29.5 on the card and here.
export const oneDecimal = (v) => (Math.round(v * 10) / 10).toFixed(1);
export const MARKS = ['.', ','];
export const spanPath = (a, b, y, cap = 6) => `M${a} ${y - cap}L${a} ${y + cap}M${a} ${y}L${b} ${y}M${b} ${y - cap}L${b} ${y + cap}`;
export const tracker = (name) => ({ tracker: name });
export const add = (...args) => ({ op: 'add', args });
export const mul = (...args) => ({ op: 'mul', args });
export const sub = (a, b) => ({ op: 'sub', args: [a, b] });

/**
 * The model's intervals, one row each from the lowest, so the rows read as one slanting band, with the ones
 * that miss the population mean heavier and in the sample's ink. The words count both kinds.
 */
export function coverage(c) {
  const { state, L } = c;
  const rows = [...state.coverage].sort((a, b) => a.lo - b.lo || (a.id < b.id ? -1 : 1));
  const room = { y: L.pile.y + L.head, h: L.pile.h - L.head };
  const rise = room.h / rows.length;
  // Two marks, not one per interval: with the population's dots and the pile's own on their way out, a mark
  // per row would pass the most a figure may hold (core/fig MAX_MARKS) during the change to this picture.
  const rowsOf = (holds) => rows.map((r, i) => (r.holds === holds ? `M${c.toX(r.lo)} ${round(room.y + room.h - (i + 0.5) * rise)}L${c.toX(r.hi)} ${round(room.y + room.h - (i + 0.5) * rise)}` : '')).join('');
  const held = rows.filter((r) => r.holds).length;
  if (held > 0) c.marks.push({ id: 'cov.held', kind: 'path', d: rowsOf(true), ink: INKS.means, width: round(Math.min(1.2, rise * 0.7)), stands: rows.filter((r) => r.holds).map((r) => r.id) });
  if (held < rows.length) c.marks.push({ id: 'cov.missed', kind: 'path', d: rowsOf(false), ink: INKS.sample, width: round(Math.max(1.8, rise)), stands: rows.filter((r) => !r.holds).map((r) => r.id) });
  Object.assign(c.entries, { 'cov.held': { late: true }, 'cov.missed': { late: true } });
  const words = L.compact ? c.word('label.coverage_short', c.word('layer.coverage')) : c.word('label.coverage', c.word('layer.coverage'));
  c.label('cov.lab', L.pile.x, L.pileLabelY, `${words} ${held} · ${c.word('label.missed')} ${rows.length - held}`, { ink: 'b-ink' });
}

/** The spread of the pile, measured: a bracket either side of its centre, which follows a drag of n. */
export function spread(c) {
  const { state, L, V } = c;
  const { stats } = state;
  const ink = c.biased ? INKS.bias : INKS.means;
  c.marks.push({ id: 'se', kind: 'path', d: spanPath(c.toX(stats.meanOfMeans - stats.seMeasured), c.toX(stats.meanOfMeans + stats.seMeasured), L.measuredY, L.compact ? 4 : 6), ink, width: 2.2 });
  c.derives.push(derive('se', 'span', { from: c.X(sub(V.cM, V.seM)), to: c.X(add(V.cM, V.seM)), y: L.measuredY, ...(L.compact ? { cap: 4 } : {}) }));
  const words = L.compact ? c.word('label.se_measured_short', c.word('obs.se_measured')) : c.word('obs.se_measured');
  c.bracketLabel('se.lab', { at: stats.meanOfMeans, follow: V.cM }, { at: stats.meanOfMeans + stats.seMeasured, follow: add(V.cM, V.seM) }, L.measuredY, `${words} ${c.fmt(stats.seMeasured)}`,
    { ink: `${ink}-ink`, say: { template: `${words} {v}`, values: { v: { value: V.seM, digits: 1 } } } });
}

/** The range of the population and of the pile, each a bracket with its two ends in words. */
export function ranges(c) {
  const { state, L } = c;
  if (L.rangeY === null || L.sigmaY === undefined) return;
  const { pop, means } = state.range;
  // Under the measured bracket and its words; one row further down when the rule's bracket stands there.
  const y = state.shows.rule && !c.biased ? L.rangeY + 30 : L.rangeY;
  c.marks.push({ id: 'rng.pop', kind: 'path', d: spanPath(c.toX(pop.lo), c.toX(pop.hi), L.sigmaY), ink: INKS.population, width: 2.2 },
    { id: 'rng.means', kind: 'path', d: spanPath(c.toX(means.lo), c.toX(means.hi), y, 5), ink: INKS.means, width: 2.2 });
  c.label('rng.pop.lab', c.toX((pop.lo + pop.hi) / 2), L.sigmaY + 18, `${c.plain(pop.lo)} – ${c.plain(pop.hi)}`, { anchor: 'middle', ink: 'd-ink' });
  c.label('rng.means.lab', c.toX(means.hi) + 10, y + 4, `${c.fmt(means.lo)} – ${c.fmt(means.hi)}`, { ink: 'b-ink' });
}
