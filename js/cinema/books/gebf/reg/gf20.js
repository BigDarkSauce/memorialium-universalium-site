/**
 * Registration of station gf20 (owned by its film builder; see ../../gebf.js): The diagonal lemma and the first incompleteness theorem.
 * The film is ../episodes/gf20.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf20-play.js';

export const REG = { episode: 'gf20', load: () => import('../episodes/gf20.js'), told: INDEX };
