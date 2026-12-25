// The fallback ladder as a pattern-like module (package P6.3). A unit no pattern fits is a mu-reading/1:
// verified claims with their quotes, optionally relations, states and changes. Loading re-checks every
// quote against the source and the rung against its evidence, so an edited file cannot claim more than
// it holds. The rung is always named on screen as what it is.
import { verifyQuote } from '../../core/author2/quotes.js';
import { rungFor, RUNGS } from '../../core/author2/ladder.js';
import { FIGURE_FILE } from '../../core/author2/figures.js';

export const id = 'fallback';
export const FORMAT = 'mu-reading/1';

const TITLES = {
  en: {
    L1: 'Posed states: no pattern fits this part',
    L2: 'The document\'s own figure: no pattern fits this part',
    L3: 'Claim map: no pattern fits this part',
    L4: 'Reading with quotes: no pattern fits this part',
  },
  ru: {
    L1: 'Состояния по тексту: ни один шаблон не подходит',
    L2: 'Рисунок из документа: ни один шаблон не подходит',
    L3: 'Карта утверждений: ни один шаблон не подходит',
    L4: 'Чтение с цитатами: ни один шаблон не подходит',
  },
};
const WHERE = { en: (loc) => `page or slide ${loc}`, ru: (loc) => `страница или слайд ${loc}` };

/** @param {'L1'|'L2'|'L3'|'L4'} rung @param {'en'|'ru'} lang */
export function rungTitle(rung, lang = 'en') {
  const t = TITLES[lang] ?? TITLES.en;
  return Object.hasOwn(t, rung) ? t[rung] : t.L4;
}

const fault = (code, at, message) => ({ code, id: at, message });
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {unknown} reading @param {{ i: number, text: string }[]} blocks the source's blocks
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function validateReading(reading, blocks) {
  if (!reading || reading.format !== FORMAT || !RUNGS.includes(reading.rung) || !reading.range) return [fault('reading-format', '', `not a ${FORMAT} unit`)];
  const out = [];
  const range = reading.range;
  for (const c of list(reading.claims)) if (!verifyQuote(blocks, c.quote, range).ok) out.push(fault('reading-quote', c.id, 'the quote is not in the source word for word'));
  for (const s of list(reading.states)) if (!verifyQuote(blocks, s.quote, range).ok) out.push(fault('reading-quote', s.id, 'the quote is not in the source word for word'));
  if (reading.figure && (!FIGURE_FILE.test(String(reading.figure.file)) || !verifyQuote(blocks, reading.figure.caption, range).ok)) out.push(fault('reading-figure', reading.id ?? '', 'the figure is not a file the tool wrote, or its caption is not in the source word for word'));
  const ids = new Set(list(reading.claims).map((c) => c.id));
  const relations = list(reading.relations).filter((r) => ids.has(r.from) && ids.has(r.to));
  const earned = rungFor({ states: list(reading.states).length, transitions: list(reading.transitions).length, figure: Boolean(reading.figure), claims: ids.size, relations: relations.length }).rung;
  if (RUNGS.indexOf(reading.rung) < RUNGS.indexOf(earned)) out.push(fault('reading-rung', reading.id ?? '', `the unit claims ${reading.rung} but its evidence earns ${earned}`));
  return out;
}

/**
 * What a page shows for a reading: the named rung, then each claim with its quote and where it is.
 * @param {object} reading a valid mu-reading/1 @param {'en'|'ru'} lang
 */
export function readingView(reading, lang = 'en') {
  const where = WHERE[lang] ?? WHERE.en;
  const text = new Map(list(reading.claims).map((c) => [c.id, c.text]));
  return {
    heading: rungTitle(reading.rung, lang),
    reason: reading.rungReason ?? '',
    items: list(reading.claims).map((c) => ({ id: c.id, text: c.text, quote: c.quote, where: c.loc ? where(c.loc) : '' })),
    links: list(reading.relations).map((r) => ({ from: text.get(r.from), phrase: r.phrase, to: text.get(r.to), type: r.type, provenance: r.provenance === 'SOURCE' ? 'SOURCE' : 'INFERENCE' })),
    states: list(reading.states).map((s) => ({ id: s.id, label: s.label, quote: s.quote })),
    ...(reading.figure ? { figure: { file: reading.figure.file, caption: reading.figure.caption, where: where(reading.figure.loc) } } : {}),
  };
}
