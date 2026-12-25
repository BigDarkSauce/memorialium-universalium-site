// Item integrity in the run (design review of 2026-11-16, item 2): a stem carries the data it refers to. A
// number the learner types is either a whole count the lesson states (14 units, 200 journeys, 95%) or follows
// from numbers the stem itself shows by one step of arithmetic (18.1 over the root of 5 gives 8.1). A decimal
// measured from the model's own sample ("for this sample it is ___") shown nowhere in the stem is recall of a
// figure, not of the idea, and the run does not ask it. Pure.

const NUMBER = /\d+(?:[.,]\d+)?/gu;
const numbersIn = (text) => [...String(text ?? '').matchAll(NUMBER)].map((m) => Number(m[0].replace(',', '.')));
const decimalsOf = (text) => (String(text).match(/[.,](\d+)$/u)?.[1].length ?? 0);

/** One step of arithmetic on two numbers of the stem: the results a reader could reach. */
function oneStep(a, b) {
  const out = [a + b, a - b, b - a, a * b, a + 2 * b, a - 2 * b, (a / b) * 100];
  if (b !== 0) out.push(a / b, (a / b) ** 2);
  if (b > 0) out.push(a / Math.sqrt(b), a * Math.sqrt(b));
  return out;
}

/** Does the number `answer` (as typed in the key) follow from the numbers of `stem`? */
export function followsFrom(stem, answer) {
  const want = Number(String(answer).replace(',', '.'));
  if (!Number.isFinite(want)) return false;
  const d = decimalsOf(answer);
  const near = (x) => Number.isFinite(x) && Math.abs(Math.round(x * 10 ** d) / 10 ** d - want) < 1e-9;
  const ns = numbersIn(stem);
  for (const a of ns) for (const b of ns) if (a !== b || ns.length === 1) if (oneStep(a, b).some(near)) return true;
  return false;
}

/**
 * Whether an item of this entry may be asked in the run: always, except a typed number that is a decimal
 * measurement the stem does not let the learner reach.
 * @param {{ texts?: object, text?: object, specs: object }} entry
 * @param {string} itemType
 */
export function carriesData(entry, itemType, lang = 'en') {
  if (itemType !== 'cloze') return true;
  const answer = entry.specs?.cloze?.accepted?.[0];
  if (typeof answer !== 'string' || !/^\d+(?:[.,]\d+)?$/u.test(answer.trim())) return true;
  if (decimalsOf(answer.trim()) === 0) return true;
  const words = entry.texts?.cloze?.[lang] ?? entry.text?.[lang] ?? {};
  return followsFrom(words.prompt ?? '', answer.trim());
}
