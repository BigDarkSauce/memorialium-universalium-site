/**
 * Film rf17 of the CMRB foundations (book cmrbf), "Waves, Fourier analysis and filters": the module the book loads
 * (js/cinema/books/cmrbf/reg/rf17.js). The contract is tests/cinema-episodes.test.mjs; the station's own tests are
 * tests/cinema-rf17.test.mjs. Built on the shared dive kit (js/cinema/dive-kit.js) from ./rf17-sets.js and ./rf17-sets2.js;
 * the station's hold "Tune the receptive field" is the scene `tune`, after the difference of Gaussians.
 */
import { makeDive } from '../../../dive-kit.js';
import { PLAY, INDEX, CREDIT, gateLabels } from './rf17-play.js';
import { SETS1 } from './rf17-sets.js';
import { SETS2, START, DIALS, judge, readout, holdLayout, readings } from './rf17-sets2.js';

export { PLAY, INDEX, CREDIT, CAST } from './rf17-play.js';
export { PROOFS } from './rf17-rigor.js';
export { judge, readout, holdLayout, readings };

/** The hold "Tune the receptive field": centre width, surround width and weight; stencil, columns and board answer. */
export const HOLD = Object.freeze({
  id: 'tune', start: START, dials: DIALS, title: 'Tune the receptive field', grains: true,
  goal: 'Make uniform light give zero (weight 1) and make the field answer best to stripes at k = 0.5.',
  judge, readout, layout: (state, prev, mix) => holdLayout(state, prev, mix),
  camera: Object.freeze({ pos: [-1.3, 1.4, 9.6], look: [-2.1, -0.6, 0], span: 7.6, phone: Object.freeze({ look: [-3.85, -0.75, 0.4], span: 3.9 }) }),
});

export const SETS = Object.freeze(gateLabels({ ...SETS1, ...SETS2 }, PLAY));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/** Deep dives: short films that branch from a scene of this film and return to it. */
export const DEEPER = Object.freeze([
  Object.freeze({ id: 'rf17d1', title: 'The discrete Fourier transform', scene: 'pipes', blurb: 'Eight bronze bells hung dead from a beam, one blow of the pulse 1, 1, 1, 1, 0, 0, 0, 0: each bell rings by its share, 4.0000, 2.6131, 0, 1.0824, 0, 1.0824, 0, 2.6131; the mirror of a real signal\'s spectrum; Parseval, 4 = 4.0000; bins 1000 Hz apart at 8000 Hz; a tone that does not fit the window rings every bell, and a tapered window quiets the far ones; 1048576 against 10240 multiplications, and banks of resonators that do it all at once.', load: () => import('./rf17-d1.js') }),
  Object.freeze({ id: 'rf17d2', title: 'Sampling, aliasing and the limits of linearity', scene: 'chord', blurb: 'A striped banner behind an iron picket fence: 900 Hz sampled at 1000 Hz shows as 100 Hz, turned over, drifting backwards; the folding rule from a cosine identity; a mosaic of cone dots 0.5 arcmin apart resolves 60 cycles per degree at the centre of the fovea; a Gaussian\'s width product 0.5, the least; Gabor patches; rectification makes new frequencies, and the missing fundamental, 200.00 Hz from 400, 600 and 800.', load: () => import('./rf17-d2.js') }),
]);
