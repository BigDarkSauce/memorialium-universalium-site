/**
 * Registration of station gf13 (owned by its film builder; see ../../gebf.js): Primitive recursive functions: computation with bounded loops.
 * The film is ../episodes/gf13.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf13-play.js';

export const REG = { episode: 'gf13', load: () => import('../episodes/gf13.js'), told: INDEX };
