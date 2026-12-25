// What the room is doing, as plain data: for the page handle the tools read (globalThis.__room.snapshot),
// and what the Info drawer lists. Neither decides anything; both only read the room.
import { modeOf, lockOf, sourcesFor, progressRows } from './logic.js';
import { valuesOf, checkExpect, insane, plainExpects } from './truth.js';
import { nameOf } from './names.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Notes a body carries on screen (for example where a structure comes from), in the page's language.
 * @param {object} lesson @param {string} lang @param {(key: string, fallback: string) => string} stringOf
 * @param {{ ids: string[], notes?: object|object[] }} fv the pattern's frame
 * @returns {{ id: string, text: string }[]}
 */
export function bodyNotesOf(lesson, lang, stringOf, fv) {
  const given = Array.isArray(fv.notes) ? fv.notes : isObj(fv.notes) ? Object.entries(fv.notes).map(([id, text]) => ({ id, text })) : [];
  // A body's note is a key into the lesson's words, a text per language, or the text itself.
  const own = list(lesson.bodies).filter((b) => b.note).map((b) => ({ id: b.id, text: isObj(b.note) ? b.note[lang] ?? b.note.en ?? '' : stringOf(String(b.note), String(b.note)) }));
  const seen = new Set();
  return [...given, ...own].filter((n) => n && typeof n.text === 'string' && n.text && fv.ids.includes(n.id) && !seen.has(n.id) && seen.add(n.id));
}

/**
 * The room's state for a tool.
 * @param {object} r the room's live parts: { lesson, lang, pattern, stage, state, extra, els, ui, nodes, sv, fv,
 *   run, runFacts, judged, act, stageFacts, graph } (`sv` the core's view, `fv` the pattern's frame, `act` the act as the card draws it)
 */
export function snapshotOf(r) {
  const { lesson, state, extra, sv, fv } = r;
  const node = sv.card.node ?? null;
  const values = valuesOf(fv, r.run);
  const expect = r.nodes.get(node)?.expect;
  const k = `${state.active}:${node}:${Boolean(sv.card.act?.committed)}`;
  const plain = plainExpects(expect);
  return {
    active: state.active, mode: modeOf(lesson, state), events: state.events.length, lang: r.lang, pattern: r.pattern.id ?? 'pattern', stage: r.stage.kind ?? 'stage2',
    questions: Object.fromEntries(Object.entries(state.questions).map(([id, q]) => [id, { revealed: [...q.revealed], cursor: q.cursor, answers: { ...q.answers }, notes: { ...q.notes }, chosen: { ...q.chosen }, view: { ...q.view }, rebuilt: Boolean(q.rebuilt), transfer: Boolean(q.transfer) }])),
    ids: [...fv.ids], drawn: (() => { try { return r.stage.ids?.() ?? null; } catch { return null; } })(), readouts: fv.readouts ?? [],
    run: r.runFacts, params: { ...extra.params }, branches: extra.branches.map((b) => b.name), why: { ...extra.why },
    lifts: [...r.els.tools.querySelectorAll('[data-lift]')].map((n) => n.dataset.lift), sheet: r.ui.sheetOpen, graphOpen: r.graph.isOpen(), zoom: r.graph.zoom(),
    truth: {
      node, values, expects: list(expect).length, judged: r.judged.has(k), waits: plain.filter((e) => Number.isFinite(e?.after)).map((e) => e.after),
      fails: [...(r.judged.get(k) ?? []), ...checkExpect(plain, values), ...insane(values)],
    },
    act: r.act, figures: r.els.figs.hidden ? [] : [...r.els.figs.children].map((n) => n.dataset.figure), figPage: r.ui.figPage,
    locks: Object.fromEntries(list(lesson.reason.questions).map((q) => [q.id, lockOf(lesson, state, q.id)?.needs ?? null])),
    ...r.stageFacts, graph: r.graph.facts(), free: { ...(extra.free ?? {}) },
  };
}

/**
 * What the Info drawer shows, read fresh each time it is opened or refreshed.
 * @param {object} r { lesson, lang, t, state, extra, nodes, compiled, kind, frame, stringOf, unitName, quoteLang, bodyNotes }
 *   (`frame` the pattern's frame now; `bodyNotes` the room's reader of a body's on-screen notes)
 * @returns {object} the drawer's data, without its handlers
 */
export function panelDataOf(r) {
  const { lesson, lang, state, extra, nodes, compiled, kind, frame, stringOf, t } = r;
  const named = (what, id, fallback) => nameOf(lesson.strings, lang, what, id, fallback);
  // What a drawn body stands in for (a structure from another organism, say): kept here at every node, for every body met so far.
  const met = new Set(Object.values(state.questions).flatMap((q) => q.revealed).flatMap((id) => list(nodes.get(id)?.introduces)));
  const entity = (id) => named('ent', id, kind.entityName(id) ?? id);
  const noted = r.bodyNotes({ ids: [...met], notes: frame.notes }).map((n) => ({ name: entity(list(lesson.bodies).find((b) => b.id === n.id)?.mech ?? n.id), text: n.text }));
  // A thing the lesson names and does not model stands as an outline: said here too, wherever it has been met.
  const outlined = list(compiled.seated).filter((b) => b.outline && met.has(b.id)).map((b) => ({ name: entity(b.entity), text: stringOf(`outline.${b.id}`, t('outline.tag', { name: entity(b.entity) })) }));
  return {
    sources: sourcesFor(lesson, state).map((s) => ({ ...s, text: named('claim', s.id, s.text), note: s.note ? stringOf(`claim.${s.id}.note`, s.note) : s.note })),
    // The line the source's licence asks for, in the reader's language (a lesson without one shows none).
    attribution: typeof lesson.attribution?.[lang] === 'string' ? lesson.attribution[lang] : typeof lesson.attribution?.en === 'string' ? lesson.attribution.en : null,
    contract: frame.contract, paramValues: { ...extra.params }, unitOf: r.unitName, quoteLang: r.quoteLang, nameOf: named,
    pictureNotes: [...noted, ...outlined],
    progress: lesson.reason.questions.map((q) => ({ id: q.id, label: stringOf(`${q.id}.label`, q.id), rows: progressRows(lesson, state, q.id) })),
    branches: extra.branches,
  };
}
