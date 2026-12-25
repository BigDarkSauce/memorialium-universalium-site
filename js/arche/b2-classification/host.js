/**
 * Pattern B2 as a room lesson (docs/rebuild/PATTERN-CONTRACT.md, `hostLesson`). Pure and deterministic. A
 * stored B2 lesson is a mu-class/1 matrix with steps and their cards; the room needs a reasoning graph, claims
 * and words. They are read off the steps here, never written by hand, so the lesson stays the one record:
 *
 *   one node per step, each resting on the one before; the step's card is the node's card;
 *   one act per node at most, chosen from what the matrix holds, each keyed by the matrix (room.js):
 *     rebuild   the first step that shows the last band: put the bands in order along the measured attribute
 *     derive    the first step that shows a class whose band's upper edge its card does not say: type it
 *     transfer  a step showing a boundary case (what decides it) or a mistake (which rock was named wrongly)
 *
 *   hostLesson(lesson) -> mu-lesson/2 with know, reason, strings (the lesson itself if it already has them)
 */
import { numbersIn } from '../b3-evidence/check.js';
import { mistakeOptions } from './items.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = Object.freeze(['en', 'ru']);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
export const DECIDE_CHOICES = Object.freeze(['cols', 'rows', 'clue', 'none']);

/** The band whose upper edge a step may ask: a band of a class it shows, not said on its own card. */
function deriveBand(m, step) {
  const said = new Set(LANGS.flatMap((lang) => numbersIn(say(step.card?.body, lang))));
  const classes = list(m.classes).filter((c) => list(step.show).includes(c.id));
  const bands = list(m.cols?.bands);
  return bands.find((b) => b.maxIncl && classes.some((c) => c.col === b.id) && !said.has(b.max)) ?? null;
}

/** Which act each step's node asks, and what it needs to be keyed. */
export function actsOf(lesson) {
  const m = lesson.model; const out = new Map();
  const bands = list(m.cols?.bands);
  const last = bands.at(-1)?.id;
  const rebuild = list(lesson.steps).find((s) => list(s.show).includes(last));
  if (rebuild && bands.length >= 3) out.set(rebuild.id, { type: 'rebuild', form: 'bands', bands: bands.map((b) => b.id) });
  for (const s of list(lesson.steps)) {
    if (out.has(s.id)) continue;
    const boundary = list(m.boundaries).find((b) => list(s.show).includes(b.id));
    const mistake = list(m.mistakes).find((k) => list(s.show).includes(k.id));
    const band = deriveBand(m, s);
    if (boundary) out.set(s.id, { type: 'transfer', form: 'decides', boundary: boundary.id, choices: [...DECIDE_CHOICES] });
    else if (mistake) out.set(s.id, { type: 'transfer', form: 'mistake', mistake: mistake.id, choices: mistakeOptions(m, mistake, 'en').map((o) => o.id) });
    else if (band && ![...out.values()].some((a) => a.type === 'derive')) out.set(s.id, { type: 'derive', form: 'edge', band: band.id });
  }
  return out;
}

/** @param {object} lesson a stored B2 lesson @returns {object} the same lesson with know, reason and strings */
export function hostLesson(lesson) {
  if (lesson?.reason && lesson?.know && lesson?.strings) return lesson;
  const steps = list(lesson?.steps);
  const acts = actsOf(lesson);
  const nodes = steps.map((s, i) => {
    const act = acts.get(s.id);
    return {
      id: `n.${s.id}`, question: 'q1', kind: i === 0 ? 'whole' : act ? act.type : 'part', type: act?.type === 'transfer' ? 'evidence' : 'concept',
      claim: `c.${s.id}`, needs: i === 0 ? [] : [`n.${steps[i - 1].id}`], ...(act ? { act } : {}),
    };
  });
  // A claim's anchor is the page of its first quote's block (`source.pages`, written from the extracted source).
  const pages = lesson.source?.pages ?? {};
  // A step is SOURCE unless it says otherwise; an INFERENCE step rests on its quotes, each a SOURCE claim of its own.
  const quoteClaims = (s) => list(s.quotes).map((q, k) => ({ id: `c.${s.id}.q${k + 1}`, type: 'claim', name: q.text, provenance: 'SOURCE', quote: q.text, anchor: { page: pages[String(q.block)] } }));
  const claimsOf = (s) => ((s.provenance ?? 'SOURCE') === 'INFERENCE'
    ? [...quoteClaims(s), { id: `c.${s.id}`, type: 'claim', name: say(s.card?.body, 'en'), provenance: 'INFERENCE', premises: quoteClaims(s).map((c) => c.id) }]
    : [{ id: `c.${s.id}`, type: 'claim', name: say(s.card?.body, 'en'), provenance: s.provenance ?? 'SOURCE', quote: list(s.quotes)[0]?.text ?? '', anchor: { page: pages[String(list(s.quotes)[0]?.block)] } }]);
  const know = { format: 'mu-know/1', nodes: steps.flatMap(claimsOf), relations: [] };
  const strings = Object.fromEntries(LANGS.map((lang) => {
    const s = { title: say(lesson.title, lang), 'q1.label': say(lesson.title, lang), 'q1.hook': say(lesson.title, lang), 'q1.hookBody': say(lesson.question, lang) };
    for (const st of steps) { s[`n.${st.id}.title`] = say(st.card?.title, lang); s[`n.${st.id}.body`] = say(st.card?.body, lang); }
    return [lang, s];
  }));
  return {
    ...lesson, languages: [...LANGS], know,
    reason: { format: 'mu-reason/1', questions: [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings,
  };
}
