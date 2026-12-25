// Rules every pattern shares (contract "Shared rules"). Pure: no DOM, no clock, no random source.
//
//   visibleStrings(lesson, lang)            every string a learner can be shown, as { key, text }
//   numberFaults(entries, allowedFor)       numbers (digits, spelled, glued to letters) a key may not show
//   arithmeticFaults(text)                  written "a op b = c" lines that do not close at two decimals
//   sameShown(typed, key, digits)           a typed answer equals the key as the page shows it
//   attributionFaults(unit, spec)           only the document's own attribution is accepted
//   lessonNumbers(lesson)                   the numbers a lesson may show anywhere: quoted, or in its model

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, id, message) => ({ code, id, message });

// Keys that hold no learner-visible words: identifiers, quotes (the document's own text), sources.
const SKIP = new Set(['quote', 'quotes', 'source', 'attribution', 'anchor', 'record', 'records', 'layout', 'layouts', 'hash', 'id']);

/**
 * Every string a learner can be shown in one language: the lesson's string table, and every { en, ru } text
 * inside its model, knowledge graph and reasoning graph (labels, chart words, stage tags, props).
 * @param {object} lesson @param {'en'|'ru'} lang @returns {{ key: string, text: string }[]}
 */
export function visibleStrings(lesson, lang) {
  const out = [];
  const table = lesson?.strings?.[lang];
  if (isObj(table)) for (const [k, v] of Object.entries(table)) if (typeof v === 'string') out.push({ key: `strings.${k}`, text: v });
  const walk = (v, p) => {
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${p}[${i}]`)); return; }
    if (!isObj(v)) return;
    for (const [k, x] of Object.entries(v)) {
      if (SKIP.has(k)) continue;
      const here = p ? `${p}.${k}` : k;
      if (k === lang && typeof x === 'string') out.push({ key: here, text: x });
      else walk(x, here);
    }
  };
  for (const part of ['model', 'know', 'reason', 'chart']) walk(lesson?.[part], part);
  return out;
}

// A number as English and Russian write it: "2,421", "23.3", "23,3", "−4". Glue to a letter is read apart.
const DIGITS = /(?<![\p{L}\d.,])\d{1,3}(?:,\d{3})+(?![\d.,]*\d)|(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu;
// A value glued to a lower-case Latin or Cyrillic word ("32x", "9999дней"). Upper-case glue is an identifier
// ("3WU2", "Table 6C") and Greek glue is notation ("2σ"), so neither is read as a value.
const GLUE = /(?<![\p{L}\d])\d+(?:[.,]\d+)?[a-zа-яё][a-zа-яё]*/gu;

const EN_UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const RU_WORDS = {
  ноль: 0, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10,
  одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15, шестнадцать: 16,
  семнадцать: 17, восемнадцать: 18, девятнадцать: 19, двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50,
  шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90, сто: 100, двести: 200, триста: 300, тысяча: 1000,
};
/** Spelled numbers in a text (English 0–99 with "-"; Russian 0–100, 200, 300, 1000). "one"/"один" are not
 *  read: they are as often a pronoun as a count; "hundred", "thousand", "million" alone are multipliers of a
 *  unit ("million cubic metres"), not values. */
export function spelledIn(text) {
  const s = String(text ?? '').toLowerCase();
  const out = [];
  for (const m of s.matchAll(/\p{L}+(?:-\p{L}+)?/gu)) {
    const w = m[0];
    const [a, b] = w.split('-');
    let v = null;
    if (EN_TENS[a] !== undefined) v = EN_TENS[a] + (b ? Math.max(0, EN_UNITS.indexOf(b)) : 0);
    else if (!b && EN_UNITS.indexOf(a) > 1) v = EN_UNITS.indexOf(a);
    else if (!b && a === 'zero') v = 0;
    else if (!b && RU_WORDS[a] !== undefined) v = RU_WORDS[a];
    if (v !== null) out.push({ word: w, value: v });
  }
  return out;
}

/** Digit numbers in a text. In English a comma before three digits groups thousands ("2,421"); in Russian
 *  a comma is always the decimal mark ("2,262") and thousands are grouped by a space. */
export function digitsIn(text, lang = 'en') {
  const s = String(text ?? '');
  if (lang === 'ru') return (s.replace(/(\d)[   ](\d{3})(?!\d)/g, '$1$2').match(/(?<![\p{L}\d.,])\d+(?:[.,]\d+)?(?![\p{L}\d])/gu) ?? []).map((t) => Number(t.replace(',', '.')));
  return (s.match(DIGITS) ?? []).map((t) => (/^\d{1,3}(?:,\d{3})+$/.test(t) ? Number(t.replace(/,/g, '')) : Number(t.replace(',', '.'))));
}

/** Counts that structure prose needs ("two questions", "three steps") are allowed everywhere. */
export const COUNTING = 12;

/**
 * Faults for every number a key shows that it may not: a digit number or a spelled number outside
 * `allowedFor(key)` (a Set of numbers) and above COUNTING, and any number glued to letters ("32x").
 * @param {{ key: string, text: string }[]} entries @param {(key: string) => Set<number>} allowedFor
 */
export function numberFaults(entries, allowedFor, lang = 'en') {
  const out = [];
  for (const { key, text } of entries) {
    const allowed = allowedFor(key);
    const ok = (n) => (Number.isInteger(n) && n >= 0 && n <= COUNTING) || has(allowed, n);
    for (const g of String(text).match(GLUE) ?? []) if (!UNIT_GLUE.test(g)) out.push(fault('shown-number-glued', key, `"${g}" glues a number to letters`));
    for (const n of digitsIn(text, lang)) if (!ok(n)) out.push(fault('shown-number', key, `"${n}" is stated by no quote and is not in the model`));
    for (const { word, value } of spelledIn(text)) if (!ok(value)) out.push(fault('shown-number', key, `"${word}" (${value}) is stated by no quote and is not in the model`));
  }
  return out;
}

// Glue that is notation, not an invented value: ordinals, units and chemical or subscript forms.
const UNIT_GLUE = /^\d+(?:[.,]\d+)?(?:st|nd|rd|th|s|d|h|m|km|cm|mm|nm|kg|g|mg|l|ml|k|min|yr|й|я|е|го|му|х|ми|ый|ой|ая|ое|ые)$/u;

const has = (set, n) => set.has(n) || [...set].some((m) => Math.abs(m - n) < 1e-9);

/** The numbers a lesson may show anywhere: every number its quotes state, every number in its model, and
 *  those model numbers rounded half up to 0, 1 and 2 decimals. */
export function lessonNumbers(lesson) {
  const out = new Set();
  const nodes = Array.isArray(lesson?.know?.nodes) ? lesson.know.nodes : [];
  for (const c of nodes) for (const n of [...digitsIn(c?.quote), ...spelledIn(c?.quote).map((x) => x.value)]) out.add(n);
  const walk = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) { out.add(v); for (const d of [0, 1, 2]) out.add(roundHalfUp(v, d)); return; }
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (isObj(v)) for (const x of Object.values(v)) walk(x);
  };
  // The model's numbers, and the numbers an act carries in the reasoning graph (a worked version, a case):
  // each pattern checks those against its model before this rule reads them.
  walk(lesson?.model);
  walk(lesson?.reason);
  return out;
}

export function roundHalfUp(v, digits) {
  const f = 10 ** digits;
  return Math.sign(v) * Math.round(Math.abs(v) * f + 1e-9) / f;
}

/** A typed answer equals the key as shown: both rounded half up to `digits`. */
export function sameShown(typed, key, digits) {
  const t = Number(String(typed ?? '').trim().replace(/\s/g, '').replace(',', '.'));
  if (!Number.isFinite(t) || !Number.isFinite(key)) return false;
  return roundHalfUp(t, digits) === roundHalfUp(key, digits);
}

// "a op b = c" and chains "a op b op c = d", with ×, ·, *, x, ÷, /, +, -, −.
const LINE = /(-?\d+(?:[.,]\d+)?(?:\s*[×·*÷/+\-−x]\s*-?\d+(?:[.,]\d+)?)+)\s*=\s*(-?\d+(?:[.,]\d+)?)/g;

/** Faults for every written arithmetic line in a text that does not close at two decimals. */
export function arithmeticFaults(text, key = '', lang = 'en') {
  const out = [];
  const raw = String(text ?? '');
  const src = lang === 'ru' ? raw.replace(/(\d)[   ](\d{3})(?!\d)/g, '$1$2') : raw.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  for (const m of src.matchAll(LINE)) {
    const value = evaluate(m[1]);
    const stated = Number(m[2].replace(',', '.'));
    if (value === null) continue;
    const places = Math.max(decimals(m[2]), 0);
    if (Math.abs(roundHalfUp(value, Math.min(places, 2)) - stated) > 1e-9 && Math.abs(value - stated) > 0.005) {
      out.push(fault('shown-arithmetic', key, `"${m[0].trim()}" does not close: it gives ${roundHalfUp(value, 2)}`));
    }
  }
  return out;
}

const decimals = (s) => { const i = s.replace(',', '.').indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };

function evaluate(expr) {
  const toks = expr.replace(/−/g, '-').match(/\d+(?:[.,]\d+)?|[×·*÷/+\-x]/g);
  if (!toks) return null;
  const nums = []; const ops = [];
  let expectNum = true; let neg = false;
  for (const t of toks) {
    if (expectNum) {
      if (t === '-') { neg = !neg; continue; }
      if (!/^\d/.test(t)) return null;
      nums.push((neg ? -1 : 1) * Number(t.replace(',', '.'))); neg = false; expectNum = false;
    } else { ops.push(t); expectNum = true; }
  }
  if (expectNum) return null;
  // × and ÷ before + and −.
  const n2 = [nums[0]]; const o2 = [];
  ops.forEach((op, i) => {
    const b = nums[i + 1];
    if ('×·*x'.includes(op)) n2[n2.length - 1] *= b;
    else if ('÷/'.includes(op)) n2[n2.length - 1] /= b;
    else { o2.push(op); n2.push(b); }
  });
  return o2.reduce((acc, op, i) => (op === '+' ? acc + n2[i + 1] : acc - n2[i + 1]), n2[0]);
}

const LINKISH = /https?:\/\/|www\.|doi\.org|\bdoi:|\b10\.\d{4,9}\/|\bet al\.|\(\s*\p{Lu}[\p{L}\-]+,?\s+\d{4}\s*\)|\[\d+\]|\bISBN\b|\b[a-z0-9-]+\.(?:com|org|net|gov|edu|io)\b/iu;

/** Only the document's own attribution (on the unit) is accepted; a spec may not supply or alter it. */
export function attributionFaults(unit, spec) {
  const out = [];
  if (spec && spec.attribution !== undefined) out.push(fault('attribution-from-model', 'attribution', 'the attribution comes from the document, never from the model'));
  const a = unit?.attribution;
  const texts = typeof a === 'string' ? [a] : isObj(a) ? Object.values(a).filter((x) => typeof x === 'string') : [];
  for (const t of texts) if (LINKISH.test(t)) out.push(fault('attribution-link', 'attribution', 'an attribution may not carry a link or a citation'));
  return out;
}

/**
 * Faults when an act's own node states its numeric key before it is asked: in its ask, title or body, as
 * digits (in the shown rounding) or spelled, in English or Russian.
 * @param {object} lesson @param {string} nodeId @param {number} key @param {number} [digits]
 */
export function keyShownFaults(lesson, nodeId, key, digits = 0) {
  if (typeof key !== 'number' || !Number.isFinite(key)) return [];
  const shown = roundHalfUp(key, digits);
  const out = [];
  for (const lang of ['en', 'ru']) {
    for (const part of ['ask', 'title', 'body']) {
      const text = lesson?.strings?.[lang]?.[`${nodeId}.${part}`];
      if (typeof text !== 'string') continue;
      const nums = [...digitsIn(text, lang), ...spelledIn(text).map((x) => x.value)];
      // A zero key is written as a digit only: "no minus links" is how a card says it without giving the count.
      if (nums.some((n) => n === shown || n === key) && !(shown === 0 && !/(?<![\d.,])0(?!\d|[.,]\d)/.test(text))) {
        out.push(fault('act-key-shown', nodeId, `${lang}: the ${part} of "${nodeId}" states its own answer ${shown} before it is asked`));
      }
    }
  }
  return out;
}

function cardWordFaults(lesson, cardEntries, lang) {
  const nodes = new Map((Array.isArray(lesson?.reason?.nodes) ? lesson.reason.nodes : []).map((n) => [n?.id, n]));
  const quotes = new Map((Array.isArray(lesson?.know?.nodes) ? lesson.know.nodes : []).map((c) => [c?.id, c?.quote]));
  const out = [];
  for (const e of cardEntries) {
    const n = nodes.get(e.key.replace(/^strings\./, '').replace(/\.(title|body)$/, ''));
    const stated = new Set([n?.claim, ...(Array.isArray(n?.also) ? n.also : [])].flatMap((id) => { const q = quotes.get(id); return [...digitsIn(q), ...spelledIn(q).map((x) => x.value)]; }));
    const card = new Set(cardEntries.filter((x) => x.key.startsWith(`strings.${n?.id}.`)).flatMap((x) => digitsIn(x.text, lang)));
    const words = spelledIn(e.text).filter(({ value }) => value > COUNTING && !stated.has(value) && !card.has(value));
    for (const { word, value } of words) out.push(fault('shown-number', `${lang}:${e.key}`, `"${word}" (${value}) on a card is stated by no quote of its node`));
    for (const g of String(e.text).match(GLUE) ?? []) if (!UNIT_GLUE.test(g)) out.push(fault('shown-number-glued', `${lang}:${e.key}`, `"${g}" glues a number to letters`));
  }
  return out;
}

/** The cross-pattern check: every learner-visible string outside the cards (which each pattern checks against
 *  its node's quotes) shows only numbers the lesson's quotes or model hold, and every written arithmetic line
 *  closes. */
export function sharedLessonFaults(lesson) {
  const cards = new Set((Array.isArray(lesson?.reason?.nodes) ? lesson.reason.nodes : []).flatMap((n) => [`strings.${n?.id}.title`, `strings.${n?.id}.body`]));
  // A compiled lesson's attribution is the unit's (the document's licence statement): no link or citation in it.
  const out = lesson?.authored === 'compiled' ? attributionFaults({ attribution: lesson.attribution }, {}) : [];
  for (const lang of ['en', 'ru']) {
    const entries = visibleStrings(lesson, lang);
    // The cards are checked by each pattern against their own node's quotes and computations; a number a
    // checked card shows may be shown again elsewhere (a choice, a label), nothing else may.
    const allowed = lessonNumbers(lesson);
    for (const e of entries) if (cards.has(e.key)) for (const n of digitsIn(e.text, lang)) allowed.add(n);
    const rest = entries.filter((e) => !cards.has(e.key));
    out.push(...numberFaults(rest, () => allowed, lang).map((f) => ({ ...f, id: `${lang}:${f.id}` })));
    // On a card the pattern has checked its digits against the node; what it cannot see is a number glued to a
    // word or a number spelled out: those must be stated by a quote of the node, or be a digit the card shows.
    out.push(...cardWordFaults(lesson, entries.filter((e) => cards.has(e.key)), lang));
    for (const e of entries) out.push(...arithmeticFaults(e.text, `${lang}:${e.key}`, lang));
  }
  return out;
}
