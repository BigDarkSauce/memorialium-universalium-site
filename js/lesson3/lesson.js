/**
 * The cinematic lesson room (docs/rebuild/lesson3/00-DESIGN.md): a mu-lesson/2 lesson on pattern C1 read as a walk of
 * steps, each step a set on the cinema stage. Pure: no DOM, no clock. The acts are checked by the pattern's own logic
 * (js/arche/c1-plates acts: the key is computed from the plate, never typed in), so this room only presents.
 *
 *   readLesson(lesson, lang) -> { title, questions: [{ id, label, hook, hookBody, steps: [step] }], steps: [step] }
 *     step: { id, index, question, qIndex, kind, type, title, body, gist, plate, at, act: actData|null, needs: [ids] }
 *   start() -> walk { at, reached, solved: {}, tries: {} }      (immutable; every move returns a new walk)
 *   go(walk, read, index) · next(walk, read) · back(walk) · answer(walk, read, lesson, value) -> { walk, right, key? }
 *   reveal(walk, read) · stateOf(walk, read, index) -> 'here' | 'done' | 'open' | 'ahead'
 *   gistOf(text) -> the first sentence, cut to about 90 characters
 */
import { actData, checkC1Act, answerOf } from '../arche/c1-plates/acts.js';
import { plateOf, kindOf } from '../arche/c1-plates/model.js';

const list = (v) => (Array.isArray(v) ? v : []);

export function gistOf(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  const first = (/^.*?[.!?](\s|$)/.exec(t)?.[0] ?? t).trim();
  return first.length <= 92 ? first : `${first.slice(0, 88).replace(/\s+\S*$/, '')}…`;
}

// A node that names no step shows its plate whole, as the C1 room does (js/arche/c1-plates/state.js).
function stepOf(lesson, n) {
  if (Number.isInteger(n.shows?.step)) return n.shows.step;
  const plate = n.shows?.plate ? plateOf(lesson.model, n.shows.plate) : null; const kind = plate ? kindOf(plate) : null;
  return kind ? kind.steps(plate) : 0;
}

export function readLesson(lesson, lang = 'en') {
  const S = lesson.strings?.[lang] ?? lesson.strings?.en ?? {};
  const say = (k) => S[k] ?? lesson.strings?.en?.[k] ?? '';
  const qs = list(lesson.reason?.questions);
  const steps = [];
  const questions = qs.map((q, qIndex) => {
    const nodes = list(lesson.reason?.nodes).filter((n) => n.question === q.id);
    const mine = nodes.map((n) => {
      const body = say(`${n.id}.body`);
      const step = Object.freeze({
        id: n.id, index: steps.length, question: q.id, qIndex, kind: n.kind, type: n.type,
        title: say(`${n.id}.title`), body, gist: gistOf(body), ask: say(`${n.id}.ask`),
        plate: n.shows?.plate ?? null, at: stepOf(lesson, n), marks: Object.freeze([...list(n.shows?.marks)]), claim: n.claim ?? null,
        act: n.act ? actData(lesson, n.id, lang) : null, needs: Object.freeze([...list(n.needs)]),
      });
      steps.push(step);
      return step;
    });
    return Object.freeze({ id: q.id, label: say(`${q.id}.label`), hook: say(`${q.id}.hook`), hookBody: say(`${q.id}.hookBody`), steps: Object.freeze(mine) });
  });
  return Object.freeze({ title: say('title'), questions: Object.freeze(questions), steps: Object.freeze(steps) });
}

/** A walk through the lesson: where the learner is, how far they have reached, which acts are solved. */
export const start = () => Object.freeze({ at: 0, reached: 0, solved: Object.freeze({}), tries: Object.freeze({}) });

const blocked = (walk, read, i) => Boolean(read.steps[i]?.act) && !walk.solved[read.steps[i].id];

export function go(walk, read, index) {
  const i = Math.max(0, Math.min(read.steps.length - 1, index));
  if (i > walk.reached) return walk;
  return Object.freeze({ ...walk, at: i });
}

/** Forward: to the next step, unless this step's act is still open. Reaching a new step extends `reached`. */
export function next(walk, read) {
  if (blocked(walk, read, walk.at) || walk.at >= read.steps.length - 1) return walk;
  const at = walk.at + 1;
  return Object.freeze({ ...walk, at, reached: Math.max(walk.reached, at) });
}

export const back = (walk) => (walk.at > 0 ? Object.freeze({ ...walk, at: walk.at - 1 }) : walk);

/** Check an answer to the act of the step shown. After two wrong tries the computed key is offered with the reason. */
export function answer(walk, read, lesson, value) {
  const step = read.steps[walk.at];
  if (!step?.act) return { walk, right: false };
  const { right } = checkC1Act(lesson, step.id, value);
  const tries = { ...walk.tries, [step.id]: (walk.tries[step.id] ?? 0) + (right ? 0 : 1) };
  const solved = right ? { ...walk.solved, [step.id]: true } : walk.solved;
  const out = Object.freeze({ ...walk, tries: Object.freeze(tries), solved: Object.freeze(solved) });
  return { walk: out, right, key: !right && tries[step.id] >= 2 ? answerOf(lesson, step.id) : undefined };
}

/** Give up on an act after trying: the key is shown and the way on opens. */
export function reveal(walk, read) {
  const step = read.steps[walk.at];
  if (!step?.act) return walk;
  return Object.freeze({ ...walk, solved: Object.freeze({ ...walk.solved, [step.id]: true }) });
}

export function stateOf(walk, read, i) {
  if (i === walk.at) return 'here';
  if (i <= walk.reached) return blocked(walk, read, i) ? 'open' : 'done';
  return 'ahead';
}
