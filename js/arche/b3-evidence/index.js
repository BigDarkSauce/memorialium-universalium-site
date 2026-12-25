/**
 * Pattern B3, "evidence map (claim, method, result, limit)" (plan 3.2; FORM.md). Pure. The room drives it by
 * docs/rebuild/PATTERN-CONTRACT.md: the stored lesson is a mu-evid/1 map, and `hostLesson` reads a
 * reasoning graph (one node per claim) off it (host.js).
 *
 *   fromSpec(spec, unit, { lang })     -> { lesson, dropped } | { faults, dropped }   (S6 registry)
 *   FILL                               -> { id, prompt, schema }                       (S6 registry)
 *   hostLesson(lesson)                 -> the room lesson (host.js)
 *   evidenceFaults(model, blocks)      -> faults of a mu-evid/1 map against its source
 *   compile(lesson)                    -> { id, title, view: 'figure', order, figures, lifts: [] }
 *   frame / begin / tick / checkAct / thumbnailState and the drawing exports  (room.js)
 *   mapFrame(lesson, compiled, { shown, selected }, { lang, narrow }) -> the map with some claims revealed
 *   items(lesson, { lang }), checkItem(item, answer), catalogOf(lesson)
 *   figureFaults(lesson)               -> can every picture of the lesson be drawn?
 *
 * B3 never lifts: an argument has no object. Its primary view is the evidence graph (js/figure/evidence-map).
 */
import { ID, TITLE, PatternError } from './roles.js';
import { evidenceFaults } from './check.js';
import { itemsOf, checkItem } from './items.js';
import { hostLesson } from './host.js';
import { pictureOf, orderOf } from '../../figure/evidence-map/model.js';
import { validateFig } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { validateKnow } from '../../core/know/index.js';
import { validateReason } from '../../core/reason/index.js';

export { fromSpec, FILL } from './from-spec.js';
export { hostLesson, statedNumber } from './host.js';
export { frame, begin, tick, checkAct, thumbnailState, figureKey, pictureOf, transition, trackersOf, freeOf, marksOf } from './room.js';
export { catalogOf } from './catalog.js';
export { evidenceFaults, ID as id, TITLE as title, PatternError, checkItem };
export const items = itemsOf;

/** @throws {PatternError} "pattern-mismatch" or "pattern-model" */
export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (lesson?.model?.format !== 'mu-evid/1') throw new PatternError('pattern-model', 'a B3 lesson carries a mu-evid/1 model');
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', order: orderOf(lesson.model), figures: ['evidence-map'], stageSpec: null, lifts: [] });
}

/**
 * The map with the claims revealed so far; a claim not yet shown is a pencil outline.
 * @param {{ shown?: string[], selected?: string|null }} s
 * @param {{ lang?: string, narrow?: boolean }} [opts]
 */
export function mapFrame(lesson, compiled, s = {}, opts = {}) {
  const lang = opts.lang ?? 'en';
  const shown = new Set(s.shown ?? compiled.order.slice(0, 1));
  const { fig, boxes } = pictureOf({ model: lesson.model, shown, selected: s.selected ?? null, lang, narrow: Boolean(opts.narrow) });
  return { view: 'figure', ids: [], lift: null, lifts: [], focus: s.selected ? [s.selected] : [], figure: fig, boxes };
}

const TITLE_WORDS = 5;
const BODY_WORDS = 28;
const count = (s) => String(s ?? '').trim().split(/\s+/u).filter(Boolean).length;

/** What the room needs of the hosted lesson: its graph and claims are sound, and every card is short enough. */
function hostFaults(lesson) {
  const host = hostLesson(lesson);
  const out = [...validateKnow(host.know), ...validateReason(host.reason)];
  for (const lang of host.languages) for (const n of host.reason.nodes) {
    const s = host.strings[lang];
    if (count(s[`${n.id}.title`]) === 0 || count(s[`${n.id}.title`]) > TITLE_WORDS) out.push({ code: 'b3-words', id: n.id, message: `${lang}: the title of "${n.id}" is missing or over ${TITLE_WORDS} words` });
    if (count(s[`${n.id}.body`]) === 0 || count(s[`${n.id}.body`]) > BODY_WORDS) out.push({ code: 'b3-words', id: n.id, message: `${lang}: the body of "${n.id}" is missing or over ${BODY_WORDS} words` });
  }
  return out;
}

/**
 * The whole check of a B3 lesson (the registry hands it over: the core does not know mu-evid/1).
 * With `blocks` every quote is checked in its own block; with only the joined `sourceText`, anywhere in the
 * source; with `load` (the room's load check) the quotes are not re-read and nothing else is skipped; with
 * none of these, that the quotes went unchecked is itself a fault.
 * @param {{ blocks?: object[], sourceText?: string, load?: boolean }} [opts]
 */
export function checkLesson(lesson, opts = {}) {
  try { compile(lesson); } catch (e) { return [{ code: e.code ?? 'pattern', id: '', message: e.message }]; }
  let faults;
  const question = lesson.question;
  if (Array.isArray(opts.blocks)) faults = evidenceFaults(lesson.model, opts.blocks, { question });
  else if (typeof opts.sourceText === 'string') faults = evidenceFaults(lesson.model, [{ i: -1, text: opts.sourceText }], { anyBlock: true, question });
  else {
    const unread = evidenceFaults(lesson.model, [], { anyBlock: true, question }).filter((f) => f.code !== 'evid-quote');
    faults = opts.load ? unread : [{ code: 'evid-source', id: '', message: 'no source was given: the quotes are not checked' }, ...unread];
  }
  if (!faults.length) faults = hostFaults(lesson);
  return faults.length ? faults : figureFaults(lesson);
}

/** Every reveal of the map, wide and narrow, in both languages, must be a valid figure. */
export function figureFaults(lesson) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: e.code ?? 'pattern', id: '', message: e.message }]; }
  for (let k = 1; k <= compiled.order.length; k++) for (const lang of ['en', 'ru']) for (const sheet of ['rows', 'narrow', 'across']) {
    const { fig } = pictureOf({ model: lesson.model, shown: new Set(compiled.order.slice(0, k)), lang, narrow: sheet === 'narrow', across: sheet === 'across' });
    for (const f of validateFig(fig, { inks: FIG_INKS })) out.push({ code: 'lesson-figure', id: compiled.order[k - 1], message: `${lang} ${sheet}: ${f.path} ${f.message}` });
  }
  return out;
}
