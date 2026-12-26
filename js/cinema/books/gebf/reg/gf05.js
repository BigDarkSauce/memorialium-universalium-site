/**
 * Registration of station gf05 (owned by its film builder; see ../../gebf.js): Sets, functions, relations and isomorphism.
 * The film is ../episodes/gf05.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf05-play.js';

export const REG = { episode: 'gf05', load: () => import('../episodes/gf05.js'), told: INDEX };
