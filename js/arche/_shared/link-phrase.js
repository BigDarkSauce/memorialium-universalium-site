/**
 * A signed link's phrase: what the link does, written after its sign on the connector ("+ dissolves into").
 * Shared by the patterns whose models carry signed links (A2 mu-loop/1, A11 mu-cause/1). Pure.
 *
 *   phraseFaults(link, code)   -> faults: not { en, ru? }, longer than four words, or saying the opposite of the sign
 *   phraseOf(link, lang)       -> the link's phrase in a language, or what its sign means ("raises" / "lowers")
 *
 * A phrase is the author's gloss of the link's own claim, never a quotation and never a number; the checker keeps it
 * short and keeps it from saying the opposite of the sign (a + link that "lowers"), so it cannot smuggle in a stronger
 * or contrary claim than the link carries.
 */
export const MAX_WORDS = 4;
export const MAX_CHARS = 28;
export const SIGN_SAYS = Object.freeze({ 1: Object.freeze({ en: 'raises', ru: 'повышает' }), [-1]: Object.freeze({ en: 'lowers', ru: 'понижает' }) });

// Words that say a direction, by stem (en and ru).
const SAYS_UP = /\b(rais|increas|add|boost|grow|more|doubl)|(повыша|увеличива|добавля|усилива|растит|больше|удваива)/iu;
const SAYS_DOWN = /\b(lower|reduc|decreas|cut|shrink|deplet|less|fewer|halv)|(понижа|снижа|уменьша|сокраща|истоща|меньше|вдвое меньш)/iu;

const fault = (code, id, message) => ({ code, id, message });

/** @param {{ id: string, sign: number, phrase?: unknown }} l @param {string} code the pattern's fault code */
export function phraseFaults(l, code) {
  if (l.phrase === undefined) return [];
  const p = l.phrase;
  const ok = p !== null && typeof p === 'object' && typeof p.en === 'string' && p.en.trim() !== '' && (p.ru === undefined || typeof p.ru === 'string');
  if (!ok) return [fault(code, l.id, `link "${l.id}": a phrase is { en, ru } words`)];
  const out = [];
  for (const [lang, text] of Object.entries(p)) {
    if (text.trim().split(/\s+/u).length > MAX_WORDS || text.length > MAX_CHARS) out.push(fault(code, l.id, `link "${l.id}": its ${lang} phrase is longer than ${MAX_WORDS} words`));
    const wrong = l.sign === 1 ? SAYS_DOWN : l.sign === -1 ? SAYS_UP : null;
    if (wrong && wrong.test(text)) out.push(fault(code, l.id, `link "${l.id}": "${text}" says the opposite of its sign`));
  }
  return out;
}

/** @param {{ sign: number, phrase?: { en: string, ru?: string } }} l @param {string} lang */
export function phraseOf(l, lang = 'en') {
  const L = lang === 'ru' ? 'ru' : 'en';
  return l.phrase?.[L] ?? l.phrase?.en ?? SIGN_SAYS[l.sign]?.[L];
}
