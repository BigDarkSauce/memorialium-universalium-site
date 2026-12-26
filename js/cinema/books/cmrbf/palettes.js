/**
 * The metaphor palettes of cmrbf's 26 stations (pure data, one file per station in ./palettes/rfNN.js so station builders
 * never share a file; docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4). Each is checked by js/core/cinema/metaphor.js
 * against the shared lexicon and materials (tests/cinema-cmrbf-palettes.test.mjs). A cast part names its planned scene as
 * '<film>:<scene>' (a main film rfNN or a deep dive rfNNdK, planned in docs/rebuild/cmrbf-study/coverage) and the proof
 * '<film>.<scene>' its film's rigor file must export.
 *
 *   PALETTES: { [stationId]: palette } · paletteOf(stationId)
 */
import rf01 from './palettes/rf01.js';
import rf02 from './palettes/rf02.js';
import rf03 from './palettes/rf03.js';
import rf04 from './palettes/rf04.js';
import rf05 from './palettes/rf05.js';
import rf06 from './palettes/rf06.js';
import rf07 from './palettes/rf07.js';
import rf08 from './palettes/rf08.js';
import rf09 from './palettes/rf09.js';
import rf10 from './palettes/rf10.js';
import rf11 from './palettes/rf11.js';
import rf12 from './palettes/rf12.js';
import rf13 from './palettes/rf13.js';
import rf14 from './palettes/rf14.js';
import rf15 from './palettes/rf15.js';
import rf16 from './palettes/rf16.js';
import rf17 from './palettes/rf17.js';
import rf18 from './palettes/rf18.js';
import rf19 from './palettes/rf19.js';
import rf20 from './palettes/rf20.js';
import rf21 from './palettes/rf21.js';
import rf22 from './palettes/rf22.js';
import rf23 from './palettes/rf23.js';
import rf24 from './palettes/rf24.js';
import rf25 from './palettes/rf25.js';
import rf26 from './palettes/rf26.js';

export const PALETTES = Object.freeze({ rf01, rf02, rf03, rf04, rf05, rf06, rf07, rf08, rf09, rf10, rf11, rf12, rf13, rf14, rf15, rf16, rf17, rf18, rf19, rf20, rf21, rf22, rf23, rf24, rf25, rf26 });

export const paletteOf = (id) => PALETTES[id] ?? null;
