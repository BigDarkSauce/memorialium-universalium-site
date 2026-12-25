// What exists at beat i of the S0 lesson. Pure: the same lesson, index and answers always give the
// same state, and going back one beat is evaluating the function at i - 1. S1 replaces this module
// with the state function of the reasoning graph.
import { checkCard } from './card.js';
import { localise } from './strings.js';

/**
 * @typedef {{ ids: string[], sets: Record<string, object>, pose: { name: 'diagram'|'object', u: number },
 *   card: object, liftOffered: boolean, predict: null | { beat: string, committed: string|null, correct: string, right: boolean|null } }} S0State
 */

const partOf = (ref) => String(ref).split('.')[0];

/**
 * @param {object} lesson a mu-s0-lesson/1 object
 * @param {number} i beats shown, 0 (only the question) to lesson.beats.length
 * @param {{ answers?: Record<string, string>, lang?: string }} [opts] committed predictions by beat id
 * @returns {S0State}
 */
export function stateAt(lesson, i, opts = {}) {
  const total = lesson.beats.length;
  if (!Number.isInteger(i) || i < 0 || i > total) throw new RangeError(`stateAt: beat ${i} is outside 0..${total}`);
  const answers = opts.answers ?? {};
  const lang = opts.lang ?? 'en';
  const shown = lesson.beats.slice(0, i);
  const ids = shown.flatMap((b) => b.adds ?? []);
  let sets = {};
  for (const b of shown) sets = mergeSets(sets, b.sets);
  const beat = shown[shown.length - 1] ?? null;
  const liftOffered = shown.some((b) => b.lift === true);
  if (!beat) {
    return { ids, sets, pose: { name: 'diagram', u: 0 }, card: localise(lesson.question.card, lang), liftOffered, predict: null };
  }
  const pose = { name: beat.pose, u: beat.pose === 'object' ? 1 : 0 };
  let card = localise(beat.card, lang);
  let predict = null;
  // Earlier predictions that were committed keep their consequences.
  for (const b of shown) {
    if (b.predict && answers[b.id] != null) sets = mergeSets(sets, b.predict.after.sets);
  }
  if (beat.predict) {
    const committed = answers[beat.id] ?? null;
    const right = committed == null ? null : committed === beat.predict.correct;
    predict = { beat: beat.id, committed, correct: beat.predict.correct, right };
    const choices = beat.predict.choices.map((c) => localise(c, lang));
    if (committed == null) {
      card = { ...card, choices };
    } else {
      const after = localise(beat.predict.after, lang);
      card = { ...localise(after.card, lang), choices, committed, correct: beat.predict.correct, verdict: right ? after.right : after.wrong };
    }
  }
  return { ids, sets, pose, card, liftOffered, predict };
}

function mergeSets(base, more) {
  if (!more) return base;
  const out = { ...base };
  for (const [id, params] of Object.entries(more)) out[id] = { ...(out[id] ?? {}), ...params };
  return out;
}

const wordsOf = (text) => String(text ?? '').toLowerCase().match(/[\p{L}]+/gu) ?? [];

/**
 * The lesson's own laws, checked without a browser.
 * @param {object} lesson
 * @returns {string[]} problems; empty when the lesson is sound
 */
