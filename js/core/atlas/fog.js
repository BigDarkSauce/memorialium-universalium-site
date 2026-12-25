/**
 * Fog: how well each node and edge of the map is known. Nothing is stored; all of it is computed from the
 * ledger through the learning core's `stateOf(events, target, now)`, which is passed in. Pure.
 *
 * An unknown node is still on the map (an outline with a question mark, MASTER_PROMPT 7.3): this returns a
 * state for every node and never leaves one out.
 */
import { stateOf as learnStateOf } from '../learn/index.js';
import { AtlasError, indexAtlas, list } from './schema.js';

export const FOG_STATES = Object.freeze(['unknown', 'sighted', 'met', 'shown', 'secure']);
const rank = (state) => Math.max(0, FOG_STATES.indexOf(state));

/** A unit or a question: sighted once anything in it is, and as known as its least known child once all are met. */
function together(children) {
  if (children.length === 0) return { state: 'unknown', lapsed: false };
  const least = Math.min(...children.map((c) => rank(c.state)));
  const most = Math.max(...children.map((c) => rank(c.state)));
  const state = least >= rank('met') ? FOG_STATES[least] : most > 0 ? 'sighted' : 'unknown';
  return { state, lapsed: children.some((c) => c.lapsed) };
}

/**
 * @param {object} atlas
 * @param {object[]} events mu-ledger/1 events
 * @param {number} now the clock, passed through to `stateOf`
 * @param {(events: object[], target: {kind: string, id: string}, now: number) => {state: string, lapsed: boolean}} [stateOf]
 *   the learning core's own (js/core/learn) unless another is given
 * @returns {{ nodes: Map<string, {state: string, lapsed: boolean}>, edges: Map<string, {state: string, lapsed: boolean, produced: boolean}> }}
 */
export function fogOf(atlas, events, now, stateOf = learnStateOf) {
  if (typeof stateOf !== 'function') throw new AtlasError('atlas-fog', 'fogOf needs the learning core\'s stateOf');
  const all = list(events);
  const ask = (lesson, target) => {
    const got = stateOf(all, { kind: target.kind, id: target.id, lesson }, now);
    return { state: FOG_STATES.includes(got?.state) ? got.state : 'unknown', lapsed: got?.lapsed === true };
  };
  const ix = indexAtlas(atlas);
  const nodes = new Map();
  for (const n of list(atlas.nodes)) if (n.target) nodes.set(n.id, ask(n.lesson, n.target));
  const derive = (n) => {
    if (nodes.has(n.id)) return nodes.get(n.id);
    const kids = n.kind === 'unit' ? ix.children(n.id).filter((c) => c.kind === 'question') : ix.children(n.id);
    const state = n.kind === 'unit' || n.kind === 'question' ? together(kids.map(derive)) : { state: 'unknown', lapsed: false };
    nodes.set(n.id, state);
    return state;
  };
  for (const n of list(atlas.nodes)) derive(n);
  const edges = new Map();
  for (const e of list(atlas.edges)) {
    const s = ask(e.lesson, e.target);
    edges.set(e.id, { ...s, produced: rank(s.state) >= rank('shown') });
  }
  return { nodes, edges };
}
