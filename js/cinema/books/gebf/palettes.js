/**
 * The metaphor palettes of gebf's 26 stations (pure data, one file per station in ./palettes/gfNN.js so station builders
 * never share a file; docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4). Each is checked by js/core/cinema/metaphor.js
 * against the shared lexicon and materials (tests/cinema-gebf-palettes.test.mjs). A cast part names its planned scene as
 * '<film>:<scene>' (a main film gfNN or a deep dive gfNNdK, planned in docs/rebuild/gebf-study/coverage) and the proof
 * '<film>.<scene>' its film's rigor file must export.
 *
 *   PALETTES: { [stationId]: palette } · paletteOf(stationId)
 */
import gf01 from './palettes/gf01.js';
import gf02 from './palettes/gf02.js';
import gf03 from './palettes/gf03.js';
import gf04 from './palettes/gf04.js';
import gf05 from './palettes/gf05.js';
import gf06 from './palettes/gf06.js';
import gf07 from './palettes/gf07.js';
import gf08 from './palettes/gf08.js';
import gf09 from './palettes/gf09.js';
import gf10 from './palettes/gf10.js';
import gf11 from './palettes/gf11.js';
import gf12 from './palettes/gf12.js';
import gf13 from './palettes/gf13.js';
import gf14 from './palettes/gf14.js';
import gf15 from './palettes/gf15.js';
import gf16 from './palettes/gf16.js';
import gf17 from './palettes/gf17.js';
import gf18 from './palettes/gf18.js';
import gf19 from './palettes/gf19.js';
import gf20 from './palettes/gf20.js';
import gf21 from './palettes/gf21.js';
import gf22 from './palettes/gf22.js';
import gf23 from './palettes/gf23.js';
import gf24 from './palettes/gf24.js';
import gf25 from './palettes/gf25.js';
import gf26 from './palettes/gf26.js';

export const PALETTES = Object.freeze({ gf01, gf02, gf03, gf04, gf05, gf06, gf07, gf08, gf09, gf10, gf11, gf12, gf13, gf14, gf15, gf16, gf17, gf18, gf19, gf20, gf21, gf22, gf23, gf24, gf25, gf26 });

export const paletteOf = (id) => PALETTES[id] ?? null;
