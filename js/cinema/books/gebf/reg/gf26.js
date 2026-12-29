/**
 * Registration of station gf26 (owned by its film builder; see ../../gebf.js): The genetic code: life as a formal system.
 * The film is ../episodes/gf26.js; INDEX (concept times) comes from its screenplay.
 */
import { INDEX } from '../episodes/gf26-play.js';

export const REG = { episode: 'gf26', load: () => import('../episodes/gf26.js'), told: INDEX };
