/**
 * Pattern B5: the rules a close reading's words and marks are held to beyond its model's own. Pure.
 *
 *   - A number on a card (title, body, typed question, hook) is a line of the passage, or is stated by a claim
 *     the node cites: the quote of a quoted claim, the name of a claim marked as ours or from outside.
 *   - A card or question of a typed act may not show the number it asks for.
 *   - Rhyme marks that share a sound must end in words that rhyme by a stated spelling key, and marks with
 *     different sounds in words that do not: the sound is read from the words, not asserted.
 *   - A device is named by the claim its annotation rests on (or one it cites in `also`).
 *
 *   rhymeKey(word) -> the key two rhyming words share ("cloud", "crowd" -> "OUd")
 *   closeFaults(lesson, claims, answerOf) -> faults (codes b5-number, b5-key-shown, b5-rhyme-sound, b5-device-claim)
 */
import { linesOf } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const LANGS = ['en', 'ru'];
const numbersIn = (s) => [...String(s ?? '').matchAll(/(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu)].map((m) => Number(m[0].replace(',', '.')));

const VOWELS = [['ow', 'OU'], ['ou', 'OU'], ['ee', 'EE'], ['ea', 'EE'], ['ie', 'EE'], ['ei', 'EE'], ['ay', 'AY'], ['ai', 'AY'], ['ey', 'AY'], ['oo', 'OO'], ['oa', 'OA']];
/** The spelling key of a word's rhyme: its last vowel sound and what follows, with common spellings merged. */
export function rhymeKey(word) {
  let w = String(word ?? '').toLowerCase().replace(/[^a-z]/g, '');
  if (/[^aeiou]e$/.test(w) && w.length > 3) w = w.slice(0, -1);                 // a silent final e: breeze -> breez
  w = w.replace(/(.)\1/g, '$1').replace(/z/g, 's').replace(/ck/g, 'k').replace(/ph/g, 'f');
  for (const [from, to] of VOWELS) w = w.replaceAll(from, to);
  const m = w.match(/([aeiouyAEIOUY]+[^aeiouAEIOU]*)$/);
  return m ? m[1] : w;
}

const lastWord = (text) => (String(text).match(/[\p{L}’'-]+(?=[^\p{L}]*$)/u) ?? [''])[0];

function rhymeFaults(model) {
  const out = [];
  const lines = linesOf(model);
  const marks = list(model.annotations).filter((a) => a.device === 'rhyme' && typeof a.sound === 'string')
    .map((a) => ({ id: a.id, sound: a.sound, key: rhymeKey(lastWord(lines[Number(a.line) - 1]?.text ?? '')) }));
  for (let i = 0; i < marks.length; i += 1) for (let j = i + 1; j < marks.length; j += 1) {
    const [a, b] = [marks[i], marks[j]];
    if ((a.sound === b.sound) !== (a.key === b.key)) out.push(fault('b5-rhyme-sound', b.id, `"${a.id}" and "${b.id}" ${a.sound === b.sound ? 'share a sound but their words do not rhyme' : 'have different sounds but their words rhyme'} (${a.key} / ${b.key})`));
  }
  return out;
}

const stems = (label) => (String(label ?? '').toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((w) => w.slice(0, 5));
const said = (c) => `${c?.quote ?? ''} ${c?.provenance === 'SOURCE' ? '' : c?.name ?? ''}`.toLowerCase();

function deviceFaults(model, claims) {
  const out = [];
  const labelOf = new Map(list(model.devices).map((d) => [d.id, d.label?.en]));
  for (const a of list(model.annotations)) {
    if (a.device === null || a.device === undefined) continue;
    const text = [a.claim, ...list(a.also)].map((id) => said(claims.get(id))).join(' ');
    if (!stems(labelOf.get(a.device)).some((s) => text.includes(s))) out.push(fault('b5-device-claim', a.id, `"${a.id}" is marked ${a.device}, which the claim it rests on does not name`));
  }
  return out;
}

function cardFaults(lesson, claims, answerOf) {
  const out = [];
  const lines = linesOf(lesson.model).length;
  for (const lang of LANGS) {
    const s = lesson.strings?.[lang] ?? {};
    for (const n of list(lesson.reason.nodes)) {
      const stated = new Set([n.claim, ...list(n.also)].flatMap((id) => numbersIn(said(claims.get(id)))));
      const texts = [s[`${n.id}.title`], s[`${n.id}.body`], s[`${n.id}.ask`]];
      for (const num of numbersIn(texts.join(' '))) {
        const line = Number.isInteger(num) && num >= 1 && num <= lines;
        if (!line && !stated.has(num)) out.push(fault('b5-number', n.id, `${lang}: "${num}" on the card of "${n.id}" is neither a line of the passage nor stated by a claim it cites`));
      }
      const form = n.act?.form;
      if (form === 'line' || form === 'count') {
        const key = answerOf(lesson, n.id);
        if (Number.isFinite(key) && numbersIn(texts.join(' ')).includes(key)) out.push(fault('b5-key-shown', n.id, `${lang}: the card of "${n.id}" shows ${key}, the number it asks for`));
      }
    }
    for (const q of list(lesson.reason.questions)) for (const num of numbersIn(s[`${q.id}.hook`])) {
      if (!(Number.isInteger(num) && num >= 1 && num <= lines)) out.push(fault('b5-number', q.id, `${lang}: "${num}" in the hook of "${q.id}" is not a line of the passage`));
    }
  }
  return out;
}

export function closeFaults(lesson, claims, answerOf) {
  return [...rhymeFaults(lesson.model), ...deviceFaults(lesson.model, claims), ...cardFaults(lesson, claims, answerOf)];
}
