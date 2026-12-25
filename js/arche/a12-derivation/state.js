/**
 * Pattern A12: what one node puts on the sheet. Pure. A question's sheet holds all of its lines in the model's
 * order (a line carried in from an earlier question first), numbered; a node shows what it and every node it rests
 * on show, the rest in pencil, so nothing moves. Its own lines are in focus. Until an act is answered, what would
 * give it away is kept off the sheet: an evaluated line, a rule, the whole derivation for the order act; the fault
 * act shows the slipped derivation in words.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors, rowsOf }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { answerOf, formOf, slipped } from './acts.js';
import { questionLines } from './rows.js';

export const ID = 'A12';
export const TITLE = 'derivation chain';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? null;


export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.lines)) throw new PatternError('pattern-model', 'the lesson has no mu-deriv/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  const rowsOf = Object.fromEntries(list(lesson.reason.questions).map((q) => [q.id, questionLines(lesson, q.id)]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, rowsOf, stageSpec: null, lifts: [] });
}

function tagOf(lesson, line, nums, lang, carried) {
  if (carried) return say(lesson, lang, 'carried') ?? 'carried';
  const ours = lesson.know?.nodes?.find((c) => c.id === line.claim)?.provenance === 'INFERENCE';
  const cites = list(line.from).map((id) => nums[id]).filter(Boolean);
  const rule = say(lesson, lang, `rule.${line.rule}`) ?? line.rule;
  const head = line.kind === 'step'
    ? (cites.length ? `${rule} (${cites.join(', ')})` : rule)
    : say(lesson, lang, `kind.${line.kind}`) ?? line.kind;
  return ours ? `${head} · ${say(lesson, lang, 'ours') ?? 'ours'}` : head;
}

/** What the node's act keeps off the sheet until it is answered. */
function hiddenOf(lesson, node, solved) {
  const act = node.act; const form = formOf(act);
  const none = { lines: new Set(), items: new Set(), tags: new Set(), all: false };
  if (!act || solved) return none;
  if (form === 'evaluate') return typeof act.item === 'string' ? { ...none, items: new Set([act.item]) } : { ...none, lines: new Set(list(node.shows?.lines)) };
  if (form === 'rule') return { ...none, tags: new Set([act.line]) };
  if (form === 'order') return { ...none, all: true };
  return none;
}

/**
 * @returns {{ node, lang, question, rows, example, exampleTitle, act, focus }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const shown = new Set(upto.flatMap((n) => [...list(n.shows?.lines), ...list(n.shows?.carried)]));
  const own = new Set(list(node.shows?.focus ?? node.shows?.lines));
  const hidden = hiddenOf(lesson, node, solved);
  const form = formOf(node.act);
  const isFault = form === 'fault';
  const model = isFault ? slipped(lesson.model, node.act.corrupt) : lesson.model;
  const ids = compiled.rowsOf[node.question] ?? [];
  const nums = Object.fromEntries(ids.map((id, i) => [id, i + 1]));
  const faultLine = isFault && solved ? answerOf(lesson, nodeId) : null;
  const carried = new Set(nodes.filter((n) => n.question === node.question).flatMap((n) => list(n.shows?.carried)));
  const rows = ids.map((id) => {
    const line = model.lines.find((l) => l.id === id);
    const pencil = hidden.all || !shown.has(id) || hidden.lines.has(id);
    return {
      // The fault act writes its lines out (the formula files are of the true lines) but keeps their room.
      id, num: nums[id], say: line.say?.[lang] ?? line.say?.en ?? id, formula: line.formula ?? null, box: line.box ?? null, plain: isFault,
      lead: line.lead ? say(lesson, lang, `lead.${line.lead}`) : null,
      tag: hidden.tags.has(id) ? '?' : tagOf(lesson, line, nums, lang, carried.has(id)), cites: list(line.from).filter((x) => nums[x]),
      focus: own.has(id) && !pencil, pencil, fault: id === faultLine, carried: carried.has(id),
    };
  });
  const items = list(lesson.model.example?.items);
  const exampleShown = new Set(upto.flatMap((n) => list(n.shows?.example)));
  const ownItems = new Set(list(node.shows?.example));
  // A question whose nodes show the worked example keeps its rows (in pencil) from its first node, so nothing moves.
  const hasExample = nodes.some((n) => n.question === node.question && list(n.shows?.example).length > 0);
  const example = !hasExample ? [] : items.map((it) => ({
    id: it.id, say: it.say?.[lang] ?? it.say?.en ?? it.id, pencil: !exampleShown.has(it.id) || hidden.items.has(it.id), focus: ownItems.has(it.id) && !hidden.items.has(it.id),
  }));
  return {
    node: nodeId, lang, question: node.question, rows, example, exampleTitle: say(lesson, lang, 'example.title') ?? '',
    faultMark: say(lesson, lang, 'fault.mark') ?? '', act: form, focus: [...own],
  };
}
