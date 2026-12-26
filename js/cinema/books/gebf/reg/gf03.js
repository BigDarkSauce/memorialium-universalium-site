/**
 * Registration of station gf03 (owned by its film builder; see ../../gebf.js): Propositional logic I: syntax and truth.
 * The film is ../episodes/gf03.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf03-play.js';

export const REG = { episode: 'gf03', load: () => import('../episodes/gf03.js'), told: INDEX };
