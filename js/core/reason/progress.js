/**
 * Seven kinds of progress on one question, kept apart (MASTER_PROMPT 5.3). Pure.
 * Seeing the answer is one of them and is not mastery.
 */

import { indexReason } from './graph.js';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * @returns {{ answerReached: boolean, pathExplored: {done:number, of:number}, evidenceInspected: {done:number, of:number},
 *   dependenciesUnderstood: {done:number, of:number}, alternativesExamined: {done:number, of:number},
 *   explanationRebuilt: boolean, transferShown: boolean, mastered: boolean }}
 */
export function progress(graph, state, questionId) {
  const ix = indexReason(graph);
  const qs = state.questions[questionId];
  const nodes = ix.nodesOf(questionId);
  const revealed = new Set(qs?.revealed ?? []);
  const evidence = nodes.filter((n) => n.type === 'evidence');
  const acts = nodes.filter((n) => isObj(n.act));
  const branches = ix.branches(questionId);
  const walked = (branch) => branch.options.filter((o) => nodes.some((n) => n.option === o.id && revealed.has(n.id))).length >= 2;
  const out = {
    answerReached: revealed.has(ix.question(questionId)?.answerNode),
    pathExplored: { done: revealed.size, of: nodes.length },
    evidenceInspected: { done: evidence.filter((n) => qs?.evidence.includes(n.id)).length, of: evidence.length },
    dependenciesUnderstood: { done: acts.filter((n) => qs?.answers[n.id]?.committed && qs.answers[n.id].correct).length, of: acts.length },
    alternativesExamined: { done: branches.filter(walked).length, of: branches.length },
    explanationRebuilt: qs?.rebuilt === true,
    transferShown: qs?.transfer === true,
  };
  const all = (part) => part.done === part.of;
  // A question can only be asked for what its own nodes let the learner do: a question with no rebuild
  // node is not held back for want of a rebuild.
  const offers = {
    answerReached: true,
    pathExplored: nodes.length > 0,
    evidenceInspected: evidence.length > 0,
    dependenciesUnderstood: acts.length > 0,
    alternativesExamined: branches.length > 0,
    explanationRebuilt: acts.some((n) => n.act.type === 'rebuild'),
    transferShown: acts.some((n) => n.act.type === 'transfer'),
  };
  return {
    ...out,
    offers,
    mastered: out.answerReached && all(out.evidenceInspected) && all(out.dependenciesUnderstood)
      && (out.explanationRebuilt || !offers.explanationRebuilt) && (out.transferShown || !offers.transferShown),
  };
}
