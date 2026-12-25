/**
 * Pattern registry. A lesson names its pattern; the room gets the pattern's code from here and nowhere else.
 * What a pattern gives the room is docs/rebuild/PATTERN-CONTRACT.md; the room has no case per pattern.
 *
 *   const lesson = hostedLesson(stored)           // a pattern's own lesson shape, read into the room's
 *   const pattern = patternOf(lesson)
 *   const compiled = pattern.compile(lesson)
 *   const f = pattern.frame(lesson, compiled, s, { lang, run })
 *     -> { ids, sets, tokens, pose, lift, lifts, focus, readouts, figure, act, contract }
 *   run = pattern.begin(lesson, compiled, s, prevRun)   on every state change
 *   run = pattern.tick(lesson, compiled, run, dt)       while something runs
 *   loadFaults(lesson)                                  the room's check before it opens a lesson
 *   checkLesson(lesson, { sourceText })                 the whole check, for authoring tools
 */
import { validateLesson, validateLessonDeep } from '../core/lesson2/index.js';
import { mixedFaults } from '../core/author2/script.js';
import * as chainAcrossBarrier from './a1-chain-barrier/index.js';
import * as samplingMachine from './a7-sampling/index.js';
import * as evidenceMap from './b3-evidence/index.js';
import * as chronology from './b1-chronology/index.js';
import * as classification from './b2-classification/index.js';
import * as procedure from './b6-procedure/index.js';
import * as causalChain from './a11-causal-chain/index.js';
import * as closeReading from './b5-close-reading/index.js';
import * as tradeoff from './b4-tradeoff/index.js';
import * as stocksFlows from './a3-stocks-flows/index.js';
import * as transformation from './a4-transformation/index.js';
import * as derivation from './a12-derivation/index.js';
import * as lifecycle from './a10-lifecycle/index.js';
import * as partition from './a9-partition/index.js';
import * as cyclicPathway from './a6-cyclic-pathway/index.js';
import * as gradient from './a8-gradient/index.js';
import * as cycle from './a5-cycle/index.js';
import * as closedLoop from './a2-loop/index.js';
import * as assembly from './b7-assembly/index.js';
import * as structureAtlas from './b8-structure-atlas/index.js';
import * as computedPlates from './c1-plates/index.js';
import { catalogOf as chainCatalog } from './a1-chain-barrier/items.js';
import { catalogOf as samplingCatalog } from './a7-sampling/items.js';

/** The patterns as built. A new pattern adds its line here and exports the contract itself. */
const BUILT = Object.freeze({
  [chainAcrossBarrier.id]: chainAcrossBarrier,
  [samplingMachine.id]: samplingMachine,
  [evidenceMap.id]: evidenceMap,
  [chronology.id]: chronology,
  [classification.id]: classification,
  [procedure.id]: procedure,
  [causalChain.id]: causalChain,
  [closeReading.id]: closeReading,
  [tradeoff.id]: tradeoff,
  [stocksFlows.id]: stocksFlows,
  [transformation.id]: transformation,
  [derivation.id]: derivation,
  [lifecycle.id]: lifecycle,
  [partition.id]: partition,
  [cyclicPathway.id]: cyclicPathway,
  [gradient.id]: gradient,
  [cycle.id]: cycle,
  [closedLoop.id]: closedLoop,
  [assembly.id]: assembly,
  [structureAtlas.id]: structureAtlas,
  [computedPlates.id]: computedPlates,
});

/**
 * What the two patterns whose model the core owns (mu-mech/1, mu-sample/1) do not export themselves: their
 * whole check is the core's, and their catalogue lives in items.js. A pattern that owns its model gives all of it.
 */
const CORE_OWNED = Object.freeze({
  [chainAcrossBarrier.id]: { catalogOf: chainCatalog },
  [samplingMachine.id]: { catalogOf: samplingCatalog },
});

function coreCheck(pattern) {
  return (lesson, opts = {}) => {
    if (opts.load) return validateLesson(lesson);
    const faults = validateLessonDeep(lesson, opts);
    if (faults.length) return faults;
    return typeof pattern.figureFaults === 'function' ? pattern.figureFaults(lesson) : [];
  };
}
/** A pattern with no thumbnail of its own gives the graph pane none: the pane draws the node's kind. */
const noThumbnail = () => null;

function withDefaults(id, pattern) {
  const extra = CORE_OWNED[id] ?? {};
  return Object.freeze({
    ...pattern,
    ...(typeof pattern.checkLesson === 'function' ? {} : { checkLesson: coreCheck(pattern) }),
    ...(typeof pattern.catalogOf === 'function' ? {} : extra.catalogOf ? { catalogOf: extra.catalogOf } : {}),
    ...(typeof pattern.thumbnailState === 'function' ? {} : { thumbnailState: noThumbnail }),
  });
}

export const PATTERNS = Object.freeze(Object.fromEntries(Object.entries(BUILT).map(([id, p]) => [id, withDefaults(id, p)])));

/**
 * @param {{ pattern?: { id?: string } }} lesson a mu-lesson/2 lesson
 * @returns the pattern module, with the contract's defaults filled in
 * @throws {RangeError} when the lesson names no pattern, or one that is not built
 */
export function patternOf(lesson) {
  const id = lesson?.pattern?.id;
  if (typeof id !== 'string') throw new RangeError('this lesson names no pattern (lesson.pattern.id)');
  if (!Object.hasOwn(PATTERNS, id)) throw new RangeError(`the pattern "${id}" is not built; built patterns: ${Object.keys(PATTERNS).join(', ')}`);
  return PATTERNS[id];
}

/** The lesson as the room reads it: a pattern that stores its own shape reads a reasoning graph off it (`hostLesson`). */
export function hostedLesson(lesson) {
  const id = lesson?.pattern?.id;
  const p = typeof id === 'string' && Object.hasOwn(PATTERNS, id) ? PATTERNS[id] : null;
  return typeof p?.hostLesson === 'function' ? p.hostLesson(lesson) : lesson;
}

/**
 * The room's check before it opens a lesson: the pattern's whole check with `load` (no source text is at
 * hand, so quotes are not re-read; nothing else is skipped). A lesson naming no built pattern is checked by
 * the core alone, so the stand-in pattern can still show a mechanism lesson.
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function loadFaults(lesson) {
  const id = lesson?.pattern?.id;
  if (typeof id !== 'string' || !Object.hasOwn(PATTERNS, id)) return validateLesson(lesson);
  return PATTERNS[id].checkLesson(lesson, { load: true });
}

/**
 * The whole check of a lesson: the pattern's own (for A1 and A7 the core's, then whether every picture can
 * be drawn). `npm run check` calls it.
 * @param {object} lesson a mu-lesson/2 lesson @param {{ sourceText?: string }} [opts]
 * @returns {{ code: string, id: string, message: string }[]} empty when the lesson is sound and can be drawn
 */
export function checkLesson(lesson, opts = {}) {
  let pattern;
  try { pattern = patternOf(lesson); } catch (e) {
    if (!(e instanceof RangeError)) throw e;
    const faults = validateLessonDeep(lesson, opts);
    return faults.length ? faults : [{ code: 'lesson-pattern', id: '', message: e.message }];
  }
  // A Russian word that mixes Cyrillic and Latin letters is a fault of every pattern alike, hand-made or compiled.
  return [...pattern.checkLesson(lesson, opts), ...mixedFaults(lesson)];
}
