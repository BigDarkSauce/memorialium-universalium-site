/**
 * Registration of station gf06 (owned by its film builder; see ../../gebf.js): Counting the infinite.
 * The film is ../episodes/gf06.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf06-play.js';

export const REG = { episode: 'gf06', load: () => import('../episodes/gf06.js'), told: INDEX };
