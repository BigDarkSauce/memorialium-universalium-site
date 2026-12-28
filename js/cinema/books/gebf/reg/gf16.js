/**
 * Registration of station gf16 (owned by its film builder; see ../../gebf.js): The halting problem and the shape of the undecidable.
 * The film is ../episodes/gf16.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf16-play.js';

export const REG = { episode: 'gf16', load: () => import('../episodes/gf16.js'), told: INDEX };
