/**
 * Figure engine (plan 3.7), the pure half: a figure is a small typed description (mu-fig/1), and every
 * frame of it is a function of that description, a beat, a time and the trackers.
 *
 *   { format: 'mu-fig/1', id, size: { w, h }, view?, trackers: { name: number }, data?: { tables },
 *     objects: [{ id, kind: 'path'|'dot'|'line'|'text'|'group'|'term', ...geometry, ink, stands?, in?, free?, shown? }],
 *     derives: [derive(id, fnName, inputs)],
 *     beats: [{ id, anims: [verbs], hold }] }
 *
 * The DOM half is js/figure/stage.js. Formulas are compiled by tools/formula.mjs and placed by formula.js.
 */
export { frameAt } from './frame.js';
export { RATES, VERBS, DEFAULT_DUR, beatDuration, timeline, draw, write, fade, become, replace, fromCopy, match, move, set, indicate, frame, lag, seq, derive } from './verbs.js';
export { validateFig, KINDS, MAX_MARKS } from './validate.js';
export { DERIVE_NAMES, valueOf } from './derive.js';
export { morphPath } from './morph.js';
export { parsePath, serialise, transformPath, boxOfPath, flatten } from './path.js';
export { boxOf, union } from './box.js';
export { placeFormula, matchTerms, formulaSize, REST } from './formula.js';
export { elementOf, toSVG } from './svg.js';
export { TEXT_ROLES, textRolesOf, restingSizesOf, screenSizeOf } from './roles.js';
export { notationSegments, hasRawNotation } from './notation.js';
