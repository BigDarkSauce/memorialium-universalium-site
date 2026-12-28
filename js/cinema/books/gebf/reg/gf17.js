/**
 * Registration of station gf17 (owned by its film builder; see ../../gebf.js): Fixed points, quines and Kleene's recursion theorem.
 * The film is ../episodes/gf17.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf17-play.js';

export const REG = { episode: 'gf17', load: () => import('../episodes/gf17.js'), told: INDEX };
