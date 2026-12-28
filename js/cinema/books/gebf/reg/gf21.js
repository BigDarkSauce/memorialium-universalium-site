/**
 * Registration of station gf21 (owned by its film builder; see ../../gebf.js): The second incompleteness theorem, Löb, and provability logic.
 * The film is ../episodes/gf21.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf21-play.js';

export const REG = { episode: 'gf21', load: () => import('../episodes/gf21.js'), told: INDEX };
