/** Pattern B2, "classification matrix with boundary cases" (plan 3.2: taxonomic shape). */
export const ID = 'B2';
export const TITLE = Object.freeze({ en: 'Classification matrix', ru: 'Классификационная матрица' });

/** A lesson that is not a sound B2 lesson: `code` names what is missing. */
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}
