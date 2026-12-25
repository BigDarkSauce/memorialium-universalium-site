/**
 * Pattern B3 as a room lesson (docs/rebuild/PATTERN-CONTRACT.md, `hostLesson`). Pure and deterministic.
 * A stored B3 lesson is a mu-evid/1 map with its question; the room needs a reasoning graph, claims and
 * words. They are read off the map here, never written by hand, so the map stays the one record:
 *
 *   one node per claim, in the map's reading order (orderOf), each resting on the one before;
 *   one act per node at most, chosen in this order:
 *     rebuild   the first claim with a method, a result and a limit: put claim, method, result, limit in order
 *     derive    a claim whose result states a number its quote states too: type that number
 *     transfer  a claim the paper limits: what does the limit do to it (a pick: practice, no credit)
 *
 *   hostLesson(lesson) -> mu-lesson/2 with know, reason, strings (the lesson itself if it already has them)
 *   statedNumber(result) -> { value, text } | null   the number a result states, blanked in its text
 */
import { orderOf } from '../../figure/evidence-map/model.js';
import { words } from './words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = Object.freeze(['en', 'ru']);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const NUMBER = /\d+(?:[.,]\d+)?/g;
const asNumber = (s) => Number(String(s).replace(',', '.'));
const byId = (xs) => new Map(list(xs).map((x) => [x.id, x]));
const TYPE = Object.freeze({ proposal: 'concept', finding: 'evidence', assertion: 'assumption' });
export const EFFECTS = Object.freeze(['weakens', 'bounds', 'reverses']);

/**
 * The number a result states: the last number of its English text that its quote also states (the earlier
 * ones are usually the level the paper set, such as "95%"). Its place in each language's text is blanked.
 * @returns {{ value: number, text: { en: string, ru: string } } | null}
 */
export function statedNumber(result) {
  const en = say(result?.text, 'en');
  const quoted = new Set((String(result?.quote?.text ?? '').match(NUMBER) ?? []).map(asNumber));
  const found = [...en.matchAll(NUMBER)].filter((m) => quoted.has(asNumber(m[0])));
  if (!found.length) return null;
  const value = asNumber(found.at(-1)[0]);
  const blank = (lang) => {
    const text = say(result.text, lang);
    const hits = [...text.matchAll(NUMBER)].filter((m) => asNumber(m[0]) === value);
    if (!hits.length) return null;
    const m = hits.at(-1);
    return `${text.slice(0, m.index)}…${text.slice(m.index + m[0].length)}`;
  };
  const text = Object.fromEntries(LANGS.map((lang) => [lang, blank(lang)]));
  return LANGS.every((lang) => typeof text[lang] === 'string') ? { value, text } : null;
}

/** Which act each claim's node asks, and its parts: one rebuild, then typed numbers, then picks on limits. */
function actsOf(m) {
  const results = list(m.results); const limits = list(m.limits);
  const out = new Map();
  const chain = list(m.claims).find((c) => c.method && results.some((r) => r.claim === c.id) && limits.some((l) => l.of === c.id));
  if (chain) out.set(chain.id, { type: 'rebuild', form: 'chain', claim: chain.id, method: chain.method, result: results.find((r) => r.claim === chain.id).id, limit: limits.find((l) => l.of === chain.id).id });
  for (const r of results) {
    if (out.has(r.claim) || !statedNumber(r)) continue;
    out.set(r.claim, { type: 'derive', form: 'number', result: r.id });
  }
  for (const l of [...limits].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (out.has(l.of) || !EFFECTS.includes(l.effect)) continue;
    out.set(l.of, { type: 'transfer', form: 'limit', limit: l.id, choices: [...EFFECTS] });
  }
  return out;
}

const KIND = Object.freeze({ rebuild: 'rebuild', derive: 'derive', transfer: 'transfer' });

function stringsOf(lesson, m, order, acts) {
  const claims = byId(m.claims);
  const out = {};
  for (const lang of LANGS) {
    const w = words(lang);
    const s = { title: say(lesson.title, lang), 'q1.label': say(lesson.title, lang), 'q1.hook': say(lesson.title, lang), 'q1.hookBody': say(lesson.question, lang) };
    for (const id of order) {
      const c = claims.get(id);
      s[`n.${id}.title`] = say(c.short ?? c.text, lang);
      s[`n.${id}.body`] = say(c.text, lang);
      const act = acts.get(id);
      if (act?.type === 'transfer') for (const e of EFFECTS) s[`n.${id}.choice.${e}`] = w.effect[e];
    }
    out[lang] = s;
  }
  return out;
}

/** @param {object} lesson a stored B3 lesson @returns {object} the same lesson with know, reason and strings */
export function hostLesson(lesson) {
  if (lesson?.reason && lesson?.know && lesson?.strings) return lesson;
  const m = lesson?.model ?? {};
  const order = orderOf(m);
  const acts = actsOf(m);
  const claims = byId(m.claims);
  const pages = lesson.source?.pages ?? {};
  const nodes = order.map((id, i) => {
    const act = acts.get(id);
    return {
      id: `n.${id}`, question: 'q1', kind: i === 0 ? 'whole' : act ? KIND[act.type] : 'part', type: TYPE[claims.get(id).kind] ?? 'evidence',
      claim: id, needs: i === 0 ? [] : [`n.${order[i - 1]}`], ...(act ? { act } : {}),
    };
  });
  const know = {
    format: 'mu-know/1',
    nodes: order.map((id) => {
      const c = claims.get(id);
      return { id, type: 'claim', name: say(c.text, 'en'), provenance: 'SOURCE', quote: c.quote.text, anchor: { page: pages[String(c.quote.block)] } };
    }),
    relations: [],
  };
  return {
    ...lesson, languages: [...LANGS], know,
    reason: { format: 'mu-reason/1', questions: [{ id: 'q1', answerNode: nodes.at(-1)?.id }], nodes, edges: [] },
    strings: stringsOf(lesson, m, order, acts),
  };
}
