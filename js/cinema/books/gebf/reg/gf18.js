/**
 * Registration of station gf18 (owned by its film builder; see ../../gebf.js): Arithmetization: Gödel numbering.
 * The film is ../episodes/gf18.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf18-play.js';

export const REG = { episode: 'gf18', load: () => import('../episodes/gf18.js'), told: INDEX };
