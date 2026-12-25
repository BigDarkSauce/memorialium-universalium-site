// The machine every encounter shares (note 32 4.2): brief → item* → resolved, with `leave` from any state
// (the run keeps what was answered) and `back` from the first unanswered item to the brief. Pure: a state
// and an action in, a new state out; a move that does not fit the state is refused, never silently taken.

export const PHASES = Object.freeze(['brief', 'item', 'resolved', 'left']);

/** The share of an encounter's answers that were right (a partial answer counts half). */
export const rightShare = (results) => (results.length ? results.reduce((s, r) => s + (r.outcome === 'right' ? 1 : r.outcome === 'partial' ? 0.5 : 0), 0) / results.length : 1);

/** S, P or F from the answers, by an encounter's thresholds. */
export const verdict = (results, { s = 1, p = 0.5 } = {}) => {
  const share = rightShare(results);
  return share >= s ? 'S' : share >= p ? 'P' : 'F';
};

/** An encounter type: its key words for the brief, whether it is scored, closed book, and how it resolves. */
export function encounterType(kind, { scored = true, closedBook = false, feedback = true, resolve = (results) => verdict(results) } = {}) {
  return Object.freeze({ kind, scored, closedBook, feedback, resolve });
}

/** What the learner sees before entry: goal, constraint, how many items, how long, closed book or not. No key. */
export function briefOf(node, type) {
  return Object.freeze({
    kind: node.kind, goal: `goal.${node.kind}`, constraint: `constraint.${node.kind}`, items: node.items.length,
    estMs: node.estMs, scored: type.scored, closedBook: type.closedBook,
  });
}

export function startOf(node, type) {
  return Object.freeze({ node: node.id, kind: node.kind, phase: 'brief', i: 0, count: node.items.length, results: Object.freeze([]), outcome: null, feedback: type.feedback });
}

function refuse(state, action) {
  throw new RangeError(`an encounter in phase "${state.phase}" cannot take "${action.type}"`);
}

/** The next state. Actions: enter, answer { outcome, given, confidence, hints?, at }, back, leave. */
export function stepOf(state, action, type) {
  const done = (results) => ({ ...state, results: Object.freeze(results), i: results.length, phase: 'resolved', outcome: type.resolve(results) });
  switch (action.type) {
    case 'enter':
      if (state.phase === 'resolved') refuse(state, action);
      if (state.phase === 'item') return state;
      return Object.freeze(state.count === 0 ? done([]) : { ...state, phase: 'item' });
    case 'answer': {
      if (state.phase !== 'item') refuse(state, action);
      const r = Object.freeze({ outcome: action.outcome, given: action.given, confidence: action.confidence ?? null, hints: action.hints ?? 0, at: action.at });
      const results = [...state.results, r];
      return Object.freeze(results.length >= state.count ? done(results) : { ...state, results: Object.freeze(results), i: results.length });
    }
    case 'back':
      if (state.phase === 'item' && state.results.length === 0) return Object.freeze({ ...state, phase: 'brief' });
      return state;
    case 'leave':
      if (state.phase === 'resolved') return state;
      return Object.freeze({ ...state, phase: 'left' });
    default:
      throw new RangeError(`an encounter knows no action "${action?.type}"`);
  }
}
