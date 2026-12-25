// The numbers a piece of text writes, in digits or in words (English and Russian basic
// cardinals, "half", "none", "a dozen"), wherever they stand in the text. Used by computed.js:
// an option that writes a number is held to that number, however the sentence is turned.
//
// What counts: "6 kJ", "The figure is 6 kJ", "ninety-three percent", "one hundred and six",
// "2.4 million", "двадцать семь", "none", "half". What does not: ordinals ("the first law",
// "2nd"), digits glued to letters ("CO2", "p53"), vague amounts ("a few thousand", "millions"),
// and "one" used as a pronoun ("no one", "this one", "one must be wrong").
// A hedge before the number ("about", "roughly") is ignored; a comparison before it ("more than",
// "at most", "не менее") is kept, so "more than 100" is not the same statement as "100".

const GAP = String.raw`[ \u00a0\u202f,]`;
const DIGITS = new RegExp(String.raw`\d{1,3}(?:${GAP}\d{3})+(?![\d.,]\d)|\d+(?:[.,]\d+)?`, 'yu');
const GROUPED = new RegExp(String.raw`^\d{1,3}(?:${GAP}\d{3})+$`, 'u');
const WORD = /\p{L}+/yu;
const LETTER = /[\p{L}\p{N}_]/u;

const table = (text) => new Map(text.trim().split(/\s+/).map((pair) => { const [w, v] = pair.split('='); return [w, Number(v)]; }));
/** Words that add to the number being read: units, teens, tens, and the Russian hundreds. */
const SMALL = table(`
  zero=0 one=1 two=2 three=3 four=4 five=5 six=6 seven=7 eight=8 nine=9 ten=10 eleven=11 twelve=12 thirteen=13
  fourteen=14 fifteen=15 sixteen=16 seventeen=17 eighteen=18 nineteen=19 twenty=20 thirty=30 forty=40 fifty=50
  sixty=60 seventy=70 eighty=80 ninety=90
  ноль=0 нуль=0 один=1 одна=1 одно=1 одного=1 одной=1 одну=1 одним=1 два=2 две=2 двух=2 двумя=2 три=3 трех=3 тремя=3
  четыре=4 четырех=4 пять=5 пяти=5 шесть=6 шести=6 семь=7 семи=7 восемь=8 восьми=8 девять=9 девяти=9 десять=10 десяти=10
  одиннадцать=11 двенадцать=12 тринадцать=13 четырнадцать=14 пятнадцать=15 шестнадцать=16 семнадцать=17
  восемнадцать=18 девятнадцать=19 двадцать=20 двадцати=20 тридцать=30 тридцати=30 сорок=40 сорока=40 пятьдесят=50
  шестьдесят=60 семьдесят=70 восемьдесят=80 девяносто=90 сто=100 ста=100 двести=200 триста=300 четыреста=400
  пятьсот=500 шестьсот=600 семьсот=700 восемьсот=800 девятьсот=900`);
/** Words that multiply what was read so far. `bare` forms are a number on their own ("тысяча"). */
const TIMES = table(`
  hundred=100 thousand=1e3 million=1e6 billion=1e9 dozen=12
  тысяча=1e3 тысячу=1e3 тысячи=1e3 тысяч=1e3 тыс=1e3 миллион=1e6 миллиона=1e6 миллионов=1e6 млн=1e6
  миллиард=1e9 миллиарда=1e9 миллиардов=1e9 млрд=1e9 дюжина=12 дюжину=12 дюжины=12`);
const BARE = new Set(['тысяча', 'тысячу', 'миллион', 'миллиард', 'дюжина', 'дюжину']);
/** Words that are a number by themselves and take no part in a longer one. */
const ALONE = table('half=0.5 none=0 половина=0.5 половину=0.5 половины=0.5');
const ONES_RU = new Set(['один', 'одна', 'одно', 'одного', 'одной', 'одну']);

const HEDGE = new Set(['about', 'around', 'roughly', 'nearly', 'almost', 'exactly', 'approximately', 'just', 'only', 'still', 'примерно', 'около', 'ровно', 'почти', 'приблизительно', 'всего', 'лишь']);
/** Comparisons, longest first: the words that stand right before the number. */
const COMPARE = [
  ['>=', 'at least', 'no less than', 'no fewer than', 'not less than', 'не менее', 'не меньше', 'как минимум', 'минимум'],
  ['<=', 'at most', 'no more than', 'not more than', 'up to', 'не более', 'не больше', 'максимум'],
  ['>', 'more than', 'greater than', 'larger than', 'higher than', 'over', 'above', 'больше чем', 'более чем', 'больше', 'более', 'свыше', 'выше'],
  ['<', 'less than', 'fewer than', 'lower than', 'smaller than', 'under', 'below', 'меньше чем', 'менее чем', 'меньше', 'менее', 'ниже'],
].flatMap(([cmp, ...phrases]) => phrases.map((p) => ({ cmp, words: p.split(' ') }))).sort((a, b) => b.words.length - a.words.length);
const SYMBOL = { '>': '>', '<': '<', '≥': '>=', '≤': '<=' };

