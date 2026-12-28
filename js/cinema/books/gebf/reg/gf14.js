/**
 * Registration of station gf14 (owned by its film builder; see ../../gebf.js): Ackermann, unbounded search and partial functions.
 * The film is ../episodes/gf14.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf14-play.js';

export const REG = { episode: 'gf14', load: () => import('../episodes/gf14.js'), told: INDEX };