export function checkLesson(lesson) {
  const out = [];
  const partIds = new Set([...lesson.spec.parts.map((p) => p.id), ...(lesson.spec.tokens ?? []).map((t) => t.id)]);
  const tokens = new Map((lesson.spec.tokens ?? []).map((t) => [t.id, t]));
  const seen = new Set();
  lesson.beats.forEach((beat, index) => {
    const where = `beat ${beat.id}`;
    for (const id of beat.adds ?? []) {
      if (!partIds.has(id)) out.push(`${where}: adds "${id}", which the spec does not hold`);
      if (seen.has(id)) out.push(`${where}: adds "${id}" a second time`);
    }
    const here = new Set([...seen, ...(beat.adds ?? [])]);
    // Things come from things: each new body is joined to a body already present or arriving with it.
    for (const id of beat.adds ?? []) {
      if (index === 0 && id === beat.adds[0]) continue;
      if (tokens.has(id)) {
        if (!tokens.get(id).along.every((w) => here.has(w))) out.push(`${where}: token "${id}" runs along a part that is not present`);
        continue;
      }
      const joined = lesson.spec.joins.some((j) => {
        const [a, b] = [partOf(j.a), partOf(j.b)];
        return (a === id && b !== id && here.has(b)) || (b === id && a !== id && here.has(a));
      });
      if (!joined) out.push(`${where}: "${id}" is joined to nothing that is present`);
    }
    for (const id of Object.keys(beat.sets ?? {})) if (!here.has(id)) out.push(`${where}: sets "${id}" before it exists`);
    for (const id of Object.keys(beat.predict?.after?.sets ?? {})) if (!here.has(id)) out.push(`${where}: the prediction sets "${id}" before it exists`);
    // Every part a caption names is on the stage.
    for (const card of [beat.card, beat.predict?.after?.card].filter(Boolean)) {
      for (const problem of checkCard(card, 'en')) out.push(`${where}: ${problem}`);
      if (card.ru) {
        const inRu = localise(card, 'ru');
        for (const problem of checkCard(inRu, 'ru')) out.push(`${where} (ru): ${problem}`);
        for (const stem of namedEarly(lesson.stems, wordsOf(`${inRu.title} ${inRu.body}`), here)) out.push(`${where} (ru): the caption names "${stem}" before it is on the stage`);
      } else if (lesson.ru) {
        out.push(`${where}: the card has no Russian text`);
      }
      const words = new Set(wordsOf(`${card.title} ${card.body}`));
      for (const [id, names] of Object.entries(lesson.names ?? {})) {
        const named = names.find((n) => words.has(n) || words.has(`${n}s`));
        if (!named) continue;
        const holders = Object.entries(lesson.names).filter(([, ns]) => ns.includes(named)).map(([k]) => k);
        if (!holders.some((h) => here.has(h))) out.push(`${where}: the caption names "${named}" (${id}) before it is on the stage`);
      }
    }
    if (beat.predict && !beat.predict.choices.some((c) => c.id === beat.predict.correct)) out.push(`${where}: the correct choice is not among the choices`);
    if (!['diagram', 'object'].includes(beat.pose)) out.push(`${where}: unknown pose "${beat.pose}"`);
    for (const id of beat.adds ?? []) seen.add(id);
  });
  for (const problem of checkCard(lesson.question.card, 'en')) out.push(`question: ${problem}`);
  if (lesson.question.card.ru) for (const problem of checkCard({ ...lesson.question.card, ...lesson.question.card.ru }, 'ru')) out.push(`question (ru): ${problem}`);
  for (const j of lesson.spec.joins) for (const ref of [j.a, j.b]) if (!partIds.has(partOf(ref))) out.push(`join ${j.a} to ${j.b}: "${partOf(ref)}" is not a part`);
  return [...new Set(out)];
}

/**
 * Russian nouns decline, so a part is named by a stem: a word that starts with it names the part.
 * @param {Record<string, string[]>|undefined} stems part id -> stems
 * @param {string[]} words lower-case words of one caption
 * @param {Set<string>} here ids on the stage at this beat
 * @returns {string[]} stems of parts the caption names although none of their holders is present
 */
function namedEarly(stems, words, here) {
  if (!stems) return [];
  const out = [];
  for (const stem of new Set(Object.values(stems).flat())) {
    if (!words.some((w) => w.startsWith(stem))) continue;
    const holders = Object.entries(stems).filter(([, list]) => list.includes(stem)).map(([id]) => id);
    if (!holders.some((id) => here.has(id))) out.push(stem);
  }
  return out;
}