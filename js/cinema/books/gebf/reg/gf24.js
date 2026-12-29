/**
 * Registration of station gf24 (owned by its film builder; see ../../gebf.js): Cellular automata, levels and emergence.
 * The film is ../episodes/gf24.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf24-play.js';

export const REG = { episode: 'gf24', load: () => import('../episodes/gf24.js'), told: INDEX };
