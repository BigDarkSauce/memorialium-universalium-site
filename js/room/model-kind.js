/**
 * What kind of model a lesson has, as far as the room needs to know: a mechanism with a clock (drawn by
 * the stage) or a sampling model with a count (drawn as a figure). The room asks here and nowhere else,
 * so no other module asks "is this the sampling lesson?". Pure.
 */
import { judgeWith } from './logic.js';
import { checkModelExpect, modelExpects } from './truth.js';
import { isSampleLesson, sampleConfig, holdsAt, checkAct } from '../core/lesson2/index.js';
import * as expectApi from '../core/lesson2/expect.js';
import { compile as compileExpr } from '../core/util/expr.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * How a new state of the reasoning core was reached from the one before it, as far as the picture cares.
 * @param {object|null} prev @param {object} next states of js/core/reason
 * @returns {'reveal'|'jump'|null} `reveal`: one more node was revealed at the end of the path, or the act of
 *   the node shown was committed (the picture moves on from the one before); `jump`: Back, Forward, another
 *   question, another branch of history (the picture is put up as it stands); null: the same node, nothing
 *   the picture shows has changed place (a pick, a note, a route chosen)
 */
export function arrivalOf(prev, next) {
  if (!isObj(prev) || !isObj(next) || prev.active !== next.active) return 'jump';
  const a = prev.questions?.[prev.active];
  const b = next.questions?.[next.active];
  if (!a || !b) return 'jump';
  const atEnd = (q) => q.cursor === q.revealed.length - 1;
  if (atEnd(a) && atEnd(b) && b.revealed.length === a.revealed.length + 1 && a.revealed.every((id, i) => b.revealed[i] === id)) return 'reveal';
  if (a.cursor !== b.cursor || a.revealed.length !== b.revealed.length || a.revealed.some((id, i) => b.revealed[i] !== id)) return 'jump';
  const node = b.revealed[b.cursor];
  const done = (q) => q.answers?.[node]?.committed === true;
  return node !== undefined && !done(a) && done(b) ? 'reveal' : null;
}

/**
 * @param {object} lesson a mu-lesson/2 lesson @param {object} pattern @param {object} compiled @param {string} [lang]
 * @returns {{
 *   figure: boolean, selfHeld: boolean, timeUnit: string,
 *   judgePrediction: (nodeId: string, pick: string) => { correct: boolean, correctId: string|null },
 *   truth: (run: object, expect: unknown, committed: boolean) => string[],
 *   clock: (run: object|null, since?: number) => { value: number, unit: string },
 *   entityName: (id: string) => string|undefined, frees: (nodeId: string|null) => string[]
 * }}
 *   figure: the picture is a figure, not the stage. selfHeld: the pattern's run holds itself at the count
 *   its card speaks of, so the room neither stops it early nor warms it up.
 */
export function modelKind(lesson, pattern, compiled, lang = 'en') {
  const sample = isSampleLesson(lesson);
  const figure = compiled?.view === 'figure';
  const timeUnit = lesson.mech?.time?.unit ?? compiled?.timeUnit ?? 's';
  const nodes = new Map(list(lesson.reason?.nodes).map((n) => [n.id, n]));

  const mechJudge = sample ? null : judgeWith(lesson);
  // A pattern that owns its model judges its own predictions (docs/rebuild/PATTERN-CONTRACT.md).
  const ownJudge = typeof pattern?.judgePrediction === 'function' ? (nodeId, pick) => pattern.judgePrediction(lesson, compiled, nodeId, pick) : null;
  const judgePrediction = ownJudge ?? (sample
    ? (nodeId, pick) => {
      // The kernel's own answer (the pattern asks the core); told here because a prediction is judged only once it is committed.
      const told = typeof pattern.checkAct === 'function' ? pattern.checkAct(lesson, compiled, nodeId, pick, { lang, reveal: true }) : checkAct(lesson, nodeId, pick, { lang, reveal: true });
      return { correct: told.correct === true, correctId: told.correctId ?? null };
    }
    : mechJudge);

  let runCfg;
  function truth(run, expect, committed) {
    const wanted = modelExpects(expect);
    if (!wanted.length) return [];
    if (sample) {
      const cfg = sampleConfig(lesson);
      if (!isObj(run?.setting)) return ['the run on screen has no setting to judge this node by'];
      return wanted.filter((e) => (e.committed === true) === Boolean(committed) && !holdsAt(cfg, run.setting, e))
        .map((e) => `the card rests on "${e.expr}", and the model on screen says otherwise`);
    }
    // A model the core does not run (a pattern's own: a chronology, an evidence map) states no expectations the
    // room could judge on a run; its checker has judged them already.
    if (!lesson.mech) return [];
    const usable = ['runConfig', 'runOn', 'envOfRun'].every((name) => typeof expectApi[name] === 'function');
    if (!usable) return ['the core offers the room no way to judge this node\'s expectations'];
    runCfg ??= expectApi.runConfig(lesson);
    return checkModelExpect({ compile: compileExpr, runOn: expectApi.runOn, envOfRun: expectApi.envOfRun, holds: expectApi.holds }, runCfg, lesson.mech.observables, run, wanted, Boolean(committed));
  }

  return {
    figure,
    selfHeld: sample,
    timeUnit,
    judgePrediction,
    truth,
    /** What the run's readout counts: samples drawn so far, or model time since the node was shown. */
    clock: (run, since = 0) => (Number.isFinite(run?.drawn)
      ? { value: Math.floor(run.drawn + 1e-9), unit: timeUnit }
      : { value: Math.floor(Math.max(0, (run?.kernelState?.t ?? run?.t ?? 0) - since)), unit: timeUnit }),
    entityName: (id) => list(lesson.mech?.entities).find((e) => e.id === id)?.name,
    /** The names a node lets the learner set on the picture itself (a sample size, say). */
    frees: (nodeId) => list(nodes.get(nodeId)?.free).filter((x) => typeof x === 'string'),
  };
}