/** "one" that stands for a person or a thing, not for a count. */
const ONE_AFTER = new Set(['no', 'the', 'this', 'that', 'which', 'each', 'any', 'every', 'another', 'some', 'such', 'either', 'neither']);
const ONE_BEFORE = new Set(['must', 'should', 'can', 'cannot', 'could', 'may', 'might', 'would', 'will', 'another', 'who']);

/** Split a text into words, numbers in digits and the few symbols that matter; everything else is a gap. */
function scan(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\d/.test(ch)) {
      DIGITS.lastIndex = i;
      const raw = DIGITS.exec(text)[0];
      const glued = i > 0 && LETTER.test(text[i - 1]) && !/\d/.test(text[i - 1]);
      const tail = text.slice(i + raw.length, i + raw.length + 5);
      const ordinal = /^(?:st|nd|rd|th)(?!\p{L})/iu.test(tail) || /^-(?:й|я|е|го|му|м|х|ый|ая|ое|ых)(?!\p{L})/iu.test(tail);
      out.push({ t: glued || ordinal ? 'other' : 'digits', raw, at: i, end: i + raw.length });
      i += raw.length;
    } else if (/\p{L}/u.test(ch)) {
      WORD.lastIndex = i;
      const raw = WORD.exec(text)[0];
      out.push({ t: 'word', w: raw.toLowerCase().replaceAll('ё', 'е'), at: i, end: i + raw.length });
      i += raw.length;
    } else {
      if ('%≈~<>≤≥'.includes(ch)) out.push({ t: 'sym', w: ch, at: i, end: i + 1 });
      i += 1;
    }
  }
  return out;
}

/** Only spaces and hyphens between two tokens: they belong to one phrase. */
const joined = (text, a, b) => /^[\s -]*$/u.test(text.slice(a.end, b.at)) && b.at - a.end <= 3;
const spaced = (text, a, b) => /^[\s ]*$/u.test(text.slice(a.end, b.at));

