/**
 * Registration of station gf19 (owned by its film builder; see ../../gebf.js): Representability.
 * The film is ../episodes/gf19.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf19-play.js';

export const REG = { episode: 'gf19', load: () => import('../episodes/gf19.js'), told: INDEX };
