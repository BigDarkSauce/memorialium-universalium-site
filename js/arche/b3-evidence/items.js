/**
 * Pattern B3: the learner's acts on an evidence map, generated and keyed from the map alone (FORM.md "Acts").
 * Pure; the order of options is fixed by ids, so the same map always asks the same questions.
 *
 *   itemsOf(lesson, { lang }) -> [{ id, act, lesson, target, facet, itemType, prompt, options: [{ id, text }], key, ... }]
 *   checkItem(item, answer)   -> { outcome: 'right'|'wrong', key }
 *
 * The four acts: attach a method to its claim; say what a stated limit does to its claim; find the claim a
 * result does not support (it qualifies or undermines it); place a result on the claim it bears on.
 */
import { words } from './words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const byId = (xs) => new Map(list(xs).map((x) => [x.id, x]));
const sorted = (xs) => [...xs].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

function attachMethod(lesson, m, lang) {
  const w = words(lang);
  return list(m.claims).filter((c) => c.method && list(m.methods).length >= 2).map((c) => ({
    id: `b3.method.${c.id}`, act: 'attach-method', itemType: 'label', facet: 'method',
    target: { kind: 'claim', id: c.id },
    prompt: w.askMethod(say(c.text, lang)),
    options: sorted(list(m.methods)).map((x) => ({ id: x.id, text: say(x.text, lang) })),
    key: c.method,
  }));
}

function limitEffect(lesson, m, lang) {
  const w = words(lang); const claims = byId(m.claims);
  return list(m.limits).filter((l) => claims.has(l.of)).map((l) => ({
    id: `b3.limit.${l.id}`, act: 'limit-effect', itemType: 'predict', facet: 'boundary', limit: l.id,
    target: { kind: 'claim', id: l.of },
    prompt: w.askLimit(say(l.text, lang), say(claims.get(l.of).text, lang)),
    options: ['weakens', 'bounds', 'reverses'].map((e) => ({ id: e, text: w.effect[e] })),
    key: l.effect,
  }));
}

/** For a result: its own claim, a claim leaning on that one, and the claim its claim qualifies or undermines. */
function unsupported(lesson, m, lang) {
  const w = words(lang); const claims = byId(m.claims); const out = [];
  for (const r of list(m.results)) {
    const tension = list(m.relations).find((e) => e.from === r.claim && (e.type === 'qualifies' || e.type === 'undermines'));
    if (!tension) continue;
    const leaning = list(m.relations).find((e) => e.to === r.claim && (e.type === 'depends-on' || e.type === 'supports') && e.from !== tension.to);
    const ids = [r.claim, tension.to, leaning?.from].filter(Boolean);
    if (new Set(ids).size < 2) continue;
    out.push({
      id: `b3.unsupported.${r.id}`, act: 'unsupported', itemType: 'diagnose', facet: 'evidence', result: r.id,
      target: { kind: 'relation', id: tension.id },
      prompt: w.askUnsupported(say(r.text, lang)),
      options: sorted([...new Set(ids)].map((id) => ({ id, text: say(claims.get(id).short ?? claims.get(id).text, lang) }))),
      key: tension.to,
    });
  }
  return out;
}

/** Place a result: which claim does it bear on? Its claim and up to three findings of the same method. */
function placeResult(lesson, m, lang) {
  const w = words(lang); const claims = byId(m.claims);
  return list(m.results).map((r) => {
    const near = list(m.claims).filter((c) => c.id !== r.claim && c.kind === 'finding').slice(0, 3);
    const options = sorted([claims.get(r.claim), ...near].map((c) => ({ id: c.id, text: say(c.short ?? c.text, lang) })));
    return {
      id: `b3.place.${r.id}`, act: 'place-result', itemType: 'edge', facet: 'evidence', result: r.id,
      target: { kind: 'claim', id: r.claim },
      prompt: w.askPlace(say(r.text, lang)),
      options, key: r.claim,
    };
  }).filter((it) => it.options.length >= 2);
}

/** Every act the lesson's map can ask, in a fixed order. */
export function itemsOf(lesson, { lang = 'en' } = {}) {
  const m = lesson?.model ?? {};
  return [...attachMethod(lesson, m, lang), ...limitEffect(lesson, m, lang), ...unsupported(lesson, m, lang), ...placeResult(lesson, m, lang)]
    .map((it) => Object.freeze({ ...it, lesson: lesson.id, options: it.options.slice(0, 5) }));
}

/** @returns {{ outcome: 'right'|'wrong', key: string }} */
export function checkItem(item, answer) {
  return { outcome: answer === item.key ? 'right' : 'wrong', key: item.key };
}
