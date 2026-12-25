// Opening the room at a place named in the address: ?q=<question>&node=<node> (the atlas and the session
// link here). Pure. Names are checked against the lesson and nothing else is read from the address. An
// address never reveals a node: one the learner has not reached stays closed, and they are told so.
import { switchQuestion } from '../core/reason/index.js';
import { jumpTo, lockOf } from './logic.js';
import { pack, unpack } from './store.js';

const MAX_NAME = 80;
const list = (v) => (Array.isArray(v) ? v : []);
const UNKNOWN = Object.freeze({ question: null, node: null, unknown: true });

/**
 * What the address asks for, checked against the lesson.
 * @param {object} lesson @param {URLSearchParams} params
 * @returns {{ question: string|null, node: string|null, unknown: boolean }|null} null when it asks for nothing
 */
export function entryOf(lesson, params) {
  const q = params.get('q');
  const n = params.get('node');
  if (q === null && n === null) return null;
  if ([q, n].some((v) => v !== null && v.length > MAX_NAME)) return UNKNOWN;
  const node = n === null ? null : list(lesson.reason?.nodes).find((x) => x.id === n);
  const question = list(lesson.reason?.questions).find((x) => x.id === (q ?? node?.question));
  if (!question || (n !== null && (!node || node.question !== question.id))) return UNKNOWN;
  return { question: question.id, node: node?.id ?? null, unknown: false };
}

/**
 * The stored state with the entry applied.
 * @param {unknown} packed what the room's store holds for this lesson (js/room/store.js `pack`), or nothing
 * @returns {{ packed: unknown, status: 'none'|'unknown'|'locked'|'question'|'at'|'not-yet' }}
 *   `at`: the node is on the card. `question`: the question is open where the learner left it.
 *   `not-yet`: the node is not revealed yet. `locked`: the question waits on another. `unknown`: no such place.
 */
export function applyEntry(lesson, packed, entry) {
  if (entry === null) return { packed, status: 'none' };
  if (entry.unknown) return { packed, status: 'unknown' };
  const { state, extra } = unpack(lesson, packed);
  if (state.active !== entry.question && lockOf(lesson, state, entry.question)) return { packed, status: 'locked' };
  const inQuestion = state.active === entry.question ? state : switchQuestion(lesson.reason, state, entry.question);
  if (entry.node === null) return { packed: pack(inQuestion, extra), status: 'question' };
  if (!inQuestion.questions[entry.question].revealed.includes(entry.node)) return { packed: pack(inQuestion, extra), status: 'not-yet' };
  return { packed: pack(jumpTo(inQuestion, entry.node), extra), status: 'at' };
}
