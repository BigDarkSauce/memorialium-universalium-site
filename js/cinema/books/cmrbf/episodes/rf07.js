/**
 * Film rf07 of the CMRB foundations (book cmrbf), "Matrices, linear maps and eigenvalues": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf07.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf07.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf07-sets.js and ./rf07-sets2.js;
 * the station's hold "Silence the even pour" is the scene `pour`, right after the bridge from needles to jars.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf07-play.js';
import { SETS1 } from './rf07-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout } from './rf07-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf07-play.js';
export { PROOFS } from './rf07-rigor.js';
export { judge, readout, holdLayout };

/** The hold "Silence the even pour": dials for n, a and b on two trays of jars, the even pour and the pattern pour. */
export const HOLD = Object.freeze({
  id: 'pour', start: START, dials: DIALS, title: 'Silence the even pour', grains: true,
  goal: 'Choose n, a and b so the even pour (1, 1, …) leaves every jar flat at rest, while the pattern (1, 2, 1, …) comes out with larger differences.',
  judge, readout, layout: (state) => holdLayout(state),
  camera: Object.freeze({ pos: [-2.0, 0.4, 7.6], look: [-2.0, -0.8, 0], span: 6.6, phone: Object.freeze({ look: [-2.8, -0.2, 0.2], span: 5.8 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf07d1', title: 'Powers and diagonalisation', scene: 'needles', blurb: 'One frame run five times: Q⁵ (1, 0) = (122, 121) by multiplying and again as 0.5 × 3⁵ (1, 1) + 0.5 (1, −1); the arrow swings to the diagonal while its length nearly triples each step; M = P D P⁻¹, a slanted eigenbasis that still works, the shear that has none, and why a linear network explodes, dies or keeps one pattern.', load: () => import('./rf07-d1.js') }),
  Object.freeze({ id: 'rf07d2', title: 'Network matrices and their modes', scene: 'modes', blurb: 'Symmetric matrices have real eigenvalues and perpendicular eigenvectors, proved; jars on a tray where each lifts itself by a and lowers the others by b: the even pour scales by a − (n − 1) b, every pattern by a + b; silencing at a = (n − 1) b, shunting\'s B/C = n − 1, and the negative levels no cell can have.', load: () => import('./rf07-d2.js') }),
]);
