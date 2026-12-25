// One script per word in Russian strings (content review: a compiled actor was named "Кatherine", a Cyrillic
// К inside a Latin word). A word is Cyrillic or Latin, never both. Whole Latin words stay (symbols and units
// such as CO2, pH, DNA, m/s, Latin taxon names); a proper name whose Russian mixes scripts is rebuilt word by
// word from its English: a small table for common given names, else the English word kept whole. Pure.

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const CYR = /\p{Script=Cyrillic}/u;
const LAT = /\p{Script=Latin}/u;
const WORD = /[\p{L}\p{N}]+/gu;

/** Words of the text that hold letters of both scripts. */
export function mixedWords(text) {
  return (String(text ?? '').match(WORD) ?? []).filter((w) => CYR.test(w) && LAT.test(w));
}

/** Common given names and their usual Russian form. Anything else stays in Latin, as a whole word. */
const NAMES = Object.freeze({
  catherine: 'Екатерина', katherine: 'Екатерина', nicholas: 'Николай', alexandra: 'Александра', alexander: 'Александр',
  peter: 'Пётр', paul: 'Павел', pavel: 'Павел', vladimir: 'Владимир', michael: 'Михаил', mikhail: 'Михаил',
  maria: 'Мария', mary: 'Мария', anna: 'Анна', ivan: 'Иван', george: 'Георгий', leo: 'Лев', lev: 'Лев',
  sergei: 'Сергей', sergey: 'Сергей', grigori: 'Григорий', grigory: 'Григорий', olga: 'Ольга', tatiana: 'Татьяна',
  alexei: 'Алексей', alexey: 'Алексей', dmitri: 'Дмитрий', dmitry: 'Дмитрий', leon: 'Лев', joseph: 'Иосиф',
});

/** The Russian for one English name word: from the table, else the word itself. */
export function nameRu(word) {
  return NAMES[String(word).toLowerCase()] ?? String(word);
}

/** A Russian text rebuilt from its English when it mixes scripts and both have the same number of words. */
function rebuilt(en, ru) {
  if (!mixedWords(ru).length) return null;
  const e = String(en).trim().split(/\s+/u);
  const r = String(ru).trim().split(/\s+/u);
  if (e.length !== r.length) return null;
  return r.map((w, i) => (mixedWords(w).length ? nameRu(e[i].replace(/[^\p{L}\p{N}-]/gu, '')) : w)).join(' ');
}

/**
 * Every `{ en, ru }` pair whose Russian mixes scripts, rebuilt from its English (names: actor names, labels).
 * @returns {{ value: unknown, notes: string[] }}
 */
export function repairNames(value, path = '', notes = []) {
  const walk = (v, p) => {
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${p}[${i}]`));
    if (!isObj(v)) return v;
    if (typeof v.en === 'string' && typeof v.ru === 'string') {
      const fixed = rebuilt(v.en, v.ru);
      if (fixed !== null) { notes.push(`${p}: Russian "${v.ru}" mixed scripts; rebuilt from the English as "${fixed}"`); return { ...v, ru: fixed }; }
      return v;
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, p ? `${p}.${k}` : k)]));
  };
  return { value: walk(value, path), notes };
}

/** Every Russian string still holding a mixed-script word, as a fault naming where it stands. */
export function mixedFaults(value) {
  const out = [];
  const walk = (v, p) => {
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${p}[${i}]`)); return; }
    if (!isObj(v)) return;
    for (const [k, x] of Object.entries(v)) {
      const here = p ? `${p}.${k}` : k;
      if (k === 'quote' || k === 'quotes') continue;
      if (k === 'ru' && typeof x === 'string') { for (const w of mixedWords(x)) out.push({ code: 'ru-mixed-script', id: here, message: `the Russian word "${w}" mixes Cyrillic and Latin letters` }); continue; }
      if (k === 'ru' && isObj(x)) {
        for (const [key, s] of Object.entries(x)) for (const w of mixedWords(s)) out.push({ code: 'ru-mixed-script', id: `${here}.${key}`, message: `the Russian word "${w}" mixes Cyrillic and Latin letters` });
        continue;
      }
      walk(x, here);
    }
  };
  walk(value, '');
  return out;
}
