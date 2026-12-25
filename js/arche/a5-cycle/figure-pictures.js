/**
 * Pattern A5, node pictures (docs/research/43 "A4-A8"). Pure. A corner (a state of the cycle) carries a statePoint:
 * its temperature as a column from absolute zero (the axis is in degrees Rankine, an absolute scale) and its place
 * in entropy, both as the model holds them for the case drawn. An area's picture is the area itself (the heat it
 * carries, the model's own number); a readout is its number. Nothing is drawn for a corner the model cannot place.
 *
 *   cornerPicture(state, corner)   -> a statePoint bound to the corner, or null
 *   picturesMissing(lesson, lang)  -> [{ id, reason }] (js/figure/_core/node.js pictureGaps)
 *   pictureFaults(lesson)          -> unbound pictures or siblings drawing the same picture
 */
import { statePoint } from '../../figure/_core/instruments/thermal.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { sameAsSiblings, unboundPictures } from '../../figure/_core/picture-checks.js';
import { compile, stateFor } from './state.js';

const list = (v) => (Array.isArray(v) ? v : []);

/** @param {{ corners: object[] }} state @param {{ id: string, x: number, y: number }} c */
export function cornerPicture(state, c) {
  const ys = list(state.corners).map((k) => k.y); const xs = list(state.corners).map((k) => k.x);
  const Tmax = Math.max(...ys) * 1.15;
  if (!(Number.isFinite(c?.y) && Number.isFinite(c?.x) && Tmax > 0)) return null;
  return statePoint({ T: Math.round(c.y), Tmax: Math.round(Tmax), s: c.x, sLo: Math.min(...xs), sHi: Math.max(...xs), name: c.id });
}

function cornersOf(lesson) {
  const compiled = compile(lesson);
  const first = list(lesson.reason?.nodes)[0];
  const state = stateFor(lesson, compiled, first.id, { lang: 'en' });
  return state.corners.map((c) => ({ id: c.id, family: 'state', picture: cornerPicture(state, c) }));
}

export const picturesMissing = (lesson, lang = 'en') => pictureGaps(cornersOf(lesson), lang);

export function pictureFaults(lesson) {
  const nodes = cornersOf(lesson);
  return [...unboundPictures(nodes, { model: new Set(list(lesson.model?.states).map((s) => s.id)), quote: new Set() }), ...sameAsSiblings(nodes)];
}
