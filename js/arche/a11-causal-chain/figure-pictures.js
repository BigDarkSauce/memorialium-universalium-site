/**
 * Pattern A11, node pictures (docs/research/43, R3). Pure. Each variable of a lesson that has a table here is drawn
 * with a direction-only instrument (js/figure/_core/instruments.js) bound to the direction the model computes for
 * it (`dir`, from propagate): it moves one fixed step, never a magnitude. A lesson without a table, or a variable
 * the table leaves out, draws no picture and is reported by picturesMissing (never decorated).
 *
 *   hasPictures(lessonId)                       -> whether every box keeps a picture slot
 *   pictureFor(lessonId, v)                     -> an instrument's picture for a shown variable, or null
 *   picturesMissing(lesson, lang)               -> [{ id, reason }] from js/figure/_core/node.js pictureGaps
 *   pictureFaults(lesson)                       -> unbound or same-as-sibling pictures (picture-checks.js)
 *
 * The choice of instrument is the reader's mental image of the variable (a dial for a reading, a vessel for a
 * dissolved stock, beads for a count of ions or molecules); it is a drawing choice, not a fact of the lesson.
 * Until a spec carries `vars[].picture`, the table is keyed by lesson id here.
 */
import * as I from '../../figure/_core/instruments.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { sameAsSiblings, unboundPictures } from '../../figure/_core/picture-checks.js';

const TABLES = Object.freeze({
  's7-a11-ocean': Object.freeze({
    burn: I.flame,
    air: (o) => I.beadRow({ ...o, n: 4, ink: 'ink-3' }),
    sea: I.vessel,
    ph: I.gauge,
    carb: (o) => I.beadRow({ ...o, n: 5, ink: 'c' }),
    fish: I.rangeArc,
    plants: I.blade,
    shell: I.wall,
    reef: I.stack,
  }),
});

const list = (v) => (Array.isArray(v) ? v : []);
export const hasPictures = (lessonId) => Object.hasOwn(TABLES, String(lessonId));

/** @param {string} lessonId @param {{ id: string, label: string, dir?: string }} v */
export function pictureFor(lessonId, v) {
  const make = hasPictures(lessonId) ? TABLES[lessonId][v.id] : undefined;
  if (typeof make !== 'function') return null;
  return make({ dir: v.dir ?? 'none', name: v.id, subject: { en: v.label, ru: v.label } });
}

const labelOf = (v, lang) => v.label?.[lang] ?? v.label?.en ?? v.id;

export function picturesMissing(lesson, lang = 'en') {
  const vars = list(lesson?.model?.vars);
  return pictureGaps(vars.map((v) => ({ id: v.id, family: 'quantity', picture: pictureFor(lesson?.id, { id: v.id, label: labelOf(v, lang) }) })), lang);
}

/** Every picture is bound to a variable the model computes; no two variables carry the same picture at rest. */
export function pictureFaults(lesson) {
  const vars = list(lesson?.model?.vars);
  const nodes = vars.map((v) => ({ id: v.id, picture: pictureFor(lesson?.id, { id: v.id, label: labelOf(v, 'en') }) }));
  return [...unboundPictures(nodes, { model: new Set(vars.map((v) => v.id)), quote: new Set() }), ...sameAsSiblings(nodes)];
}
