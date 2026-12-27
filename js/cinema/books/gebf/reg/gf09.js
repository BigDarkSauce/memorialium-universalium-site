/**
 * Registration of station gf09 (owned by its film builder; see ../../gebf.js): Axioms and models: consistency, independence, geometry.
 * The film is ../episodes/gf09.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf09-play.js';

export const REG = { episode: 'gf09', load: () => import('../episodes/gf09.js'), told: INDEX };
