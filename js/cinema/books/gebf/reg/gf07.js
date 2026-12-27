/**
 * Registration of station gf07 (owned by its film builder; see ../../gebf.js): Diagonals, paradoxes and levels.
 * The film is ../episodes/gf07.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf07-play.js';

export const REG = { episode: 'gf07', load: () => import('../episodes/gf07.js'), told: INDEX };
