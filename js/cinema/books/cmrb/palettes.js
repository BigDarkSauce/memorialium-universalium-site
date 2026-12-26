/**
 * The metaphor palettes of cmrb's 22 stations (pure data, one file per station in ./palettes/cNN.js so station builders
 * never share a file; docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 2). Each is checked by js/core/cinema/metaphor.js
 * against the shared lexicon and materials (tests/cinema-cmrb-palettes.test.mjs). A cast part names its planned scene as
 * '<film>:<scene>' (a main film cNN or a deep dive cNNdK) and the proof '<film>.<scene>' its film's rigor file must export.
 *
 *   PALETTES: { [stationId]: palette } · paletteOf(stationId)
 */
import c01 from './palettes/c01.js';
import c02 from './palettes/c02.js';
import c03 from './palettes/c03.js';
import c04 from './palettes/c04.js';
import c05 from './palettes/c05.js';
import c06 from './palettes/c06.js';
import c07 from './palettes/c07.js';
import c08 from './palettes/c08.js';
import c09 from './palettes/c09.js';
import c10 from './palettes/c10.js';
import c11 from './palettes/c11.js';
import c12 from './palettes/c12.js';
import c13 from './palettes/c13.js';
import c14 from './palettes/c14.js';
import c15 from './palettes/c15.js';
import c16 from './palettes/c16.js';
import c17 from './palettes/c17.js';
import c18 from './palettes/c18.js';
import c19 from './palettes/c19.js';
import c20 from './palettes/c20.js';
import c21 from './palettes/c21.js';
import c22 from './palettes/c22.js';

export const PALETTES = Object.freeze({ c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, c12, c13, c14, c15, c16, c17, c18, c19, c20, c21, c22 });

export const paletteOf = (id) => PALETTES[id] ?? null;
