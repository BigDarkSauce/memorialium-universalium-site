/**
 * Registration of station gf11 (owned by its film builder; see ../../gebf.js): Peano arithmetic: numbers as a formal system.
 * The film is ../episodes/gf11.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf11-play.js';

export const REG = { episode: 'gf11', load: () => import('../episodes/gf11.js'), told: INDEX };
