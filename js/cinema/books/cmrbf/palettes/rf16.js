// rf16 · Psychophysics: thresholds, Weber, Fechner and contrast: its metaphor palette (docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4; checked by js/core/cinema/metaphor.js).
// Each cast part names the planned scene it plays in, what maps to what, the proof its film's rigor file must provide
// (rf16-rigor.js PROOFS, id <film>.<scene>) and where the analogy breaks (Phase 2 breakShown, as in docs/rebuild/cmrbf-study/coverage).
import { A, G, C, P } from './kit.js';

export default P('rf16', 'Sensation follows ratios; a balanced centre and surround reports edges and ignores the light that falls on everything.',
  'candles added to bright rooms; mercury columns that keep their proportions however much is poured', [
    G('Water', A('tide', 'noise rising against a threshold'), A('dam', 'the threshold the tide must top')),
    G('Fire', A('candle', 'a fixed increment of light'), A('sun', 'illumination falling on everything'), A('shadow', 'illumination reduced uniformly')),
    G('Earth', A('staircase', 'equal steps of sensation'), A('paper', 'a grey reflectance under any light'), A('stepping stones', 'a staircase method closing on the threshold'), A('zebra', 'stripes whose edges look sharpened')),
    G('Mercury', A('mercury', 'activities that keep their proportions'), A('tray', 'the shared surround of the columns'), A('slide rule', 'a shift that turns ratios into differences'), A('pointer', 'the needle reading the sensation')),
  ], [
    C('the psychometric function', 'tide', 'water', 'rf16:tide',
      ['the psychometric function', 'a tide against a sea wall', 'rf16.tide', 'A lapse: sometimes a bucket is thrown over the wall regardless of the tide, and the curve never reaches 1, biasing the fitted slope.']),
    C('Weber\'s law', 'candle', 'fire', 'rf16:candles',
      ['Weber\'s law', 'candles added to lit stone rooms', 'rf16.candles', 'In the dimmest room the flames flicker by single sparks and the added candle needed no longer follows the ratio.']),
    C('contrast and Mach bands', 'mercury', 'mercury', 'rf16:papers',
      ['contrast and Mach bands', 'mercury columns over grey papers in a shadow', 'rf16.papers', 'A shadow edge with a sharp border is read as a paint edge: the columns respond to it as to paint, and the true reflectance is misjudged.']),
    C('Fechner and Stevens', 'staircase', 'glass', 'rf16d1:staircase',
      ['Fechner and Stevens', 'a glass staircase and ramp over a brightening floor', 'rf16d1.staircase', 'Two steps are shown with different felt sizes (a question mark on each): nothing in the threshold data makes them equal.']),
    C('Weber from shunting', 'tray', 'mercury', 'rf16d2:tray',
      ['Weber from shunting', 'mercury jars on one shared tray', 'rf16d2.tray', 'The surround is set too strong (a second tray drains more than it should) and a uniform input empties every jar: the wrong balance of B and C silences everything.']),
  ]);
