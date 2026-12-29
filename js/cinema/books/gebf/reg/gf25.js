/**
 * Registration of station gf25 (owned by its film builder; see ../../gebf.js): Information, codes and description length.
 * The film is ../episodes/gf25.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf25-play.js';

export const REG = { episode: 'gf25', load: () => import('../episodes/gf25.js'), told: INDEX };
