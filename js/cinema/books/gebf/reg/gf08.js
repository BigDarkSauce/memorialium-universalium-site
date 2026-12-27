/**
 * Registration of station gf08 (owned by its film builder; see ../../gebf.js): Predicate logic: languages, structures and truth.
 * The film is ../episodes/gf08.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf08-play.js';

export const REG = { episode: 'gf08', load: () => import('../episodes/gf08.js'), told: INDEX };
