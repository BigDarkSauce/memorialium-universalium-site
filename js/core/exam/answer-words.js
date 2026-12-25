// An answer in the page's words: what the learner gave and what the key says, named by the item's own
// labels (an option's name, a relation's name, each step's name), never by an id. Pure.

const labelOf = (list, id) => list.find((o) => o.id === id)?.label ?? '';
const decimal = (v, lang) => String(v).replace('.', lang === 'ru' ? ',' : '.');

/**
 * @param {object} view the item as shown (`viewOf`) @param {unknown} answer as the page keeps it @param {'en'|'ru'} lang
 * @returns {string} '' when nothing was given
 */
export function answerWords(view, answer, lang) {
  if (answer === undefined || answer === null || answer === '') return '';
  if (view.kind === 'choice') return labelOf(view.options, answer);
  if (view.kind === 'order') return Array.isArray(answer) ? answer.map((id) => labelOf(view.steps, id)).join(' → ') : '';
  if (view.kind === 'edge') {
    const r = typeof answer === 'object' ? labelOf(view.relations, answer.relation) : '';
    return r && view.signed && Number.isFinite(answer.sign) ? `${r} (${answer.sign > 0 ? '+' : '−'})` : r;
  }
  const text = String(answer).trim();
  return view.kind === 'number' && view.unit && text ? `${decimal(text, lang)} ${view.unit}` : decimal(text, lang);
}

/** The key of an item in the page's words. */
export function rightWords(view, item, lang) {
  if (item.type === 'cloze') return answerWords(view, item.key.find((k) => k.includes(',') === (lang === 'ru')) ?? item.key[0], lang);
  if (item.type === 'edge') return answerWords(view, { ...item.key }, lang);
  if (item.type === 'order' || item.type === 'rebuild') return answerWords(view, [...item.key], lang);
  return answerWords(view, item.type === 'transfer' ? String(item.key) : item.key, lang);
}