function digitsValue(text, tok) {
  const grouped = GROUPED.test(tok.raw); // "12,500" is twelve thousand five hundred; "0,5" is a half
  const plain = grouped ? tok.raw.replace(new RegExp(GAP, 'gu'), '') : tok.raw.replace(',', '.');
  const decimals = grouped ? 0 : (plain.split('.')[1] ?? '').length;
  const before = text.slice(0, tok.at);
  // a sign: "-1" at the start, after a space, a bracket or "="; never the dash of "45-90"
  const sign = /(?:^|[\s(=:;,])[-−]$/u.test(before) ? -1 : 1;
  const start = /(?:^|[\s(=:;,])[-−+]$/u.test(before) ? tok.at - 1 : tok.at;
  // a number written in a sentence is rounded: half a unit of its last digit is still the same answer
  return { n: sign * Number(plain), slack: 0.5 * 10 ** -decimals, at: start };
}

/** Read a number in words starting at token k. @returns {{ n: number, last: number } | null} */
function wordsValue(text, toks, k) {
  const first = toks[k];
  if (ALONE.has(first.w)) return { n: ALONE.get(first.w), last: k, slack: 0 };
  let i = k;
  let total = 0;
  let current = 0;
  let place = Infinity; // what was last added: a later word must be of a smaller order ("twenty seven", not "seven twenty")
  let any = false;
  if ((first.w === 'a' || first.w === 'an') && toks[k + 1]?.t === 'word' && TIMES.has(toks[k + 1].w) && spaced(text, first, toks[k + 1])) { current = 1; i = k + 1; }
  for (; i < toks.length; i += 1) {
    const tok = toks[i];
    if (tok.t !== 'word' || (i > k && !joined(text, toks[i - 1], tok))) break;
    if (SMALL.has(tok.w)) {
      const v = SMALL.get(tok.w);
      const order = v >= 100 ? 100 : v >= 20 ? 10 : 1;
      if (any && (order >= place || v === 0 || (place === 10 && v > 9))) break;
      current += v; place = order; any = true;
    } else if (TIMES.has(tok.w)) {
      const m = TIMES.get(tok.w);
      if (current === 0 && !BARE.has(tok.w)) break; // "thousands", "a few thousand": an amount, not a number
      if (m === 100 || m === 12) { current = (current || 1) * m; place = m === 100 ? 100 : 1; } else { total += (current || 1) * m; current = 0; place = Infinity; }
      any = true;
    } else if (tok.w === 'and' && any && toks[i + 1]?.t === 'word' && SMALL.has(toks[i + 1].w) && joined(text, tok, toks[i + 1])) {
      continue;
    } else break;
  }
  if (!any) return null;
  let last = i - 1;
  if (toks[last].w === 'and') last -= 1;
  return { n: total + current, last, slack: 0.5 };
}

function isPronounOne(toks, k) {
  if (toks[k].w !== 'one') return false;
  const prev = toks[k - 1];
  const next = toks[k + 1];
  return (prev?.t === 'word' && ONE_AFTER.has(prev.w)) || (next?.t === 'word' && ONE_BEFORE.has(next.w));
}

/** The comparison written before the number that starts at token k, and whether nothing else stands before it. */
function lead(text, toks, k, startAt) {
  let i = k - 1;
  let cmp = '=';
  const word = (j) => (toks[j]?.t === 'word' ? toks[j].w : null);
  while (i >= 0 && (HEDGE.has(word(i)) || toks[i].w === '≈' || toks[i].w === '~')) i -= 1;
  if (i >= 0 && toks[i].t === 'sym' && SYMBOL[toks[i].w]) { cmp = SYMBOL[toks[i].w]; i -= 1; } else {
    for (const c of COMPARE) {
      const from = i - c.words.length + 1;
      if (from >= 0 && c.words.every((w, j) => word(from + j) === w)) { cmp = c.cmp; i = from - 1; break; }
    }
  }
  while (i >= 0 && HEDGE.has(word(i))) i -= 1;
  return { cmp, head: i < 0 && /^[\s\u00a0(]*$/u.test(text.slice(0, startAt).replace(/[-−+\p{L}≈~<>≤≥]+/gu, '')) };
}

/**
 * Every number a text writes, in reading order.
 * @param {unknown} text
 * @returns {{ n: number, slack: number, percent: boolean, cmp: '='|'>'|'>='|'<'|'<=', head: boolean, at: number, end: number }[]}
 *   n: the number; slack: half a unit of its last written digit; cmp: the comparison written before
 *   it; head: nothing but a hedge or a comparison stands before it
 */
export function numbersIn(text) {
  if (typeof text !== 'string') return [];
  const toks = scan(text);
  const out = [];
  for (let k = 0; k < toks.length; k += 1) {
    const tok = toks[k];
    let found = null;
    let last = k;
    let from = k;
    if (tok.t === 'digits') {
      found = digitsValue(text, tok);
    } else if (tok.t === 'word') {
      if (isPronounOne(toks, k)) continue;
      // "одно и то же", "один и тот же": the same, not a count
      if (ONES_RU.has(tok.w) && toks[k + 1]?.w === 'и' && /^(?:то|тот|та|ту|те|том|той)$/.test(toks[k + 2]?.w ?? '')) continue;
      const w = wordsValue(text, toks, k);
      if (w) { found = { n: w.n, slack: w.slack, at: tok.at }; last = w.last; }
      // "ни один", "ни одного": none
      if (found && w.n === 1 && last === k && ONES_RU.has(tok.w) && toks[k - 1]?.w === 'ни') { found = { n: 0, slack: 0, at: toks[k - 1].at }; from = k - 1; }
    }
    if (!found) continue;
    // "90 thousand", "2.4 million", "45 тысяч"
    const mult = toks[last + 1];
    if (tok.t === 'digits' && mult?.t === 'word' && TIMES.has(mult.w) && TIMES.get(mult.w) >= 1000 && spaced(text, toks[last], mult)) {
      found.n *= TIMES.get(mult.w); found.slack *= TIMES.get(mult.w); last += 1;
    }
    const after = toks[last + 1];
    const after2 = toks[last + 2];
    let percent = false;
    if (after && spaced(text, toks[last], after)) {
      if (after.w === '%' || (after.t === 'word' && (after.w === 'percent' || after.w.startsWith('процент')))) { percent = true; last += 1; } else if (after.w === 'per' && after2?.w === 'cent') { percent = true; last += 2; }
    }
    out.push({ n: found.n, slack: found.slack, percent, ...lead(text, toks, from, found.at), at: found.at, end: toks[last].end });
    k = last;
  }
  return out;
}

/** The number a text states: the first one it writes. Null when it writes none. */
export function numberOf(text) {
  return numbersIn(text)[0] ?? null;
}
