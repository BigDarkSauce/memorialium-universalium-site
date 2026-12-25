/**
 * Pattern B5: what one node puts on the passage. Pure. The passage never moves: every line keeps its row from the
 * first node to the last. A node focuses a stanza (the others are dimmed) and adds glosses; a gloss stays once
 * shown. An act keeps what it asks about off the page until it is answered: a line act hides its span's gloss
 * and wash, a device act its gloss, a count act the rhyme letters.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { linesOf, schemeOf } from './model.js';
import { formOf } from './acts.js';

export const ID = 'B5';
export const TITLE = 'close reading (passage, interpretation, frame)';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!linesOf(lesson.model).length) throw new PatternError('pattern-model', 'the lesson has no mu-read/1 passage');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

/** What an unanswered act keeps off the page. */
function keptAway(node, solved) {
  const none = { glosses: new Set(), marks: new Set(), letters: false };
  if (solved || !node.act) return none;
  const form = formOf(node.act);
  // A line act keeps all its node's own glosses back: one on a sister line (the second altered line) points to it.
  if (form === 'line') { const own = new Set([node.act.annotation, ...list(node.shows?.glosses)]); return { glosses: own, marks: own, letters: false }; }
  if (form === 'device') return { ...none, glosses: new Set([node.act.annotation]) };
  if (form === 'count') return { ...none, letters: true };
  return none;
}

const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;

/**
 * @returns {{ node, lang, stanza, lines, glosses, marks, letters, focus: string[] }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const model = lesson.model;
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const own = new Set(list(node.shows?.glosses));
  const away = keptAway(node, solved);
  const anns = new Map(list(model.annotations).map((a) => [a.id, a]));
  const devices = new Map(list(model.devices).map((d) => [d.id, d]));
  const stanza = node.shows?.stanza ?? null;
  const lines = linesOf(model).map((l) => ({ ...l, ...(stanza !== null && l.stanza !== stanza ? { dim: true } : {}) }));
  // While a line act waits, nothing on the line it asks for is marked: an earlier gloss there would point to it.
  const askedLine = !solved && formOf(node.act) === 'line' ? anns.get(node.act.annotation)?.line : null;
  const shownIds = [...new Set(upto.flatMap((n) => list(n.shows?.glosses)))].filter((id) => !away.glosses.has(id) && anns.has(id) && anns.get(id).line !== askedLine);
  const glosses = shownIds.map((id) => {
    const a = anns.get(id);
    return { id, line: a.line, lemma: a.text, note: a.device === null ? (a.note?.[lang] ?? a.note?.en) : labelOf(devices.get(a.device), lang), focus: own.has(id) };
  });
  // The glosses still to come stand in pencil, except any an act asks for (it would give the answer away).
  const done = new Set(upto.filter((n) => n.id !== nodeId || solved).map((n) => n.id));
  const asked = new Set(nodes.filter((n) => n.act && !done.has(n.id)).map((n) => n.act.annotation).filter(Boolean));
  const noteOf = (a) => (a.device === null ? (a.note?.[lang] ?? a.note?.en) : labelOf(devices.get(a.device), lang));
  // Nor any on a line such an act asks for: a pencil rule there would point to the answer.
  const askedLines = new Set(list(model.annotations).filter((a) => asked.has(a.id)).map((a) => a.line));
  const later = list(model.annotations).filter((a) => a.device !== 'rhyme' && !shownIds.includes(a.id) && !asked.has(a.id) && !askedLines.has(a.line) && !away.glosses.has(a.id));
  const pencil = later.map((a) => ({ id: a.id, line: a.line, lemma: a.text, note: noteOf(a), pencil: true }));
  const marginChars = Math.max(0, ...list(model.annotations).filter((a) => a.device !== 'rhyme').map((a) => `${a.line} ${a.text}] ${noteOf(a)}`.length));
  const marks = shownIds.filter((id) => !away.marks.has(id)).map((id) => ({ id, line: anns.get(id).line, focus: own.has(id) }));
  // A node that shows the rhyme marks the end words of its stanza; the letters come once a count is done.
  if (node.shows?.rhyme) for (const a of list(model.annotations).filter((x) => x.device === 'rhyme')) marks.push({ id: a.id, line: a.line, focus: true });
  const counted = upto.some((n) => n.shows?.letters || (formOf(n.act) === 'count' && (n.id !== nodeId || solved)));
  const letters = [];
  if (counted && !away.letters) {
    for (const st of new Set(list(model.annotations).filter((a) => a.device === 'rhyme').map((a) => lines[a.line - 1].stanza))) {
      const scheme = schemeOf(model, st);
      lines.filter((l) => l.stanza === st).forEach((l, i) => { if (scheme[i] !== '?') letters.push({ line: l.n, letter: scheme[i], focus: node.shows?.letters === true }); });
    }
  }
  const passageLang = typeof model.passage.lang === 'string' ? model.passage.lang : null;
  return { node: nodeId, lang, passageLang, stanza, lines, glosses, pencil, marginChars, marks, letters, focus: [...own], solved: solved === true };
}
