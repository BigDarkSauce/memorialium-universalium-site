// Numbers a learner reads in a scene's words (callouts, the step sentence, the options of its
// check) must be numbers the scene computes or its document states: the checker's
// `quantity-uncomputed` for text (design note 18, B.8). Pure.
//
//   numeralsIn(text) -> [{ text, value, percent, digits }]
//   stockOf(scene, states, stated?) -> number[]     every number the scene can vouch for
//   vouched(numeral, stock) -> boolean
//
// What counts as a numeral: digits ("16.1", "4,500", "25 %") and the number words three to
// twelve, "dozen", "hundred", "thousand" ("a hundred" is 100, "three hundred" is 300). Zero, one
// and two are not checked: they count the things in the picture ("one loop, two branches"), which
// the learner can see. Digits that are part of a name ("R2", "CO2") are not numerals.

const WORDS = Object.freeze({ three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12 });
const SCALES = Object.freeze({ hundred: 100, thousand: 1000 });
// a tens word is not read as a number, and takes the unit joined to it along ("seventy-five" is not 5)
const TENS = Object.freeze(new Set(['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']));
const SMALL = Object.freeze({ a: 1, an: 1, one: 1, two: 2, ...WORDS });
const TOKEN = /(?<![\p{L}\p{N}_.])[-−]?\d[\d,]*(?:\.\d+)?(?![\p{L}\p{N}_])\s*%?|[\p{L}]+/gu;

/**
 * @param {unknown} text
 * @returns {{ text: string, value: number, percent: boolean, digits: number }[]} digits = decimals written (0 for a word)
 */
export function numeralsIn(text) {
  if (typeof text !== 'string') return [];
  const out = [];
  const tokens = text.match(TOKEN) ?? [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i].trim();
    if (/^[-−]?\d/.test(tok)) {
      const percent = tok.endsWith('%');
      const body = tok.replace(/[%\s]/g, '').replace('−', '-').replace(/,(?=\d{3}(?:\D|$))/g, '');
      const value = Number(body);
      if (!Number.isFinite(value)) continue;
      const next = (tokens[i + 1] ?? '').trim().toLowerCase();
      if (Object.hasOwn(SCALES, next)) { out.push({ text: `${tok} ${next}`, value: value * SCALES[next], percent: false, digits: 0 }); i += 1; continue; }
      if (Math.abs(value) <= 2 && !body.includes('.') && !percent) continue;
      out.push({ text: tok, value, percent, digits: (body.split('.')[1] ?? '').length });
      continue;
    }
    const word = tok.toLowerCase();
    const next = (tokens[i + 1] ?? '').trim().toLowerCase();
    if (TENS.has(word)) { if (Object.hasOwn(SMALL, next)) i += 1; continue; }
    if (Object.hasOwn(SMALL, word) && Object.hasOwn(SCALES, next)) { out.push({ text: `${tok} ${next}`, value: SMALL[word] * SCALES[next], percent: false, digits: 0 }); i += 1; continue; }
    if (Object.hasOwn(SCALES, word)) { out.push({ text: tok, value: SCALES[word], percent: false, digits: 0 }); continue; }
    if (Object.hasOwn(WORDS, word)) out.push({ text: tok, value: WORDS[word], percent: false, digits: 0 });
  }
  return out;
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

function numbersWithin(v, out, depth = 0) {
  if (isNum(v)) { out.push(v); return; }
  if (typeof v === 'string') { for (const n of v.match(/\d+(?:\.\d+)?/g) ?? []) out.push(Number(n)); return; }
  if (depth > 6 || v === null || typeof v !== 'object') return;
  if (ArrayBuffer.isView(v)) return;
  for (const x of Array.isArray(v) ? v : Object.values(v)) numbersWithin(x, out, depth + 1);
}

/**
 * Every number the scene can vouch for: the values of each replayed state (variables, rule
 * outputs, quantities), the rule's parameters, variable ranges and net (coefficients, formula
 * counts, dates), what a step sets, how many of an actor there are, and the numbers printed in
 * actor names and labels (they are on the props). `stated` adds what the document's claims state.
 * @param {object} scene @param {{ values: Record<string, unknown> }[]} states @param {number[]} [stated]
 * @returns {number[]}
 */
export function stockOf(scene, states, stated = []) {
  const out = [];
  for (const s of states) for (const v of Object.values(s?.values ?? {})) if (isNum(v)) out.push(v);
  const rule = scene?.rule ?? {};
  for (const v of Object.values(rule.params ?? {})) if (isNum(v)) out.push(v);
  for (const def of Object.values(rule.vars ?? {})) for (const k of ['init', 'min', 'max']) if (isNum(def?.[k])) out.push(def[k]);
  numbersWithin(rule.net, out);
  for (const step of scene?.steps ?? []) for (const act of step?.do ?? []) for (const v of Object.values(act?.set ?? {})) if (isNum(v)) out.push(v);
  for (const a of scene?.actors ?? []) {
    if (isNum(a?.p?.count)) out.push(a.p.count);
    numbersWithin(a?.name, out);
    numbersWithin(a?.p?.label, out);
  }
  for (const v of stated) if (isNum(v)) out.push(v);
  return out;
}

/**
 * Is the numeral one of the stock, as written? A numeral written to d decimals stands for any
 * value that rounds to it; "25 %" also stands for the share 0.25.
 * @param {{ value: number, percent: boolean, digits: number }} numeral @param {number[]} stock
 */
export function vouched(numeral, stock) {
  const half = 0.5 * 10 ** -numeral.digits + 1e-9 * Math.max(1, Math.abs(numeral.value));
  const near = (target, tol) => stock.some((v) => Math.abs(v - target) <= tol);
  return near(numeral.value, half) || near(-numeral.value, half) || (numeral.percent && near(numeral.value / 100, half / 100));
}
