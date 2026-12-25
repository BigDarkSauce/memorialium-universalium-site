/**
 * Pattern B2, "classification matrix with boundary cases" (plan 3.2; FORM.md). Pure. The room drives it by
 * docs/rebuild/PATTERN-CONTRACT.md: the stored lesson is a mu-class/1 matrix with steps, and `hostLesson`
 * reads a reasoning graph (one node per step) off it (host.js).
 *
 *   fromSpec(spec, unit, { lang })        -> { lesson, dropped } | { faults, dropped }   (S6 registry)
 *   FILL                                  -> { id, prompt, schema }                       (S6 registry)
 *   hostLesson(lesson)                    -> the room lesson (host.js)
 *   classFaults(model, blocks)            -> faults of a mu-class/1 matrix against its source
 *   compile(lesson)                       -> { id, title, view: 'figure', order, figures, lifts: [] }
 *   frame / begin / tick / checkAct / thumbnailState and the drawing exports    (room.js)
 *   stepFrame(lesson, compiled, { step, selected }, { lang, narrow })          the matrix up to a step
 *   items(lesson, { lang }), checkItem(item, answer)                            the page's practice
 *   catalogOf(lesson)                     -> the session's production items (catalog.js)
 *   checkLesson(lesson, { blocks | sourceText | load }), figureFaults(lesson)
 *
 * B2 never lifts: a classification has no object. Its primary view is the matrix (js/figure/matrix).
 */
import { ID, TITLE, PatternError } from './roles.js';
import { classFaults } from './check.js';
import { lessonFaults } from './lesson.js';
import { itemsOf, checkItem } from './items.js';
import { hostLesson } from './host.js';
import { classOf, classesAt } from './classify.js';
import { pictureOf as matrixPicture } from '../../figure/matrix/model.js';
import { validateFig } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { validateKnow } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';

export { fromSpec, FILL } from './from-spec.js';
export { hostLesson } from './host.js';
export { frame, begin, tick, checkAct, thumbnailState, figureKey, pictureOf, transition, trackersOf, freeOf, marksOf } from './room.js';
export { catalogOf } from './catalog.js';
export { classFaults, classOf, classesAt, ID as id, TITLE as title, PatternError, checkItem };
export const items = itemsOf;

const list = (v) => (Array.isArray(v) ? v : []);

/** @throws {PatternError} "pattern-mismatch" or "pattern-model" */
export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (lesson?.model?.format !== 'mu-class/1') throw new PatternError('pattern-model', 'a B2 lesson carries a mu-class/1 model');
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', order: list(lesson.steps).map((s) => s.id), figures: ['matrix'], stageSpec: null, lifts: [] });
}

/** The ids shown once the learner has reached `stepId` (every step up to and including it). */
export function stepState(lesson, compiled, stepId) {
  const k = compiled.order.indexOf(stepId);
  if (k < 0) throw new PatternError('pattern-node', `no step "${stepId}"`);
  return { step: stepId, shown: list(lesson.steps).slice(0, k + 1).flatMap((s) => list(s.show)) };
}

/** The matrix up to a step; a cell not yet shown is a pencil outline. @param {{ step?: string, selected?: string|null }} s */
export function stepFrame(lesson, compiled, s = {}, opts = {}) {
  const { shown } = stepState(lesson, compiled, s.step ?? compiled.order[0]);
  const { fig, boxes } = matrixPicture({ model: lesson.model, shown: new Set(shown), selected: s.selected ?? null, lang: opts.lang ?? 'en', narrow: Boolean(opts.narrow) });
  return { view: 'figure', ids: [], lift: null, lifts: [], focus: s.selected ? [s.selected] : [], figure: fig, boxes };
}

/** What the room needs of the hosted lesson: its graph and claims are sound. Cards are checked by lesson.js. */
function hostFaults(lesson) {
  const host = hostLesson(lesson);
  return [...validateKnow(host.know), ...validateReason(host.reason)];
}

/**
 * The whole check of a B2 lesson (the registry hands it over: the core does not know mu-class/1). With
 * `blocks` each quote is checked in its own block; with only `sourceText`, anywhere in the source; with `load`
 * (the room's load check) the quotes are not re-read and nothing else is skipped; with none of these, that the
 * quotes went unchecked is itself a fault.
 * @param {{ blocks?: object[], sourceText?: string, load?: boolean }} [opts]
 */
export function checkLesson(lesson, opts = {}) {
  try { compile(lesson); } catch (e) { return [{ code: e.code ?? 'pattern', id: '', message: e.message }]; }
  let faults;
  if (Array.isArray(opts.blocks)) faults = [...classFaults(lesson.model, opts.blocks), ...lessonFaults(lesson, opts.blocks)];
  else if (typeof opts.sourceText === 'string') {
    const blocks = [{ i: -1, text: opts.sourceText }];
    faults = [...classFaults(lesson.model, blocks, { anyBlock: true }), ...lessonFaults(lesson, blocks, { anyBlock: true })];
  } else {
    const unread = [...classFaults(lesson.model, [], { anyBlock: true }), ...lessonFaults(lesson, [], { anyBlock: true })].filter((f) => f.code !== 'class-quote');
    faults = opts.load ? unread : [{ code: 'class-source', id: '', message: 'no source was given: the quotes are not checked' }, ...unread];
  }
  if (!faults.length) faults = hostFaults(lesson);
  return faults.length ? faults : figureFaults(lesson);
}

/** Every step of the matrix, wide and narrow, in both languages, must be a valid figure. */
export function figureFaults(lesson) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: e.code ?? 'pattern', id: '', message: e.message }]; }
  for (const step of compiled.order) for (const lang of ['en', 'ru']) for (const narrow of [false, true]) {
    const { figure } = stepFrame(lesson, compiled, { step }, { lang, narrow });
    for (const f of validateFig(figure, { inks: FIG_INKS })) out.push({ code: 'lesson-figure', id: step, message: `${lang}${narrow ? ' narrow' : ''}: ${f.path} ${f.message}` });
  }
  return out;
}
