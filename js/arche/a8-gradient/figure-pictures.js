/**
 * Pattern A8, node pictures (docs/research/43 "A4-A8"). Pure. A layer's picture is its share of the wall's
 * resistance, computed by the model: the same share the profile's fall across that layer draws, so it is shown
 * only where the profile is (never before an act that asks the flux or a drop). A side carries no picture: its
 * value is in degrees Fahrenheit, a scale with no absolute zero, so a column's height would read as a ratio it is
 * not. It is reported, not decorated (its value stays written).
 *
 *   layerPicture(layer, lang)      -> a shareBar bound to the layer, or null while the model's share is not shown
 *   picturesMissing(lesson, lang)  -> [{ id, reason }] every side, and every layer the lesson never pictures
 *   pictureFaults(lesson)          -> pictures bound to nothing the model gives
 */
import { shareBar } from '../../figure/_core/instruments/thermal.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { unboundPictures } from '../../figure/_core/picture-checks.js';
import { compile, stateFor } from './state.js';

const list = (v) => (Array.isArray(v) ? v : []);
const pct = (v) => Math.round(v * 100);

export function layerPicture(l) {
  if (!Number.isFinite(l?.share)) return null;
  return shareBar({ share: l.share, name: l.id, says: { en: `${pct(l.share)}% of the wall's resistance`, ru: `${pct(l.share)}% сопротивления стенки` } });
}

const SIDE = Object.freeze({ en: 'a °F value has no absolute zero: no column is drawn, the value is written', ru: 'у °F нет абсолютного нуля: столбик не рисуется, значение написано' });

/** Every layer with the picture it carries at the last node of its case (where the profile is drawn), every side none. */
function nodesOf(lesson, lang) {
  const compiled = compile(lesson);
  const out = [];
  for (const c of list(lesson.model?.cases)) {
    const last = list(lesson.reason?.nodes).filter((n) => n.case === c.id).at(-1);
    if (!last) continue;
    const state = stateFor(lesson, compiled, last.id, { lang, solved: true });
    out.push(...state.layers.map((l) => ({ id: l.id, family: 'entity', picture: layerPicture(l, lang) })));
    out.push(...list(c.sides).map((s) => ({ id: `${c.id}.${s.id}`, family: 'quantity', picture: null, side: true })));
  }
  return out;
}

export function picturesMissing(lesson, lang = 'en') {
  const L = lang === 'ru' ? 'ru' : 'en';
  return nodesOf(lesson, lang).flatMap((n) => (n.side ? [{ id: n.id, reason: SIDE[L] }] : pictureGaps([n], lang)));
}

export function pictureFaults(lesson) {
  const nodes = nodesOf(lesson, 'en').filter((n) => !n.side);
  return unboundPictures(nodes, { model: new Set(nodes.map((n) => n.id)), quote: new Set() });
}
