/**
 * Figure type matrix: pictures of a row's kind, from the sizes the chapter states (docs/research/43 "Pictures"). Pure.
 *
 *   TEXTURE_SCALES                 the stated sizes, keyed "<rows.attr>:<value id>", each with the source's own words
 *   rowPicture(model, row) -> picture | null
 *
 * Interim, as A11's figure-pictures table: the sizes belong in the spec (`rows.values[].sizes`), checked against the
 * source like any quote. Until then a row takes a picture only when its own quote is the table's `rowQuote`, word
 * for word, so a row of another source (another book that also says "phaneritic") is never drawn from this one.
 * tests/pictures-b2-grain.test.mjs checks every quote against the source blocks.
 */
import { grainScale } from '../_core/instruments/grain.js';

const P = (en, ru) => Object.freeze({ en, ru });

export const TEXTURE_SCALES = Object.freeze({
  // Physical Geology 2e (Earle), chapter 3, CC BY 4.0: examples/slices/s7-b2-igneous.source.json.
  'texture:phaneritic': Object.freeze({
    rowBlock: 149,
    rowQuote: 'we use the term phaneritic (from the Greek word phaneros meaning visible) to describe that',
    grains: [0.5], from: 0.5, beyond: 10,
    quotes: [
      { block: 149, text: 'Typically that means they are larger than about 0.5 millitmeres (mm)' },
      { block: 150, text: 'It is not uncommon to see an intrusive igneous rock with crystals up to 1 centimetre (cm) long.' },
    ],
    says: P('crystals larger than about 0.5 mm, right of the eye line, and up to 1 cm (quoted; to scale)',
      'кристаллы крупнее примерно 0,5 мм, правее линии глаза, и до 1 см (цитата; в масштабе)'),
  }),
  'texture:aphanitic': Object.freeze({
    rowBlock: 149,
    rowQuote: 'If the crystals are too small to distinguish, which is typical of most volcanic rocks, we use the term aphanitic',
    grains: [0.1, 0.1, 0.1, 0.1, 0.1], from: 0,
    quotes: [
      { block: 149, text: 'Typically that means they are larger than about 0.5 millitmeres (mm)' },
      { block: 119, text: 'in a volcanic rock where most of the crystals are less than 0.1 mm' },
    ],
    says: P('crystals under the 0.5 mm eye line: 0.1 mm grains, the chapter\'s volcanic example (quoted; to scale)',
      'кристаллы мельче линии глаза 0,5 мм: зёрна 0,1 мм, пример главы для вулканической породы (цитата; в масштабе)'),
  }),
});

/** @returns {object|null} a grainScale picture, or null when the table does not speak for this row's source */
export function rowPicture(model, row) {
  const entry = TEXTURE_SCALES[`${model?.rows?.attr}:${row?.id}`];
  if (!entry || row?.quote?.text !== entry.rowQuote) return null;
  const [first, ...rest] = entry.quotes.map((q) => q.text);
  return grainScale({ grains: entry.grains, from: entry.from, beyond: entry.beyond ?? null, quote: first, quotes: [...rest, entry.rowQuote], says: entry.says });
}
