// The words the exam needs that no lesson gives: what each relation type is called, in each language. The
// room's own names are used where it has them (js/room/words.js `edge.*`); the rest are named here. An edge
// item whose relation types are not all named in the page's language, or are named alike, is not shown.

export const RELATION_WORDS = Object.freeze({
  en: Object.freeze({
    prerequisite: 'is needed for', causes: 'causes', 'mechanism-step': 'leads on to', implies: 'implies',
    'math-depends': 'is computed from', supports: 'supports', analogy: 'is like', contrast: 'contrasts with',
    contradicts: 'contradicts', before: 'comes before', 'located-in': 'is located in', 'applies-to': 'applies to',
    counterfactual: 'would change', generalises: 'generalises', 'part-of': 'is part of', 'leads-to': 'leads to',
    undermines: 'undermines', qualifies: 'qualifies', 'depends-on': 'depends on', raises: 'raises', lowers: 'lowers',
  }),
  ru: Object.freeze({
    prerequisite: 'нужно для', causes: 'вызывает', 'mechanism-step': 'ведёт к', implies: 'влечёт',
    'math-depends': 'вычисляется из', supports: 'подтверждает', analogy: 'похоже на', contrast: 'отличается от',
    contradicts: 'противоречит', before: 'идёт раньше', 'located-in': 'находится в', 'applies-to': 'применяется к',
    counterfactual: 'изменило бы', generalises: 'обобщает', 'part-of': 'входит в', 'leads-to': 'приводит к',
    undermines: 'подрывает', qualifies: 'уточняет', 'depends-on': 'зависит от', raises: 'повышает', lowers: 'понижает',
  }),
});

/** The name of a relation type in a language, or null. */
export const relationWord = (type, lang) => (Object.hasOwn(RELATION_WORDS[lang] ?? {}, type) ? RELATION_WORDS[lang][type] : null);
