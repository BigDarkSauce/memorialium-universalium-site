/**
 * The metaphor palettes of Grossberg's works (pure data, one file per station in ./palettes/wNN.js, so station builders never
 * share a file). A station gets its palette with its film; a planned station has none yet. Each is checked by
 * js/core/cinema/metaphor.js against the shared lexicon and materials.
 *
 *   PALETTES: { [stationId]: palette }
 */
import w01 from './palettes/w01.js';
import w02 from './palettes/w02.js';
import w05 from './palettes/w05.js';
import w03 from './palettes/w03.js';
import w04 from './palettes/w04.js';
import w06 from './palettes/w06.js';
import w07 from './palettes/w07.js';
import w08 from './palettes/w08.js';
import w09 from './palettes/w09.js';
import w10 from './palettes/w10.js';
import w11 from './palettes/w11.js';
import w12 from './palettes/w12.js';
import w13 from './palettes/w13.js';
import w14 from './palettes/w14.js';
import w15 from './palettes/w15.js';
import w16 from './palettes/w16.js';
import w17 from './palettes/w17.js';
import w18 from './palettes/w18.js';
import w19 from './palettes/w19.js';
import w20 from './palettes/w20.js';

export const PALETTES = Object.freeze({ w01, w02, w03, w04, w05, w06, w07, w08, w09, w10, w11, w12, w13, w14, w15, w16, w17, w18, w19, w20 });
