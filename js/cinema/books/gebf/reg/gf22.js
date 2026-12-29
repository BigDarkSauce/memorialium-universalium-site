/**
 * Registration of station gf22 (owned by its film builder; see ../../gebf.js): Symmetry and groups.
 * The film is ../episodes/gf22.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf22-play.js';

export const REG = { episode: 'gf22', load: () => import('../episodes/gf22.js'), told: INDEX };
