/** Pattern B3, "evidence map (claim, method, result, limit)" (plan 3.2: research and contested shapes). */
export const ID = 'B3';
export const TITLE = Object.freeze({ en: 'Evidence map', ru: 'Карта доказательств' });

/** A lesson that is not a sound B3 lesson: `code` names what is missing. */
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}
